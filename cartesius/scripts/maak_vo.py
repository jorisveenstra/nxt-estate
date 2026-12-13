"""
Voice-overs voor Cartesius / Loma Linda met ElevenLabs (stem YgjXqgzBJa9op0K278OW, model eleven_v4).

Body + CTA wordt één keer gegenereerd, elke hook apart; per video: hook + pauze + body.
Timing per teken -> scripts/woorden-tts.json. Antwoorden + provenance (model_id, voice_id,
request-id, character-cost) in scripts/tts-cache/ zodat dezelfde tekst nooit twee keer credits kost.
De sleutel wordt door de proxy geïnjecteerd (of ELEVENLABS_API_KEY in ~/.elevenlabs).
Optioneel: NXT_BRIDGE_DIR wijst naar de map met portal.py om elk request te registreren.
"""
import base64, hashlib, json, os, subprocess, sys, urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CACHE = ROOT / "scripts/tts-cache"
VOICE = "YgjXqgzBJa9op0K278OW"
MODEL = "eleven_v4"
PAUZE = 0.35


def sleutel():
    f = Path.home() / ".elevenlabs"
    if f.exists():
        for r in f.read_text().splitlines():
            if r.startswith("ELEVENLABS_API_KEY="):
                return r.split("=", 1)[1].strip()
    return "proxy-injected"


BRIDGE = None
if os.environ.get("NXT_BRIDGE_DIR"):
    sys.path.insert(0, os.environ["NXT_BRIDGE_DIR"])
    cwd = os.getcwd()
    from portal import bridge
    BRIDGE = bridge()
    os.chdir(cwd)


def tts(tekst, vorige="", volgende=""):
    body = {"text": tekst, "model_id": MODEL, "language_code": "nl"}
    if vorige: body["previous_text"] = vorige
    if volgende: body["next_text"] = volgende
    h = hashlib.sha1(json.dumps(body, sort_keys=True).encode()).hexdigest()[:16]
    pad = CACHE / f"{h}.json"
    if not pad.exists():
        req = urllib.request.Request(
            f"https://api.elevenlabs.io/v1/text-to-speech/{VOICE}/with-timestamps?output_format=mp3_44100_128",
            data=json.dumps(body).encode(), headers={"xi-api-key": sleutel(), "Content-Type": "application/json"})
        with urllib.request.urlopen(req, timeout=300) as r:
            headers = dict(r.headers.items()); data = json.loads(r.read())
        CACHE.mkdir(exist_ok=True)
        hl = {k.lower(): v for k, v in headers.items()}
        data["provenance"] = {"model_id": MODEL, "voice_id": VOICE, "request_id": hl.get("request-id"),
                              "history_item_id": hl.get("history-item-id"), "character_cost": hl.get("character-cost"),
                              "text": tekst}
        pad.write_text(json.dumps(data))
        print(f"  gegenereerd ({len(tekst)} tekens, cost={hl.get('character-cost')}): {tekst[:60]}…")
        if BRIDGE and hl.get("request-id"):
            BRIDGE.record_elevenlabs("voiceover", MODEL, hl["request-id"], headers=headers, characters=len(tekst))
    data = json.loads(pad.read_text())
    mp3 = CACHE / f"{h}.mp3"
    if not mp3.exists(): mp3.write_bytes(base64.b64decode(data["audio_base64"]))
    return mp3, data["alignment"]


def woorden(al, offset):
    uit, cur, s, e = [], "", None, None
    for ch, cs, ce in zip(al["characters"], al["character_start_times_seconds"], al["character_end_times_seconds"]):
        if ch.isspace():
            if cur: uit.append([round(s + offset, 3), round(e + offset, 3), cur])
            cur, s = "", None; continue
        if s is None: s = cs
        cur += ch; e = ce
    if cur: uit.append([round(s + offset, 3), round(e + offset, 3), cur])
    return uit


def duur(p):
    return float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(p)], capture_output=True, text=True).stdout)


def main():
    d = json.loads((ROOT / "scripts/scripts.json").read_text())
    body_tekst = " ".join(z for _, z in d["zinnen"])
    body_mp3, body_al = tts(body_tekst, vorige=d["hooks"][0])
    (ROOT / "public/vo").mkdir(parents=True, exist_ok=True)
    alle = {}
    for i, hook in enumerate(d["hooks"], start=1):
        hook_mp3, hook_al = tts(hook, volgende=body_tekst[:300])
        hd = duur(hook_mp3)
        alle[f"h{i}"] = {"hookEnd": round(hd, 3), "bodyStart": round(hd + PAUZE, 3),
                         "woorden": woorden(hook_al, 0) + woorden(body_al, hd + PAUZE)}
        uit = ROOT / f"public/vo/h{i}.wav"
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(hook_mp3), "-i", str(body_mp3), "-filter_complex",
                        f"[0]apad=pad_dur={PAUZE}[a];[a][1]concat=n=2:v=0:a=1,loudnorm=I=-14:TP=-1:LRA=9", "-ar", "48000", str(uit)], check=True)
        alle[f"h{i}"]["duur"] = round(duur(uit), 3)
        print(f"h{i}: hook {hd:.2f}s + body {duur(body_mp3):.2f}s -> {duur(uit):.2f}s")
    (ROOT / "scripts/woorden-tts.json").write_text(json.dumps(alle, ensure_ascii=False))


if __name__ == "__main__":
    main()
