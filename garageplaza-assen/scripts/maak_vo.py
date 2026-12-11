"""
Maakt de voice-overs met ElevenLabs (stem YgjXqgzBJa9op0K278OW, model eleven_v4, expliciet meegegeven).

Per body wordt body + CTA één keer ingesproken en per hook alleen de hook. Uitvoer:
  public/vo/<b>-body.wav, public/vo/<b>h<n>-hook.wav (hook + korte pauze, afgerond op hele frames)
  src/timing.json   begin/eind per woord en zin, relatief aan het begin van hook resp. body
  scripts/vo-herkomst.json   model_id, voice_id, request-id's per opname (geen sleutels)

Antwoorden worden bewaard in scripts/tts-cache/, zodat dezelfde tekst nooit twee keer credits kost.
Sleutel: ELEVENLABS_API_KEY in ~/.elevenlabs, of (cloud) een netwerk-secret dat de proxy zelf toevoegt.
Optioneel: NXT_USAGE_HOOK=module:functie om het verbruik per aanvraag te melden (portal-bridge).

Gebruik: python3 scripts/maak_vo.py
"""
import base64, difflib, hashlib, importlib, json, os, re, subprocess, sys, urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CACHE = ROOT / "scripts/tts-cache"
VOICE = "YgjXqgzBJa9op0K278OW"
MODEL = "eleven_v4"
FPS = 30
PAUZE = 0.40  # seconden tussen hook en body

# Wat in beeld staat -> wat de stem moet zeggen
UITSPRAAK = [
    ("2,94 meter", "twee meter vierennegentig"),
    ("39.950", "negenendertigduizend negenhonderdvijftig"),
    ("23.500", "drieëntwintigduizend vijfhonderd"),
    ("2.000", "tweeduizend"),
    ("16,5", "zestien komma vijf"),
    ("24/7", "vierentwintig zeven"),
    ("van 21 ", "van eenentwintig "),
    ("van 24 ", "van vierentwintig "),
    ("tot 24 ", "tot vierentwintig "),
    ("van 18 ", "van achttien "),
    ("25 euro", "vijfentwintig euro"),
    (", 18 of 21 ", ", achttien of eenentwintig "),
    ("tot 21 ", "tot eenentwintig "),
]


def spreektekst(t):
    for a, b in UITSPRAAK:
        t = t.replace(a, b)
    assert not re.search(r"\d", t), t
    return t


def sleutel():
    p = Path.home() / ".elevenlabs"
    if p.exists():
        for regel in p.read_text().splitlines():
            if regel.startswith("ELEVENLABS_API_KEY="):
                return regel.split("=", 1)[1].strip()
    return None  # cloud: de proxy voegt xi-api-key toe


def meld(tekst, rid, headers):
    hook = os.environ.get("NXT_USAGE_HOOK")
    if hook:
        mod, fn = hook.split(":")
        getattr(importlib.import_module(mod), fn)("voiceover", MODEL, rid, headers, len(tekst))


HERKOMST = {}


def tts(naam, tekst, vorige="", volgende=""):
    body = {"text": tekst, "model_id": MODEL, "language_code": "nl"}
    if vorige:
        body["previous_text"] = vorige
    if volgende:
        body["next_text"] = volgende
    h = hashlib.sha1(json.dumps(body, sort_keys=True).encode()).hexdigest()[:16]
    pad = CACHE / f"{h}.json"
    if not pad.exists():
        headers = {"Content-Type": "application/json"}
        if sleutel():
            headers["xi-api-key"] = sleutel()
        req = urllib.request.Request(
            f"https://api.elevenlabs.io/v1/text-to-speech/{VOICE}/with-timestamps?output_format=mp3_44100_128",
            data=json.dumps(body).encode(), headers=headers)
        with urllib.request.urlopen(req, timeout=300) as r:
            hd = {k.lower(): v for k, v in r.headers.items()}
            data = json.loads(r.read())
        data["_meta"] = {"model_id": MODEL, "voice_id": VOICE, "request_id": hd.get("request-id"),
                         "history_item_id": hd.get("history-item-id"), "character_cost": hd.get("character-cost"),
                         "characters": len(tekst)}
        CACHE.mkdir(exist_ok=True)
        pad.write_text(json.dumps(data))
        print(f"  gegenereerd ({len(tekst)} tekens, kosten {hd.get('character-cost')}): {tekst[:60]}…")
        if hd.get("request-id"):
            meld(tekst, hd["request-id"], {k: v for k, v in hd.items() if k in ("request-id", "character-cost")})
    data = json.loads(pad.read_text())
    HERKOMST[naam] = {**data.get("_meta", {}), "cache": h, "tekst": tekst}
    mp3 = CACHE / f"{h}.mp3"
    if not mp3.exists():
        mp3.write_bytes(base64.b64decode(data["audio_base64"]))
    return mp3, data["alignment"]


def norm(w):
    return re.sub(r"[^a-z0-9à-ÿ]", "", w.lower())


def zin_woorden(al, a, b):
    """Tekens a..b van de spreektekst -> [[start, eind, woord], ...]"""
    uit, cur, s, e = [], "", None, None
    for ch, cs, ce in zip(al["characters"][a:b], al["character_start_times_seconds"][a:b], al["character_end_times_seconds"][a:b]):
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


def lijn_uit(beeld, gesproken):
    """Beeldtekst over de gesproken woorden leggen; cijfers krijgen de tijd van hun uitgeschreven vorm."""
    bw = beeld.split()
    sm = difflib.SequenceMatcher(None, [norm(w) for w in bw], [norm(g[2]) for g in gesproken], autojunk=False)
    tijd = [None] * len(bw)
    for blk in sm.get_matching_blocks():
        for k in range(blk.size):
            tijd[blk.a + k] = gesproken[blk.b + k][:2]
    i = 0
    while i < len(bw):
        if tijd[i] is None:
            j = i
            while j < len(bw) and tijd[j] is None:
                j += 1
            t0 = tijd[i - 1][1] if i > 0 else gesproken[0][0]
            t1 = tijd[j][0] if j < len(bw) else gesproken[-1][1]
            stap = (t1 - t0) / (j - i)
            for k in range(i, j):
                tijd[k] = [t0 + stap * (k - i), t0 + stap * (k - i + 1)]
            i = j
        else:
            i += 1
    return [{"t": w, "s": round(t[0], 3), "e": round(t[1], 3)} for w, t in zip(bw, tijd)]


def scenes(zinnen, al):
    """zinnen: [(id, beeldtekst)], in één opname ingesproken met spaties ertussen."""
    uit, pos = [], 0
    assert "".join(al["characters"]) == " ".join(spreektekst(z) for _, z in zinnen), "alignment wijkt af van de tekst"
    for sid, z in zinnen:
        n = len(spreektekst(z))
        w = lijn_uit(z, zin_woorden(al, pos, pos + n))
        uit.append({"id": sid, "start": w[0]["s"], "end": w[-1]["e"], "words": w})
        pos += n + 1
    return uit


def duur(pad):
    return float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(pad)], capture_output=True, text=True).stdout)


def wav(mp3, uit, lengte):
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(mp3), "-af",
                    f"loudnorm=I=-15:TP=-1.5:LRA=9,apad=whole_dur={lengte:.4f}", "-t", f"{lengte:.4f}", "-ar", "48000", "-ac", "2", str(uit)], check=True)


def frames(sec):
    return int(-(-sec * FPS // 1))


def main():
    scripts = json.loads((ROOT / "scripts/scripts.json").read_text())
    timing = {}
    (ROOT / "public/vo").mkdir(parents=True, exist_ok=True)
    for b, data in scripts.items():
        zinnen = [tuple(z) for z in data["zinnen"]]
        body_tekst = " ".join(spreektekst(z) for _, z in zinnen)
        mp3, al = tts(f"{b}-body", body_tekst, vorige=spreektekst(data["hooks"][0]))
        f = frames(duur(mp3) + 0.9)  # uitloop na de CTA
        wav(mp3, ROOT / f"public/vo/{b}-body.wav", f / FPS)
        timing[f"{b}-body"] = {"frames": f, "scenes": scenes(zinnen, al)}
        for h, hook in enumerate(data["hooks"], start=1):
            mp3, al = tts(f"{b}h{h}-hook", spreektekst(hook), volgende=body_tekst[:300])
            f = frames(duur(mp3) + PAUZE)
            wav(mp3, ROOT / f"public/vo/{b}h{h}-hook.wav", f / FPS)
            timing[f"{b}h{h}-hook"] = {"frames": f, "scenes": scenes([("hook", hook)], al)}
            print(f"{b}h{h}: hook {f / FPS:.2f}s + body {timing[f'{b}-body']['frames'] / FPS:.2f}s")
    (ROOT / "src/timing.json").write_text(json.dumps(timing, ensure_ascii=False, indent=1))
    (ROOT / "scripts/vo-herkomst.json").write_text(json.dumps(HERKOMST, ensure_ascii=False, indent=1))


if __name__ == "__main__":
    main()
