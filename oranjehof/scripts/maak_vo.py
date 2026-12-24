"""Voice-overs met ElevenLabs eleven_v4 (stem Tijs). Body + CTA één keer per body, hooks apart."""
import base64, json
from concurrent.futures import ThreadPoolExecutor
import el
VOICE, MODEL = "YgjXqgzBJa9op0K278OW", "eleven_v4"
UITSPRAAK = {"A++++": "A vier plus"}
VO = el.ROOT / "public/vo"


def maak(job):
    naam, tekst = job
    for a, b in UITSPRAAK.items():
        tekst = tekst.replace(a, b)
    if (VO / f"{naam}.json").exists():
        return
    out, h = el.betaald(f"vo-{naam}", "voiceover", f"/v1/text-to-speech/{VOICE}/with-timestamps?output_format=mp3_44100_128",
                        {"text": tekst, "model_id": MODEL, "language_code": "nl"}, characters=len(tekst))
    d = json.loads(out)
    (VO / f"{naam}.mp3").write_bytes(base64.b64decode(d["audio_base64"]))
    (VO / f"{naam}.json").write_text(json.dumps({"model_id": MODEL, "voice_id": VOICE, "request_id": h.get("request-id"), "text": tekst, "alignment": d["alignment"]}))
    print(naam, "klaar", d["alignment"]["character_end_times_seconds"][-1], flush=True)


def main():
    s = json.loads((el.ROOT / "scripts/scripts.json").read_text())
    jobs = []
    for b, d in s.items():
        jobs.append((b, " ".join(z for _, z in d["zinnen"])))
        jobs += [(f"{b}h{i}", h) for i, h in enumerate(d["hooks"], 1)]
    maak(jobs[0])
    with ThreadPoolExecutor(3) as ex:
        list(ex.map(maak, jobs[1:]))


if __name__ == "__main__":
    main()
