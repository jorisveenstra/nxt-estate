"""
Rendert de 15 varianten "Body X Hook Y" (staand 1080x1920, 30 fps, h264, CRF 24).

1. Remotion rendert per body het segment Body<b> (body + CTA) één keer, en per hook Hook<b>-<h>.
   Maximaal 2 renders tegelijk (4 cores).
2. ffmpeg plakt Hook<b>-<h> + Body<b> met -c copy aan elkaar (zelfde codec-instellingen; bij een fout
   opnieuw encoderen), en mixt de audio: hook-VO (aangevuld tot de hooklengte) + body-VO (eleven_v4),
   met daaronder de kerstmuziek (music_v1) met ducking, korte fades en een limiter.
3. ffprobe controleert 1080x1920, SAR 1:1, geen rotatie, duur video ≈ audio.

Gebruik: python3 scripts/render.py [--browser /pad/naar/chrome-headless-shell]
"""
import json
import os
import subprocess
import sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "out"
SEG = OUT / "segmenten"
FPS = 30
BROWSER = sys.argv[sys.argv.index("--browser") + 1] if "--browser" in sys.argv else None


def run(cmd):
    subprocess.run(cmd, check=True, cwd=ROOT)


def frames_of(_=None):
    import re
    txt = subprocess.run(["npx", "remotion", "compositions"] + (["--browser-executable", BROWSER] if BROWSER else []),
                         cwd=ROOT, capture_output=True, text=True, check=True).stdout
    n = {m[0]: int(m[1]) for m in re.findall(r"^(\S+)\s+30\s+1080x1920\s+(\d+) ", txt, re.M)}
    assert len(n) == 18, n
    return n


def render(comp):
    uit = SEG / f"{comp}.mp4"
    if uit.exists():
        return uit
    tmp = SEG / f"{comp}.tmp.mp4"
    cmd = ["npx", "remotion", "render", comp, str(tmp), "--muted", "--codec=h264", "--crf=24",
           "--concurrency=2", "--log=error",
           "--offthreadvideo-cache-size-in-bytes=700000000", "--offthreadvideo-video-threads=1"]
    if BROWSER:
        cmd += ["--browser-executable", BROWSER]
    run(cmd)
    tmp.rename(uit)
    print("gerenderd", comp, flush=True)
    return uit


def probe(pad):
    d = json.loads(subprocess.run(["ffprobe", "-v", "error", "-show_streams", "-show_format", "-of", "json", str(pad)],
                                  capture_output=True, text=True, check=True).stdout)
    v = next(s for s in d["streams"] if s["codec_type"] == "video")
    a = [s for s in d["streams"] if s["codec_type"] == "audio"]
    return d, v, a


def maak_variant(b, h, n):
    titel = f"Body {b} Hook {h}"
    uit = OUT / f"Pattistpark II - {titel}.mp4"
    if uit.exists():
        return uit
    hook, body = SEG / f"Hook{b}-{h}.mp4", SEG / f"Body{b}.mp4"
    hd, bd = n[f"Hook{b}-{h}"] / FPS, n[f"Body{b}"] / FPS
    tot = hd + bd
    lijst = SEG / f"lijst-{b}-{h}.txt"
    lijst.write_text(f"file '{hook.name}'\nfile '{body.name}'\n")
    video = SEG / f"video-{b}-{h}.mp4"
    try:
        run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", str(lijst), "-c", "copy", str(video)])
        _, v, _ = probe(video)
        if abs(float(v.get("duration", 0)) - tot) > 0.1:
            raise RuntimeError("duur klopt niet na stream copy")
    except Exception:
        run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", str(lijst), "-c:v", "libx264",
             "-crf", "24", "-pix_fmt", "yuv420p", "-r", str(FPS), str(video)])
    vo_h, vo_b = ROOT / f"public/vo/b{b}_h{h}.mp3", ROOT / f"public/vo/b{b}_body.mp3"
    muziek = ROOT / "public/muziek/kerst.mp3"
    fc = (
        f"[1]aresample=48000,apad=whole_dur={hd:.4f},atrim=0:{hd:.4f}[vh];"
        f"[2]aresample=48000,apad=whole_dur={bd:.4f},atrim=0:{bd:.4f}[vb];"
        f"[vh][vb]concat=n=2:v=0:a=1,loudnorm=I=-15:TP=-1.5:LRA=9,aresample=48000,asplit=2[vo][sc];"
        # Muziekstem (64 s) wordt verlengd door het middenstuk te herhalen met een crossfade van 3 s (alleen audio).
        f"[3]aresample=48000,asplit=2[m1][m2];[m1]atrim=0:52,asetpts=PTS-STARTPTS[ma];"
        f"[m2]atrim=start=8,asetpts=PTS-STARTPTS[mb];[ma][mb]acrossfade=d=3:c1=tri:c2=tri[ml];"
        f"[ml]atrim=0:{tot:.4f},volume=0.33,afade=t=in:d=0.3,"
        f"afade=t=out:st={tot - 1.6:.4f}:d=1.6[m];"
        f"[m][sc]sidechaincompress=threshold=0.04:ratio=6:attack=20:release=350[md];"
        f"[vo][md]amix=inputs=2:duration=first:normalize=0,alimiter=limit=0.89[a]"
    )
    run(["ffmpeg", "-v", "error", "-y", "-i", str(video), "-i", str(vo_h), "-i", str(vo_b), "-i", str(muziek),
         "-filter_complex", fc, "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k",
         "-t", f"{tot:.4f}", "-movflags", "+faststart", str(uit) + ".tmp.mp4"])
    d, v, a = probe(str(uit) + ".tmp.mp4")
    rot = v.get("tags", {}).get("rotate") or any(s.get("rotation") for s in v.get("side_data_list", []))
    assert v["width"] == 1080 and v["height"] == 1920, titel
    assert v.get("sample_aspect_ratio", "1:1") in ("1:1", "N/A") and not rot, titel
    assert a and abs(float(d["format"]["duration"]) - tot) < 0.15, titel
    os.rename(str(uit) + ".tmp.mp4", uit)
    video.unlink()
    lijst.unlink()
    print(f"klaar: {uit.name} ({tot:.1f}s, {uit.stat().st_size / 1e6:.1f} MB)", flush=True)
    return uit


def main():
    SEG.mkdir(parents=True, exist_ok=True)
    n = frames_of(None)
    comps = [f"Body{b}" for b in (1, 2, 3)] + [f"Hook{b}-{h}" for b in (1, 2, 3) for h in range(1, 6)]
    with ThreadPoolExecutor(2) as pool:
        list(pool.map(render, comps))
    with ThreadPoolExecutor(3) as pool:
        list(pool.map(lambda bh: maak_variant(*bh, n), [(b, h) for b in (1, 2, 3) for h in range(1, 6)]))


if __name__ == "__main__":
    main()
