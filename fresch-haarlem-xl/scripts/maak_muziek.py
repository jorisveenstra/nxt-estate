"""
Eén instrumentale muziekbed via ElevenLabs Music (model_id="music_v1", force_instrumental),
lengte = langste tijdlijn van de batch. Wordt hergebruikt voor alle 15 varianten (ingekort + fade).
Resultaat: public/muziek/muziek.mp3 + public/muziek/provenance.json. Herhaalt nooit een onzeker verzoek.
"""
import json, os, sys, urllib.request, urllib.error
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
UIT = ROOT / "public/muziek"
PROMPT = ("Uplifting, positive and modern instrumental background music for a Dutch commercial real estate ad: "
          "warm plucked guitar and piano, light claps, soft synth pads and a steady driving beat around 110 BPM, "
          "confident and optimistic, clean mix that sits well under a voice-over, consistent energy, "
          "no vocals, no lyrics, natural ending.")


def main():
    t = json.loads((ROOT / "src/timing.json").read_text())
    lengte = max(b["frames"] + max(h["frames"] for h in b["hooks"]) for b in t["bodies"].values()) / t["fps"]
    ms = int(min(600000, max(3000, (lengte + 2) * 1000)))
    UIT.mkdir(parents=True, exist_ok=True)
    mp3, lock = UIT / "muziek.mp3", UIT / "muziek.pending"
    if mp3.exists():
        print("bestaat al; hergebruik"); return
    if lock.exists():
        raise SystemExit("Onzeker eerder muziekverzoek: niet blind herhalen.")
    body = {"prompt": PROMPT, "music_length_ms": ms, "model_id": "music_v1", "force_instrumental": True}
    lock.write_text("pending")
    req = urllib.request.Request("https://api.elevenlabs.io/v1/music?output_format=mp3_44100_192",
                                 data=json.dumps(body).encode(), headers={"Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(req, timeout=900) as r:
            audio = r.read()
            hdr = {k.lower(): v for k, v in r.headers.items()}
    except urllib.error.HTTPError as e:
        lock.unlink()
        raise SystemExit(f"ElevenLabs Music weigerde ({e.code}): {e.read(500).decode(errors='replace')}")
    mp3.write_bytes(audio)
    rid = hdr.get("request-id") or hdr.get("x-request-id")
    prov = {"model_id": "music_v1", "request_id": rid, "song_id": hdr.get("song-id"), "character_cost": hdr.get("character-cost"),
            "music_length_ms": ms, "force_instrumental": True, "prompt": PROMPT,
            "headers_seen": sorted(k for k in hdr if k not in ("set-cookie",))}
    (UIT / "provenance.json").write_text(json.dumps(prov, indent=1))
    lock.unlink()
    print(json.dumps({k: v for k, v in prov.items() if k != "prompt"}))
    if os.environ.get("PORTAL_BRIDGE_PY") and rid:
        sys.path.insert(0, str(Path(os.environ["PORTAL_BRIDGE_PY"]).parent))
        b = __import__(Path(os.environ["PORTAL_BRIDGE_PY"]).stem).tracked()
        print("usage:", b.record_elevenlabs("music", "music_v1", rid,
              headers={k: v for k, v in hdr.items() if k in ("request-id", "character-cost")}, seconds=ms / 1000))


if __name__ == "__main__":
    main()
