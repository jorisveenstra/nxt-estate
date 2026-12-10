"""
Haalt de hergebruikte bibliotheekclips (scripts/clips-bronnen.json) opnieuw op uit de Frame.io-
bronnenbibliotheek van het project, via de portal-bridge (../portal_bridge.py, PortalBridge.library()).
De eigen uitsneden (dorp-*, bouw-luchtbeeld) zitten in deze archiefmap; het ffmpeg-recept staat erbij.
Controleert elke download op SHA256. Gebruik binnen een geclaimde portal-job:
    python3 scripts/haal_clips.py <jobUrl>   (jobToken via omgevingsvariabele NXT_JOB_TOKEN)
"""
import hashlib, json, os, subprocess, sys
from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT.parent))
from portal_bridge import PortalBridge

bron = json.loads((ROOT / "scripts/clips-bronnen.json").read_text())["bibliotheek"]
bridge = PortalBridge(sys.argv[1], os.environ["NXT_JOB_TOKEN"], ["https://portal.nxt-estate.com"])
assets = {a["id"]: a for a in bridge.library()["assets"]}
(ROOT / "public/clips").mkdir(parents=True, exist_ok=True)
for naam, info in bron.items():
    doel = ROOT / f"public/clips/{naam}.mp4"
    if not doel.exists():
        subprocess.run(["curl", "-sSf", "-o", str(doel), assets[info["frameio_library_asset_id"]]["downloadUrl"]], check=True)
    assert hashlib.sha256(doel.read_bytes()).hexdigest() == info["sha256"], naam
    print("ok", naam)
