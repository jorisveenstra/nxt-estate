"""
Voice-overs voor FRESCH | STOCK Haarlem XL met ElevenLabs Eleven v4 (model_id="eleven_v4" expliciet),
stem YgjXqgzBJa9op0K278OW (vaste Nederlandse huisstem van deze repo).

Per body wordt body + CTA één keer gegenereerd, per hook alleen de hook. ElevenLabs levert de timing
per teken; daaruit volgt de timing per woord. Elk antwoord wordt bewaard in scripts/tts-cache/
(met request-id en model in public/vo/provenance.json), zodat dezelfde tekst nooit twee keer credits kost.

Authenticatie: de cloudomgeving injecteert de ElevenLabs-sleutel op netwerkniveau; lokaal kan
ELEVENLABS_API_KEY (of ~/.elevenlabs) gebruikt worden. Sleutels komen nooit in deze repo.

Gebruik: python3 scripts/maak_vo.py   (optioneel PORTAL_BRIDGE_PY=pad naar een module met tracked())
"""
import base64, hashlib, json, os, subprocess, sys, urllib.request, urllib.error
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CACHE = ROOT / "scripts/tts-cache"
VO = ROOT / "public/vo"
VOICE = "YgjXqgzBJa9op0K278OW"
MODEL = "eleven_v4"
SETTINGS = {"stability": 0.5, "similarity_boost": 0.8}


def sleutel():
    if os.environ.get("ELEVENLABS_API_KEY"):
        return os.environ["ELEVENLABS_API_KEY"]
    p = Path.home() / ".elevenlabs"
    if p.exists():
        for r in p.read_text().splitlines():
            if r.startswith("ELEVENLABS_API_KEY="):
                return r.split("=", 1)[1].strip()
    return None  # cloud: sleutel wordt door de proxy toegevoegd


def bridge():
    mod = os.environ.get("PORTAL_BRIDGE_PY")
    if not mod:
        return None
    sys.path.insert(0, str(Path(mod).parent))
    return __import__(Path(mod).stem).tracked()


def spreek(t, uitspraak):
    for a, b in uitspraak.items():
        t = t.replace(a, b)
    return t


def tts(tekst, b, vorige="", volgende=""):
    body = {"text": tekst, "model_id": MODEL, "language_code": "nl", "voice_settings": SETTINGS}
    if vorige:
        body["previous_text"] = vorige
    if volgende:
        body["next_text"] = volgende
    h = hashlib.sha1(json.dumps({**body, "voice": VOICE}, sort_keys=True).encode()).hexdigest()[:16]
    pad = CACHE / f"{h}.json"
    if not pad.exists():
        CACHE.mkdir(exist_ok=True)
        lock = CACHE / f"{h}.pending"
        if lock.exists():
            raise SystemExit(f"Onzeker eerder verzoek {h}: niet blind herhalen; controleer ElevenLabs-historie.")
        lock.write_text("pending")
        headers = {"Content-Type": "application/json"}
        k = sleutel()
        if k:
            headers["xi-api-key"] = k
        req = urllib.request.Request(
            f"https://api.elevenlabs.io/v1/text-to-speech/{VOICE}/with-timestamps?output_format=mp3_44100_128",
            data=json.dumps(body).encode(), headers=headers)
        try:
            with urllib.request.urlopen(req, timeout=300) as r:
                data = json.loads(r.read())
                hdr = {k.lower(): v for k, v in r.headers.items()}
        except urllib.error.HTTPError as e:
            lock.unlink()  # definitief geweigerd (geen generatie)
            raise SystemExit(f"ElevenLabs weigerde TTS ({e.code}): {e.read(500).decode(errors='replace')}")
        rid = hdr.get("request-id") or hdr.get("x-request-id")
        meta = {"request_id": rid, "model_id": MODEL, "voice_id": VOICE, "characters": len(tekst),
                "character_cost": hdr.get("character-cost"), "history_item_id": hdr.get("history-item-id"),
                "tekst": tekst}
        data["_meta"] = meta
        pad.write_text(json.dumps(data))
        lock.unlink()
        print(f"  gegenereerd ({len(tekst)} tekens, cost={meta['character_cost']}): {tekst[:50]}…", flush=True)
        if b and rid:
            print("  usage:", b.record_elevenlabs("voiceover", MODEL, rid,
                  headers={k: v for k, v in hdr.items() if k in ("request-id", "character-cost")},
                  characters=len(tekst)))
    data = json.loads(pad.read_text())
    mp3 = CACHE / f"{h}.mp3"
    if not mp3.exists():
        mp3.write_bytes(base64.b64decode(data["audio_base64"]))
    return mp3, data["alignment"], data["_meta"]


def woorden(al):
    uit, cur, s, e = [], "", None, None
    for ch, cs, ce in zip(al["characters"], al["character_start_times_seconds"], al["character_end_times_seconds"]):
        if ch.isspace():
            if cur:
                uit.append([round(s, 3), round(e, 3), cur])
            cur, s = "", None
            continue
        if s is None:
            s = cs
        cur += ch
        e = ce
    if cur:
        uit.append([round(s, 3), round(e, 3), cur])
    return uit


def main():
    cfg = json.loads((ROOT / "scripts/scripts.json").read_text())
    up = cfg["uitspraak"]
    b = bridge()
    VO.mkdir(parents=True, exist_ok=True)
    prov, ruw = {}, {}
    for bn, body in cfg["bodies"].items():
        btekst = spreek(" ".join(z["t"] for z in body["zinnen"]), up)
        mp3, al, meta = tts(btekst, b, vorige=spreek(body["hooks"][0]["tekst"], up))
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(mp3), "-ar", "48000", "-ac", "1", str(VO / f"b{bn}_body.wav")], check=True)
        ruw[f"b{bn}"] = woorden(al)
        prov[f"b{bn}_body.wav"] = {k: v for k, v in meta.items() if k != "tekst"} | {"tekst": btekst}
        for hn, hook in enumerate(body["hooks"], 1):
            htekst = spreek(hook["tekst"], up)
            mp3, al, meta = tts(htekst, b, volgende=btekst[:300])
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(mp3), "-ar", "48000", "-ac", "1", str(VO / f"b{bn}h{hn}_hook.wav")], check=True)
            ruw[f"b{bn}h{hn}"] = woorden(al)
            prov[f"b{bn}h{hn}_hook.wav"] = meta
    (VO / "provenance.json").write_text(json.dumps(prov, ensure_ascii=False, indent=1))
    (ROOT / "scripts/woorden-tts.json").write_text(json.dumps(ruw, ensure_ascii=False))
    print("klaar:", len(prov), "stukken")


if __name__ == "__main__":
    main()
