"""
Maakt per video een bewerkbaar bronarchief (ZIP): de Remotion-broncode, package.json + lockfile,
alleen de media die die video gebruikt (clips, voice-over, muziek, fonts, logo's), timing/provenance
en compositie-instellingen. Geen node_modules, .git, renders, .env, sleutels of portal-tokens.

Gebruik: python3 scripts/bron_zip.py <body> <hook> <uit.zip>
"""
import json
import sys
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
REPO = ROOT.parent
SKIP_PARTS = {"node_modules", "out", ".git", ".cache", "__pycache__"}
SKIP_NAMES = {".env", ".elevenlabs", "credentials.json"}


def main():
    b, h, uit = sys.argv[1], sys.argv[2], Path(sys.argv[3])
    data = json.loads((ROOT / "src/data.json").read_text())
    clips = {s["clip"] for s in data["bodies"][b]["shots"]} | {s["clip"] for s in data["hooks"][f"{b}-{h}"]["shots"]}
    media = {data["clips"][c]["file"] for c in clips} | {f"vo/b{b}.wav", f"vo/b{b}h{h}.wav", f"muziek/b{b}.mp3"}
    bestanden = []
    for p in sorted(ROOT.rglob("*")):
        rel = p.relative_to(ROOT)
        if p.is_dir() or p.is_symlink() or SKIP_PARTS & set(rel.parts) or p.name in SKIP_NAMES or p.name.startswith(".nxt-"):
            continue
        if rel.parts[0] == "public" and rel.parts[1] in ("clips", "vo", "muziek") and "/".join(rel.parts[1:]) not in media:
            continue
        if rel.parts[:2] == ("scripts", "tts-cache") and p.suffix == ".mp3":
            continue  # de genormaliseerde wav's staan in public/vo; json + meta blijven voor timing/provenance
        bestanden.append((p, "ccn/" + rel.as_posix()))
    for naam in ("package.json", "package-lock.json", "README.md"):
        bestanden.append((REPO / naam, naam))
    instellingen = {
        "composition": f"Body{b}-Hook{h}", "title": f"Body {b} Hook {h}", "width": 1080, "height": 1920, "fps": data["fps"],
        "aspectRatio": "9:16", "transitions": "hard cuts only", "graphics": "a_lot (<=35% overlay)",
        "voiceover": {"provider": "elevenlabs", "model_id": "eleven_v4", "voice_id": "YgjXqgzBJa9op0K278OW", "provenance": "ccn/scripts/tts-cache/*.meta.json"},
        "music": {"provider": "elevenlabs", "model_id": "music_v1", "stem": f"ccn/public/muziek/b{b}.mp3", "provenance": f"ccn/scripts/muziek-cache/b{b}.meta.json"},
        "soundEffects": "disabled",
        "footage": "bestaande portretclips uit de Frame.io-bronnenbibliotheek, zie ccn/scripts/bronnen.json",
        "render": "cd ccn && npm run render  (of: npx remotion render Body%s-Hook%s out.mp4)" % (b, h),
        "node_modules": "npm ci in de root; ccn/node_modules is een symlink naar ../node_modules",
    }
    with zipfile.ZipFile(uit, "w", zipfile.ZIP_DEFLATED) as z:
        for p, naam in bestanden:
            comp = zipfile.ZIP_STORED if p.suffix in (".mp4", ".mp3", ".png", ".jpg") else zipfile.ZIP_DEFLATED
            z.write(p, naam, compress_type=comp)
        z.writestr("ccn/compositie.json", json.dumps(instellingen, ensure_ascii=False, indent=1))
    print(uit, f"{uit.stat().st_size / 1e6:.1f} MB", len(bestanden), "bestanden")


if __name__ == "__main__":
    main()
