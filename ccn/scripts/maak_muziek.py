"""
Maakt per body één opgewekte instrumentale muziekbed via ElevenLabs Music (model music_v1).

De track duurt zo lang als de langste video van die body en wordt per hook-variant ingekort
(met fade-out) en onder de voice-over gemixt. Resultaat: public/muziek/b<n>.mp3 plus
scripts/muziek-cache/b<n>.meta.json (prompt, lengte, request-id, song-id; geen sleutels).
Bestaande tracks worden nooit opnieuw aangevraagd; mislukte aanvragen worden niet automatisch herhaald.

Gebruik: python3 scripts/maak_muziek.py   (na scripts/maak_vo.py)
"""
import json
import math
import urllib.request
from pathlib import Path

from maak_vo import sleutel_headers

ROOT = Path(__file__).resolve().parent.parent
CACHE = ROOT / "scripts/muziek-cache"
MODEL = "music_v1"
PAUZE = 0.35
STAART = 2.0

PROMPTS = {
    "1": "Uplifting, positive instrumental background music for a modern real-estate ad about a sustainable circular office building. "
         "Warm organic piano, soft plucked guitar and light percussion, confident and optimistic, steady 100 bpm, clean modern production, "
         "gentle build, no vocals, no lyrics, unobtrusive so a voice-over stays clear.",
    "2": "Uplifting, energetic yet light instrumental background music for a start-up and scale-up office ad. Bright synth plucks, "
         "warm bass, soft claps and airy pads, optimistic and forward-moving, 110 bpm, modern and clean, no vocals, no lyrics, "
         "sits quietly under a voice-over.",
    "3": "Uplifting, calm and confident instrumental background music for an ad aimed at governments and civic organisations about a "
         "sustainable circular office building. Warm strings, soft piano and subtle percussion, hopeful and dignified, 95 bpm, "
         "no vocals, no lyrics, unobtrusive under a voice-over.",
}


def main():
    vo = json.loads((ROOT / "scripts/vo.json").read_text())
    (ROOT / "public/muziek").mkdir(parents=True, exist_ok=True)
    CACHE.mkdir(exist_ok=True)
    for b, prompt in PROMPTS.items():
        uit = ROOT / f"public/muziek/b{b}.mp3"
        meta_pad = CACHE / f"b{b}.meta.json"
        if uit.exists() or meta_pad.exists():
            print(f"b{b}: bestaat al, hergebruikt")
            continue
        langste = max(vo[f"b{b}h{h}"]["duur"] for h in range(1, 6)) + PAUZE + vo[f"b{b}"]["duur"] + STAART
        lengte_ms = int(math.ceil(langste + 1) * 1000)
        body = {"prompt": prompt, "music_length_ms": lengte_ms, "model_id": MODEL, "force_instrumental": True}
        meta = {"model_id": MODEL, "prompt": prompt, "music_length_ms": lengte_ms, "force_instrumental": True, "status": "aangevraagd"}
        meta_pad.write_text(json.dumps(meta, indent=1))  # vóór de aanvraag: nooit blind herhalen
        req = urllib.request.Request("https://api.elevenlabs.io/v1/music?output_format=mp3_44100_128", data=json.dumps(body).encode(),
                                     headers={**sleutel_headers(), "Content-Type": "application/json"})
        with urllib.request.urlopen(req, timeout=600) as r:
            hdr = {k.lower(): v for k, v in r.headers.items()}
            audio = r.read()
        uit.write_bytes(audio)
        meta.update({"status": "klaar", "request_id": hdr.get("request-id"), "song_id": hdr.get("song-id"),
                     "headers": {k: v for k, v in hdr.items() if k in ("request-id", "song-id", "character-cost", "x-character-count")}})
        meta_pad.write_text(json.dumps(meta, indent=1))
        print(f"b{b}: {lengte_ms} ms, request {meta['request_id']}, headers {sorted(hdr)}")


if __name__ == "__main__":
    main()
