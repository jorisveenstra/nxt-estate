"""
Maakt nieuwe Veo 3.1-clips (ElevenLabs Image & Video) uit de verticale startbeelden in bronnen/portret/.
Per clip: startbeeld uploaden (POST /v1/assets), generatie starten (POST /v1/flows/video), pollen,
downloaden naar public/clips/<naam>.mp4. Alles wordt direct vastgelegd in scripts/generaties.json,
zodat een generatie nooit blind een tweede keer wordt gestart (status != leeg -> niet opnieuw POSTen).

Sleutel: netwerk-secret van de cloudomgeving (de proxy voegt xi-api-key toe); nooit in deze repo.
Optioneel: NXT_USAGE_HOOK=module:functie om verbruik per aanvraag te melden.

Gebruik: python3 scripts/maak_clips.py <naam> [...]
"""
import hashlib, importlib, json, os, subprocess, sys, time, urllib.request, uuid
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
GEN = ROOT / "scripts/generaties.json"
API = "https://api.elevenlabs.io"
MODEL = "veo-3.1-generate-001"
SLOT = " One continuous shot, no cuts, no transitions, no morphing. Keep the buildings, doors, proportions, materials and layout exactly as in the image. No text, no new objects."

NIEUW = {
    "motor-verdieping": {
        "bron": "2025_12_Motor-2.jpg", "uitsnede": {"cx": 0.45, "cy": 0.5},
        "prompt": "Very slow, subtle push-in toward the open garage unit on the first floor where two motorcycles are parked; the warm interior lights glow, the evening sky darkens slowly. Nothing else moves.",
        "titel": "Garageplaza Assen - Twee motoren in open box eerste verdieping - rustige push-in - avond - 9x16",
    },
    "fietsen-hobby": {
        "bron": "2025_12_Man-met-fietsen.jpg", "uitsnede": {"cx": 0.54, "cy": 0.5},
        "prompt": "Very slow, subtle push-in toward the open garage unit on the first floor with bicycles and a workbench. The man beside the door smiles and shifts his weight slightly and naturally; soft overcast daylight.",
        "titel": "Garageplaza Assen - Man bij box met fietsen en werkbank eerste verdieping - rustige push-in - daglicht bewolkt - 9x16",
    },
}


def sha(p):
    return hashlib.sha256(Path(p).read_bytes()).hexdigest()


def laad():
    return json.loads(GEN.read_text())


def bewaar(g):
    tmp = GEN.with_suffix(".tmp")
    tmp.write_text(json.dumps(g, ensure_ascii=False, indent=1))
    os.replace(tmp, GEN)


def meld(categorie, rid, headers, seconden=None):
    hook = os.environ.get("NXT_USAGE_HOOK")
    if hook and rid:
        mod, fn = hook.split(":")
        getattr(importlib.import_module(mod), fn)(categorie, MODEL, rid, headers, None, seconden)


def http(method, pad, body=None, headers=None):
    req = urllib.request.Request(API + pad, data=body, headers=headers or {}, method=method)
    with urllib.request.urlopen(req, timeout=300) as r:
        return {k.lower(): v for k, v in r.headers.items()}, json.loads(r.read())


def upload(png, naam):
    grens = uuid.uuid4().hex
    data = Path(png).read_bytes()
    body = (f"--{grens}\r\nContent-Disposition: form-data; name=\"name\"\r\n\r\n{naam}\r\n"
            f"--{grens}\r\nContent-Disposition: form-data; name=\"asset\"; filename=\"{naam}.png\"\r\nContent-Type: image/png\r\n\r\n").encode() + data + f"\r\n--{grens}--\r\n".encode()
    _, j = http("POST", "/v1/assets", body, {"Content-Type": f"multipart/form-data; boundary={grens}"})
    return j.get("asset_id") or j.get("id")


def probe(p):
    j = json.loads(subprocess.run(["ffprobe", "-v", "error", "-show_streams", "-show_format", "-of", "json", str(p)], capture_output=True, text=True, check=True).stdout)
    v = next(s for s in j["streams"] if s["codec_type"] == "video")
    return v["width"], v["height"], v.get("sample_aspect_ratio", "1:1"), float(j["format"]["duration"])


def maak(naam):
    g = laad()
    spec = NIEUW[naam]
    e = g.get(naam) or {}
    portret = ROOT / "bronnen/portret" / f"{naam}.png"
    if not e.get("status"):
        e = {"bron": spec["bron"], "bron_sha256": sha(ROOT / "bronnen/origineel" / spec["bron"]), "uitsnede": spec["uitsnede"],
             "portret_sha256": sha(portret), "status": "uploaden", "reden": None, "model_id": MODEL}
        g[naam] = e
        bewaar(g)
    if e["status"] == "uploaden":
        e["elevenlabs_asset_id"] = upload(portret, naam)
        e["instellingen"] = {"model_id": MODEL, "prompt": spec["prompt"] + SLOT, "resolution": "1080p", "duration_secs": 8,
                             "generate_audio": False, "aspect_ratio": "9:16"}
        e["status"] = "starten"
        g[naam] = e
        bewaar(g)
    if e["status"] == "starten":
        # Eén poging. Bij een onzeker antwoord blijft de status 'starten-onzeker' en wordt er NIET opnieuw gepost.
        e["status"] = "starten-onzeker"
        bewaar({**g, naam: e})
        body = {**e["instellingen"], "start_frame": {"type": "asset", "asset_id": e["elevenlabs_asset_id"]}}
        hd, j = http("POST", "/v1/flows/video", json.dumps(body).encode(), {"Content-Type": "application/json"})
        e["generation_id"] = j.get("generation_id") or j.get("id")
        e["request_id"] = hd.get("request-id")
        e["start_antwoord_headers"] = sorted(hd)
        e["status"] = "bezig"
        bewaar({**g, naam: e})
        meld("video", e["request_id"] or e["generation_id"], {k: v for k, v in hd.items() if k in ("request-id", "character-cost")}, 8)
    while e["status"] == "bezig":
        hd, j = http("GET", f"/v1/flows/video/{e['generation_id']}")
        st = j.get("status")
        if st in ("completed", "succeeded", "done"):
            e["content_url_aanwezig"] = bool(j.get("content_url"))
            url = j["content_url"]
            uit = ROOT / "public/clips" / f"{naam}.mp4"
            subprocess.run(["curl", "-sS", "--fail", "-o", str(uit), url], check=True)
            w, h, sar, d = probe(uit)
            e["clip"] = f"public/clips/{naam}.mp4"
            e["clip_sha256"] = sha(uit)
            e["geometrie"] = {"breedte": w, "hoogte": h, "sar": sar, "duur": d}
            e["status"] = "done" if (w, h) == (1080, 1920) and sar in ("1:1", "N/A") else "afgekeurd-geometrie"
            e["provider_status"] = {k: j.get(k) for k in ("status", "credits", "cost", "character_cost") if k in j}
        elif st in ("failed", "error", "rejected"):
            e["status"] = "failed"
            e["reden"] = str(j.get("error") or j.get("message") or st)[:300]
        else:
            time.sleep(15)
            continue
        bewaar({**laad(), naam: e})
    print(naam, e["status"], e.get("geometrie"))


if __name__ == "__main__":
    for n in sys.argv[1:]:
        maak(n)
