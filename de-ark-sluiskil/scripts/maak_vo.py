"""
Maakt de voice-overs met ElevenLabs (stem YgjXqgzBJa9op0K278OW, model eleven_v4 — verplicht, geen fallback).

Per body wordt body + CTA één keer gegenereerd en per hook alleen de hook; daarna wordt per video
hook + korte pauze + body aan elkaar geplakt. ElevenLabs levert de timing per teken mee, waaruit
scripts/woorden-tts.json (timing per woord) wordt opgebouwd voor scripts/lijn_uit.py.

Antwoorden worden bewaard in scripts/tts-cache/ (<hash>.json + <hash>.meta.json met model, stem,
request-id en character-cost), zodat dezelfde tekst nooit twee keer credits kost.

Sleutel: in de Claude-cloudomgeving injecteert de netwerkproxy de xi-api-key voor api.elevenlabs.io.
Lokaal: ELEVENLABS_API_KEY in ~/.elevenlabs (wordt alleen gelezen als het bestand bestaat).

Gebruik: python3 scripts/maak_vo.py
"""
import base64
import concurrent.futures as cf
import hashlib
import json
import subprocess
import urllib.error
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CACHE = ROOT / "scripts/tts-cache"
VOICE = "YgjXqgzBJa9op0K278OW"
MODEL = "eleven_v4"
PAUZE = 0.45  # seconden tussen hook en body

# Uitspraak: wat in beeld staat vs. wat de stem moet zeggen
UITSPRAAK = {
    "289.000 euro": "tweehonderdnegenentachtigduizend euro",
    "A+++": "A plus plus plus",
    "2027": "tweeduizendzevenentwintig",
}


def spreektekst(t):
    for a, b in UITSPRAAK.items():
        t = t.replace(a, b)
    return t


def headers():
    h = {"Content-Type": "application/json"}
    lokaal = Path.home() / ".elevenlabs"
    if lokaal.exists():
        for regel in lokaal.read_text().splitlines():
            if regel.startswith("ELEVENLABS_API_KEY="):
                h["xi-api-key"] = regel.split("=", 1)[1].strip()
    return h


def tts(tekst, vorige="", volgende=""):
    body = {"text": tekst, "model_id": MODEL, "language_code": "nl"}
    if vorige:
        body["previous_text"] = vorige
    if volgende:
        body["next_text"] = volgende
    h = hashlib.sha1(json.dumps({**body, "voice": VOICE}, sort_keys=True).encode()).hexdigest()[:16]
    pad = CACHE / f"{h}.json"
    meta = CACHE / f"{h}.meta.json"
    if (CACHE / f"{h}.onzeker").exists():
        raise SystemExit(f"Onzekere eerdere aanvraag voor {h}; eerst handmatig controleren, niet blind herhalen")
    if not pad.exists():
        CACHE.mkdir(exist_ok=True)
        req = urllib.request.Request(
            f"https://api.elevenlabs.io/v1/text-to-speech/{VOICE}/with-timestamps?output_format=mp3_44100_128",
            data=json.dumps(body).encode(), headers=headers(), method="POST")
        try:
            with urllib.request.urlopen(req, timeout=300) as r:
                raw = r.read()
                hdr = {k.lower(): v for k, v in r.headers.items()}
        except urllib.error.HTTPError as e:
            raise SystemExit(f"ElevenLabs weigerde eleven_v4 ({e.code}): {e.read(600).decode(errors='replace')}")
        except Exception:
            (CACHE / f"{h}.onzeker").write_text(tekst)
            raise
        data = json.loads(raw)
        pad.write_text(json.dumps(data))
        meta.write_text(json.dumps({
            "model_id": MODEL, "voice_id": VOICE, "text": tekst, "characters": len(tekst),
            "request_id": hdr.get("request-id"), "character_cost": hdr.get("character-cost"),
            "history_item_id": hdr.get("history-item-id"),
        }, ensure_ascii=False, indent=1))
        print(f"  gegenereerd ({len(tekst)} tekens, kosten {hdr.get('character-cost')}): {tekst[:60]}…")
    data = json.loads(pad.read_text())
    mp3 = CACHE / f"{h}.mp3"
    if not mp3.exists():
        mp3.write_bytes(base64.b64decode(data["audio_base64"]))
    return mp3, data["alignment"]


def woorden(al, offset):
    """Tekens met tijden -> [[start, eind, woord], ...]"""
    uit, cur, s, e = [], "", None, None
    for ch, cs, ce in zip(al["characters"], al["character_start_times_seconds"], al["character_end_times_seconds"]):
        if ch.isspace():
            if cur:
                uit.append([round(s + offset, 3), round(e + offset, 3), cur])
            cur, s = "", None
            continue
        if s is None:
            s = cs
        cur += ch
        e = ce
    if cur:
        uit.append([round(s + offset, 3), round(e + offset, 3), cur])
    return uit


def duur(pad):
    return float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(pad)],
                                capture_output=True, text=True).stdout)


def main():
    scripts = json.loads((ROOT / "scripts/scripts.json").read_text())
    (ROOT / "public/vo").mkdir(exist_ok=True)
    taken = {}
    with cf.ThreadPoolExecutor(4) as ex:
        for b, data in scripts.items():
            body_tekst = spreektekst(" ".join(z for _, z in data["zinnen"]))
            taken[(b, 0)] = ex.submit(tts, body_tekst, spreektekst(data["hooks"][0]))
            for h, hook in enumerate(data["hooks"], start=1):
                taken[(b, h)] = ex.submit(tts, spreektekst(hook), "", body_tekst[:300])
        res = {k: f.result() for k, f in taken.items()}
    alle = {}
    for b, data in scripts.items():
        body_mp3, body_al = res[(b, 0)]
        for h in range(1, len(data["hooks"]) + 1):
            key = f"{b}h{h}"
            hook_mp3, hook_al = res[(b, h)]
            hd = duur(hook_mp3)
            alle[key] = woorden(hook_al, 0) + woorden(body_al, hd + PAUZE)
            uit = ROOT / f"public/vo/{key}.wav"
            subprocess.run(
                ["ffmpeg", "-v", "error", "-y", "-i", str(hook_mp3), "-i", str(body_mp3), "-filter_complex",
                 f"[0]apad=pad_dur={PAUZE}[a];[a][1]concat=n=2:v=0:a=1,loudnorm=I=-15:TP=-1.5:LRA=9", "-ar", "48000", str(uit)],
                check=True)
            print(f"{key}: hook {hd:.1f}s + body {duur(body_mp3):.1f}s -> {duur(uit):.1f}s")
    (ROOT / "scripts/woorden-tts.json").write_text(json.dumps(alle, ensure_ascii=False))


if __name__ == "__main__":
    main()
