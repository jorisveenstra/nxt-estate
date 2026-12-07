#!/usr/bin/env python3
"""
Maakt de voice-overs met ElevenLabs (stem YgjXqgzBJa9op0K278OW, model eleven_v4) en src/timing.json.

Per body één opname (zinnen + CTA) en per hook één opname; de video's delen dus dezelfde body-opname.
Tijden in timing.json: hook-woorden vanaf 0, body-woorden vanaf het begin van de body.

Authenticatie: sleutel uit ~/.elevenlabs als die bestaat; anders zonder header (cloud-omgeving met
netwerkgeheim dat xi-api-key voor api.elevenlabs.io toevoegt). Zet nooit sleutels in deze repo.
Elke aanvraag bewaart request-id en character-cost in scripts/tts-cache/<hash>.meta.json.
"""
import base64, hashlib, json, re, subprocess, sys, urllib.request, concurrent.futures as cf
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CACHE = ROOT / "scripts/tts-cache"
VOICE = "YgjXqgzBJa9op0K278OW"
MODEL = "eleven_v4"  # verplicht; nooit een ander model als terugval

# Uitspraak per woord: wat in het script staat -> wat de stem zegt
UITSPRAAK = {"1": "één", "III": "drie", "II": "twee", "40": "veertig", "140": "honderdveertig",
             "203": "tweehonderddrie", "2027": "tweeduizend zevenentwintig", "17": "zeventien",
             "17.00": "zeventien", "N194": "N honderdvierennegentig"}


def tokens(tekst):
    """[(scriptwoord, gesproken tekst, aantal gesproken woorden)]"""
    uit = []
    for w in tekst.split():
        m = re.match(r"^(\W*)(.*?)(\W*)$", w)
        kern = m.group(2)
        g = m.group(1) + UITSPRAAK.get(kern, kern) + m.group(3)
        uit.append((w, g, len(g.split())))
    return uit


def spreektekst(tekst):
    return " ".join(g for _, g, _ in tokens(tekst))


def headers():
    h = {"Content-Type": "application/json"}
    p = Path.home() / ".elevenlabs"
    if p.exists():
        for regel in p.read_text().splitlines():
            if regel.startswith("ELEVENLABS_API_KEY="):
                h["xi-api-key"] = regel.split("=", 1)[1].strip()
    return h


def tts(tekst):
    body = {"text": tekst, "model_id": MODEL, "language_code": "nl"}
    h = hashlib.sha1(json.dumps(body, sort_keys=True).encode()).hexdigest()[:16]
    pad, meta = CACHE / f"{h}.json", CACHE / f"{h}.meta.json"
    if not pad.exists():
        req = urllib.request.Request(
            f"https://api.elevenlabs.io/v1/text-to-speech/{VOICE}/with-timestamps?output_format=mp3_44100_128",
            data=json.dumps(body).encode(), headers=headers())
        with urllib.request.urlopen(req, timeout=300) as r:
            hdr = {k.lower(): v for k, v in r.headers.items()}
            data = json.loads(r.read())
        CACHE.mkdir(exist_ok=True)
        pad.write_text(json.dumps(data))
        meta.write_text(json.dumps({
            "model_id": MODEL, "voice_id": VOICE, "tekst": tekst, "tekens": len(tekst),
            "request_id": hdr.get("request-id"), "character_cost": hdr.get("character-cost"),
            "history_item_id": hdr.get("history-item-id")}, ensure_ascii=False, indent=1))
        print(f"  gegenereerd ({len(tekst)} tekens): {tekst[:60]}…")
    data = json.loads(pad.read_text())
    mp3 = CACHE / f"{h}.mp3"
    if not mp3.exists():
        mp3.write_bytes(base64.b64decode(data["audio_base64"]))
    return mp3, data["alignment"]


def gesproken_woorden(al):
    uit, cur, s, e = [], "", None, None
    for ch, cs, ce in zip(al["characters"], al["character_start_times_seconds"], al["character_end_times_seconds"]):
        if ch.isspace():
            if cur:
                uit.append([s, e, cur])
            cur, s = "", None
            continue
        if s is None:
            s = cs
        cur += ch
        e = ce
    if cur:
        uit.append([s, e, cur])
    return uit


def lijn_uit(tekst, al):
    """Scriptwoorden met tijden: [[start, eind, scriptwoord], ...]"""
    gw, toks, uit, i = gesproken_woorden(al), tokens(tekst), [], 0
    if len(gw) != sum(n for _, _, n in toks):
        raise SystemExit(f"Woordtelling klopt niet voor: {tekst[:50]}")
    for w, _, n in toks:
        uit.append([round(gw[i][0], 3), round(gw[i + n - 1][1], 3), w])
        i += n
    return uit


def duur(pad):
    return float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(pad)],
                                capture_output=True, text=True).stdout)


def wav(mp3, uit):
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(mp3), "-af", "loudnorm=I=-16:TP=-1.5:LRA=9",
                    "-ar", "48000", "-ac", "1", str(uit)], check=True)


def main():
    scripts = json.loads((ROOT / "scripts/scripts.json").read_text())
    (ROOT / "public/vo").mkdir(parents=True, exist_ok=True)
    taken = {}
    for b, d in scripts.items():
        taken[(b, 0)] = " ".join(d["zinnen"] + d["cta"])
        for h, hook in enumerate(d["hooks"], 1):
            taken[(b, h)] = hook
    with cf.ThreadPoolExecutor(4) as ex:  # opnames parallel; elke opname schrijft alleen zijn eigen cachebestand
        res = dict(zip(taken, ex.map(lambda t: tts(spreektekst(t)), taken.values())))
    timing = {}
    for b, d in scripts.items():
        mp3, al = res[(b, 0)]
        wav(mp3, ROOT / f"public/vo/b{b}.wav")
        w = lijn_uit(taken[(b, 0)], al)
        zinnen, i = [], 0
        for k, z in enumerate(d["zinnen"] + d["cta"]):
            n = len(z.split())
            soort = "zin" if k < len(d["zinnen"]) else "cta"
            zinnen.append({"soort": soort, "start": w[i][0], "eind": w[i + n - 1][1], "woorden": w[i:i + n]})
            i += n
        hooks = []
        for h, hook in enumerate(d["hooks"], 1):
            mp3h, alh = res[(b, h)]
            wav(mp3h, ROOT / f"public/vo/b{b}h{h}.wav")
            hooks.append({"duur": round(duur(mp3h), 3), "woorden": lijn_uit(hook, alh)})
        timing[b] = {"body": {"duur": round(duur(mp3), 3), "zinnen": zinnen}, "hooks": hooks}
    (ROOT / "src/timing.json").write_text(json.dumps(timing, ensure_ascii=False, indent=1))
    print("src/timing.json geschreven")


if __name__ == "__main__":
    main()
