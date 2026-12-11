"""
Bouwt per variant een bewerkbaar bronarchief (ZIP, max 200 MB) voor latere revisies:
Remotion-broncode, package.json + lockfile, scripts, fonts, voice-overs (eleven_v4, met herkomst),
muziekstem (music_v1, met instellingen), woordtiming en productie.json.

De 11 bewegingsclips (samen ca. 400 MB) passen niet binnen de limiet; ze staan ongewijzigd in de
Frame.io-Bronnenbibliotheek van Pattistpark II. src/clips.json bevat per clip asset-id, titel, sha256,
bron-sha256 en generatie-id, zodat ze bij een revisie exact (op hash gecontroleerd) terug te halen zijn
naar public/clips/<letter>.mp4.

Geen node_modules, .git, .env, sleutels, portal-tokens of gerenderde MP4's.

Gebruik: python3 scripts/maak_zip.py <body> <hook> <uitvoer.zip>
"""
import json
import sys
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
REPO = ROOT.parent
VERBODEN = ("node_modules", ".git", ".env", "out", ".nxt-", "__pycache__")


def bestanden():
    for p in sorted(ROOT.rglob("*")):
        rel = p.relative_to(ROOT)
        if p.is_dir() or p.is_symlink() or any(part.startswith(VERBODEN) for part in rel.parts):
            continue
        if rel.parts[0] == "public" and len(rel.parts) > 1 and rel.parts[1] == "clips":
            continue  # zie docstring: clips via de Bronnenbibliotheek
        if rel.parts[:2] == ("scripts", "tts-cache") and not p.name.endswith(".meta.json"):
            continue  # audio staat al als mp3 in public/vo
        if p.suffix in (".mp4", ".zip", ".log") or rel.parts[:2] == ("scripts", "clip-cache") and p.suffix != ".json":
            continue
        yield p, str(rel)


def main():
    b, h, uit = int(sys.argv[1]), int(sys.argv[2]), Path(sys.argv[3])
    vo = json.loads((ROOT / "src/vo.json").read_text())
    productie = {
        "titel": f"Body {b} Hook {h}",
        "project": "Pattistpark II (Terneuzen)",
        "compositions": [f"Hook{b}-{h}", f"Body{b}"],
        "opbouw": "Hook<b>-<h> + Body<b>, harde cut, samengevoegd en gemixt door scripts/render.py",
        "formaat": {"width": 1080, "height": 1920, "fps": 30, "codec": "h264", "crf": 24},
        "voiceover": {"model_id": "eleven_v4", "voice_id": "YgjXqgzBJa9op0K278OW",
                      "hook": vo[f"b{b}_h{h}"] | {"woorden": None}, "body": vo[f"b{b}_body"] | {"woorden": None}},
        "muziek": json.loads((ROOT / "public/muziek/kerst.meta.json").read_text()),
        "geluidseffecten": "uitgeschakeld (productionPolicy.soundEffects.enabled = false)",
        "grafiek": "a_lot (max 35% van het beeld): fijne sneeuwkristallen/bokeh, gouden slinger met lichtjes, woordmerk, callouts, kerstbanner, CTA-kaart met knop Meer informatie",
        "revisie": [
            "Clip B vervangen: nieuwe rechte push-in (veo-3.1-generate-001, generatie ajdd3NO6uKINpvO9mQk7); de oude clip toonde vanaf ca. 36 s een niet-bestaand zwart gebouw",
            "Open dag za 9 januari 11.00-15.00: zonder afspraak, aanmelden niet nodig; volledig ingerichte modelwoning",
            "CTA-knop: brochure en prijslijst met alle nog beschikbare appartementen; optanten melden zich aan voor de exclusieve preview op vrijdag",
            "Kerstdecor chiquer: gouden slinger, fijne kristallen en bokeh, banner met gouden haarlijnen",
            "Body-voice-overs opnieuw met eleven_v4 (zelfde stem); hooks hergebruikt (eleven_v4-herkomst in scripts/tts-cache)",
            "Muziekstem music_v1 hergebruikt, in render.py verlengd met een audio-crossfade",
            "Revisie 3: CTA ingekort tot 'Klik op de knop hieronder voor meer informatie.' Alleen de CTA opnieuw ingesproken (eleven_v4, zelfde stem, scripts/maak_cta.py) en achter de body van revisie 2 geplakt; CTA-kaart vereenvoudigd tot knop 'Meer informatie'; clips en muziek hergebruikt"],
        "huisstijl": "https://pattistpark-ii-modelwoning.afspraakbij.info — Poppins, #1b1714, #f3ece3, #AF9982",
        "clips": "zie src/clips.json (Frame.io-Bronnenbibliotheek, niet in dit archief)",
    }
    with zipfile.ZipFile(uit, "w", zipfile.ZIP_DEFLATED) as z:
        for p, rel in bestanden():
            z.write(p, f"pattistpark-ii/{rel}")
        z.write(REPO / "package.json", "package.json")
        z.write(REPO / "package-lock.json", "package-lock.json")
        z.writestr("pattistpark-ii/productie.json", json.dumps(productie, ensure_ascii=False, indent=1))
    grootte = uit.stat().st_size
    assert grootte < 200_000_000, grootte
    print(f"{uit.name}: {grootte / 1e6:.1f} MB")


if __name__ == "__main__":
    main()
