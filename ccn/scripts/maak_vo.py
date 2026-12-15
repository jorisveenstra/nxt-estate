"""
Maakt de voice-overs voor CCN met ElevenLabs (stem YgjXqgzBJa9op0K278OW, model eleven_v4, expliciet).

Per body wordt body + CTA één keer gegenereerd en per hook alleen de hook. De video's worden later
als [hook-segment][body-segment] aan elkaar gezet, dus de voice-over hoeft hier niet geplakt te worden.

Elke respons komt in scripts/tts-cache/<hash>.json (audio + timing per teken) met daarnaast
<hash>.meta.json (model_id, voice_id, request-id, character-cost; geen sleutels). Een bestaande cache
wordt nooit opnieuw aangevraagd, zodat dezelfde tekst nooit twee keer credits kost. Een mislukte of
onzekere aanvraag wordt NIET automatisch herhaald.

Authenticatie: in de Claude-cloudomgeving voegt de netwerkproxy de xi-api-key toe voor
api.elevenlabs.io. Lokaal kan ELEVENLABS_API_KEY in ~/.elevenlabs staan.

Gebruik: python3 scripts/maak_vo.py
"""
import base64
import concurrent.futures as cf
import hashlib
import json
import subprocess
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CACHE = ROOT / "scripts/tts-cache"
VOICE = "YgjXqgzBJa9op0K278OW"
MODEL = "eleven_v4"

# Uitspraak, met behoud van het aantal woorden (ondertitels tonen de schrijfwijze)
UITSPRAAK = {"A++": "A-plus-plus", "A50": "A-vijftig"}


def spreektekst(t):
    for a, b in UITSPRAAK.items():
        t = t.replace(a, b)
    return t


def sleutel_headers():
    pad = Path.home() / ".elevenlabs"
    if pad.exists():
        for regel in pad.read_text().splitlines():
            if regel.startswith("ELEVENLABS_API_KEY="):
                return {"xi-api-key": regel.split("=", 1)[1].strip()}
    return {}  # cloud: proxy voegt de sleutel toe


def cache_key(body):
    return hashlib.sha1(json.dumps({**body, "voice": VOICE}, sort_keys=True).encode()).hexdigest()[:16]


def tts(tekst, vorige="", volgende=""):
    body = {"text": tekst, "model_id": MODEL, "language_code": "nl"}
    if vorige:
        body["previous_text"] = vorige
    if volgende:
        body["next_text"] = volgende
    h = cache_key(body)
    pad = CACHE / f"{h}.json"
    if not pad.exists():
        req = urllib.request.Request(
            f"https://api.elevenlabs.io/v1/text-to-speech/{VOICE}/with-timestamps?output_format=mp3_44100_128",
            data=json.dumps(body).encode(),
            headers={**sleutel_headers(), "Content-Type": "application/json"},
        )
        with urllib.request.urlopen(req, timeout=300) as r:
            hdr = {k.lower(): v for k, v in r.headers.items()}
            data = json.loads(r.read())
        meta = {
            "model_id": MODEL, "voice_id": VOICE, "text": tekst, "characters": len(tekst),
            "request_id": hdr.get("request-id"), "history_item_id": hdr.get("history-item-id"),
            "character_cost": hdr.get("character-cost"),
            "headers": {k: hdr[k] for k in ("request-id", "character-cost", "history-item-id") if k in hdr},
        }
        CACHE.mkdir(exist_ok=True)
        (CACHE / f"{h}.meta.json").write_text(json.dumps(meta, ensure_ascii=False, indent=1))
        pad.write_text(json.dumps(data))
        print(f"  gegenereerd ({len(tekst)} tekens, cost {meta['character_cost']}): {tekst[:50]}…", flush=True)
    data = json.loads(pad.read_text())
    mp3 = CACHE / f"{h}.mp3"
    if not mp3.exists():
        mp3.write_bytes(base64.b64decode(data["audio_base64"]))
    return h, mp3, data["alignment"]


def woorden(al):
    """Tekens met tijden -> [[start, eind, woord], ...]"""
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
    taken = {}
    for b, d in scripts.items():
        body_tekst = spreektekst(" ".join(d["zinnen"] + d["cta"]))
        taken[f"b{b}"] = (body_tekst, spreektekst(d["hooks"][0]), "")
        for h, hook in enumerate(d["hooks"], start=1):
            taken[f"b{b}h{h}"] = (spreektekst(hook), "", body_tekst[:300])
    resultaten, fouten = {}, {}
    with cf.ThreadPoolExecutor(6) as pool:
        futs = {pool.submit(tts, *args): key for key, args in taken.items()}
        for f in cf.as_completed(futs):
            key = futs[f]
            try:
                resultaten[key] = f.result()
            except Exception as e:  # niet automatisch herhalen
                fouten[key] = f"{type(e).__name__}: {getattr(e, 'code', '')}"
    if fouten:
        print("FOUTEN:", fouten)
        raise SystemExit(2)
    (ROOT / "public/vo").mkdir(parents=True, exist_ok=True)
    index = {}
    for key, (h, mp3, al) in sorted(resultaten.items()):
        wav = ROOT / f"public/vo/{key}.wav"
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(mp3), "-af", "loudnorm=I=-15:TP=-1.5:LRA=9", "-ar", "48000", "-ac", "2", str(wav)], check=True)
        index[key] = {"cache": h, "duur": round(duur(wav), 3), "woorden": woorden(al)}
        print(f"{key}: {index[key]['duur']:.2f}s")
    (ROOT / "scripts/vo.json").write_text(json.dumps(index, ensure_ascii=False))


if __name__ == "__main__":
    main()
