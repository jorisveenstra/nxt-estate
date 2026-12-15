"""
Bouwt src/data.json: timing per woord/zin (uit scripts/vo.json), shotlijst per hook en per body,
en de geanimeerde feitenlabels. Hard cuts only: elk shot is één doorlopend stuk van één bronclip.

Gebruik: python3 scripts/tijdlijn.py   (na scripts/maak_vo.py)
"""
import json
import math
import re
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
FPS = 30
PAUZE = 0.35   # stilte tussen hook en body
STAART = 2.0   # seconden na de laatste zin (CTA blijft staan)
MIN_RATE = 0.8  # clips mogen iets vertraagd worden afgespeeld, niet sneller dan echt

# Bronclips uit de Frame.io-bronnenbibliotheek van CCN (native 1080x1920, 24 fps).
# Clips met ingebakken labels worden vanaf de onder- of bovenkant ingezoomd zodat het label buiten beeld valt.
CLIPS = {
    "c01": ("CCN_01_exterieur-toren_9x16.mp4", 1.0, "50% 50%", "exterieur toren met weg"),
    "c02": ("CCN_02_kruispunt_9x16.mp4", 1.0, "50% 50%", "kruispunt met CCN-gebouw"),
    "c04": ("CCN_04_materieelgebouw_9x16.mp4", 1.3, "50% 100%", "materieelgebouw"),
    "c05": ("CCN_05_materieelgebouw-2_9x16.mp4", 1.3, "50% 100%", "materieelgebouw met mensen"),
    "c06": ("CCN_06_oogsthal_9x16.mp4", 1.0, "50% 50%", "oogsthal met circulaire materialen"),
    "c08": ("CCN_08_luchtfoto-afslag-a50_9x16.mp4", 1.4, "50% 0%", "luchtfoto afslag A50"),
    "c10": ("CCN_10_entree_9x16.mp4", 1.3, "0% 100%", "entree met balie"),
    "c11": ("CCN_11_centrale-ruimte_9x16.mp4", 1.35, "50% 100%", "centrale ruimte met balie"),
    "c12": ("CCN_12_atrium_9x16.mp4", 1.0, "50% 50%", "atrium"),
    "c14": ("CCN_14_congresruimte_9x16.mp4", 1.3, "50% 100%", "congresruimte"),
    "c15": ("CCN_15_kantoorruimte_9x16.mp4", 1.3, "50% 100%", "kantoorruimte"),
    "c16": ("CCN_16_kantoor-2_9x16.mp4", 1.0, "50% 50%", "kantoor"),
    "c18": ("CCN_18_werkplekken-uitzicht_9x16.mp4", 1.0, "50% 50%", "werkplekken met uitzicht"),
    "c19": ("CCN_19_kantoortuin_9x16.mp4", 1.0, "50% 50%", "kantoortuin"),
    "c20": ("CCN_20_lounge_9x16.mp4", 1.0, "50% 50%", "lounge"),
    "c21": ("CCN_21_vergaderruimte_9x16.mp4", 1.3, "50% 100%", "vergaderruimte"),
    "c22": ("CCN_22_opleidingsruimte_9x16.mp4", 1.3, "50% 100%", "opleidingsruimte"),
    "c23": ("CCN_23_parkeerterrein-avond_9x16.mp4", 1.0, "50% 50%", "parkeerterrein en gevel bij avond"),
}

# Shots per zin (laatste = CTA). Vrije clips vullen aan als een lijst opraakt.
BODY_SHOTS = {
    "1": [["c01", "c10"], ["c06", "c12"], ["c23", "c04"], ["c21", "c11"], ["c14", "c20"],
          ["c15", "c19", "c18"], ["c08", "c02"], ["c16", "c05"], ["c22", "c11", "c01"]],
    "2": [["c01", "c15"], ["c19", "c18"], ["c10", "c11"], ["c12", "c20"], ["c14", "c22"],
          ["c21", "c16"], ["c23", "c02"], ["c18", "c06", "c01"]],
    "3": [["c01", "c10"], ["c06", "c04"], ["c18", "c15"], ["c14"], ["c22", "c20"],
          ["c08", "c23", "c02"], ["c12", "c16"], ["c21", "c11", "c19"]],
}
HOOK_SHOTS = {
    "1": [["c02", "c05"], ["c22", "c19"], ["c12", "c04"], ["c05", "c22"], ["c23", "c02"]],
    "2": [["c19", "c20"], ["c20", "c14"], ["c10", "c11"], ["c16", "c19"], ["c02", "c14"]],
    "3": [["c21", "c14"], ["c14", "c22"], ["c04", "c12"], ["c11", "c14"], ["c23", "c02"]],
}
POOL = ["c12", "c19", "c20", "c16", "c18", "c22", "c02", "c05", "c04", "c15", "c11", "c21", "c10", "c23", "c14", "c06"]

# Feitenlabels: (zin-index, triggerwoord, tekst). Alleen feiten uit het script.
CALLOUTS = {
    "1": [(0, "Heerde", "HEERDE · GELDERLAND"), (1, "provinciehuis", "UIT HET PROVINCIEHUIS"), (1, "vloeren", "VLOEREN · GEVELS · KOZIJNEN"),
          (2, "energielabel", "ENERGIELABEL A++"), (2, "800", "800 ZONNEPANELEN"), (2, "5", "5 ACCU'S"),
          (3, "hergebruik", "HOOGWAARDIG HERGEBRUIK"), (4, "CCN-netwerk", "CCN-NETWERK"), (5, "50", "50–600 M²"),
          (5, "eerste", "VERDIEPING 1 T/M 7"), (6, "A50", "A50 · AFSLAG 28"), (6, "300", "300+ PARKEERPLAATSEN"),
          (7, "oplevering", "OPLEVERING BEOOGD Q4 2028")],
    "2": [(0, "50", "VANAF 50 M²"), (0, "indeling", "INDELING IN OVERLEG"), (1, "600", "TOT 600 M²"), (1, "eerste", "VERDIEPING 1 T/M 7"),
          (2, "balie", "BEMENSTE BALIE"), (2, "energielabel", "ENERGIELABEL A++"), (3, "ontmoetingsruimte", "ONTMOETEN & FLEXWERKEN"),
          (4, "CCN-netwerk", "CCN-NETWERK"), (5, "contacten", "GROEIEN IN HET NETWERK"), (6, "oplevering", "OPLEVERING BEOOGD Q4 2028")],
    "3": [(0, "circulaire", "CIRCULAIRE AMBITIE"), (1, "provinciehuis", "UIT HET PROVINCIEHUIS"), (1, "energielabel", "ENERGIELABEL A++"),
          (2, "600", "TOT 600 M²"), (2, "topfloor", "TOPFLOOR · PANORAMA"), (3, "150", "CONFERENTIE · 150 PERSONEN"),
          (4, "CCN-netwerk", "CCN-NETWERK"), (5, "A50", "VIA DE A50"), (5, "300", "300+ PLEKKEN"), (5, "transferium", "BUS · TRANSFERIUM HORSTHOEK"),
          (6, "oplevering", "OPLEVERING BEOOGD Q4 2028")],
}
HOOK_KICKER = {"1": "CIRCULAIR BOUWEN", "2": "START-UPS & SCALE-UPS", "3": "OVERHEID & MAATSCHAPPIJ"}
# Woorden die in de ondertitels koraal oplichten
ACCENT = ["circulair", "circulaire", "a++", "800", "zonnepanelen", "provinciehuis", "hergebruik", "ccn-netwerk", "50", "600", "a50",
          "300", "2028", "heerde", "netwerk", "groeit", "groeien", "150", "topfloor", "panoramisch", "gevel", "muren", "pioniers",
          "contacten", "investeerders", "voorbeeld", "gesprek", "knop"]


def duur(pad):
    return float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(pad)],
                                capture_output=True, text=True).stdout)


def display_words(spoken, display_text):
    toks = display_text.split()
    assert len(toks) == len(spoken), (len(toks), len(spoken), display_text[:60])
    return [[s, e, t] for (s, e, _), t in zip(spoken, toks)]


def shots_for(scenes, lens, start_used=()):
    """scenes: [(start, end, [clip...])] -> [{clip, from, to, offset, rate}]"""
    used = {c: 0.0 for c in start_used}
    out = []
    for start, end, wish in scenes:
        t = start
        queue = [c for c in wish if c not in used] + [c for c in wish if c in used]
        queue += [c for c in POOL if c not in used and c not in queue] + sorted([c for c in POOL if c in used and c not in queue], key=lambda c: used[c])
        while end - t > 0.05:
            clip = queue.pop(0)
            if out and out[-1]["clip"] == clip:
                continue
            offset = used.get(clip, 0.0)
            avail = lens[clip] - 0.15 - offset
            if avail < 1.0:
                offset, avail = 0.0, lens[clip] - 0.15
            span = min(end - t, avail / MIN_RATE)
            rest = end - t - span
            if 0 < rest < 1.0:  # geen piepkleine shots: deze clip iets korter, volgende langer
                span = max(1.0, span - (1.0 - rest)) if span > 2.0 else span + rest
                if span > avail / MIN_RATE:
                    span = end - t
            rate = min(1.0, avail / span)
            out.append({"clip": clip, "from": round(t, 3), "to": round(t + span, 3), "offset": round(offset, 3), "rate": round(rate, 3)})
            used[clip] = offset + span * rate
            t += span
    return out


def main():
    scripts = json.loads((ROOT / "scripts/scripts.json").read_text())
    vo = json.loads((ROOT / "scripts/vo.json").read_text())
    lens = {c: duur(ROOT / "public/clips" / f) for c, (f, *_r) in CLIPS.items()}
    data = {"fps": FPS, "pause": PAUZE, "tail": STAART, "accent": ACCENT, "clips": {}, "bodies": {}, "hooks": {}}
    for c, (f, zoom, origin, label) in CLIPS.items():
        data["clips"][c] = {"file": f"clips/{f}", "len": round(lens[c], 3), "zoom": zoom, "origin": origin, "label": label}
    for b, d in scripts.items():
        zinnen = d["zinnen"] + [" ".join(d["cta"])]
        words = display_words(vo[f"b{b}"]["woorden"], " ".join(zinnen))
        dur = vo[f"b{b}"]["duur"]
        frames = math.ceil((dur + STAART) * FPS)
        scenes, i = [], 0
        for k, z in enumerate(zinnen):
            n = len(z.split())
            ws = words[i:i + n]
            i += n
            scenes.append({"start": 0.0 if k == 0 else ws[0][0], "words": ws, "cta": k == len(zinnen) - 1})
        for k, sc in enumerate(scenes):
            sc["end"] = scenes[k + 1]["start"] if k + 1 < len(scenes) else frames / FPS
        callouts = []
        for zi, trig, tekst in CALLOUTS[b]:
            ws = scenes[zi]["words"]
            hit = next(w for w in ws if re.sub(r"[^\w+-]", "", w[2]).lower().startswith(trig.lower()))
            callouts.append({"at": round(hit[0], 3), "end": round(scenes[zi]["end"], 3), "text": tekst})
        shots = shots_for([(sc["start"], sc["end"], BODY_SHOTS[b][k]) for k, sc in enumerate(scenes)], lens)
        data["bodies"][b] = {"dur": dur, "frames": frames, "scenes": scenes, "callouts": callouts, "shots": shots,
                             "ctaStart": scenes[-1]["start"], "kicker": HOOK_KICKER[b]}
        for h, hook in enumerate(d["hooks"], start=1):
            hv = vo[f"b{b}h{h}"]
            hframes = math.ceil((hv["duur"] + PAUZE) * FPS)
            hw = display_words(hv["woorden"], hook)
            first_body = shots[0]["clip"]
            wish = [c for c in HOOK_SHOTS[b][h - 1] if c != first_body]
            hshots = shots_for([(0.0, hframes / FPS, wish)], lens, start_used=())
            assert hshots[-1]["clip"] != first_body or len(hshots) > 1
            data["hooks"][f"{b}-{h}"] = {"dur": hv["duur"], "frames": hframes, "words": hw, "shots": hshots, "text": hook}
    (ROOT / "src/data.json").write_text(json.dumps(data, ensure_ascii=False, indent=1))
    for b, bd in data["bodies"].items():
        print(f"body {b}: {bd['frames']} frames, {len(bd['shots'])} shots: " + " ".join(f"{s['clip']}({s['to']-s['from']:.1f}@{s['rate']})" for s in bd["shots"]))
    for k, hd in data["hooks"].items():
        print(f"hook {k}: {hd['frames']} fr " + " ".join(f"{s['clip']}({s['to']-s['from']:.1f}@{s['rate']})" for s in hd["shots"]))


if __name__ == "__main__":
    main()
