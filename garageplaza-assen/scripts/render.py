"""
Rendert alle video's: elke body één keer, elke hook apart (beide zonder geluid), het geluid
(voice-over + muziek met ducking) per video uit de complete compositie, en plakt dat met ffmpeg
aan elkaar (video -c copy). Uitvoer: out/Body <b> Hook <h>.mp4 (1080x1920, faststart).

Gebruik: python3 scripts/render.py [b1h1 ...]     REMOTION_BROWSER=/pad/naar/chrome-headless-shell (optioneel)
"""
import json, os, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "out"
BROWSER = os.environ.get("REMOTION_BROWSER")
CRF = "24"


def remotion(*args):
    cmd = ["npx", "remotion", "render", "out/bundle", *args, "--log=error"]
    if BROWSER:
        cmd.append(f"--browser-executable={BROWSER}")
    r = subprocess.run(cmd, cwd=ROOT, capture_output=True, text=True)
    if r.returncode:
        raise RuntimeError(f"{args[0]}: {r.stderr[-800:] or r.stdout[-800:]}")


def deel(comp):
    uit = OUT / "delen" / f"{comp}.mp4"
    if not uit.exists():
        remotion(comp, str(uit), "--muted", f"--crf={CRF}", "--concurrency=2", "--pixel-format=yuv420p", "--offthreadvideo-cache-size-in-bytes=900000000")
    return comp


def geluid(b, h):
    uit = OUT / "geluid" / f"{b}h{h}.wav"
    if not uit.exists():
        remotion(f"Body{b[1:]}-Hook{h}", str(uit), "--props=" + json.dumps({"body": b, "hook": h, "alleenAudio": True}), "--concurrency=1")
    return f"{b}h{h}"


def probe(p):
    return json.loads(subprocess.run(["ffprobe", "-v", "error", "-show_streams", "-show_format", "-of", "json", str(p)], capture_output=True, text=True, check=True).stdout)


def main():
    timing = json.loads((ROOT / "src/timing.json").read_text())
    scripts = json.loads((ROOT / "scripts/scripts.json").read_text())
    alle = [(b, h) for b in scripts for h in range(1, len(scripts[b]["hooks"]) + 1)]
    kies = [(b, h) for b, h in alle if not sys.argv[1:] or f"{b}h{h}" in sys.argv[1:]]
    for d in ("delen", "geluid", "tmp"):
        (OUT / d).mkdir(parents=True, exist_ok=True)
    subprocess.run(["npx", "remotion", "bundle", "src/index.ts", "--out-dir", "out/bundle"], cwd=ROOT, check=True, capture_output=True)
    delen = sorted({f"Body{b[1:]}" for b, _ in kies}) + [f"Hook-{b}h{h}" for b, h in kies]
    with ThreadPoolExecutor(2) as ex:  # twee renders tegelijk, elk met twee tabbladen
        for c in ex.map(deel, delen):
            print("deel", c, flush=True)
    with ThreadPoolExecutor(3) as ex:
        for c in ex.map(lambda x: geluid(*x), kies):
            print("geluid", c, flush=True)
    for b, h in kies:
        lijst = OUT / "tmp" / f"{b}h{h}.txt"
        lijst.write_text(f"file '{OUT / 'delen' / f'Hook-{b}h{h}.mp4'}'\nfile '{OUT / 'delen' / f'Body{b[1:]}.mp4'}'\n")
        uit = OUT / f"Body {b[1:]} Hook {h}.mp4"
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", str(lijst), "-i", str(OUT / "geluid" / f"{b}h{h}.wav"),
                        "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-shortest", "-movflags", "+faststart", str(uit)], check=True)
        p = probe(uit)
        v = next(s for s in p["streams"] if s["codec_type"] == "video")
        verwacht = timing[f"{b}h{h}-hook"]["frames"] + timing[f"{b}-body"]["frames"]
        ok = v["width"] == 1080 and v["height"] == 1920 and int(v["nb_frames"]) == verwacht and v.get("sample_aspect_ratio", "1:1") == "1:1"
        print(f"{uit.name}: {v['width']}x{v['height']} {v['nb_frames']}/{verwacht} frames {float(p['format']['duration']):.2f}s {int(p['format']['size']) / 1e6:.1f} MB {'OK' if ok else 'FOUT'}", flush=True)
        if not ok:
            raise SystemExit("controle mislukt")


if __name__ == "__main__":
    main()
