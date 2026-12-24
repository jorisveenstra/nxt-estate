"""Startbeeld -> bewegende clip met Veo 3.1 via ElevenLabs Image & Video (native 1080x1920, 8 s)."""
import json, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
import el
START, UIT = el.ROOT / "ai-renders/start", el.ROOT / "public/clips"
VAST = (" One continuous shot, no cuts, no transitions, no morphing. The architecture, windows, doors, materials, furniture and layout stay exactly as in the "
        "start frame, rigid and undistorted. Photorealistic, steady gimbal movement, natural light. No people appear, no text.")
NEG = "people, hands, new objects, changing architecture, warping, morphing, flicker, text, logos, cuts, scene change, fade, fast camera movement, time lapse"
CLIPS = {
    "voorzijde-overzicht": "Slow smooth cinematic push-in towards the row of brick houses. Leaves of the hedge and trees move gently in a light breeze, thin clouds drift slowly.",
    "voordeuren-hoek": "Slow gentle camera glide to the right along the brick facade with front doors. Climbing plants and hedge leaves move softly in the breeze.",
    "zijde-hoekwoning-xl": "Very slow lateral camera glide to the left along the row of houses. Tree leaves move gently in the breeze, soft clouds drift.",
    "vogelvlucht-woningen": "Slow aerial drone push-in towards the row of five houses with solar panels, cars stay parked and still, tree leaves move slightly. The white abstract buildings around stay plain white.",
    "zonnepanelen-dak": "Slow gentle upward camera tilt from the facade towards the dark tiled roof with solar panels. Soft clouds drift slowly in the blue sky.",
    "woonkamer-zithoek": "Slow gentle push-in towards the sofa and the coffee table. Leaves of the branches in the vase move very slightly, warm light.",
    "woonkamer-eethoek-trap": "Slow gentle forward glide towards the dining table and kitchen window. Hanging lamps stay still, soft warm sunlight.",
    "keuken-eethoek": "Slow gentle forward glide past the kitchen towards the round dining table. Soft daylight.",
    "leefruimte-tuindeuren": "Slow gentle push-in towards the garden doors with green garden outside. Plants outside move softly in the breeze, sunlight on the floor.",
    "slaapkamer-frans-balkon": "Slow gentle push-in towards the open French balcony doors. The trees outside move softly in the breeze; the doors stay still.",
    "voorzijde-overzicht-v3": "Very slow smooth cinematic push-in towards the row of brick houses. Leaves of the hedge and trees move gently in a light breeze, thin clouds drift slowly. The front doors, canopies and windows stay exactly where they are; the brick walls stay perfectly flat.",
    "voordeuren-hoek-v3": "Very slow smooth cinematic push-in towards the corner of the brick house with the front door and its canopy. Hedge and climbing plant leaves move softly in the breeze. The front doors, canopies and windows stay exactly where they are; the brick walls stay perfectly flat.",
    "zijde-hoekwoning-xl-v7": "Very slow smooth cinematic push-in towards the end house with its front door and canopy. Tree leaves and hedge move gently in the breeze, soft clouds drift. The front doors, canopies and windows stay exactly where they are; the brick walls stay perfectly flat.",
    "zonnepanelen-dak-v4": "Very slow smooth cinematic push-in towards the dark tiled roof with the solar panels. Soft clouds drift slowly in the blue sky, climbing plant leaves move slightly. Roof, panels, chimney and windows stay rigid.",
    "slaapkamer-frans-balkon-v4": "Very slow smooth push-in towards the closed French window with the railing outside. The trees outside move softly in the breeze; doors, bed, rug and wall stay completely still.",
    "badkamer": "Slow gentle lateral glide to the right along the washbasin and mirror. Plant leaves move very slightly.",
    "zolder-werkplek": "Slow gentle push-in through the attic towards the desk under the roof window. Soft daylight.",
    "achtertuin-berging": "Slow gentle push-in through the garden towards the wooden shed. Grass, flowers and hedges move softly in the breeze, sunny.",
    "mookerheide": "Slow gentle forward glide low over the purple heather. Heather moves softly in the wind, clouds drift slowly.",
    "dorpsgezicht-mook": "Very slow push-in over the water towards the village with the church. Gentle ripples on the water, reeds and grass move softly in the breeze.",
    "maas-uiterwaarden": "Slow gentle push-in over the meadow. Cows graze calmly with small natural movements, grass and tree leaves move softly in the breeze.",
}


def maak(n):
    uit = UIT / f"{n}.mp4"
    if uit.exists():
        return
    gid = el.ledger(f"clip-{n}").get("generation_id")
    if not gid:
        aid = el.asset(START / f"{n}.jpg")
        prompt = CLIPS[n] + VAST
        body = {"model_id": "veo-3.1-generate-001", "prompt": prompt, "negative_prompt": NEG, "start_frame": {"type": "asset", "asset_id": aid},
                "resolution": "1080p", "duration_secs": 8, "generate_audio": False, "aspect_ratio": "9:16"}
        out, h = el.betaald(f"clip-{n}", "video", "/v1/flows/video", body)
        gid = json.loads(out)["id"]
        el.ledger(f"clip-{n}", generation_id=gid, prompt=prompt)
    if el.hook:
        el.hook("video", "veo-3.1-generate-001", gid, {}, seconds=8)
    r = el.wacht("video", gid, 900)
    el.ledger(f"clip-{n}", status=r["status"])
    if r["status"] != "completed":
        print(n, "NIET KLAAR", {k: v for k, v in r.items() if "url" not in k}, flush=True)
        return
    el.haal(r["content_url"], uit)
    print(n, "klaar", subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v", "-show_entries", "stream=width,height,sample_aspect_ratio,r_frame_rate,nb_frames:format=duration", "-of", "csv=p=0", str(uit)], capture_output=True, text=True).stdout.split(), flush=True)


if __name__ == "__main__":
    from pathlib import Path
    sys.path.insert(0, str(Path(__file__).resolve().parents[2]))
    try:
        from jb import bridge
        b = bridge()
        el.hook = lambda c, m, r, h, **x: b.record_elevenlabs(c, m, r, headers=h, **x) if r else None
    except ImportError:
        pass
    with ThreadPoolExecutor(4) as ex:
        list(ex.map(maak, sys.argv[1:] or list(CLIPS)))
