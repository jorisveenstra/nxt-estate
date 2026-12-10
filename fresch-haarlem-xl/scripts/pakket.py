"""
Maakt per variant een bewerkbaar bronpakket (ZIP, < 200 MB): Remotion-bron, package.json + lockfile,
voice-over (eleven_v4) van deze body/hook, muziekbed, fonts/logo, en de gebruikte clips als
edit-proxy (CRF 26, zelfde bestandsnaam/afmeting). De originele clips staan in de Frame.io-
projectbibliotheek (zie scripts/bronnen.json: libraryAssetId + sha256 + generationId).
Geen node_modules, .git, sleutels, tokens of definitieve MP4's.

Gebruik: python3 scripts/pakket.py <proxy-clipmap> <uitmap>
"""
import json, sys, zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
REPO = ROOT.parent
SKIP = {"tts-cache", "tmp", "__pycache__"}


def files_under(d):
    for p in sorted(d.rglob("*")):
        if p.is_file() and not (set(p.relative_to(ROOT).parts) & SKIP):
            yield p


def main():
    proxy, uit = Path(sys.argv[1]), Path(sys.argv[2])
    uit.mkdir(parents=True, exist_ok=True)
    t = json.loads((ROOT / "src/timing.json").read_text())["bodies"]
    bron = json.loads((ROOT / "scripts/bronnen.json").read_text())["clips"]
    prov = json.loads((ROOT / "public/vo/provenance.json").read_text())
    for b, body in t.items():
        for h, hook in enumerate(body["hooks"], 1):
            aliases = sorted({s.split("@")[0] for z in body["zinnen"] for s in z["shots"]} | {hook["shot"].split("@")[0]})
            z = uit / f"Body{b}-Hook{h}-bron.zip"
            with zipfile.ZipFile(z, "w", zipfile.ZIP_DEFLATED) as zf:
                base = "fresch-haarlem-xl/"
                for p in ["package.json", "remotion.config.ts", "tsconfig.json", "README.md"]:
                    zf.write(ROOT / p, base + p)
                zf.write(REPO / "package.json", "package-root.json")
                zf.write(REPO / "package-lock.json", "package-lock.json")
                for d in ["src", "scripts", "public/fonts", "public/logo"]:
                    for p in files_under(ROOT / d):
                        zf.write(p, base + str(p.relative_to(ROOT)))
                zf.write(ROOT / "public/muziek/muziek.mp3", base + "public/muziek/muziek.mp3")
                zf.write(ROOT / "public/muziek/provenance.json", base + "public/muziek/provenance.json")
                for n in [f"b{b}_body.wav", f"b{b}h{h}_hook.wav"]:
                    zf.write(ROOT / "public/vo" / n, base + "public/vo/" + n)
                zf.writestr(base + "public/vo/provenance.json", json.dumps({k: v for k, v in prov.items() if k in (f"b{b}_body.wav", f"b{b}h{h}_hook.wav")}, ensure_ascii=False, indent=1))
                for a in aliases:
                    rel = bron[a]["bestand"]
                    zf.write(proxy / Path(rel).name, base + "public/" + rel)
                zf.writestr(base + "VARIANT.json", json.dumps({
                    "titel": f"Body {b} Hook {h}", "compositie": f"Body{b}-Hook{h}", "segmenten": [f"Seg-B{b}-H{h}", f"Seg-B{b}-Body"],
                    "clips": {a: bron[a] for a in aliases},
                    "clipsInZip": "edit-proxy CRF 26 (1080x1920); vervang door originelen uit Frame.io (libraryAssetId) voor eindkwaliteit",
                    "voiceover": {"model_id": "eleven_v4", "voice_id": "YgjXqgzBJa9op0K278OW"},
                    "muziek": {"model_id": "music_v1", "song_id": json.loads((ROOT / "public/muziek/provenance.json").read_text()).get("song_id")},
                    "geluidseffecten": "uit (productiebeleid)", "formaat": "1080x1920, 30 fps, harde cuts",
                }, ensure_ascii=False, indent=1))
            mb = z.stat().st_size / 1e6
            assert mb < 200, (z, mb)
            print(z.name, f"{mb:.1f} MB", len(aliases), "clips")


if __name__ == "__main__":
    main()
