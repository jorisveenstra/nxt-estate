"""
Legt de getoonde scripttekst over de woordtiming van de TTS (spreektekst kan afwijken, bv. 'A200' ->
'A tweehonderd'). Schrijft src/timing.json: per body de zinnen/woorden (seconden vanaf body-start),
per hook de woorden en de lengte in frames.
"""
import difflib, json, re, subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
FPS = 30
PAUZE = 0.35   # stilte na de hook
STAART = 2.2   # CTA blijft na de laatste woorden staan


def norm(w):
    return re.sub(r"[^a-z0-9à-ÿ]", "", w.lower())


def duur(p):
    return float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(p)],
                                capture_output=True, text=True).stdout)


def lijn(tokens, spoken):
    a = [norm(t) for t in tokens]
    b = [norm(w[2]) for w in spoken]
    sm = difflib.SequenceMatcher(None, a, b, autojunk=False)
    tijd = [None] * len(tokens)
    for op, i1, i2, j1, j2 in sm.get_opcodes():
        if op == "equal":
            for k in range(i2 - i1):
                tijd[i1 + k] = spoken[j1 + k][:2]
        elif op == "replace" and j2 > j1:
            s, e = spoken[j1][0], spoken[j2 - 1][1]
            st = (e - s) / (i2 - i1)
            for k in range(i2 - i1):
                tijd[i1 + k] = [round(s + st * k, 3), round(s + st * (k + 1), 3)]
    for i in range(len(tijd)):  # leftovers: aan vorige vastplakken
        if tijd[i] is None:
            p = tijd[i - 1][1] if i else 0.0
            tijd[i] = [p, p + 0.05]
    return tijd


def main():
    cfg = json.loads((ROOT / "scripts/scripts.json").read_text())
    ruw = json.loads((ROOT / "scripts/woorden-tts.json").read_text())
    out = {"fps": FPS, "bodies": {}}
    for bn, body in cfg["bodies"].items():
        tokens = [(i, w) for i, z in enumerate(body["zinnen"]) for w in z["t"].split()]
        tijd = lijn([w for _, w in tokens], ruw[f"b{bn}"])
        zinnen = []
        for i, z in enumerate(body["zinnen"]):
            ws = [{"t": w, "s": t[0], "e": t[1]} for (zi, w), t in zip(tokens, tijd) if zi == i]
            zinnen.append({**z, "s": ws[0]["s"], "e": ws[-1]["e"], "words": ws})
        vo = duur(ROOT / f"public/vo/b{bn}_body.wav")
        frames = int(round((max(vo, zinnen[-1]["e"]) + STAART) * FPS))
        hooks = []
        for hn, hook in enumerate(body["hooks"], 1):
            ht = hook["tekst"].split()
            t = lijn(ht, ruw[f"b{bn}h{hn}"])
            hd = duur(ROOT / f"public/vo/b{bn}h{hn}_hook.wav")
            hooks.append({**hook, "words": [{"t": w, "s": a, "e": e} for w, (a, e) in zip(ht, t)],
                          "frames": int(-(-(max(hd, t[-1][1]) + PAUZE) * FPS // 1))})
        out["bodies"][bn] = {"frames": frames, "zinnen": zinnen, "hooks": hooks, "cta": body["cta"]}
        print(f"body {bn}: {frames/FPS:.1f}s, hooks", [round(h['frames']/FPS, 2) for h in hooks])
    (ROOT / "src/timing.json").write_text(json.dumps(out, ensure_ascii=False))


if __name__ == "__main__":
    main()
