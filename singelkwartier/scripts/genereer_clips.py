"""
Image-to-video (ElevenLabs Image & Video, veo-3.1-generate-001, 1080p, 9:16, 8 s, zonder audio) vanaf
staande 1080x1920 startbeelden in bronnen/startbeelden/. Elke generatie-ID wordt direct bewaard in
scripts/clips-generaties.json; een lopende generatie wordt alleen opnieuw opgevraagd (poll), nooit
opnieuw betaald.

Gebruik: python3 scripts/genereer_clips.py
"""
import hashlib
import json
import subprocess
import sys
import time
import urllib.request
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import el  # noqa: E402

ROOT = el.ROOT
LEDGER = ROOT / "scripts/clips-generaties.json"
START = ROOT / "bronnen/startbeelden"
OUT = ROOT / "public/clips"
MODEL = "veo-3.1-generate-001"
VAST = ("one continuous shot, no cuts, no transitions, no morphing. Keep the architecture, furniture, windows, "
        "materials, proportions and layout exactly as in the image; nothing appears or disappears. "
        "Photorealistic, calm daylight, no people, no text.")
CLIPS = {
    "Singelkwartier - Interieur type F woonkamer met keuken - langzame push-in - daglicht - 9x16":
        ("Singelkwartier - Interieur type F woonkamer met keuken - staand startbeeld - daglicht - 9x16.jpg",
         "Slow, smooth dolly push-in through a bright modern living room towards the tall windows, "
         "soft daylight, curtains barely moving. "),
    "Singelkwartier - Interieur type H eettafel - langzame zijwaartse beweging - daglicht - 9x16":
        ("Singelkwartier - Interieur type H eettafel - staand startbeeld - daglicht - 9x16.jpg",
         "Slow, gentle lateral camera slide past a round dining table with chairs under a brass pendant lamp, "
         "warm inviting light. "),
    "Singelkwartier - Interieur type A woonkamer met balkondeur - langzame push-in - daglicht - 9x16":
        ("Singelkwartier - Interieur type A woonkamer met balkondeur - staand startbeeld - daglicht - 9x16.jpg",
         "Slow, smooth push-in towards the sofa and the balcony door of a cosy modern living room, "
         "soft daylight through the glass. "),
}


def sha(p):
    return hashlib.sha256(Path(p).read_bytes()).hexdigest()


def save(ledger):
    LEDGER.write_text(json.dumps(ledger, ensure_ascii=False, indent=1))


def probe(p):
    r = json.loads(subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries",
                                   "stream=width,height,sample_aspect_ratio:stream_side_data=rotation:format=duration",
                                   "-of", "json", str(p)], capture_output=True, text=True).stdout)
    s = r["streams"][0]
    return s["width"], s["height"], s.get("sample_aspect_ratio", "1:1"), float(r["format"]["duration"]), s.get("side_data_list", [])


def start(naam, ledger):
    beeld, beweging = CLIPS[naam]
    pad = START / beeld
    w, h, *_ = probe(pad)
    assert (w, h) == (1080, 1920), f"startbeeld {beeld} is niet 1080x1920"
    e = ledger.setdefault(naam, {"start_image": beeld, "start_image_sha256": sha(pad)})
    if "asset_id" not in e:
        raw, hdr = el.multipart({"name": beeld}, {"asset": (beeld, pad.read_bytes(), "image/jpeg")})
        st, rh, resp = el.request("POST", "/v1/assets", raw=raw, headers=hdr)
        if st not in (200, 201):
            raise SystemExit(f"{naam}: asset upload {st} {resp[:300]!r}")
        d = json.loads(resp)
        e["asset_id"] = d.get("asset_id") or d.get("id")
        e["asset_response_keys"] = list(d.keys())
        save(ledger)
    if "generation_id" not in e:
        if e.get("pending"):
            raise SystemExit(f"{naam}: eerdere generatie-aanvraag had een onzekere uitkomst; eerst controleren")
        body = {"model_id": MODEL, "prompt": beweging + VAST,
                "start_frame": {"type": "asset", "asset_id": e["asset_id"]},
                "resolution": "1080p", "duration_secs": 8, "generate_audio": False, "aspect_ratio": "9:16"}
        e["request"] = body
        e["pending"] = True
        save(ledger)
        st, rh, resp = el.request("POST", "/v1/flows/video", body)
        kh = el.kept_headers(rh)
        try:
            d = json.loads(resp)
        except Exception:
            d = {}
        gid = d.get("generation_id") or d.get("id") or (d.get("generation") or {}).get("id")
        el.log_prov({"kind": "video", "name": naam, "status": st, "model_id": MODEL, "generation_id": gid,
                     "seconds": 8, "headers": kh})
        if st not in (200, 201, 202) or not gid:
            e["error"] = f"{st} {resp[:300]!r}"
            if st >= 400:
                e.pop("pending")
            save(ledger)
            raise SystemExit(f"{naam}: video flow {st} {resp[:300]!r}")
        e["generation_id"] = gid
        e["request_id"] = kh.get("request-id")
        e["character_cost"] = kh.get("character-cost")
        e["create_response_keys"] = list(d.keys())
        e.pop("pending")
        save(ledger)
        print(naam, "gestart", gid, flush=True)


def poll(naam, ledger):
    e = ledger[naam]
    doel = OUT / f"{naam}.mp4"
    if doel.exists() and e.get("sha256") == sha(doel):
        return
    for _ in range(180):
        st, rh, resp = el.request("GET", f"/v1/flows/video/{e['generation_id']}")
        d = json.loads(resp) if resp else {}
        status = (d.get("status") or d.get("state") or "").lower()
        if status in ("completed", "complete", "succeeded", "success", "done"):
            url = d.get("content_url") or (d.get("output") or {}).get("content_url") or (d.get("video") or {}).get("url")
            if not url:
                raise SystemExit(f"{naam}: geen content_url in {list(d.keys())}")
            OUT.mkdir(parents=True, exist_ok=True)
            # Geen provider- of portalcredentials naar de content-host
            with urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "curl/8"}), timeout=600) as r:
                doel.write_bytes(r.read())
            e["status_response_keys"] = list(d.keys())
            e["sha256"] = sha(doel)
            w, h, sar, dur, side = probe(doel)
            e["probe"] = {"width": w, "height": h, "sar": sar, "duration": dur, "side_data": side}
            save(ledger)
            print(naam, "klaar", w, h, sar, dur, flush=True)
            return
        if status in ("failed", "error", "cancelled", "canceled"):
            e["failed"] = d
            save(ledger)
            raise SystemExit(f"{naam}: generatie mislukt: {json.dumps(d)[:400]}")
        time.sleep(10)
    raise SystemExit(f"{naam}: timeout")


def main():
    ledger = json.loads(LEDGER.read_text()) if LEDGER.exists() else {}
    for naam in CLIPS:
        start(naam, ledger)
    for naam in CLIPS:
        poll(naam, ledger)


if __name__ == "__main__":
    main()
