"""Controleert per hook of elke clip lang genoeg is voor zijn segment (min. afspeelsnelheid 0,6)."""
import json, re, unicodedata
from pathlib import Path
R = Path(__file__).resolve().parent.parent
T = json.loads((R/"src/timing.json").read_text()); L = json.loads((R/"src/clips.json").read_text())
cfg = (R/"src/config.ts").read_text()
MAX = {k: float(v) for k, v in re.findall(r'(\w+): ([\d.]+)', re.search(r'MAX_LEN[^{]*\{([^}]*)\}', cfg).group(1))}
def shots(block):
    return {k: re.findall(r'\["(\w+)", (?:"([^"]+)"|null), ([\d.]+)\]', v) for k, v in re.findall(r'(\w+): \[(.*?\])\],?\n', block)}
H = shots(cfg[cfg.index("HOOK_SHOTS"):cfg.index("SCENE_SHOTS")]); S = shots(cfg[cfg.index("SCENE_SHOTS"):])
norm = lambda s: re.sub(r'[^\w]', '', s.lower())
bad = 0
for h in (1, 2, 3):
    t = T[f"h{h}"]; total = t["duur"] + 2.2; sc = t["scenes"]
    for i, s in enumerate(sc):
        fr = 0 if i == 0 else s["start"] - .08; to = sc[i+1]["start"] - .08 if i+1 < len(sc) else total
        ws = lambda p: next(t["words"][j][0] for j in range(s["w0"], s["w0"]+s["n"]) if norm(t["words"][j][2]).startswith(norm(p)))
        sh = H[str(h)] if s["id"] == "hook" else S[s["id"]]
        for k, (clip, word, off) in enumerate(sh):
            a = fr if k == 0 else ws(word) - .08
            b = ws(sh[k+1][1]) - .08 if k+1 < len(sh) else to
            avail = MAX.get(clip, L[clip]) - float(off) - .1; rate = avail/(b-a)
            flag = "  <-- TE KORT" if rate < .55 else ""
            bad += bool(flag)
            print(f"h{h} {s['id']:10} {clip:16} {b-a:5.2f}s avail {avail:4.2f} rate {min(1,rate):.2f}{flag}")
print("problemen:", bad)
