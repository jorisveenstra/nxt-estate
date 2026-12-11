"""
Maakt één nieuwe bewegingsclip via ElevenLabs Image & Video (veo-3.1-generate-001, 1080p, 9:16, 8 s, geen audio)
vanuit een al geverifieerd staand startbeeld (1080x1920) uit de Bronnenbibliotheek.

Herkomst (asset-id, generatie-id, request-id's) gaat naar scripts/clip-cache/<naam>.meta.json VOORDAT er wordt
gepolld; een aanvraag met onzekere afloop wordt nooit automatisch herhaald.

Gebruik: python3 scripts/maak_clip.py <naam> <startbeeld.png> "<prompt>"
Authenticatie: de cloudproxy zet xi-api-key op api.elevenlabs.io. Geen sleutels in deze repo.
"""
import json, sys, time, uuid, urllib.request, urllib.error
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CACHE = ROOT / "scripts/clip-cache"
API = "https://api.elevenlabs.io"


def call(method, url, data=None, headers=None):
    req = urllib.request.Request(url, data=data, headers=headers or {}, method=method)
    with urllib.request.urlopen(req, timeout=300) as r:
        return json.loads(r.read() or b"{}"), {k.lower(): v for k, v in r.headers.items()}


def main(naam, start, prompt, on_usage=None):
    CACHE.mkdir(parents=True, exist_ok=True)
    meta_pad = CACHE / f"{naam}.meta.json"
    meta = json.loads(meta_pad.read_text()) if meta_pad.exists() else {"naam": naam, "startbeeld": Path(start).name}
    save = lambda: meta_pad.write_text(json.dumps(meta, indent=1, ensure_ascii=False))
    if "asset_id" not in meta:
        if meta.get("asset_status") == "verstuurd":
            raise SystemExit("asset-upload met onzekere afloop; niet blind herhalen")
        grens = uuid.uuid4().hex
        body = (f"--{grens}\r\nContent-Disposition: form-data; name=\"name\"\r\n\r\n{naam}\r\n"
                f"--{grens}\r\nContent-Disposition: form-data; name=\"asset\"; filename=\"{naam}.png\"\r\n"
                f"Content-Type: image/png\r\n\r\n").encode() + Path(start).read_bytes() + f"\r\n--{grens}--\r\n".encode()
        meta["asset_status"] = "verstuurd"; save()
        res, _ = call("POST", f"{API}/v1/assets", body, {"Content-Type": f"multipart/form-data; boundary={grens}"})
        meta["asset_id"] = res.get("asset_id") or res.get("id"); meta["asset_status"] = "ok"; save()
        print("asset", meta["asset_id"], flush=True)
    if "generation_id" not in meta:
        if meta.get("gen_status") == "verstuurd":
            raise SystemExit("video-aanvraag met onzekere afloop; niet blind herhalen")
        payload = {"model_id": "veo-3.1-generate-001", "prompt": prompt,
                   "start_frame": {"type": "asset", "asset_id": meta["asset_id"]},
                   "resolution": "1080p", "duration_secs": 8, "generate_audio": False, "aspect_ratio": "9:16"}
        meta.update(gen_status="verstuurd", prompt=prompt, instellingen={k: v for k, v in payload.items() if k != "prompt"}); save()
        try:
            res, hdr = call("POST", f"{API}/v1/flows/video", json.dumps(payload).encode(), {"Content-Type": "application/json"})
        except urllib.error.HTTPError as e:
            meta.update(gen_status=f"http {e.code}", fout=e.read(800).decode(errors="replace"), request_id=e.headers.get("request-id")); save()
            raise SystemExit(f"ElevenLabs weigerde video ({e.code})")
        meta.update(gen_status="ok", generation_id=res.get("generation_id") or res.get("id"), request_id=hdr.get("request-id"),
                    character_cost=hdr.get("character-cost"), antwoord_velden=sorted(res)); save()
        if on_usage:
            on_usage(meta, hdr)
        print("generatie", meta["generation_id"], flush=True)
    while True:
        res, _ = call("GET", f"{API}/v1/flows/video/{meta['generation_id']}")
        status = res.get("status")
        if status in ("completed", "succeeded", "done"):
            break
        if status in ("failed", "error", "cancelled"):
            meta["poll"] = res; save()
            raise SystemExit("generatie mislukt")
        time.sleep(15)
    meta["poll_velden"] = sorted(res); save()
    url = res.get("content_url") or (res.get("output") or {}).get("content_url")
    uit = CACHE / f"{naam}.mp4"
    with urllib.request.urlopen(urllib.request.Request(url), timeout=600) as r:
        uit.write_bytes(r.read())
    meta["bestand"] = uit.name; save()
    print("klaar", uit, flush=True)
    return meta


if __name__ == "__main__":
    main(*sys.argv[1:4])
