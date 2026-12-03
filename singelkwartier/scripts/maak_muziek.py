"""
Eén instrumentale muziekbed via ElevenLabs Music (music_v1, force_instrumental), gedeeld door alle 15 video's.
Richting van de klant: "Kerstachtige uplifting muziek". Wordt in ffmpeg zacht onder de voice-over gemixt.

Gebruik: python3 scripts/maak_muziek.py <lengte_ms>
Resultaat: public/muziek/kerst-uplifting.mp3 + scripts/muziek.json (instellingen, request-id, song-id)
"""
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import el  # noqa: E402

ROOT = el.ROOT
OUT = ROOT / "public/muziek/kerst-uplifting.mp3"
META = ROOT / "scripts/muziek.json"
PROMPT = ("Warm, uplifting Christmas instrumental for a real-estate advert: gentle sleigh bells, glockenspiel and "
          "celesta sparkle over soft piano, light pizzicato strings and a relaxed, hopeful groove around 100 BPM. "
          "Festive, cosy and optimistic, like coming home for the holidays by the sea. Steady energy without big "
          "drops, leaves room for a spoken voice-over. Instrumental only, no vocals, no choir, no lyrics.")


def main():
    lengte = int(sys.argv[1])
    if META.exists():
        print("muziek bestaat al:", json.loads(META.read_text()).get("request_id"))
        return
    pending = ROOT / "scripts/muziek.pending"
    if pending.exists():
        raise SystemExit("Eerdere muziekaanvraag had een onzekere uitkomst; eerst controleren")
    pending.write_text("1")
    body = {"prompt": PROMPT, "music_length_ms": lengte, "model_id": "music_v1", "force_instrumental": True}
    st, hdr, raw = el.request("POST", "/v1/music?output_format=mp3_44100_192", body, timeout=900)
    kh = el.kept_headers(hdr)
    el.log_prov({"kind": "music", "name": OUT.name, "status": st, "model_id": "music_v1",
                 "seconds": lengte / 1000, "headers": kh})
    if st != 200:
        pending.unlink()
        raise SystemExit(f"ElevenLabs Music fout {st}: {raw[:300]!r}")
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_bytes(raw)
    META.write_text(json.dumps({**body, "request_id": kh.get("request-id"), "song_id": kh.get("song-id"),
                                "character_cost": kh.get("character-cost"), "file": str(OUT.relative_to(ROOT))},
                               ensure_ascii=False, indent=1))
    pending.unlink()
    print("muziek klaar", kh)


if __name__ == "__main__":
    main()
