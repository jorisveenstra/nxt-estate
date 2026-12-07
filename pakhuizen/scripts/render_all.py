"""
Rendert alle 15 advertenties (3 bodies x 5 hooks), 1080x1920.

1. Remotion rendert elke body één keer (Body-b<b>) en elke hook apart (Hook-b<b>-h<h>), zonder audio.
2. ffmpeg plakt hook + body met -c copy aan elkaar (zelfde codec/instellingen).
3. Audio: hook-VO, daarna body-VO op de knip, muziek zacht eronder met ducking en fades.
Uitvoer: out/Body <b> Hook <h>.mp4  (faststart)

Gebruik: python3 scripts/render_all.py   (BROWSER=<pad naar chrome-headless-shell> optioneel)
"""
import json, os, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "out"; PARTS = OUT / "parts"; PARTS.mkdir(parents=True, exist_ok=True)
FPS, PAUZE, TAIL = 30, 0.35, 1.8
T = json.loads((ROOT / "src/timing.json").read_text())
BROWSER = os.environ.get("BROWSER", "/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell")
CRF = os.environ.get("CRF", "23")


def hook_frames(b, h):
    import math
    return math.ceil((T[f"b{b}-h{h}"]["duur"] + PAUZE) * FPS)


def render(comp):
    out = PARTS / f"{comp}.mp4"
    if out.exists():
        return out
    tmp = PARTS / f"{comp}.tmp.mp4"
    cmd = ["npx", "remotion", "render", comp, str(tmp), "--muted", "--codec=h264", f"--crf={CRF}",
           "--concurrency=3", "--offthreadvideo-cache-size-in-bytes=1500000000", f"--browser-executable={BROWSER}", "--log=error"]
    subprocess.run(cmd, cwd=ROOT, check=True)
    tmp.rename(out)
    print("gerenderd", comp, flush=True)
    return out


def assemble(b, h):
    final = OUT / f"Body {b} Hook {h}.mp4"
    lst = PARTS / f"concat-b{b}-h{h}.txt"
    lst.write_text(f"file '{PARTS}/Hook-b{b}-h{h}.mp4'\nfile '{PARTS}/Body-b{b}.mp4'\n")
    joined = PARTS / f"joined-b{b}-h{h}.mp4"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", str(lst), "-c", "copy", str(joined)], check=True)
    dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(joined)],
                               capture_output=True, text=True).stdout)
    cut = hook_frames(b, h) / FPS
    fade_out = max(0, dur - 1.2)
    fc = (f"[1]apad=whole_dur={cut}[hk];[hk][2]concat=n=2:v=0:a=1,apad,atrim=0:{dur},asplit=2[vo][sc];"
          f"[3]atrim=0:{dur},volume=0.22,afade=t=in:d=0.4,afade=t=out:st={fade_out}:d=1.2[mu];"
          f"[mu][sc]sidechaincompress=threshold=0.03:ratio=6:attack=20:release=350[duck];"
          f"[vo][duck]amix=inputs=2:normalize=0:duration=first,loudnorm=I=-14:TP=-1.5:LRA=9,aresample=48000[a]")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(joined),
                    "-i", str(ROOT / f"public/vo/b{b}-h{h}.wav"), "-i", str(ROOT / f"public/vo/b{b}-body.wav"),
                    "-i", str(ROOT / "public/muziek/muziek.mp3"), "-filter_complex", fc,
                    "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-ar", "48000",
                    "-movflags", "+faststart", "-shortest", str(final)], check=True)
    print("klaar", final.name, flush=True)
    return final


def main():
    comps = [f"Body-b{b}" for b in (1, 2, 3)] + [f"Hook-b{b}-h{h}" for b in (1, 2, 3) for h in range(1, 6)]
    with ThreadPoolExecutor(1) as ex:
        list(ex.map(render, comps))
    for b in (1, 2, 3):
        for h in range(1, 6):
            assemble(b, h)


if __name__ == "__main__":
    main()
