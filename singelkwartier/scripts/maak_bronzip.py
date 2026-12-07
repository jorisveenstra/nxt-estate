"""
Bewerkbaar bronarchief per video: Remotion-bron, package.json + lockfile, voice-overs (eleven_v4),
muziekbed, gebruikte clips, startbeelden/originelen, timing, provenance (request-/generatie-ID's, hashes).
Geen node_modules, .git, .env, sleutels, renders of tokens.

Clips die niet binnen het groottebudget passen staan in bibliotheek-manifest.json met hun
Frame.io-bibliotheek-ID en SHA256 (Bronnenbibliotheek van het project), zodat ze exact terug te halen zijn.

Gebruik: python3 scripts/maak_bronzip.py b1h1 out/bron/Body-1-Hook-1.zip
"""
import hashlib
import json
import re
import sys
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
BUDGET = 185_000_000


def clips_voor(hk):
    cfg = (ROOT / "src/config.ts").read_text()
    hook = re.search(rf"{hk}: \[([^\]]*)\]", cfg).group(1)
    b = hk[:2]
    body = re.search(rf"\n  {b}: \[(.*?)\n  \],", cfg, re.S).group(1)
    namen = re.findall(r'"([^"]+)"', hook)
    for lijst in re.findall(r"clips: \[([^\]]*)\]", body):
        namen += re.findall(r'"([^"]+)"', lijst)
    return list(dict.fromkeys(namen))


def sha(p):
    return hashlib.sha256(p.read_bytes()).hexdigest()


def main():
    hk, doel = sys.argv[1], Path(sys.argv[2])
    b, h = hk[:2], hk[3:]
    doel.parent.mkdir(parents=True, exist_ok=True)
    bron = json.loads((ROOT / "scripts/clips-bron.json").read_text())
    gen = json.loads((ROOT / "scripts/clips-generaties.json").read_text())
    lib = json.loads((ROOT / "scripts/bibliotheek-nieuw.json").read_text())
    gen_key = {"int-f": "type F", "int-h": "type H", "int-a": "type A"}

    vast = [ROOT / p for p in ("package.json", "remotion.config.ts", "tsconfig.json", ".gitignore", "README.md", "BRANDING.md")]
    vast += [ROOT.parent / "package-lock.json"]
    vast += sorted((ROOT / "src").rglob("*"))
    vast += [p for p in sorted((ROOT / "scripts").glob("*")) if p.is_file() and p.suffix in (".py", ".json", ".jsonl")]
    vast += sorted((ROOT / "public/fonts").glob("*")) + sorted((ROOT / "public/brand").glob("*"))
    vast += sorted((ROOT / "public/vo").glob("*.mp3")) + sorted((ROOT / "public/muziek").glob("*.mp3"))
    vast += sorted((ROOT / "bronnen").rglob("*.jpg"))
    vast = [p for p in vast if p.is_file()]
    gebruikt = clips_voor(hk)
    # nieuw gegenereerde clips eerst (originelen bewaren), daarna hergebruikte
    gebruikt.sort(key=lambda c: (c not in gen_key, (ROOT / f"public/clips/{c}.mp4").stat().st_size))
    totaal = sum(p.stat().st_size for p in vast)
    mee, verwijzing = [], {}
    for c in gebruikt:
        p = ROOT / f"public/clips/{c}.mp4"
        if totaal + p.stat().st_size <= BUDGET:
            mee.append(p)
            totaal += p.stat().st_size
        else:
            info = bron.get(c) or {}
            if c in gen_key:
                naam = next(k for k in gen if gen_key[c] in k)
                info = {"libraryAssetId": lib[naam]["clip"], "title": naam, "generationId": gen[naam]["generation_id"]}
            verwijzing[c] = {**info, "sha256": sha(p), "pad": f"public/clips/{c}.mp4"}
    manifest = {"video": f"Body {b[1:]} Hook {h}", "composities": [f"Hook-{hk}", f"Body-{b}", f"Body{b[1:]}-Hook{h}"],
                "clipsInArchief": [p.name for p in mee], "clipsInBronnenbibliotheek": verwijzing,
                "voiceover": {"model_id": "eleven_v4", "voice_id": "YgjXqgzBJa9op0K278OW",
                              "bestanden": [f"public/vo/{hk}-hook.mp3", f"public/vo/{b}-body.mp3"],
                              "provenance": "scripts/provenance.jsonl"},
                "muziek": "scripts/muziek.json", "geluidseffecten": "uitgeschakeld (geen)",
                "revisie": "2: geen carport-/overkappingsbeeld bij parkeren; oplevering 4e kwartaal 2027 als label (zie README)",
                "formaat": "1080x1920, 30 fps, staand 9:16, harde cuts"}
    with zipfile.ZipFile(doel, "w", zipfile.ZIP_DEFLATED, compresslevel=6) as z:
        for p in vast + mee:
            arc = "package-lock.json" if p == ROOT.parent / "package-lock.json" else str(p.relative_to(ROOT))
            comp = zipfile.ZIP_STORED if p.suffix in (".mp4", ".mp3", ".jpg", ".woff2", ".png") else zipfile.ZIP_DEFLATED
            z.write(p, f"singelkwartier/{arc}", compress_type=comp)
        z.writestr("singelkwartier/bibliotheek-manifest.json", json.dumps(manifest, ensure_ascii=False, indent=1))
    print(doel.name, round(doel.stat().st_size / 1e6, 1), "MB;", len(mee), "clips mee,", len(verwijzing), "via bibliotheek")


if __name__ == "__main__":
    main()
