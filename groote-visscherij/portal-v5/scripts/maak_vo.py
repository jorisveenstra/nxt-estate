"""Voice-overs via ElevenLabs eleven_v4 (stem YgjXqgzBJa9op0K278OW). Auth komt via de proxy (geen sleutel in repo).
Revisie v5: één universele body + CTA (scripts.json "body"/"cta") wordt opnieuw gegenereerd met eleven_v4 (1 request);
de 15 hooks worden hergebruikt uit scripts/tts-cache (provenance eleven_v4 in scripts/vo-provenance.json, sleutels "<b>-<h>",
woordtiming uit scripts/woorden-tts-v3.json). Cache-json bevat alignment + _meta (audio staat als .mp3 ernaast).
Een "<hash>.bezig"-bestand markeert een verzonden aanvraag zonder bevestigd resultaat: dan stopt het script (niet blind herhalen)."""
import base64, hashlib, json, subprocess, sys, urllib.error, urllib.request
from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent
CACHE = ROOT / "scripts/tts-cache"; CACHE.mkdir(exist_ok=True)
VOICE, MODEL, PAUZE = "YgjXqgzBJa9op0K278OW", "eleven_v4", 0.45


def tts(tekst, vorige=""):
    body = {"text": tekst, "model_id": MODEL, "language_code": "nl"}
    if vorige:
        body["previous_text"] = vorige
    h = hashlib.sha1(json.dumps(body, sort_keys=True).encode()).hexdigest()[:16]
    pad, mp3, bezig = CACHE / f"{h}.json", CACHE / f"{h}.mp3", CACHE / f"{h}.bezig"
    if not pad.exists():
        if bezig.exists():
            sys.exit(f"Onzekere eerdere aanvraag voor {h}; niet blind herhalen.")
        bezig.write_text("verzonden")
        req = urllib.request.Request(
            f"https://api.elevenlabs.io/v1/text-to-speech/{VOICE}/with-timestamps?output_format=mp3_44100_128",
            data=json.dumps(body).encode(), headers={"Content-Type": "application/json", "xi-api-key": "proxy-injected"})
        try:
            with urllib.request.urlopen(req, timeout=300) as r:
                data = json.loads(r.read()); hd = {k.lower(): v for k, v in r.headers.items()}
        except urllib.error.HTTPError as e:
            bezig.unlink()
            sys.exit(f"ElevenLabs weigerde {MODEL}: HTTP {e.code} {e.read(300).decode(errors='replace')}")
        mp3.write_bytes(base64.b64decode(data.pop("audio_base64")))
        data["_meta"] = {"model_id": MODEL, "voice_id": VOICE, "request_id": hd.get("request-id"), "cache": h,
                         "headers": {k: v for k, v in hd.items() if k in ("request-id", "character-cost", "history-item-id")},
                         "text": tekst, "new": True}
        pad.write_text(json.dumps(data, ensure_ascii=False)); bezig.unlink()
    data = json.loads(pad.read_text())
    return mp3, data["alignment"], data["_meta"]


def woorden(al, off=0.0):
    uit, cur, s, e = [], "", None, None
    for ch, cs, ce in zip(al["characters"], al["character_start_times_seconds"], al["character_end_times_seconds"]):
        if ch.isspace():
            if cur: uit.append([round(s + off, 3), round(e + off, 3), cur])
            cur, s = "", None; continue
        if s is None: s = cs
        cur += ch; e = ce
    if cur: uit.append([round(s + off, 3), round(e + off, 3), cur])
    return uit


def duur(p):
    return float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(p)],
                                capture_output=True, text=True).stdout)


def main():
    sc = json.loads((ROOT / "scripts/scripts.json").read_text())
    oud = json.loads((ROOT / "scripts/woorden-tts-v3.json").read_text())
    pf = ROOT / "scripts/vo-provenance.json"; prov = json.loads(pf.read_text())
    # v4-bodies blijven als historie staan (niet meer gebruikt in v5)
    for b in ("b1", "b2", "b3"):
        if f"{b}-body" in prov:
            prov[f"{b}-body-v4"] = dict(prov.pop(f"{b}-body"), new=False, vervangen="v5: één universele body")
    bm, bal, meta = tts(" ".join(sc["body"] + sc["cta"]), sc["hooks"]["b2"]["hooks"][0])
    prov["universeel-body"] = meta; pf.write_text(json.dumps(prov, indent=1, ensure_ascii=False))
    alle = {"body": {"words": woorden(bal), "dur": duur(bm), "cache": meta["cache"]}, "hooks": {}}
    for b, d in sc["hooks"].items():
        for h in range(1, 6):
            p = prov[f"{b}-{h}"]
            assert p["model_id"] == MODEL and p["voice_id"] == VOICE and p["text"] == d["hooks"][h - 1], (b, h)
            p["new"] = False; p["hergebruikt"] = "v3-hook, ongewijzigde tekst (eleven_v4)"
            hd = duur(CACHE / (p["cache"] + ".mp3"))
            alle["hooks"][f"{b}h{h}"] = {"hook": oud[f"{b}h{h}"]["hook"], "hookDur": hd, "bodyStart": hd + PAUZE}
            print(b, h, round(hd + PAUZE + alle["body"]["dur"], 1))
    pf.write_text(json.dumps(prov, indent=1, ensure_ascii=False))
    (ROOT / "scripts/woorden-tts.json").write_text(json.dumps(alle, ensure_ascii=False))


main()
