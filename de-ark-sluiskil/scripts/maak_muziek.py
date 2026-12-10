"""
Eén instrumentale kerstmuziekbed via ElevenLabs Music (music_v1), gedeeld door alle 15 video's
(per video ingekort en uitgefaded in Remotion). Bewaart public/muziek/kerst.mp3 en
public/muziek/kerst.meta.json (instellingen, request-id, song-id, kosten). Geen sleutels.

Wordt nooit opnieuw aangevraagd als kerst.mp3 al bestaat of een eerdere aanvraag onzeker was.
Gebruik: python3 scripts/maak_muziek.py
"""
import json
import urllib.error
import urllib.request
from pathlib import Path

from maak_vo import headers

ROOT = Path(__file__).resolve().parent.parent
UIT = ROOT / "public/muziek"
LENGTE_MS = 76000
PROMPT = (
    "Kerstachtige muziek! Uplifting, warm and positive instrumental Christmas background music for a real-estate "
    "advert about celebrating next Christmas in your own new home. Gentle sleigh bells, celesta and glockenspiel "
    "sparkle, soft pizzicato strings, warm piano and light brushed percussion, festive and hopeful, cosy winter "
    "evening feel, steady 100 BPM. Even dynamics with no big drops, sits quietly under a spoken voice-over. "
    "Instrumental only, no vocals, no choir, no lyrics."
)


def main():
    UIT.mkdir(parents=True, exist_ok=True)
    mp3, meta, onzeker = UIT / "kerst.mp3", UIT / "kerst.meta.json", UIT / "kerst.onzeker"
    if mp3.exists():
        print("bestaat al:", mp3)
        return
    if onzeker.exists():
        raise SystemExit("Eerdere muziekaanvraag onzeker; eerst controleren, niet blind herhalen")
    body = {"prompt": PROMPT, "model_id": "music_v1", "music_length_ms": LENGTE_MS, "force_instrumental": True}
    req = urllib.request.Request("https://api.elevenlabs.io/v1/music?output_format=mp3_44100_192",
                                 data=json.dumps(body).encode(), headers=headers(), method="POST")
    try:
        with urllib.request.urlopen(req, timeout=600) as r:
            audio = r.read()
            hdr = {k.lower(): v for k, v in r.headers.items()}
    except urllib.error.HTTPError as e:
        raise SystemExit(f"ElevenLabs Music weigerde ({e.code}): {e.read(600).decode(errors='replace')}")
    except Exception:
        onzeker.write_text("onzeker")
        raise
    mp3.write_bytes(audio)
    meta.write_text(json.dumps({**body, "request_id": hdr.get("request-id"), "song_id": hdr.get("song-id"),
                                "character_cost": hdr.get("character-cost"),
                                "response_headers": {k: v for k, v in hdr.items() if k not in ("set-cookie",)}},
                               indent=1))
    print("muziek:", len(audio), "bytes; request", hdr.get("request-id"), "kosten", hdr.get("character-cost"))


if __name__ == "__main__":
    main()
