"""Staande 9:16-startbeelden: getrouwe uitsneden waar de bron groot genoeg is, anders uitbreiding van lucht/voorgrond
via Gemini 3 Pro Image op basis van de projectbronnen."""
import json, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
import el
BRON, UIT = el.ROOT / "ai-renders/bron", el.ROOT / "ai-renders/start"

# naam: (bron, x, y, hoogte) -> uitsnede met breedte = hoogte*9/16
CROPS = {
    "woonkamer-zithoek": ("woonkamer-zithoek.png", 60, 0, 1049),
    "woonkamer-eethoek-trap": ("woonkamer-zithoek.png", 880, 0, 1049),
    "keuken-eethoek": ("keuken-eethoek.png", 175, 0, 1024),
    "leefruimte-tuindeuren": ("keuken-eethoek.png", 720, 0, 1024),
    "vogelvlucht-woningen": ("vogelvlucht.png", 480, 90, 890),
}
TROUW = ("Keep the building from the reference image EXACTLY as it is: same light beige brick, same dark roof tiles and solar panels, same "
         "number, position and shape of windows, French balconies, front doors, chimney, plants and hedges. Do not add, remove or redesign any "
         "architecture. Photorealistic high-end architectural visualisation, natural daylight, sharp. No text, no logos, no people, no borders; full-bleed vertical 9:16 image.")
GEN = {
    "zolder-werkplek-3": (["../start/zolder-werkplek-2.jpg"], "Edit this image: remove the smaller second roof window at the back so that the left sloping ceiling has only ONE roof window (the large front one); fill with the same plain smooth ceiling. Keep everything else exactly identical. Vertical 9:16, photorealistic, no text, no people."),
    "achtertuin-berging-2": (["../start/achtertuin-berging.jpg"], "Edit this image: remove the brick house and the white gabled house visible behind the garden shed at the top right and replace them with sky and green tree tops. Keep the shed, hedges, fence, garden, toys, bicycle and light exactly identical. Vertical 9:16, photorealistic, no text, no people."),
    "voorzijde-overzicht": (["voorzijde-overzicht.png"], "Extend this picture into a vertical 9:16 composition: the complete row of houses stays fully visible from the left gable to the far right end, filling the width; extend only the blue sky with light clouds above and the paved street in the foreground below. " + TROUW),
    "voordeuren-hoek": (["gevel-hoek.jpg", "voorzijde-overzicht.png"], "Vertical 9:16 closer view of the corner and the first two front doors of the row of houses of the first reference image, same camera angle as the first image. Extend only sky above and pavement below. The second image shows the same building for context. " + TROUW),
    "zijde-hoekwoning-xl": (["rechterzijde.png", "hoekwoning-xl.png"], "Extend the first picture into a vertical 9:16 composition: keep the row of houses and trees from the first image, extend only the blue sky above and hedge and street in the foreground below. The second image shows the same building for context. " + TROUW),
    "tuinen-vogelvlucht": (["vogelvlucht-dichtbij.png"], "Extend this aerial picture into a vertical 9:16 composition: the complete row of five houses with front gardens, hedges and the wooden garden sheds behind stays fully visible; extend only streets, greenery and neutral surroundings above and below. " + TROUW),
    "zonnepanelen-dak": (["gevel-hoek.jpg", "voorzijde-overzicht.png"], "Vertical 9:16 closer view on the dark tiled roof with the solar panels and the upper floor windows with French balconies, exactly as in the first reference image, same camera angle, blue sky above. " + TROUW),
    "mookerheide": (["mookerheide.png"], "Extend this real photo of the Mookerheide heathland into a vertical 9:16 photo: keep the purple heather, trees, bare tree and skyline on the horizon exactly as they are; extend only the sky above and the blooming heather in the foreground below. Natural realistic colours, photorealistic, no people, no text, no borders."),
    "dorpsgezicht-mook": (["dorpsgezicht-mook.png"], "Restore this small real photo in high quality and extend it into a vertical 9:16 photo: keep the church with its brick tower and spire, the houses, trees, hills and water exactly as in the photo, same position and proportions; extend only the sky above and the calm water with grassy bank in the foreground below. Natural late-afternoon light, photorealistic, no people, no text, no borders."),
    "maas-uiterwaarden-2": (["maas-koeien.png"], "Restore this small real photo in high quality and extend it into a vertical 9:16 photo: keep the large tree, the grazing cows, the green floodplain meadow and the river in the background exactly as in the photo; extend only sky above and grass below. Photorealistic, natural light, no people, no text, no borders."),
    "zolder-werkplek-2": (["doorsnede.png", "plattegrond-zolder-3.png", "woonkamer-zithoek.png"], "Photorealistic interior of the open attic of this house, vertical 9:16. The first image is the cross-section of the house: a gabled roof with a moderate pitch of about 42 degrees and low knee walls, the attic is about 8 metres deep under the roof and clearly wider than high. The second image is the attic floor plan. View along the attic floor: smooth plain white sloping ceilings of moderate pitch without beams or trims, ONE roof window in the slope on the left, plain white straight end wall on the party wall side, light oak wooden floor. Furnish it as a cosy home workspace: a simple wooden desk with chair and laptop near the roof window, a round pouf, a plant and a low wooden storage cabinet. Match the warm natural interior style, materials and light of the third image. Soft daylight, realistic modest proportions. No people, no text, no borders."),
    "slaapkamer-frans-balkon": (["plattegrond-verdieping-2.png", "keuken-eethoek.png"], "Photorealistic interior of the front bedroom of this house (the lower bedroom on the first image, a floor plan), vertical 9:16, looking towards the front window: double inward opening tall glazed French doors with dark frames and a dark metal French balcony railing outside, double bed with sage green blanket on the left, small round rug, light oak floor, a plant and small desk on the right. Match the warm natural interior style and light of the second image. Modest realistic room size, 3.9 by 3.1 metres. Outside only green trees and sky. No people, no text, no borders."),
    "badkamer": (["badkamer.png"], "Extend this photo into a vertical 9:16 photo: keep the washbasin, tap, mirror, towels, plant and wooden cabinet exactly as they are; extend only the white tiled wall up to the ceiling above and the wooden cabinet and floor below. Photorealistic, bright daylight, no people, no text, no borders."),
    "achtertuin-berging": (["vogelvlucht-dichtbij.png", "berging-tekening-1.png"], "Photorealistic eye-level photo in the small back garden of a new-build terraced house, vertical 9:16, looking towards the back of the garden, no house visible. At the end stands a simple flat-roofed garden shed with horizontal light wooden cladding and a single door as in the second image (drawing), green hedges and wooden fencing along the sides as in the first image. A lawn with a few paving tiles, a child's ball and small wooden play kitchen on the grass, a bicycle leaning against the shed, some plants. Sunny friendly daylight. No people, no text, no borders."),
}


def naar_1080(src, dst):
    subprocess.run(["convert", str(src), "-resize", "1080x1920^", "-gravity", "center", "-extent", "1080x1920", "+repage", "-quality", "95", str(dst)], check=True)


def crop(n):
    b, x, y, h = CROPS[n]
    subprocess.run(["convert", str(BRON / b), "-crop", f"{round(h*9/16)}x{h}+{x}+{y}", "+repage", "-filter", "Lanczos", "-resize", "1080x1920!", "-unsharp", "0x1+0.5", "-quality", "95", str(UIT / f"{n}.jpg")], check=True)


def gen(n):
    if (UIT / f"{n}.jpg").exists():
        return
    bronnen, prompt = GEN[n]
    st = el.ledger(f"beeld-{n}")
    if not st.get("generation_id"):
        ids = [el.asset(BRON / b) for b in bronnen]
        body = {"model_id": "gemini-3-pro-image", "prompt": prompt, "aspect_ratio": "9:16", "resolution": "2K",
                "images": [{"type": "asset", "asset_id": i} for i in ids]}
        out, h = el.betaald(f"beeld-{n}", "video", "/v1/flows/image", body)
        gid = json.loads(out)["id"]
        el.ledger(f"beeld-{n}", generation_id=gid, prompt=prompt, bronnen=bronnen)
    else:
        gid = st["generation_id"]
    r = el.wacht("image", gid)
    el.ledger(f"beeld-{n}", status=r["status"], resultaat={k: v for k, v in r.items() if "url" not in k and k not in ("images", "outputs")})
    if r["status"] != "completed":
        print(n, "MISLUKT", {k: v for k, v in r.items() if "url" not in k}, flush=True)
        return
    ruw = UIT / f"{n}-ruw.png"
    url = r.get("content_url") or r["images"][0].get("content_url") or r["images"][0]["url"]
    el.haal(url, ruw)
    naar_1080(ruw, UIT / f"{n}.jpg")
    print(n, "klaar", flush=True)


if __name__ == "__main__":
    for n in CROPS:
        crop(n)
    namen = sys.argv[1:] or list(GEN)
    with ThreadPoolExecutor(4) as ex:
        list(ex.map(gen, namen))
