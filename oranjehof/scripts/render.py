"""Rendert elke body één keer en elke hook apart (zonder geluid), het geluid per video uit de volledige compositie,
en zet dat met stream-copy aan elkaar. Gebruik: python3 scripts/render.py [hooks|bodies|audio|join]"""
import os, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
R = Path(__file__).resolve().parent.parent
D, UIT = R / "out/delen", R / "out"
D.mkdir(parents=True, exist_ok=True)
CH = os.environ.get("CHROMIUM")
KEUS = [(b, h) for b in (1, 2, 3) for h in (1, 2, 3, 4, 5)]


def rem(comp, uit, *extra):
    if uit.exists():
        return
    cmd = ["npx", "remotion", "render", str(R / "out/bundle"), comp, str(uit), "--log=error", *extra]
    if CH:
        cmd.append(f"--browser-executable={CH}")
    r = subprocess.run(cmd, cwd=R, capture_output=True, text=True)
    print(comp, "ok" if r.returncode == 0 else "FOUT " + r.stderr[-600:] + r.stdout[-300:], flush=True)


V = ["--codec=h264", "--crf=22", "--muted", "--concurrency=2", "--pixel-format=yuv420p", "--color-space=bt709", "--offthreadvideo-cache-size-in-bytes=1200000000"]


def join(bh):
    b, h = bh
    l = D / f"l{b}{h}.txt"
    l.write_text(f"file 'hook{b}{h}.mp4'\nfile 'body{b}.mp4'\n")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", str(l), "-i", str(D / f"audio{b}{h}.wav"), "-map", "0:v", "-map", "1:a",
                    "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", str(UIT / f"Body {b} Hook {h}.mp4")], check=True)


if __name__ == "__main__":
    stap = sys.argv[1:] or ["bundle", "hooks", "bodies", "audio", "join"]
    if "bundle" in stap:
        subprocess.run(["npx", "remotion", "bundle", "src/index.ts", "--out-dir", "out/bundle", "--log=error"], cwd=R, check=True)
    with ThreadPoolExecutor(2) as ex:
        if "bodies" in stap:
            list(ex.map(lambda b: rem(f"Deel-Body{b}", D / f"body{b}.mp4", *V), (1, 2, 3)))
        if "hooks" in stap:
            list(ex.map(lambda x: rem(f"Deel-Body{x[0]}-Hook{x[1]}", D / f"hook{x[0]}{x[1]}.mp4", *V), KEUS))
        if "audio" in stap:
            list(ex.map(lambda x: rem(f"Body{x[0]}-Hook{x[1]}", D / f"audio{x[0]}{x[1]}.wav", "--codec=wav"), KEUS))
        if "join" in stap:
            list(ex.map(join, KEUS))
