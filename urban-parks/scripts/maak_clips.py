"""
Animeert elke staande 1080x1920 startframe (ai-renders/start-frames/<naam>.jpg) met ElevenLabs
Image & Video, model veo-3.1-generate-001 (1080p, 9:16, 8 s, zonder audio).

Ledger: ai-renders/generations.json  — asset-id, generation-id (direct bewaard), request-ids, credits,
bron-hash. Een naam met een generation-id wordt NOOIT opnieuw gePOST; alleen gepolld/gedownload.
Gebruik: python3 scripts/maak_clips.py naam [naam ...] | python3 scripts/maak_clips.py --poll
"""
import hashlib, json, subprocess, sys, time, uuid, urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
AI = ROOT / "ai-renders"
LED = AI / "generations.json"
MODEL = "veo-3.1-generate-001"
API = "https://api.elevenlabs.io"
HDR = {"xi-api-key": "proxy-injected"}

PROMPTS = {
    "straat-avond": "a gentle slow dolly forward along the avenue towards the residential towers at dusk, leaves moving softly in the breeze, a car drives slowly past, warm window lights",
    "binnenhof-straat": "a slow gentle crane movement over the courtyard roof garden, trees sway softly, people walk calmly along the street below",
    "daktuin-mensen": "a slow gentle push-in towards the group of friends talking on the rooftop garden, plants and grasses swaying softly in the wind, warm evening sun",
    "daktuin-boven": "a slow gentle top-down drift over the green rooftop garden and courtyard, leaves rustle softly, a few residents stroll",
    "vogelvlucht-dag": "a slow aerial drone push-in towards the residential towers, clouds drift slowly, trees move softly",
    "vogelvlucht-zonsondergang": "a slow aerial drone orbit around the residential towers at golden hour sunset, glass facades catch the light, clouds drift slowly",
    "man-fiets": "the man on the bicycle smiles and starts to cycle slowly, sunlight flickers, gentle handheld camera",
    "woonkamer": "the woman relaxes on the sofa sipping coffee and looks out the window, curtains move slightly, gentle slow push-in",
    "terras": "friends laugh and talk at the outdoor terrace table, raising their glasses, gentle slow camera drift",
    "vrouw-koffie": "the woman walks towards the camera along the green boulevard sipping her coffee, people stroll in the background, gentle tracking shot",
}
SUFFIX = (". Photorealistic, preserve the exact architecture, buildings, proportions, materials, windows and layout of the image; "
          "subtle realistic camera movement; one continuous shot, no cuts, no transitions, no morphing; no text, no logos, no borders.")


def ledger():
    return json.loads(LED.read_text()) if LED.exists() else {}


def save(l):
    LED.write_text(json.dumps(l, indent=1))


def req(method, path, body=None, ctype=None):
    h = dict(HDR)
    if ctype: h["Content-Type"] = ctype
    r = urllib.request.Request(API + path, data=body, headers=h, method=method)
    try:
        with urllib.request.urlopen(r, timeout=300) as x:
            return json.loads(x.read() or b"{}"), {k.lower(): v for k, v in x.headers.items()}
    except urllib.error.HTTPError as e:
        raise SystemExit(f"{method} {path} HTTP {e.code}: {e.read(1500).decode(errors='ignore')}")


def upload_asset(path, name):
    b = "----nxt" + uuid.uuid4().hex
    data = path.read_bytes()
    body = (f"--{b}\r\nContent-Disposition: form-data; name=\"name\"\r\n\r\n{name}\r\n"
            f"--{b}\r\nContent-Disposition: form-data; name=\"asset\"; filename=\"{path.name}\"\r\nContent-Type: image/jpeg\r\n\r\n").encode() + data + f"\r\n--{b}--\r\n".encode()
    return req("POST", "/v1/assets", body, f"multipart/form-data; boundary={b}")


def start(name):
    l = ledger()
    e = l.setdefault(name, {})
    if e.get("generation_id"):
        print(name, "heeft al generation", e["generation_id"]); return
    if e.get("generation_pending"):
        raise SystemExit(f"{name}: eerdere POST onzeker — eerst handmatig controleren, niet opnieuw posten")
    src = AI / "start-frames" / f"{name}.jpg"
    e["start_frame_sha256"] = hashlib.sha256(src.read_bytes()).hexdigest()
    if not e.get("asset_id"):
        res, h = upload_asset(src, f"urban-parks-{name}")
        e["asset_upload_response_keys"] = list(res.keys())
        e["asset_id"] = res.get("asset_id") or res.get("id") or (res.get("asset") or {}).get("id")
        save(l)
        print(name, "asset", json.dumps(res)[:300])
    body = {"model_id": MODEL, "prompt": PROMPTS[name] + SUFFIX, "start_frame": {"type": "asset", "asset_id": e["asset_id"]},
            "resolution": "1080p", "duration_secs": 8, "generate_audio": False, "aspect_ratio": "9:16"}
    e["generation_pending"] = True; e["prompt"] = body["prompt"]; save(l)
    res, h = req("POST", "/v1/flows/video", json.dumps(body).encode(), "application/json")
    e["generation_id"] = res.get("generation_id") or res.get("id")
    e["post_response"] = {k: v for k, v in res.items() if "url" not in k}
    e["request_id"] = h.get("request-id"); e["character_cost"] = h.get("character-cost")
    e.pop("generation_pending"); save(l)
    print(name, "generation", e["generation_id"], "cost", e["character_cost"], json.dumps(res)[:300])


def poll():
    l = ledger()
    for name, e in l.items():
        out = AI / "clips" / f"{name}.mp4"
        if out.exists() or not e.get("generation_id"): continue
        res, h = req("GET", f"/v1/flows/video/{e['generation_id']}")
        st = res.get("status")
        e["status"] = st
        for k in ("credits", "cost", "character_cost", "credits_used"):
            if k in res: e["provider_" + k] = res[k]
        if st in ("completed", "succeeded", "done") and res.get("content_url"):
            # download zonder sleutels mee te sturen
            with urllib.request.urlopen(urllib.request.Request(res["content_url"]), timeout=600) as x:
                out.write_bytes(x.read())
            p = json.loads(subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height,sample_aspect_ratio:stream_side_data=rotation:format=duration", "-of", "json", str(out)], capture_output=True, text=True).stdout)
            e["probe"] = p
            print(name, "gedownload", p["streams"][0], p["format"]["duration"])
        else:
            print(name, st, json.dumps({k: v for k, v in res.items() if "url" not in k})[:300])
        save(l)


if __name__ == "__main__":
    if sys.argv[1] == "--poll": poll()
    else:
        for n in sys.argv[1:]: start(n)
