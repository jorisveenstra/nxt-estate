"""
Bewegende clips via ElevenLabs Image & Video (veo-3.1-generate-001), staand 9:16, 1080p, 8 s, zonder audio.

1. Portret-startframe (1080x1920) uploaden: POST /v1/assets (multipart: asset, name)
2. POST /v1/flows/video met start_frame {"type":"asset","asset_id":...}
3. generation-id direct bewaren in scripts/veo-gens.json; nooit een onzekere POST herhalen
4. pollen tot completed/failed, content_url downloaden (zonder credentials), ffprobe-check 1080x1920

Gebruik: python3 scripts/ai_video.py <naam> <startframe.jpg> "<prompt>"
"""
import json, os, subprocess, sys, time, urllib.request, uuid
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
LOG = ROOT / "scripts/veo-gens.json"
MODEL = "veo-3.1-generate-001"
SUFFIX = " One continuous shot, no cuts, no transitions, no morphing. Preserve the architecture, materials, proportions and layout exactly as in the image."
NEG = "cuts, transitions, morphing, warping, distortion, new buildings, changing architecture, text, logos, watermark, borders, letterbox, flicker, fast camera movement"
KEY = {"xi-api-key": "proxy-injected"}

BRIDGE = None
if os.environ.get("NXT_BRIDGE_DIR"):
    sys.path.insert(0, os.environ["NXT_BRIDGE_DIR"]); cwd = os.getcwd()
    from portal import bridge
    BRIDGE = bridge(); os.chdir(cwd)


def log_get():
    return json.loads(LOG.read_text()) if LOG.exists() else {}


def log_set(naam, **kw):
    d = log_get(); d.setdefault(naam, {}).update(kw); LOG.write_text(json.dumps(d, indent=1))


def req(method, url, body=None, headers=None):
    h = dict(KEY); h.update(headers or {})
    r = urllib.request.Request(url, data=body, headers=h, method=method)
    with urllib.request.urlopen(r, timeout=180) as resp:
        return dict(resp.headers.items()), json.loads(resp.read())


def upload_asset(path, naam):
    b = uuid.uuid4().hex
    data = (f"--{b}\r\nContent-Disposition: form-data; name=\"name\"\r\n\r\n{naam}\r\n"
            f"--{b}\r\nContent-Disposition: form-data; name=\"asset\"; filename=\"{Path(path).name}\"\r\nContent-Type: image/jpeg\r\n\r\n").encode() \
        + Path(path).read_bytes() + f"\r\n--{b}--\r\n".encode()
    _, j = req("POST", "https://api.elevenlabs.io/v1/assets", data, {"Content-Type": f"multipart/form-data; boundary={b}"})
    return j.get("asset_id") or j.get("id")


def probe(p):
    j = json.loads(subprocess.run(["ffprobe", "-v", "error", "-show_streams", "-show_format", "-of", "json", str(p)], capture_output=True, text=True).stdout)
    v = next(s for s in j["streams"] if s["codec_type"] == "video")
    rot = any(float(s.get("rotation", 0)) for s in v.get("side_data_list", [])) or float(v.get("tags", {}).get("rotate", 0))
    return v["width"], v["height"], v.get("sample_aspect_ratio", "1:1"), bool(rot), float(j["format"]["duration"])


def main():
    naam, frame, prompt = sys.argv[1], sys.argv[2], sys.argv[3]
    uit = ROOT / f"public/clips/{naam}.mp4"
    st = log_get().get(naam, {})
    if uit.exists() and st.get("verified"):
        print(naam, "al klaar"); return
    w, h, *_ = probe(frame)
    assert (w, h) == (1080, 1920), "startframe moet 1080x1920 zijn"
    if not st.get("generation_id"):
        if st.get("post_started"):
            sys.exit(f"{naam}: eerdere POST onzeker (geen generation-id bewaard) — niet blind herhalen")
        asset = st.get("asset_id") or upload_asset(frame, naam)
        log_set(naam, asset_id=asset, frame=str(frame), prompt=prompt + SUFFIX)
        body = {"model_id": MODEL, "prompt": prompt + SUFFIX, "negative_prompt": NEG,
                "start_frame": {"type": "asset", "asset_id": asset}, "resolution": "1080p",
                "duration_secs": 8, "generate_audio": False, "aspect_ratio": "9:16"}
        log_set(naam, post_started=True)
        hdr, gen = req("POST", "https://api.elevenlabs.io/v1/flows/video", json.dumps(body).encode(), {"Content-Type": "application/json"})
        hl = {k.lower(): v for k, v in hdr.items()}
        log_set(naam, generation_id=gen["id"], request_id=hl.get("request-id"), character_cost=hl.get("character-cost"), model_id=MODEL)
        print(naam, "ingediend", gen["id"], "cost", hl.get("character-cost"), flush=True)
        if BRIDGE and hl.get("request-id"):
            BRIDGE.record_elevenlabs("video", MODEL, hl["request-id"], headers=hdr, seconds=8)
        st = log_get()[naam]
    gid = st["generation_id"]; wacht = 20
    for _ in range(90):
        _, r = req("GET", f"https://api.elevenlabs.io/v1/flows/video/{gid}")
        if r["status"] in ("completed", "failed"): break
        time.sleep(wacht); wacht = min(45, wacht * 1.2)
    if r["status"] != "completed":
        log_set(naam, status=r["status"]); sys.exit(f"{naam}: {r['status']} {r.get('failure_reason')} {r.get('error_message')}")
    uit.parent.mkdir(parents=True, exist_ok=True)
    tmp = uit.with_suffix(".tmp.mp4")
    with urllib.request.urlopen(urllib.request.Request(r["content_url"]), timeout=300) as resp:
        tmp.write_bytes(resp.read())
    w, h, sar, rot, dur = probe(tmp)
    ok = (w, h) == (1080, 1920) and sar in ("1:1", "N/A") and not rot
    log_set(naam, status="completed", width=w, height=h, sar=sar, rotated=rot, duration=dur, verified=ok)
    if not ok:
        tmp.rename(uit.with_suffix(".REJECTED.mp4")); sys.exit(f"{naam}: AFGEKEURD {w}x{h} sar={sar} rot={rot}")
    tmp.rename(uit); print(naam, "klaar", w, h, dur, flush=True)


if __name__ == "__main__":
    main()
