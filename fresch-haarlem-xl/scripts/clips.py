"""Schrijft src/clips.json: alias -> {src, dur (s), impressie} uit scripts/bronnen.json + ffprobe."""
import json, subprocess
from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent
b = json.loads((ROOT / "scripts/bronnen.json").read_text())["clips"]
out = {}
for k, v in b.items():
    p = ROOT / "public" / v["bestand"]
    r = json.loads(subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height:format=duration", "-of", "json", str(p)], capture_output=True, text=True).stdout)
    w, h = r["streams"][0]["width"], r["streams"][0]["height"]
    assert (w, h) == (1080, 1920), (k, w, h)
    out[k] = {"src": v["bestand"], "dur": float(r["format"]["duration"]), "impressie": v["impressie"]}
(ROOT / "src/clips.json").write_text(json.dumps(out, indent=1))
print({k: round(v["dur"], 2) for k, v in out.items()})
