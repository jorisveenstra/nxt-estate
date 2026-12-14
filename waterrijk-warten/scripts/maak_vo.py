"""
Voice-overs met ElevenLabs (stem YgjXqgzBJa9op0K278OW "Tijs", model eleven_v4, expliciet in de body).

Body + CTA wordt één keer gegenereerd, elke hook apart; per video: hook + pauze + body/CTA.
Antwoorden (audio + timing + model/voice/request-id, zonder sleutels) in scripts/tts-cache/.
Schrijft public/vo/h<n>.wav en src/timing.json (tijden per weergavewoord, cijfers als cijfers).
Optioneel: NXT_BRIDGE=<map met portal.py> registreert het verbruik per request (record_elevenlabs).
"""
import base64, hashlib, json, os, re, subprocess, sys, urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CACHE = ROOT / "scripts/tts-cache"
VOICE, MODEL, PAUZE = "YgjXqgzBJa9op0K278OW", "eleven_v4", 0.3
S = json.loads((ROOT / "scripts/scripts.json").read_text())
MAP = S["uitspraak"]
BR = None
if os.environ.get("NXT_BRIDGE"):
    sys.path.insert(0, os.environ["NXT_BRIDGE"]); import portal; BR = portal.get(); os.chdir(ROOT)


def kern(w):
    return w.strip(",.?!:;")


def spreek(tekst):
    return " ".join(MAP.get(kern(w), kern(w)) + w[len(w.rstrip(",.?!:;")):] if kern(w) in MAP else w for w in tekst.split())


def tts(tekst, vorige="", volgende=""):
    body = {"text": spreek(tekst), "model_id": MODEL, "language_code": "nl"}
    if vorige: body["previous_text"] = spreek(vorige)
    if volgende: body["next_text"] = spreek(volgende)
    h = hashlib.sha1(json.dumps(body, sort_keys=True).encode()).hexdigest()[:16]
    pad = CACHE / f"{h}.json"
    if not pad.exists():
        req = urllib.request.Request(
            f"https://api.elevenlabs.io/v1/text-to-speech/{VOICE}/with-timestamps?output_format=mp3_44100_128",
            data=json.dumps(body).encode(), headers={"xi-api-key": os.environ.get("ELEVENLABS_API_KEY", "dummy"), "Content-Type": "application/json"})
        with urllib.request.urlopen(req, timeout=300) as r:
            hdr = {k.lower(): v for k, v in r.headers.items()}
            data = json.loads(r.read())
        prov = {"model_id": MODEL, "voice_id": VOICE, "request_id": hdr.get("request-id"),
                "history_item_id": hdr.get("history-item-id"), "character_cost": hdr.get("character-cost"), "text": body["text"]}
        CACHE.mkdir(exist_ok=True)
        pad.write_text(json.dumps({**data, "provenance": prov}))
        print("  gegenereerd:", tekst[:50], "| kosten:", hdr.get("character-cost"))
        if BR and prov["request_id"]:
            print("  usage:", BR.record_elevenlabs("voiceover", MODEL, prov["request_id"],
                  headers={k: v for k, v in hdr.items() if k in ("request-id", "character-cost")}, characters=len(body["text"])))
    data = json.loads(pad.read_text())
    mp3 = CACHE / f"{h}.mp3"
    if not mp3.exists(): mp3.write_bytes(base64.b64decode(data["audio_base64"]))
    return mp3, data["alignment"], tekst


def woorden(al, tekst, offset):
    """Gesproken tekens -> tijden per weergavewoord (cijfers blijven cijfers in beeld)."""
    gw, cur, s = [], "", None
    for ch, cs, ce in zip(al["characters"], al["character_start_times_seconds"], al["character_end_times_seconds"]):
        if ch.isspace():
            if cur: gw.append((s, e)); cur, s = "", None
            continue
        if s is None: s = cs
        cur += ch; e = ce
    if cur: gw.append((s, e))
    uit, i = [], 0
    for w in tekst.split():
        n = len(MAP[kern(w)].split()) if kern(w) in MAP else 1
        uit.append([round(gw[i][0] + offset, 3), round(gw[i + n - 1][1] + offset, 3), w]); i += n
    assert i == len(gw), (i, len(gw))
    return uit


def duur(p):
    return float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(p)], capture_output=True, text=True).stdout)


def main():
    body_tekst = " ".join(S["body"])
    cta = S["cta"]
    bc = body_tekst + " " + cta
    b_mp3, b_al, _ = tts(bc, vorige=S["hooks"][0])
    nb = len(body_tekst.split())
    timing = {}
    (ROOT / "public/vo").mkdir(parents=True, exist_ok=True)
    for n, hook in enumerate(S["hooks"], 1):
        h_mp3, h_al, _ = tts(hook, volgende=body_tekst[:300])
        hd = duur(h_mp3); start = hd + PAUZE
        bw = woorden(b_al, bc, start)
        timing[f"h{n}"] = {"hook": woorden(h_al, hook, 0), "body": bw[:nb], "cta": bw[nb:], "bodyStart": round(start, 3)}
        uit = ROOT / f"public/vo/h{n}.wav"
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(h_mp3), "-i", str(b_mp3), "-filter_complex",
                        f"[0]apad=pad_dur={PAUZE}[a];[a][1]concat=n=2:v=0:a=1,loudnorm=I=-14:TP=-1:LRA=9", "-ar", "48000", str(uit)], check=True)
        timing[f"h{n}"]["duur"] = round(duur(uit), 3)
        print(f"h{n}: hook {hd:.1f}s -> totaal {duur(uit):.1f}s")
    (ROOT / "src/timing.json").write_text(json.dumps(timing, ensure_ascii=False, indent=1))


if __name__ == "__main__":
    main()
