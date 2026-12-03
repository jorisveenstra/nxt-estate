"""Legt de scripttekst over de woordtiming van ElevenLabs -> src/timing.json.

Body (incl. CTA) en hooks hebben eigen tijdlijnen (body relatief aan body-start), zodat elk body-deel
één keer gerenderd wordt en per variant alleen de hook.
"""
import json, subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
UITSPRAAK = {"A+++": "A plus plus plus", "A++": "A plus plus"}
STAART = 1.6  # seconden eindbeeld na de laatste zin


def spreek(w):
    for a, b in UITSPRAAK.items():
        w = w.replace(a, b)
    return w


def duur(p):
    return float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(p)], capture_output=True, text=True).stdout)


def leg(zinnen, tts):
    out, i = [], 0
    for z in zinnen:
        ws = []
        for w in z.split():
            n = len(spreek(w).split())
            part = tts[i:i + n]
            assert len(part) == n, (z, w)
            ws.append([part[0][0], part[-1][1], w])
            i += n
        out.append({"tekst": z, "start": ws[0][0], "eind": ws[-1][1], "woorden": ws})
    assert i == len(tts), (i, len(tts))
    return out


def main():
    scripts = json.loads((ROOT / "scripts/scripts.json").read_text())
    tts = json.loads((ROOT / "scripts/woorden-tts.json").read_text())
    res = {"bodies": {}, "hooks": {}}
    for b, d in scripts.items():
        if b.startswith("_"):
            continue
        zinnen = leg(d["zinnen"] + [d["cta"]], tts[f"b{b}body"])
        res["bodies"][b] = {"zinnen": zinnen, "vo": duur(ROOT / f"public/vo/b{b}-body.wav"),
                            "duur": round(zinnen[-1]["eind"] + STAART, 3)}
        for h, hook in enumerate(d["hooks"], 1):
            if hook is None:
                continue  # vervallen variant
            k = f"b{b}h{h}"
            z = leg([hook], tts[k])[0]
            res["hooks"][k] = {"tekst": hook, "woorden": z["woorden"], "duur": duur(ROOT / f"public/vo/{k}-hook.wav")}
    (ROOT / "src/timing.json").write_text(json.dumps(res, ensure_ascii=False, indent=0))
    for b, v in res["bodies"].items():
        print(b, v["duur"], [round(z["eind"] - z["start"], 2) for z in v["zinnen"]])


if __name__ == "__main__":
    main()
