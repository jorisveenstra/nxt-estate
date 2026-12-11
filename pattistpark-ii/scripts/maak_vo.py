"""
Maakt de voice-overs met ElevenLabs: stem YgjXqgzBJa9op0K278OW (Tijs), model_id "eleven_v4" (verplicht,
geen fallback naar een ander model).

Per body wordt body + CTA één keer gegenereerd en per hook alleen de hook. scripts/render.py plakt per
video hook + korte pauze + body aan elkaar. ElevenLabs levert de timing per teken (with-timestamps),
die hier wordt omgezet naar timing per woord in src/vo.json.

Herkomst per aanvraag (model, stem, request-id, character-cost, history-item-id) staat in
scripts/tts-cache/<hash>.meta.json. Een antwoord dat al in de cache staat wordt nooit opnieuw betaald;
een aanvraag met onzekere afloop (time-out) wordt NIET automatisch herhaald.

Authenticatie: in de Claude-cloudomgeving zet de proxy de xi-api-key zelf op api.elevenlabs.io.
Lokaal kan ELEVENLABS_API_KEY in ~/.elevenlabs staan. Zet nooit sleutels in deze repo.

Gebruik: python3 scripts/maak_vo.py
"""
import base64
import hashlib
import json
import subprocess
import sys
import urllib.error
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CACHE = ROOT / "scripts/tts-cache"
VO = ROOT / "public/vo"
VOICE = "YgjXqgzBJa9op0K278OW"
MODEL = "eleven_v4"
SETTINGS = {"stability": 0.5, "similarity_boost": 0.8}


def lokale_sleutel():
    pad = Path.home() / ".elevenlabs"
    if pad.exists():
        for regel in pad.read_text().splitlines():
            if regel.startswith("ELEVENLABS_API_KEY="):
                return regel.split("=", 1)[1].strip()
    return None


def tts(naam, tekst, vorige="", volgende=""):
    body = {"text": tekst, "model_id": MODEL, "language_code": "nl", "voice_settings": SETTINGS}
    if vorige:
        body["previous_text"] = vorige
    if volgende:
        body["next_text"] = volgende
    h = hashlib.sha1(json.dumps({**body, "voice": VOICE}, sort_keys=True).encode()).hexdigest()[:16]
    pad, meta_pad = CACHE / f"{h}.json", CACHE / f"{h}.meta.json"
    if meta_pad.exists() and not pad.exists():
        meta = json.loads(meta_pad.read_text())
        # Revisie: de ruwe cache zit niet in het bronarchief, maar de mp3 en woordtiming (src/vo.json) wel.
        # Een geslaagde, eerder betaalde aanvraag met dezelfde tekst wordt dan hergebruikt, nooit opnieuw betaald.
        if meta.get("status") == "ok" and meta.get("model_id") == MODEL and (VO / f"{naam}.mp3").exists():
            return naam, h, None
        raise SystemExit(f"{naam}: eerdere aanvraag met onzekere afloop ({meta_pad.name}); niet blind herhalen")
    if not pad.exists():
        headers = {"Content-Type": "application/json"}
        sleutel = lokale_sleutel()
        if sleutel:
            headers["xi-api-key"] = sleutel
        req = urllib.request.Request(
            f"https://api.elevenlabs.io/v1/text-to-speech/{VOICE}/with-timestamps?output_format=mp3_44100_128",
            data=json.dumps(body).encode(), headers=headers)
        meta = {"naam": naam, "model_id": MODEL, "voice_id": VOICE, "tekens": len(tekst), "status": "verstuurd"}
        meta_pad.write_text(json.dumps(meta, indent=1))
        try:
            with urllib.request.urlopen(req, timeout=300) as r:
                raw = r.read()
                rh = {k.lower(): v for k, v in r.headers.items()}
        except urllib.error.HTTPError as e:
            detail = e.read(2000).decode(errors="replace")
            meta.update(status=f"http {e.code}", fout=detail[:500],
                        request_id=e.headers.get("request-id"))
            meta_pad.write_text(json.dumps(meta, indent=1))
            raise SystemExit(f"{naam}: ElevenLabs weigerde ({e.code}): {detail[:300]}")
        meta.update(status="ok", request_id=rh.get("request-id"), character_cost=rh.get("character-cost"),
                    history_item_id=rh.get("history-item-id"), model_header=rh.get("x-model-id"))
        pad.write_bytes(raw)
        meta_pad.write_text(json.dumps(meta, indent=1))
        print(f"  {naam}: gegenereerd ({len(tekst)} tekens, kosten {meta['character_cost']})", flush=True)
    data = json.loads(pad.read_text())
    mp3 = VO / f"{naam}.mp3"
    mp3.write_bytes(base64.b64decode(data["audio_base64"]))
    return naam, h, data["alignment"]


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
    return float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0",
                                 str(pad)], capture_output=True, text=True, check=True).stdout)


def main():
    scripts = json.loads((ROOT / "scripts/scripts.json").read_text())
    CACHE.mkdir(exist_ok=True)
    VO.mkdir(parents=True, exist_ok=True)
    taken = []
    for b, d in scripts.items():
        body = " ".join(d["zinnen"] + [d["cta"]])
        taken.append((f"b{b}_body", body, d["hooks"][0], ""))
        for i, hook in enumerate(d["hooks"], start=1):
            taken.append((f"b{b}_h{i}", hook, "", body[:300]))
    with ThreadPoolExecutor(4) as pool:
        resultaten = list(pool.map(lambda t: tts(*t), taken))
    vorige = json.loads((ROOT / "src/vo.json").read_text()) if (ROOT / "src/vo.json").exists() else {}
    uit = {}
    for naam, h, al in resultaten:
        if al is None:
            assert vorige.get(naam, {}).get("cache") == h, f"{naam}: geen woordtiming voor hergebruikte opname"
            uit[naam] = vorige[naam]
            continue
        meta = json.loads((CACHE / f"{h}.meta.json").read_text())
        uit[naam] = {"woorden": woorden(al), "duur": round(duur(VO / f"{naam}.mp3"), 3), "cache": h,
                     "model_id": meta["model_id"], "voice_id": meta["voice_id"], "request_id": meta.get("request_id")}
    (ROOT / "src/vo.json").write_text(json.dumps(uit, ensure_ascii=False, indent=0))
    print("klaar:", ", ".join(f"{k} {v['duur']:.1f}s" for k, v in uit.items()))


if __name__ == "__main__":
    sys.exit(main())
