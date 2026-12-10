"""
Rendert alle varianten: body-segment één keer per body, hook-segment per variant (Remotion, zonder audio),
plakt hook + body met ffmpeg -c copy aan elkaar en mixt de voice-over (eleven_v4) met het geduckte
muziekbed. Resultaat: out/final/Body<b>-Hook<h>.mp4 (1080x1920, faststart), gecontroleerd met ffprobe.

Gebruik: python3 scripts/render.py [--browser /pad/naar/chrome-headless-shell] [--jobs 2]
"""
import argparse, concurrent.futures as cf, json, os, subprocess, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "out"
FPS = 30


def run(cmd, **kw):
    p = subprocess.Popen(cmd, cwd=ROOT, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True, **kw)
    out, _ = p.communicate()
    if p.returncode:
        raise RuntimeError(f"{cmd[:4]} faalde:\n{out[-2000:]}")
    return out


def dur(p):
    return float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(p)], capture_output=True, text=True).stdout)


def render(bundle, comp, dst, browser, crf):
    if dst.exists():
        return f"{comp}: bestaat"
    tmp = dst.with_suffix(".tmp.mp4")
    cmd = ["npx", "remotion", "render", str(bundle), comp, str(tmp), "--muted", "--concurrency=2", f"--crf={crf}",
           "--codec=h264", "--offthreadvideo-cache-size-in-bytes=1500000000", "--pixel-format=yuv420p", "--x264-preset=medium"]
    if browser:
        cmd.append(f"--browser-executable={browser}")
    run(cmd)
    tmp.rename(dst)
    return f"{comp}: klaar"


def mix(b, h, hook_frames, body_frames, dst):
    hd, bd = hook_frames / FPS, body_frames / FPS
    total = hd + bd
    vo = ROOT / "public/vo"
    muziek = ROOT / "public/muziek/muziek.mp3"
    md = dur(muziek)
    tempo = f"atempo={md / (total + 0.3):.5f}," if md < total + 0.3 else ""
    filt = (f"[0]aresample=48000,apad,atrim=0:{hd:.4f}[h];[1]aresample=48000,apad,atrim=0:{bd:.4f}[bd];"
            f"[h][bd]concat=n=2:v=0:a=1,loudnorm=I=-15:TP=-1.5:LRA=9,aresample=48000,asplit=2[vo][sc];"
            f"[2]aresample=48000,{tempo}atrim=0:{total:.4f},asetpts=PTS-STARTPTS,volume=0.27,"
            f"afade=t=in:d=0.15,afade=t=out:st={total - 1.8:.4f}:d=1.8[m];"
            f"[m][sc]sidechaincompress=threshold=0.02:ratio=8:attack=15:release=350[md];"
            f"[vo][md]amix=inputs=2:normalize=0:duration=first,alimiter=limit=0.89,aformat=channel_layouts=stereo[a]")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(vo / f"b{b}h{h}_hook.wav"), "-i", str(vo / f"b{b}_body.wav"), "-i", str(muziek),
                    "-filter_complex", filt, "-map", "[a]", "-t", f"{total:.4f}", "-c:a", "aac", "-b:a", "192k", str(dst)], check=True)


def assemble(b, h, hook_frames, body_frames, segs, final):
    tmpdir = OUT / "tmp"
    tmpdir.mkdir(parents=True, exist_ok=True)
    lst = tmpdir / f"b{b}h{h}.txt"
    lst.write_text(f"file '{segs / f'B{b}-H{h}.mp4'}'\nfile '{segs / f'B{b}-Body.mp4'}'\n")
    audio = tmpdir / f"b{b}h{h}.m4a"
    mix(b, h, hook_frames, body_frames, audio)
    total = (hook_frames + body_frames) / FPS
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", str(lst), "-i", str(audio),
                    "-map", "0:v:0", "-map", "1:a:0", "-c:v", "copy", "-c:a", "copy", "-t", f"{total:.4f}",
                    "-movflags", "+faststart", str(final)], check=True)
    return verify(final, total)


def verify(p, total):
    r = json.loads(subprocess.run(["ffprobe", "-v", "error", "-show_streams", "-show_format", "-of", "json", str(p)], capture_output=True, text=True).stdout)
    v = next(s for s in r["streams"] if s["codec_type"] == "video")
    a = [s for s in r["streams"] if s["codec_type"] == "audio"]
    rot = any(float(sd.get("rotation", 0)) for sd in v.get("side_data_list", []))
    d = float(r["format"]["duration"])
    ok = v["width"] == 1080 and v["height"] == 1920 and v.get("sample_aspect_ratio", "1:1") in ("1:1", "N/A") and not rot and a and abs(d - total) < 0.25
    # decodeer de hele video als check op de -c copy-naad
    dec = subprocess.run(["ffmpeg", "-v", "error", "-i", str(p), "-f", "null", "-"], capture_output=True, text=True)
    return {"file": p.name, "ok": bool(ok) and not dec.stderr.strip(), "w": v["width"], "h": v["height"], "dur": round(d, 2),
            "nb_frames": v.get("nb_frames"), "decode_errors": dec.stderr.strip()[:300], "size_mb": round(p.stat().st_size / 1e6, 1)}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--browser")
    ap.add_argument("--jobs", type=int, default=2)
    ap.add_argument("--crf", type=int, default=23)
    ap.add_argument("--only", help="bv. 1:1 (body:hook)")
    a = ap.parse_args()
    t = json.loads((ROOT / "src/timing.json").read_text())["bodies"]
    segs, final = OUT / "segments", OUT / "final"
    segs.mkdir(parents=True, exist_ok=True)
    final.mkdir(parents=True, exist_ok=True)
    bundle = OUT / "bundle"
    if not (bundle / "index.html").exists():
        run(["npx", "remotion", "bundle", "src/index.ts", f"--out-dir={bundle}"])
    pairs = [(b, h) for b in t for h in range(1, len(t[b]["hooks"]) + 1)]
    if a.only:
        pairs = [tuple(a.only.split(":"))]
        pairs = [(pairs[0][0], int(pairs[0][1]))]
    jobs = sorted({(f"Seg-B{b}-Body", segs / f"B{b}-Body.mp4") for b, _ in pairs}) + [(f"Seg-B{b}-H{h}", segs / f"B{b}-H{h}.mp4") for b, h in pairs]
    with cf.ThreadPoolExecutor(a.jobs) as ex:
        for r in ex.map(lambda j: render(bundle, j[0], j[1], a.browser, a.crf), jobs):
            print(r, flush=True)
    results = []
    for b, h in pairs:
        r = assemble(b, h, t[b]["hooks"][h - 1]["frames"], t[b]["frames"], segs, final / f"Body{b}-Hook{h}.mp4")
        print(r, flush=True)
        results.append(r)
    (OUT / "verify.json").write_text(json.dumps(results, indent=1))
    if not all(r["ok"] for r in results):
        sys.exit("Niet alle video's zijn goedgekeurd")


if __name__ == "__main__":
    main()
