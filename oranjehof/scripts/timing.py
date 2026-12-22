"""Woordtiming uit de eleven_v4-uitlijning -> src/timing.json (per body en per hook), met stiltes ingekort."""
import json, subprocess
from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent
VO = ROOT / "public/vo"
MAX, NIEUW = 0.42, 0.32  # stiltes langer dan MAX s worden ingekort tot NIEUW s


def woorden(al):
    uit, cur, s, e = [], "", None, None
    for ch, a, b in zip(al["characters"] + [" "], al["character_start_times_seconds"] + [0], al["character_end_times_seconds"] + [0]):
        if ch.isspace():
            if cur:
                uit.append([s, e, cur])
            cur, s = "", None
            continue
        s = a if s is None else s
        cur, e = cur + ch, b
    return uit


def stiltes(mp3):
    r = subprocess.run(["ffmpeg", "-i", str(mp3), "-af", "silencedetect=n=-38dB:d=0.12", "-f", "null", "-"], capture_output=True, text=True).stderr
    st, uit = None, []
    for l in r.splitlines():
        if "silence_start" in l:
            st = float(l.split("silence_start:")[1])
        elif "silence_end" in l:
            uit.append((max(0, st), float(l.split("silence_end:")[1].split("|")[0])))
    return uit


def verwerk(naam):
    d = json.loads((VO / f"{naam}.json").read_text())
    ws = woorden(d["alignment"])
    sil = stiltes(VO / f"{naam}.mp3")
    dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(VO / f"{naam}.mp3")], capture_output=True, text=True).stdout)
    # echte stiltes in het geluid bepalen waar geknipt wordt: begin/eind strak, lange pauzes korter
    begin, eind = 0.0, dur
    if sil and sil[0][0] < 0.05:
        begin = max(0, sil[0][1] - 0.06); sil = sil[1:]
    if sil and sil[-1][1] > dur - 0.08:
        eind = min(dur, sil[-1][0] + 0.12); sil = sil[:-1]
    stuk, a = [], begin
    for x, y in sil:
        if y - x > MAX:
            stuk.append((a, x + NIEUW * 0.6)); a = y - NIEUW * 0.4
    stuk.append((a, eind))

    def om(t):
        tot = 0.0
        for p, q in stuk:
            if t <= q:
                return round(tot + max(0, t - p), 3)
            tot += q - p
        return round(tot, 3)
    f = "".join(f"[0]atrim={p:.3f}:{q:.3f},asetpts=PTS-STARTPTS,afade=t=in:d=0.008,afade=t=out:st={max(0,q-p-0.01):.3f}:d=0.01[s{i}];" for i, (p, q) in enumerate(stuk))
    f += "".join(f"[s{i}]" for i in range(len(stuk))) + f"concat=n={len(stuk)}:v=0:a=1,loudnorm=I=-15:TP=-1.5:LRA=9,aresample=48000[o]"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(VO / f"{naam}.mp3"), "-filter_complex", f, "-map", "[o]", "-ac", "1", str(VO / f"{naam}.wav")], check=True)
    return [[om(s), om(e), w] for s, e, w in ws], round(sum(q - p for p, q in stuk), 3)


def main():
    s = json.loads((ROOT / "scripts/scripts.json").read_text())
    uit = {}
    for b, d in s.items():
        ws, dur = verwerk(b)
        i, zinnen = 0, []
        for zid, tekst in d["zinnen"]:
            gesproken = tekst.replace("A++++", "A vier plus").split()
            deel = ws[i:i + len(gesproken)]
            assert [w[2] for w in deel] == gesproken, (deel, gesproken)
            i += len(gesproken)
            zinnen.append({"id": zid, "woorden": terug(deel)})
        assert i == len(ws)
        uit[b] = {"duur": dur, "zinnen": zinnen}
        for h in range(1, len(d["hooks"]) + 1):
            hw, hd = verwerk(f"{b}h{h}")
            uit[f"{b}h{h}"] = {"duur": hd, "zinnen": [{"id": "hook", "woorden": terug(hw)}]}
    (ROOT / "src/timing.json").write_text(json.dumps(uit, ensure_ascii=False))
    for k, v in uit.items():
        print(k, v["duur"], [(z["id"], z["woorden"][0][0], z["woorden"][-1][1]) for z in v["zinnen"]] if "h" not in k else "")


def terug(ws):
    uit, i = [], 0
    while i < len(ws):
        if ws[i][2] == "A" and i + 2 < len(ws) and ws[i + 1][2] == "vier":
            uit.append([ws[i][0], ws[i + 2][1], ws[i + 2][2].replace("plus", "A++++")]); i += 3
        else:
            uit.append(ws[i]); i += 1
    return uit


if __name__ == "__main__":
    main()
