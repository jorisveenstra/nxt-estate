"""
Revisie 3: kortere call to action "Klik op de knop hieronder voor meer informatie."

In plaats van de hele body opnieuw te laten inspreken (en te betalen) wordt per body alleen de nieuwe CTA
gegenereerd met ElevenLabs (eleven_v4, zelfde stem, previous_text = laatste zin van de body voor een
natuurlijke aansluiting). De body-opname van revisie 2 wordt vlak na de laatste zin afgeknipt en de nieuwe
CTA eraan geplakt:

  public/vo/b<b>_body_rev2.mp3   ongewijzigde body + oude CTA (revisie 2, eleven_v4)
  public/vo/b<b>_cta.mp3         nieuwe CTA (eleven_v4)
  public/vo/b<b>_body.mp3        samengesteld: body (tot na de laatste zin) + nieuwe CTA

src/vo.json krijgt de nieuwe woordtiming; de oude staat in scripts/vo_rev2.json. Herkomst per aanvraag in
scripts/tts-cache/<hash>.meta.json (via maak_vo.tts, dat een betaalde aanvraag nooit blind herhaalt).

LET OP: draai hierna NIET opnieuw scripts/maak_vo.py; dat zou de volledige body (met nieuwe CTA-tekst)
opnieuw laten genereren.

Gebruik: python3 scripts/maak_cta.py
"""
import json
import shutil
import subprocess
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import maak_vo  # noqa: E402

ROOT = maak_vo.ROOT
VO = maak_vo.VO
PAUZE = 0.35  # s na het laatste woord van de body, vóór de nieuwe CTA


def main():
    scripts = json.loads((ROOT / "scripts/scripts.json").read_text())
    vo_pad, rev2_pad = ROOT / "src/vo.json", ROOT / "scripts/vo_rev2.json"
    if not rev2_pad.exists():
        shutil.copy(vo_pad, rev2_pad)
    rev2 = json.loads(rev2_pad.read_text())
    vo = json.loads(vo_pad.read_text())
    for b, d in scripts.items():
        naam = f"b{b}_body"
        oud = VO / f"{naam}_rev2.mp3"
        if not oud.exists():
            shutil.copy(VO / f"{naam}.mp3", oud)
        n_zin = sum(len(z.split()) for z in d["zinnen"])
        w_oud = rev2[naam]["woorden"]
        knip = min(w_oud[n_zin - 1][1] + PAUZE, w_oud[n_zin][0] - 0.02)
        cta_naam, h, al = maak_vo.tts(f"b{b}_cta", d["cta"], vorige=d["zinnen"][-1])
        if al is None:
            raise SystemExit(f"{cta_naam}: geen woordtiming beschikbaar")
        meta = json.loads((maak_vo.CACHE / f"{h}.meta.json").read_text())
        assert meta["model_id"] == "eleven_v4" and meta["voice_id"] == maak_vo.VOICE
        w_cta = maak_vo.woorden(al)
        assert len(w_cta) == len(d["cta"].split()), (cta_naam, w_cta)
        tmp = VO / f"{naam}.tmp.mp3"
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(oud), "-i", str(VO / f"{cta_naam}.mp3"),
                        "-filter_complex",
                        f"[0]aresample=44100,atrim=0:{knip:.3f},afade=t=out:st={knip - 0.05:.3f}:d=0.05[a];"
                        "[1]aresample=44100[c];[a][c]concat=n=2:v=0:a=1[o]",
                        "-map", "[o]", "-c:a", "libmp3lame", "-b:a", "128k", str(tmp)], check=True)
        tmp.replace(VO / f"{naam}.mp3")
        woorden = w_oud[:n_zin] + [[round(s + knip, 3), round(e + knip, 3), w] for s, e, w in w_cta]
        vo[naam] = {
            "woorden": woorden, "duur": round(maak_vo.duur(VO / f"{naam}.mp3"), 3),
            "cache": rev2[naam]["cache"], "model_id": "eleven_v4", "voice_id": maak_vo.VOICE,
            "request_id": rev2[naam]["request_id"],
            "samengesteld": {"knip_s": round(knip, 3), "body_rev2": rev2[naam]["cache"],
                             "cta": {"cache": h, "request_id": meta.get("request_id"),
                                     "history_item_id": meta.get("history_item_id"),
                                     "character_cost": meta.get("character_cost"), "tekst": d["cta"]}},
        }
        print(f"{naam}: knip {knip:.2f}s + CTA -> {vo[naam]['duur']:.2f}s", flush=True)
    vo_pad.write_text(json.dumps(vo, ensure_ascii=False, indent=0))


if __name__ == "__main__":
    main()
