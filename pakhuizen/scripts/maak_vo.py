"""
Voice-overs voor De Pakhuizen via ElevenLabs: stem YgjXqgzBJa9op0K278OW (Tijs), model eleven_v4 (verplicht).

Per body wordt body + CTA één keer gegenereerd en elke hook apart (3 bodies + 15 hooks).
ElevenLabs levert timing per teken; daaruit komt scripts/woorden-tts.json (woord-timing, met
zin-index) voor ondertitels en sceneplanning. Antwoorden staan in scripts/tts-cache/ zodat dezelfde
tekst nooit twee keer credits kost. Herkomst (model, stem, request-id) staat in
scripts/vo-provenance.json.

Authenticatie: in de cloud zet de proxy de ElevenLabs-sleutel (xi-api-key) op de request.
Lokaal: ELEVENLABS_API_KEY in de omgeving. Sleutels nooit in deze repo.

Gebruik: python3 scripts/maak_vo.py
Optioneel: VO_USAGE_HOOK=pad/naar/module.py met functie report(request_id, headers, characters)
"""
import base64, hashlib, json, os, subprocess, sys, urllib.request, urllib.error
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CACHE = ROOT / "scripts/tts-cache"
VOICE = "YgjXqgzBJa9op0K278OW"
MODEL = "eleven_v4"
UITSPRAAK = {}


def spreektekst(t):
    for a, b in UITSPRAAK.items():
        t = t.replace(a, b)
    return t


def tts(tekst, vorige="", volgende=""):
    body = {"text": tekst, "model_id": MODEL, "language_code": "nl"}
    if vorige:
        body["previous_text"] = vorige
    if volgende:
        body["next_text"] = volgende
    h = hashlib.sha1(json.dumps({**body, "voice": VOICE}, sort_keys=True).encode()).hexdigest()[:16]
    pad = CACHE / f"{h}.json"
    meta = CACHE / f"{h}.meta.json"
    if not pad.exists():
        if meta.exists():
            raise SystemExit(f"Onzekere eerdere aanvraag voor {h}; niet blind herhalen")
        CACHE.mkdir(exist_ok=True)
        meta.write_text(json.dumps({"status": "posting", "model_id": MODEL, "voice_id": VOICE}))
        headers = {"Content-Type": "application/json"}
        if os.environ.get("ELEVENLABS_API_KEY"):
            headers["xi-api-key"] = os.environ["ELEVENLABS_API_KEY"]
        req = urllib.request.Request(
            f"https://api.elevenlabs.io/v1/text-to-speech/{VOICE}/with-timestamps?output_format=mp3_44100_128",
            data=json.dumps(body).encode(), headers=headers)
        try:
            with urllib.request.urlopen(req, timeout=300) as r:
                raw, hdr = r.read(), {k.lower(): v for k, v in r.headers.items()}
        except urllib.error.HTTPError as e:
            meta.unlink()
            raise SystemExit(f"ElevenLabs weigerde TTS ({e.code}): {e.read()[:300].decode(errors='replace')}")
        pad.write_bytes(raw)
        keep = {k: hdr[k] for k in ("request-id", "character-cost", "history-item-id", "x-character-count") if k in hdr}
        meta.write_text(json.dumps({"status": "done", "model_id": MODEL, "voice_id": VOICE, "text": tekst,
                                    "characters": len(tekst), "headers": keep}, ensure_ascii=False))
        print(f"  gegenereerd ({len(tekst)} tekens): {tekst[:60]}…", flush=True)
        hook = os.environ.get("VO_USAGE_HOOK")
        if hook:
            import importlib.util
            spec = importlib.util.spec_from_file_location("usage_hook", hook)
            mod = importlib.util.module_from_spec(spec); spec.loader.exec_module(mod)
            mod.report(keep.get("request-id"), keep, len(tekst))
    data = json.loads(pad.read_text())
    mp3 = CACHE / f"{h}.mp3"
    if not mp3.exists():
        mp3.write_bytes(base64.b64decode(data["audio_base64"]))
    return mp3, data["alignment"], h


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


def duur(pad):
    return float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(pad)],
                                capture_output=True, text=True).stdout)


def main():
    scripts = json.loads((ROOT / "scripts/scripts.json").read_text())
    taken = []
    for b, data in scripts.items():
        zinnen = data["zinnen"] + [data["cta"]]
        body_tekst = spreektekst(" ".join(zinnen))
        taken.append((b, "body", body_tekst, spreektekst(data["hooks"][0]), "", zinnen))
        for h, hook in enumerate(data["hooks"], start=1):
            taken.append((b, f"h{h}", spreektekst(hook), "", body_tekst[:300], [hook]))
    with ThreadPoolExecutor(4) as ex:
        res = list(ex.map(lambda t: tts(t[2], vorige=t[3], volgende=t[4]), taken))
    alle, prov = {}, {}
    (ROOT / "public/vo").mkdir(parents=True, exist_ok=True)
    for (b, deel, tekst, _, _, zinnen), (mp3, al, h) in zip(taken, res):
        w = woorden(al)
        # zin-index per woord (laatste = CTA bij body)
        grenzen, n = [], 0
        for i, z in enumerate(zinnen):
            n += len(z.split()); grenzen.append(n)
        if len(w) != grenzen[-1]:
            raise SystemExit(f"{b}{deel}: {len(w)} woorden in timing, {grenzen[-1]} in tekst")
        for k, item in enumerate(w):
            item.append(next(i for i, g in enumerate(grenzen) if k < g))
        uit = ROOT / f"public/vo/{b}-{deel}.wav"
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(mp3), "-ar", "48000", "-ac", "2", str(uit)], check=True)
        alle[f"{b}-{deel}"] = {"duur": round(duur(uit), 3), "woorden": w}
        meta = json.loads((CACHE / f"{h}.meta.json").read_text())
        prov[f"{b}-{deel}"] = {"model_id": MODEL, "voice_id": VOICE, "cache": h, "headers": meta.get("headers", {}),
                               "sha256": hashlib.sha256(uit.read_bytes()).hexdigest()}
        print(f"{b}-{deel}: {alle[f'{b}-{deel}']['duur']:.2f}s")
    (ROOT / "scripts/woorden-tts.json").write_text(json.dumps(alle, ensure_ascii=False))
    (ROOT / "scripts/vo-provenance.json").write_text(json.dumps(prov, indent=1))


if __name__ == "__main__":
    main()
