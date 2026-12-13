"""woorden-tts.json + scripts.json -> src/timing.json (woorden + scènegrenzen per hook-variant)."""
import json
from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent
d = json.loads((ROOT / "scripts/scripts.json").read_text())
w = json.loads((ROOT / "scripts/woorden-tts.json").read_text())
out = {}
for i, hook in enumerate(d["hooks"], start=1):
    v = w[f"h{i}"]; words = v["woorden"]
    secties = [("hook", hook)] + [tuple(z) for z in d["zinnen"]]
    k = 0; scenes = []
    for sid, tekst in secties:
        n = len(tekst.split())
        seg = words[k:k + n]
        assert [x[2] for x in seg] == tekst.split(), (sid, [x[2] for x in seg][:5], tekst.split()[:5])
        scenes.append({"id": sid, "start": seg[0][0], "end": seg[-1][1], "w0": k, "n": n})
        k += n
    assert k == len(words)
    out[f"h{i}"] = {"duur": v["duur"], "words": words, "scenes": scenes}
    print(f"h{i}", [(s["id"], round(s["start"], 2)) for s in scenes], v["duur"])
(ROOT / "src/timing.json").write_text(json.dumps(out, ensure_ascii=False))
