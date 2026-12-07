"""
Voice-overs voor Singelkwartier via ElevenLabs: stem YgjXqgzBJa9op0K278OW (Tijs), model eleven_v4 (verplicht,
geen fallback). Per body wordt body + CTA één keer ingesproken; elke hook apart.

Resultaat:
  public/vo/b<b>-body.mp3, public/vo/b<b>h<h>-hook.mp3
  scripts/woorden-tts.json  timing per woord: {"b1-body": [[start, eind, woord], ...], "b1h1-hook": [...]}
  scripts/tts-cache/<hash>.json  ruwe antwoorden (nooit dezelfde tekst twee keer betalen)
  scripts/provenance.jsonl   request-id, character-cost, model_id, voice_id per aanvraag

Gebruik: python3 scripts/maak_vo.py
"""
import base64
import concurrent.futures as cf
import hashlib
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import el  # noqa: E402

ROOT = el.ROOT
CACHE = ROOT / "scripts/tts-cache"
VOICE = "YgjXqgzBJa9op0K278OW"
MODEL = "eleven_v4"


def spreektekst(t, uitspraak):
    for a, b in uitspraak.items():
        t = t.replace(a, b)
    return t


def tts(naam, tekst, vorige="", volgende=""):
    body = {"text": tekst, "model_id": MODEL, "language_code": "nl"}
    if vorige:
        body["previous_text"] = vorige
    if volgende:
        body["next_text"] = volgende
    h = hashlib.sha1(json.dumps({"voice": VOICE, **body}, sort_keys=True).encode()).hexdigest()[:16]
    pad = CACHE / f"{h}.json"
    lock = CACHE / f"{h}.pending"
    if not pad.exists():
        if lock.exists():
            raise SystemExit(f"{naam}: eerdere aanvraag had een onzekere uitkomst ({lock.name}); eerst controleren, niet blind herhalen")
        lock.write_text(naam)
        st, hdr, raw = el.request("POST", f"/v1/text-to-speech/{VOICE}/with-timestamps?output_format=mp3_44100_128", body)
        kh = el.kept_headers(hdr)
        el.log_prov({"kind": "tts", "name": naam, "status": st, "model_id": MODEL, "voice_id": VOICE,
                     "characters": len(tekst), "cache": h, "headers": kh})
        if st != 200:
            lock.unlink()
            raise SystemExit(f"{naam}: ElevenLabs TTS fout {st}: {raw[:300]!r}")
        data = json.loads(raw)
        data["_meta"] = {"model_id": MODEL, "voice_id": VOICE, "request_id": kh.get("request-id"),
                         "character_cost": kh.get("character-cost"), "text": tekst}
        pad.write_text(json.dumps(data))
        lock.unlink()
        print(f"  gegenereerd {naam} ({len(tekst)} tekens)", flush=True)
    data = json.loads(pad.read_text())
    assert data["_meta"]["model_id"] == MODEL
    mp3 = ROOT / f"public/vo/{naam}.mp3"
    mp3.write_bytes(base64.b64decode(data["audio_base64"]))
    return naam, data["alignment"]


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
    scripts = json.loads((ROOT / "scripts/scripts.json").read_text())
    uitspraak = scripts.pop("_uitspraak")
    CACHE.mkdir(exist_ok=True)
    (ROOT / "public/vo").mkdir(parents=True, exist_ok=True)
    taken = []
    for b, d in scripts.items():
        body = spreektekst(" ".join(d["zinnen"] + [d["cta"]]), uitspraak)
        taken.append((f"{b}-body", body, spreektekst(d["hooks"][0], uitspraak), ""))
        for i, hook in enumerate(d["hooks"], start=1):
            taken.append((f"{b}h{i}-hook", spreektekst(hook, uitspraak), "", body[:300]))
    alle = {}
    with cf.ThreadPoolExecutor(3) as ex:
        for naam, al in ex.map(lambda t: tts(*t), taken):
            alle[naam] = woorden(al)
    (ROOT / "scripts/woorden-tts.json").write_text(json.dumps(alle, ensure_ascii=False, indent=0))
    print("klaar:", len(alle), "voice-overs")


if __name__ == "__main__":
    main()
