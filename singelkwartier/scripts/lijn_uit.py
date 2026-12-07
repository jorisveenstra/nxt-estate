"""
Legt de scripttekst over de woordtiming van ElevenLabs -> src/timing.json

hooks:  {"b1h1": {"frames": n, "words": [[start, eind, woord], ...]}}
bodies: {"b1": {"frames": n, "words": [...], "scenes": [[start, eind], ...]}}  (laatste scène = CTA)

Getallen worden voluit ingesproken ("drieënzeventig") maar in de ondertitels als cijfers getoond.
"""
import json
import math
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
FPS = 30
HOOK_PAUZE = 0.35   # stilte na de hook, vóór de body
BODY_STAART = 1.6   # eindkaart na de laatste zin


def main():
    scripts = json.loads((ROOT / "scripts/scripts.json").read_text())
    uitspraak = scripts.pop("_uitspraak")
    terug = {v: k for k, v in uitspraak.items()}
    tts = json.loads((ROOT / "scripts/woorden-tts.json").read_text())

    def toon(w):
        kern = w.rstrip(".,?!:;")
        return terug.get(kern, kern) + w[len(kern):] if kern in terug else w

    out = {"fps": FPS, "hookPauze": HOOK_PAUZE, "hooks": {}, "bodies": {}}
    for b, d in scripts.items():
        for i in range(1, len(d["hooks"]) + 1):
            w = tts[f"{b}h{i}-hook"]
            out["hooks"][f"{b}h{i}"] = {"frames": round((w[-1][1] + HOOK_PAUZE) * FPS),
                                       "words": [[s, e, toon(t)] for s, e, t in w]}
        w = tts[f"{b}-body"]
        zinnen = d["zinnen"] + [d["cta"]]
        tellingen = []
        for z in zinnen:
            for a, c in uitspraak.items():
                z = z.replace(a, c)
            tellingen.append(len(z.split()))
        assert sum(tellingen) == len(w), (b, sum(tellingen), len(w))
        starts, i = [], 0
        for n in tellingen:
            starts.append(0.0 if i == 0 else w[i][0])
            i += n
        einde = w[-1][1] + BODY_STAART
        scenes = [[round(s, 3), round(starts[k + 1] if k + 1 < len(starts) else einde, 3)] for k, s in enumerate(starts)]
        out["bodies"][b] = {"frames": math.ceil(einde * FPS), "words": [[s, e, toon(t)] for s, e, t in w],
                            "scenes": scenes, "voEnd": w[-1][1]}
    (ROOT / "src/timing.json").write_text(json.dumps(out, ensure_ascii=False))
    for b, d in out["bodies"].items():
        print(b, d["frames"] / FPS, "s", [round(e - s, 1) for s, e in d["scenes"]])
    for h, d in out["hooks"].items():
        print(h, d["frames"] / FPS)


if __name__ == "__main__":
    main()
