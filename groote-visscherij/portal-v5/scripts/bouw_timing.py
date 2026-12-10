"""v5: woorden-tts.json + scripts.json -> src/timing.json (één universele body "u" + 15 hooks) en src/clips.json."""
import json, subprocess, math
from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent
FPS, TAIL = 30, 2.4
sc = json.loads((ROOT/"scripts/scripts.json").read_text()); w = json.loads((ROOT/"scripts/woorden-tts.json").read_text())
cfg = json.loads((ROOT/"scripts/config.json").read_text())
words = w["body"]["words"]  # relatief aan de body-start
sentences = sc["body"] + sc["cta"]; scenes = []; i = 0
assert len(sentences) == len(cfg["scenes"]) + 1
for k, s in enumerate(sentences):
    n = len(s.split()); ws = words[i:i+n]; i += n
    assert [x[2] for x in ws] == s.split(), (k, ws)
    scenes.append({"id": "cta" if k == len(sentences)-1 else f"s{k+1}", "start": ws[0][0], "end": ws[-1][1], "words": [{"t": t, "s": a, "e": e} for a, e, t in ws]})
assert i == len(words), (i, len(words))
end = words[-1][1]
out = {"bodies": {"u": {"scenes": scenes, "end": end, "frames": math.ceil((end+TAIL)*FPS)}}, "hooks": {}}
for b, d in sc["hooks"].items():
    for h in range(1, 6):
        x = w["hooks"][f"{b}h{h}"]; hw = x["hook"]; assert len(hw) == len(d["hooks"][h-1].split())
        out["hooks"][f"{b}h{h}"] = {"words": [{"t": t, "s": a, "e": e} for a, e, t in hw], "frames": math.ceil(x["bodyStart"]*FPS), "hookDur": x["hookDur"]}
json.dump(out, open(ROOT/"src/timing.json", "w"), ensure_ascii=False, indent=1)
clips = {}
for p in sorted((ROOT/"public/clips").glob("*.mp4")):
    clips[p.stem] = float(subprocess.run(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",str(p)],capture_output=True,text=True).stdout)
json.dump(clips, open(ROOT/"src/clips.json","w"), indent=1)
bf = out["bodies"]["u"]["frames"]
print("body", bf, "max totaal s", round(max(v["frames"] for v in out["hooks"].values())/FPS + bf/FPS, 2))
