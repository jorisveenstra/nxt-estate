"""Rendert elke body één keer en elke hook apart (zonder geluid), mixt het geluid per video met ffmpeg (zelfde posities en volumes als <Volledig>),
en zet dat met stream-copy aan elkaar. Gebruik: python3 scripts/render.py [hooks|bodies|audio|join]"""
import json, os, subprocess, sys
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


FPS, PAUZE, TAIL = 24, 0.22, 1.3  # gelijk aan src/config.ts
T = json.loads((R / "src/timing.json").read_text())


def audio(bh):
    """Stem hook + stem body op hun frame-exacte plek, muziek 0.13 onder de stem, daarna 0.26 en uitfaden."""
    b, h = bh
    hf = round((T[f"b{b}h{h}"]["duur"] + PAUZE) * FPS)
    s = (hf + round(T[f"b{b}"]["duur"] * FPS)) / FPS
    e = (hf + round((T[f"b{b}"]["duur"] + TAIL) * FPS)) / FPS
    vol = f"0.13*min(1,t*3)+0.13*clip((t-{s})*3,0,1)"
    f = (f"[0]aresample=48000,aformat=channel_layouts=stereo,pan=stereo|c0=c0|c1=c1[a];[1]aresample=48000,aformat=channel_layouts=stereo,adelay={round(hf / FPS * 48000)}S:all=1[b];"
         f"[2]aresample=48000,atrim=0:{e},volume='{vol}':eval=frame,afade=t=out:st={e - 0.5}:d=0.5[m];"
         f"[a][b][m]amix=inputs=3:duration=longest:normalize=0,alimiter=limit=0.84:level=0,apad,atrim=0:{e}[o]")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(R / f"public/vo/b{b}h{h}.wav"), "-i", str(R / f"public/vo/b{b}.wav"), "-i", str(R / "public/muziek/achtergrond.mp3"),
                    "-filter_complex", f, "-map", "[o]", "-ar", "48000", str(D / f"audio{b}{h}.wav")], check=True)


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
            list(ex.map(audio, KEUS))
        if "join" in stap:
            list(ex.map(join, KEUS))
