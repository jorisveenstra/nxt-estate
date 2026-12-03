"""
Rendert alle 15 video's efficiënt:
  1. bundel één keer; render elke body één keer (Body-b<b>) en elke hook apart (Hook-b<b>h<h>), zonder audio
  2. per paar: video stream-copy aan elkaar (ffmpeg concat), audio = hook-VO + body-VO (eleven_v4) + muziekbed
     zacht eronder met ducking; faststart
  3. controle met ffprobe: 1080x1920, SAR 1:1, geen rotatie, audio + video even lang

Gebruik: python3 scripts/render.py [--only b1h1,...]
Uitvoer: out/Body <b> Hook <h>.mp4
"""
import concurrent.futures as cf
import glob
import json
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "out"
SEG = OUT / "segmenten"
T = json.loads((ROOT / "src/timing.json").read_text())
FPS = T["fps"]


def browser():
    for pat in ("/opt/pw-browsers/chromium_headless_shell-*/*/chrome-headless-shell", "/opt/pw-browsers/chromium-*/chrome-linux64/chrome"):
        hits = sorted(glob.glob(pat))
        if hits:
            return hits[-1]
    return None


def run(cmd):
    r = subprocess.run(cmd, cwd=ROOT, capture_output=True, text=True)
    if r.returncode:
        raise RuntimeError(" ".join(map(str, cmd[:6])) + "\n" + r.stdout[-1500:] + r.stderr[-1500:])
    return r.stdout


def render(comp, bx):
    doel = SEG / f"{comp}.mp4"
    if doel.exists():
        return comp
    tmp = SEG / f"{comp}.tmp.mp4"
    cmd = ["npx", "remotion", "render", "build", comp, str(tmp), "--muted", "--codec=h264", "--crf=24",
           "--pixel-format=yuv420p", "--concurrency=2", "--x264-preset=medium", "--log=error", "--offthreadvideo-cache-size-in-bytes=800000000"]
    if bx:
        cmd.append(f"--browser-executable={bx}")
    run(cmd)
    tmp.rename(doel)
    print("gerenderd", comp, flush=True)
    return comp


def probe(p):
    return json.loads(run(["ffprobe", "-v", "error", "-show_entries",
                           "stream=codec_type,width,height,sample_aspect_ratio,duration:stream_side_data=rotation:format=duration",
                           "-of", "json", str(p)]))


def maak(b, h):
    hk = f"{b}h{h}"
    naam = OUT / f"Body {b[1:]} Hook {h}.mp4"
    hf, bf = T["hooks"][hk]["frames"], T["bodies"][b]["frames"]
    tot = (hf + bf) / FPS
    lijst = SEG / f"{hk}.txt"
    lijst.write_text(f"file 'Hook-{hk}.mp4'\nfile 'Body-{b}.mp4'\n")
    video = SEG / f"{hk}-video.mp4"
    run(["ffmpeg", "-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", str(lijst), "-c", "copy", str(video)])
    d = float(probe(video)["format"]["duration"])
    if abs(d - tot) > 0.1:  # stream-copy mislukt -> opnieuw encoderen
        run(["ffmpeg", "-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", str(lijst), "-c:v", "libx264", "-crf", "23",
             "-pix_fmt", "yuv420p", str(video)])
    ms = round(hf / FPS * 1000)
    filt = (f"[0:a]aresample=48000,apad=pad_dur=0.1[h];[1:a]aresample=48000,adelay={ms}|{ms}[bd];"
            f"[h][bd]amix=inputs=2:normalize=0:duration=longest,loudnorm=I=-15:TP=-1.5:LRA=8,apad[vo];"
            f"[vo]asplit=2[vo1][vo2];"
            f"[2:a]aresample=48000,atrim=0:{tot:.3f},volume=0.30,afade=t=in:d=0.4,afade=t=out:st={tot - 1.6:.3f}:d=1.6[mu];"
            f"[mu][vo1]sidechaincompress=threshold=0.04:ratio=5:attack=30:release=450[duck];"
            f"[vo2][duck]amix=inputs=2:normalize=0:duration=first,atrim=0:{tot:.3f},alimiter=limit=0.95[a]")
    run(["ffmpeg", "-y", "-v", "error", "-i", f"public/vo/{hk}-hook.mp3", "-i", f"public/vo/{b}-body.mp3",
         "-i", "public/muziek/kerst-uplifting.mp3", "-i", str(video), "-filter_complex", filt,
         "-map", "3:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-t", f"{tot:.3f}",
         "-movflags", "+faststart", str(naam)])
    p = probe(naam)
    v = [s for s in p["streams"] if s["codec_type"] == "video"][0]
    a = [s for s in p["streams"] if s["codec_type"] == "audio"]
    ok = (v["width"], v["height"]) == (1080, 1920) and v.get("sample_aspect_ratio", "1:1") in ("1:1", "N/A") \
        and not any(sd.get("rotation") for sd in v.get("side_data_list", [])) and a and abs(float(p["format"]["duration"]) - tot) < 0.15
    if not ok:
        raise RuntimeError(f"controle mislukt voor {naam.name}: {p}")
    video.unlink()
    print("klaar", naam.name, round(tot, 2), "s", round(naam.stat().st_size / 1e6, 1), "MB", flush=True)
    return naam


def main():
    only = sys.argv[sys.argv.index("--only") + 1].split(",") if "--only" in sys.argv else None
    SEG.mkdir(parents=True, exist_ok=True)
    run(["npx", "remotion", "bundle", "src/index.ts", "--out-dir", "build", "--log=error"])
    bx = browser()
    paren = [(b, h) for b in T["bodies"] for h in range(1, 6) if f"{b}h{h}" in T["hooks"]]
    if only:
        paren = [(b, h) for b, h in paren if f"{b}h{h}" in only]
    comps = sorted({f"Body-{b}" for b, _ in paren}) + [f"Hook-{b}h{h}" for b, h in paren]
    for c in [c for c in comps if c.startswith("Body-")]:  # lange bodies één voor één (geheugen)
        render(c, bx)
    with cf.ThreadPoolExecutor(2) as ex:
        list(ex.map(lambda c: render(c, bx), [c for c in comps if c.startswith("Hook-")]))
    with cf.ThreadPoolExecutor(3) as ex:
        list(ex.map(lambda p: maak(*p), paren))


if __name__ == "__main__":
    main()
