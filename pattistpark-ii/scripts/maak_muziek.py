"""
Maakt één instrumentale kerstmuziekbed via ElevenLabs Music (model_id "music_v1", force_instrumental),
die voor alle 15 varianten wordt hergebruikt (per video ingekort met een korte fade-out en
onder de voice-over gemixt met ducking in scripts/render.py).

Herkomst (prompt, lengte, request-id, song-id, character-cost) staat in public/muziek/kerst.meta.json.
Een aanvraag met onzekere afloop wordt niet automatisch herhaald.

Gebruik: python3 scripts/maak_muziek.py <lengte_ms>
"""
import json
import sys
import urllib.error
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
UIT = ROOT / "public/muziek"
PROMPT = ("Kerstvibes: warm, uplifting and festive instrumental Christmas background music for a real-estate "
          "invitation video. Gentle sleigh bells, celesta and glockenspiel, soft pizzicato strings, warm piano "
          "and light brushed percussion, cozy and joyful, steady medium tempo around 100 BPM, bright major key. "
          "Instrumental only, no vocals, no choir, no lyrics. Even, unobtrusive dynamics so a spoken voice-over "
          "stays clear on top, with a soft ending.")


def main():
    lengte = int(sys.argv[1])
    assert 3000 <= lengte <= 600000
    UIT.mkdir(parents=True, exist_ok=True)
    mp3, meta_pad = UIT / "kerst.mp3", UIT / "kerst.meta.json"
    if mp3.exists():
        print("bestaat al, hergebruikt")
        return
    if meta_pad.exists():
        raise SystemExit("eerdere aanvraag met onzekere afloop; niet blind herhalen")
    body = {"prompt": PROMPT, "music_length_ms": lengte, "model_id": "music_v1", "force_instrumental": True}
    meta = {"model_id": "music_v1", "prompt": PROMPT, "music_length_ms": lengte, "force_instrumental": True,
            "status": "verstuurd"}
    meta_pad.write_text(json.dumps(meta, indent=1))
    req = urllib.request.Request("https://api.elevenlabs.io/v1/music?output_format=mp3_44100_192",
                                 data=json.dumps(body).encode(), headers={"Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(req, timeout=600) as r:
            data = r.read()
            h = {k.lower(): v for k, v in r.headers.items()}
    except urllib.error.HTTPError as e:
        detail = e.read(2000).decode(errors="replace")
        meta.update(status=f"http {e.code}", fout=detail[:500], request_id=e.headers.get("request-id"))
        meta_pad.write_text(json.dumps(meta, indent=1))
        raise SystemExit(f"ElevenLabs Music weigerde ({e.code}): {detail[:300]}")
    mp3.write_bytes(data)
    meta.update(status="ok", request_id=h.get("request-id"), song_id=h.get("song-id"),
                character_cost=h.get("character-cost"),
                headers_bekend=sorted(k for k in h if k in ("request-id", "song-id", "character-cost", "content-type")))
    meta_pad.write_text(json.dumps(meta, indent=1))
    print(json.dumps({k: v for k, v in meta.items() if k != "prompt"}))


if __name__ == "__main__":
    main()
