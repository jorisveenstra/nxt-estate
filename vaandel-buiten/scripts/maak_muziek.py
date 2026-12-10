#!/usr/bin/env python3
"""
Maakt één instrumentale muziekstem met ElevenLabs Music (music_v1) voor alle video's: public/muziek/bed.mp3.
De stem wordt hergebruikt voor alle varianten en revisies; bestaat hij al, dan wordt er niets gegenereerd.
Instellingen, request-id en song-id staan in public/muziek/bed.meta.json (zonder sleutels).
"""
import json, sys, urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
UIT = ROOT / "public/muziek/bed.mp3"
META = ROOT / "public/muziek/bed.meta.json"
INSTELLINGEN = {
    "model_id": "music_v1",
    "force_instrumental": True,
    "music_length_ms": 72000,
    "prompt": ("Uplifting, warm and optimistic instrumental background music for a Dutch new-build homes ad in a "
               "green village neighbourhood. Light acoustic guitar picking, soft piano, gentle claps and a relaxed "
               "organic beat, around 105 BPM, major key, hopeful and friendly, steady energy without big drops, "
               "leaves room for a voice-over. Instrumental only, no vocals, no lyrics."),
}


def headers():
    h = {"Content-Type": "application/json"}
    p = Path.home() / ".elevenlabs"
    if p.exists():
        for regel in p.read_text().splitlines():
            if regel.startswith("ELEVENLABS_API_KEY="):
                h["xi-api-key"] = regel.split("=", 1)[1].strip()
    return h


def main():
    if UIT.exists():
        print("bed.mp3 bestaat al; niets gegenereerd")
        return
    UIT.parent.mkdir(parents=True, exist_ok=True)
    req = urllib.request.Request("https://api.elevenlabs.io/v1/music?output_format=mp3_44100_128",
                                 data=json.dumps(INSTELLINGEN).encode(), headers=headers())
    try:
        with urllib.request.urlopen(req, timeout=600) as r:
            hdr = {k.lower(): v for k, v in r.headers.items()}
            audio = r.read()
    except urllib.error.HTTPError as e:
        sys.exit(f"ElevenLabs Music fout {e.code}: {e.read(400).decode(errors='replace')}")
    UIT.write_bytes(audio)
    META.write_text(json.dumps({**INSTELLINGEN, "request_id": hdr.get("request-id"), "song_id": hdr.get("song-id"),
                                "character_cost": hdr.get("character-cost")}, ensure_ascii=False, indent=1))
    print("muziek gegenereerd", len(audio), "bytes", {k: v for k, v in hdr.items() if k in ("request-id", "song-id", "character-cost", "content-type")})


if __name__ == "__main__":
    main()
