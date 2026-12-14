"""Bouwt per hook de voice-over (hook + pauze + body/CTA) en src/timing.json uit de ElevenLabs-uitlijning (eleven_v4)."""
import json, re, subprocess
from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent
CACHE = ROOT / "scripts/tts-cache"
PAUZE = 0.3
sys_path = __import__("sys").path; sys_path.insert(0, str(Path(__file__).parent))
SPEAK = {"84": "vierentachtig", "74": "vierenzeventig", "114": "honderdveertien", "475.000": "vierhonderdvijfenzeventigduizend", "2027": "tweeduizend zevenentwintig", "ROOTZ": "Roots"}
def speak(t):
    for a, b in SPEAK.items(): t = t.replace(a, b)
    return t
def dur(p): return float(subprocess.run(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",str(p)],capture_output=True,text=True).stdout)
def spans(meta, sentences, offset):
    al = meta["alignment"]; chars = "".join(al["characters"]); st, en = al["character_start_times_seconds"], al["character_end_times_seconds"]
    out, pos = [], 0
    for sid, disp in sentences:
        sp = speak(disp); i = chars.index(sp, pos); j = i + len(sp) - 1; pos = j + 1
        t0, t1 = st[i] + offset, en[j] + offset
        words, cps = disp.split(), []
        # caption chunks of ~3 words, timed proportionally to spoken characters
        chunks = [words[k:k+3] for k in range(0, len(words), 3)]
        n = sum(len(" ".join(c)) for c in chunks); acc = 0
        for c in chunks:
            l = len(" ".join(c)); a = t0 + (t1 - t0) * acc / n; acc += l; b = t0 + (t1 - t0) * acc / n
            cps.append({"t0": round(a, 3), "t1": round(b, 3), "text": " ".join(c)})
        out.append({"id": sid, "t0": round(t0, 3), "t1": round(t1, 3), "text": disp, "captions": cps})
    return out
def main():
    d = json.loads((ROOT / "scripts/scripts.json").read_text())
    body = json.loads((CACHE / "body.json").read_text())
    sents = [(f"s{i+1}", s) for i, s in enumerate(d["body"])] + [("cta", d["cta"])]
    out = {}
    for h in (1, 2, 3):
        hm = json.loads((CACHE / f"hook{h}.json").read_text()); hd = dur(CACHE / f"hook{h}.mp3")
        segs = spans(hm, [("hook", d["hooks"][h-1])], 0) + spans(body, sents, hd + PAUZE)
        wav = ROOT / f"public/vo/hook{h}.wav"
        subprocess.run(["ffmpeg","-v","error","-y","-i",str(CACHE/f"hook{h}.mp3"),"-i",str(CACHE/"body.mp3"),"-filter_complex",
            f"[0]apad=pad_dur={PAUZE}[a];[a][1]concat=n=2:v=0:a=1,loudnorm=I=-14:TP=-1:LRA=9","-ar","48000",str(wav)], check=True)
        out[f"hook{h}"] = {"total": round(dur(wav), 3), "segments": segs}
        print(h, out[f"hook{h}"]["total"])
    (ROOT / "src/timing.json").write_text(json.dumps(out, ensure_ascii=False, indent=1))
main()
