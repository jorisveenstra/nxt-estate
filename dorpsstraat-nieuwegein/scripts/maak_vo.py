"""
Voice-overs met ElevenLabs: stem YgjXqgzBJa9op0K278OW, model eleven_v4 (expliciet, geen fallback).

Per body wordt body + CTA één keer gegenereerd, per hook alleen de hook. Per video: hook + pauze +
body. Woordtiming komt uit /with-timestamps -> scripts/woorden-tts.json.

Authenticatie: de xi-api-key wordt door de cloud-proxy (network secret) toegevoegd, of uit
ELEVENLABS_API_KEY / ~/.elevenlabs gelezen als die lokaal bestaat. Nooit in de repo.
Antwoorden + provenance (model, stem, request-id) worden bewaard in scripts/tts-cache/.
Optioneel: USAGE_HOOK=pad/naar/module met record(category, model, request_id, headers, characters).

Gebruik: python3 scripts/maak_vo.py
"""
import base64, hashlib, json, os, subprocess, sys, threading, urllib.request, urllib.error
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CACHE = ROOT / "scripts/tts-cache"
VOICE = "YgjXqgzBJa9op0K278OW"
MODEL = "eleven_v4"
PAUZE = 0.35
UITSPRAAK = {"A+++": "A plus plus plus", "A++": "A plus plus"}
LOCK = threading.Lock()
VAST = {}


def spreektekst(t):
    for a, b in UITSPRAAK.items():
        t = t.replace(a, b)
    return t


def sleutel():
    if os.environ.get("ELEVENLABS_API_KEY"):
        return os.environ["ELEVENLABS_API_KEY"]
    f = Path.home() / ".elevenlabs"
    if f.exists():
        for regel in f.read_text().splitlines():
            if regel.startswith("ELEVENLABS_API_KEY="):
                return regel.split("=", 1)[1].strip()
    return None  # proxy-geïnjecteerde sleutel


def usage_hook():
    mod = os.environ.get("USAGE_HOOK")
    if not mod:
        return None
    import importlib.util
    spec = importlib.util.spec_from_file_location("usage_hook", mod)
    m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m)
    return m


def vast(h):
    """Hergebruik een bestaande eleven_v4-opname uit de cache (goedgekeurde hook, ongewijzigde tekst)."""
    data = json.loads((CACHE / f"{h}.json").read_text())
    assert data["provenance"]["model_id"] == "eleven_v4" and data["provenance"]["voice_id"] == VOICE
    mp3 = CACHE / f"{h}.mp3"
    if not mp3.exists():
        mp3.write_bytes(base64.b64decode(data["audio_base64"]))
    return mp3, data["alignment"], data["provenance"]


def tts(tekst, vorige="", volgende=""):
    body = {"text": tekst, "model_id": MODEL, "language_code": "nl"}
    if vorige:
        body["previous_text"] = vorige
    if volgende:
        body["next_text"] = volgende
    h = hashlib.sha1(json.dumps({**body, "voice": VOICE}, sort_keys=True).encode()).hexdigest()[:16]
    pad = CACHE / f"{h}.json"
    if not pad.exists():
        pending = CACHE / f"{h}.pending"
        if pending.exists():
            raise SystemExit(f"Onzekere eerdere aanvraag voor {h}; niet blind herhalen")
        headers = {"Content-Type": "application/json"}
        k = sleutel()
        if k:
            headers["xi-api-key"] = k
        req = urllib.request.Request(
            f"https://api.elevenlabs.io/v1/text-to-speech/{VOICE}/with-timestamps?output_format=mp3_44100_128",
            data=json.dumps(body).encode(), headers=headers)
        CACHE.mkdir(exist_ok=True)
        pending.write_text(json.dumps({"model_id": MODEL, "voice_id": VOICE, "text": tekst}))
        try:
            with urllib.request.urlopen(req, timeout=300) as r:
                data = json.loads(r.read()); rh = dict(r.headers.items())
        except urllib.error.HTTPError as e:
            pending.unlink()  # definitieve weigering, niets gefactureerd
            raise SystemExit(f"ElevenLabs weigerde TTS ({e.code}): {e.read(500).decode(errors='replace')}")
        rid = rh.get("request-id") or rh.get("Request-Id")
        data["provenance"] = {"model_id": MODEL, "voice_id": VOICE, "request_id": rid,
                              "history_item_id": rh.get("history-item-id"),
                              "character_cost": rh.get("character-cost"), "characters": len(tekst)}
        pad.write_text(json.dumps(data))
        pending.unlink()
        hook = usage_hook()
        if hook and rid:
            with LOCK:
                print("  usage:", hook.record("voiceover", MODEL, rid, rh, len(tekst)))
        print(f"  gegenereerd ({len(tekst)} tekens, cost={rh.get('character-cost')}): {tekst[:50]}…")
    data = json.loads(pad.read_text())
    assert data["provenance"]["model_id"] == "eleven_v4"
    mp3 = CACHE / f"{h}.mp3"
    if not mp3.exists():
        mp3.write_bytes(base64.b64decode(data["audio_base64"]))
    return mp3, data["alignment"], data["provenance"]


def woorden(al, offset):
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
    return float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(pad)], capture_output=True, text=True).stdout)


def main():
    scripts = json.loads((ROOT / "scripts/scripts.json").read_text())
    (ROOT / "public/vo").mkdir(exist_ok=True, parents=True)
    global VAST
    VAST = scripts.get("_vo_vast", {})
    taken = {}
    with ThreadPoolExecutor(4) as ex:
        for b, d in scripts.items():
            if b.startswith("_"):
                continue
            body_tekst = spreektekst(" ".join(d["zinnen"] + [d["cta"]]))
            taken[(b, 0)] = ex.submit(tts, body_tekst, spreektekst(d["hooks"][0]))
            for h, hook in enumerate(d["hooks"], 1):
                if hook is None:
                    continue  # vervallen variant
                if f"b{b}h{h}" in VAST:
                    taken[(b, h)] = ex.submit(vast, VAST[f"b{b}h{h}"])
                else:
                    taken[(b, h)] = ex.submit(tts, spreektekst(hook), "", body_tekst[:300])
        res = {k: f.result() for k, f in taken.items()}
    alle, prov = {}, {}
    for b, d in scripts.items():
        if b.startswith("_"):
            continue
        body_mp3, body_al, bp = res[(b, 0)]
        # body-audio los: één keer gerenderd per body
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(body_mp3), "-ar", "48000", str(ROOT / f"public/vo/b{b}-body.wav")], check=True)
        alle[f"b{b}body"] = woorden(body_al, 0)
        prov[f"b{b}body"] = bp
        for h in range(1, len(d["hooks"]) + 1):
            if d["hooks"][h - 1] is None:
                continue
            hook_mp3, hook_al, hp = res[(b, h)]
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(hook_mp3), "-af", f"apad=pad_dur={PAUZE}", "-ar", "48000", str(ROOT / f"public/vo/b{b}h{h}-hook.wav")], check=True)
            alle[f"b{b}h{h}"] = woorden(hook_al, 0)
            prov[f"b{b}h{h}"] = hp
            print(f"b{b}h{h}: hook {duur(hook_mp3):.2f}s, body {duur(body_mp3):.2f}s")
    (ROOT / "scripts/woorden-tts.json").write_text(json.dumps(alle, ensure_ascii=False))
    (ROOT / "scripts/vo-provenance.json").write_text(json.dumps(prov, indent=1))


if __name__ == "__main__":
    main()
