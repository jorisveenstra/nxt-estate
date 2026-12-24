"""Revisie 2: gecorrigeerde startbeelden op basis van de verkooptekening (VK_01-05). De oude voorzijde-render had voordeur en raam verwisseld."""
import json, sys
from concurrent.futures import ThreadPoolExecutor
import el, startbeelden as sb
GEVEL = (
    "FACADE LAYOUT, follow the elevation drawing exactly. Five terraced houses separated by thin zinc downpipes. "
    "GROUND FLOOR of houses 1, 2, 3 and 4 counted from the left: on the LEFT a wide low-silled window with olive-grey frame, consisting of two glass panes and a thin sill; on the RIGHT a solid olive-grey front door with one narrow vertical glass strip and a letterbox, "
    "and directly above that door a thin flat olive-grey metal canopy projecting forward. HOUSE 5 at the far right end is mirrored: front door with canopy on the LEFT, window on the RIGHT. "
    "So every house has exactly ONE front door with ONE canopy and ONE ground floor window; there is no canopy above a window. "
    "FIRST FLOOR: one tall two-leaf French window with a dark bar railing per house; house 5 also has one extra small narrow window to the left of it. "
    "BRICK: warm light yellow-beige brick, dark brown brick plinth at the bottom. The horizontal brick bands lie completely FLUSH in the same flat plane as the wall: only a thin horizontal line in the brickwork, no protruding ledge, no relief, no shadow line, no cornice. "
    "Dark flat roof tiles with one black solar panel field per house, light grey verge trim on the gable, brick chimney on the ridge at each gable end. ")
STIJL = "Photorealistic high-end architectural visualisation, natural daylight, sharp. No text, no logos, no people, no borders; full-bleed vertical 9:16 image."
TEK, ZIJ, XL, VV = "tekening-voorgevel.png", "tekening-linker-zijgevel.png", "render-hoekwoning-xl-architect.png", "vogelvlucht-uitsnede-gevel.png"
SLK = ("Photorealistic interior of the front bedroom of this house, vertical 9:16, eye level, camera standing with its back to the room door, looking straight at the exterior wall with the French window. The first image is the furnished floor plan: this room is the plan, the exterior wall is at the BOTTOM of the plan, "
       "so when looking at that wall left and right are mirrored compared to the plan. The room is 3.90 metres wide and 3.10 metres deep. The exterior wall is seen in full width from corner to corner: from left to right 0.85 metre plain wall, then the 1.48 metre wide two-leaf French window, then 1.55 metre plain wall. "
       "The French window is to the left of the middle. Two tall glazed olive-grey framed doors that open inward, dark metal railing outside. "
       "The double bed stands on the RIGHT with its headboard against the RIGHT side wall, foot end pointing to the left, sage green blanket and pillows. The bed ends before the French window: the French window and the floor in front of it are completely free, nothing stands in front of it. Round rug at the foot of the bed. "
       "In the left corner a small white desk with a chair and a plant. Light oak floor, warm beige walls, plain white flat ceiling. Match the interior style and light of the second image. Modest realistic room. Outside only green trees and sky. ")
sb.GEN.update({
    "voorzijde-overzicht-v2": (["../start/voorzijde-overzicht.jpg", TEK, ZIJ, XL, VV],
        "Correct the first image, a render of a row of houses whose facade is WRONG. Keep its camera position, composition, roof shape, hedge, street, trees and sky, but rebuild the facade according to the second image (front elevation drawing) and third image (side elevation of the gable). "
        "The fourth image is the architect's render of the right end house and shows the true materials and front door; the fifth image shows the same row from above with correct doors and canopies. " + GEVEL + "The front hedge is low so doors and windows are visible. " + STIJL),
    "voorzijde-overzicht-v3": (["../start/voorzijde-overzicht-v2.jpg", XL, ZIJ],
        "Edit the first image. Keep composition, camera, roof, doors, canopies, windows, hedges, street, trees and sky exactly identical. Change only this: "
        "(1) BRICKWORK BANDS: in the gable and in the front facade the horizontal bands now look like protruding ledges with a dark shadow line under them. That is wrong. Remove every shadow line, ledge, offset and row of upright bricks. The whole wall is ONE perfectly flat plane of the same regular brickwork; "
        "at the band positions only a hair-thin, slightly darker mortar line remains, without any depth, as in the second image (architect's render). The outline of the building corner is one perfectly straight vertical edge. "
        "(2) The tall first floor window in the gable has NO railing: it is a plain olive-grey window with a horizontal bar and a fixed glass pane below, as in the third image (drawing). "
        "(3) Give the brick the slightly warmer yellow-beige tone of the second image. " + STIJL),
    "slaapkamer-frans-balkon-v3": (["maatschets-slaapkamer.png", "../start/slaapkamer-frans-balkon-v2.jpg", "keuken-eethoek.png"],
        "Turn the first image, a true-to-scale perspective sketch of a small bedroom, into a photorealistic interior photo. Follow the geometry of the sketch EXACTLY: same camera, same position and width of the French window, the same wide wall to the RIGHT of the window, same room corner on the right, "
        "same bed position. The single bed-block is a 1.40 metre wide double bed with its wooden headboard against the window wall, standing completely to the RIGHT of the window frame, foot end towards the camera. The window and the floor in front of it are entirely free. "
        "Use the materials of the second image: two glazed olive-grey framed French doors that open inward (closed now) with a dark metal railing outside and green trees, light oak floor, warm beige walls, plain white flat ceiling, sage green bedding and pillows, small round light rug in front of the window side of the bed, "
        "at most a slim plant in the far left corner. Warm natural light like the third image. No other furniture, no lamp in front of the window. " + STIJL),
    "slaapkamer-frans-balkon-v4": (["maatschets-slaapkamer.png", "keuken-eethoek.png"],
        "Turn the first image, a true-to-scale perspective sketch of a small bedroom, into a photorealistic interior photo. Follow the geometry of the sketch EXACTLY, as if tracing it: same frontal camera, window wall parallel to the picture, same position, width and height of the window, "
        "the same wide wall to the RIGHT of the window (as wide as the window itself), same room corner on the far right, same bed position. The green block is a double bed with its low wooden headboard against the window wall, standing completely to the RIGHT of the window frame, foot end towards the camera. "
        "The window and the floor in front of it are entirely free. Materials: two glazed olive-grey framed French doors (closed) with a dark metal railing OUTSIDE behind the glass and green trees, light oak floor, warm beige walls, plain white flat ceiling, sage green bedding and pillows, a small framed line drawing above the headboard, "
        "a small round light rug left of the bed. Only the interior style and warm natural light come from the second image, not its furniture. No other furniture. " + STIJL),
    "voordeuren-hoek-v3": (["../start/voorzijde-overzicht-v3.jpg", TEK, XL],
        "Move the camera closer to the building of the first image: vertical 9:16 eye-level view of the left building corner with part of the gable on the left and the first two houses of the front facade on the right, same angle and light as the first image. Extend only blue sky above and pavement below. "
        "The building is EXACTLY the one in the first image, the second image is its front elevation drawing, the third shows the architect's render. In both visible houses the ground floor is, from left to right: a two-pane window, a strip of brick, then the olive-grey front door with narrow vertical glass strip and a flat metal canopy above that door. "
        "Walls are one flat plane, bands only a hair-thin line without relief or shadow. The tall window in the gable has no railing. Low green hedge in front. " + STIJL),
    "zijde-hoekwoning-xl-v3": (["../start/zijde-hoekwoning-xl.jpg", "../start/voorzijde-overzicht-v3.jpg", TEK, XL],
        "Correct the first image, a render whose facade is WRONG. Keep its camera position, composition, roof, trees, hedge, street and sky, but replace the facade by the correct one of the second image (same building, correct doors, windows, canopies, brick colour, flat walls), according to the third image (front elevation drawing) and fourth image (architect's render of the right end house). " + GEVEL + STIJL),
    "zonnepanelen-dak-v3": (["../start/zonnepanelen-dak.jpg", "../start/voorzijde-overzicht-v3.jpg", TEK],
        "Correct the first image, a render whose facade is WRONG. Keep its camera position, composition, roof tiles, solar panels, hedge and sky, but replace the facade by the correct one of the second image (same building, correct doors, windows, canopies, brick colour, flat walls), according to the third image (front elevation drawing). " + GEVEL + STIJL),
    "zijde-hoekwoning-xl-v4": ([XL, "../start/voorzijde-overzicht-v3.jpg", TEK, ZIJ],
        "The first image is the architect's render of a row of five houses, seen from the right end house; the parts left and right of the end house are covered by a white haze. Recreate this same view as a vertical 9:16 picture without the haze: same camera angle, the full row of FIVE houses with exactly four downpipes, "
        "end house 5 with its right gable closest to the camera, tree on the left and tree on the right pushed aside so that the end house, its front door with canopy and its window are clearly visible. Extend blue sky above and paved street and low hedge below. Materials, light, colours, doors and canopies identical to the second image, which shows the same row from the other end. "
        "Third image: front elevation drawing. Fourth image: gable drawing (the right gable is similar, brick wall with chimney on top). " + GEVEL + STIJL),
    "zonnepanelen-dak-v4": (["../start/voorzijde-overzicht-v3.jpg", "../start/voordeuren-hoek-v3.jpg"],
        "Move the camera closer to the ROOF of the building in the first image: vertical 9:16 view, same camera direction and light, showing the dark tiled roof with the black solar panels of the first houses large in the middle of the picture, the left gable edge with its brick chimney on the left, blue sky above, "
        "and only the top part of the front facade below: the gutter, the first floor French windows with dark railings and downpipes. The ground floor is outside the picture. The building is EXACTLY the same as in both images: same smooth flat yellow-beige brick wall without relief or upright bricks, only one hair-thin line above the windows. One solar panel field per house, one French window per house. " + STIJL),
    "zijde-hoekwoning-xl-v5": (["render-architect-rechterdeel.png", "../start/voorzijde-overzicht-v3.jpg"],
        "Extend and sharpen the first image, the architect's real render, into a vertical 9:16 picture: the visible houses, the end house with its front door, canopy, windows, chimney and gable, and the tree on the right keep exactly the same position, proportions and layout; extend only the blue sky with light clouds above and the paved street with the low green hedge below. "
        "Render the same scene in crisp high detail with real brick texture, roof tiles and foliage and a normal, not overexposed, paved street and pavement. The second image shows the same building from the other end: match its brick colour, olive-grey doors, canopies and window frames, flat wall and daylight. Do not add, remove or move any window, door, canopy or downpipe. " + STIJL),
    "zijde-hoekwoning-xl-v6": (["render-architect-rechterdeel.png"],
        "Restore this soft, low resolution architect's render in crisp high detail and extend it into a vertical 9:16 picture. The row of houses, the end house on the right with its olive-grey front door with narrow glass strip, flat metal canopy above that door, windows, French balcony railing, chimney and gable, and the tree on the right keep exactly the same position, proportions and layout. "
        "Extend only the blue sky with light clouds above and the paved street below. Real warm yellow-beige brick with a perfectly flat wall and hair-thin horizontal lines, dark roof tiles, black solar panels, green foliage, light grey paved street that is not overexposed, natural sunny daylight. Do not add, remove or move any window, door, canopy, downpipe or hedge. " + STIJL),
    "zijde-hoekwoning-xl-v7": (["../start/zijde-hoekwoning-xl-v6.jpg"],
        "Edit this image. Keep composition, camera, roof, doors, canopies, windows, tree, plants, hedges and sky exactly identical. Change only this: (1) remove the horizontal rows of upright bricks and the shadow lines at the brick bands in the front facade and in the gable: the whole wall is ONE perfectly flat plane of the same regular horizontal brickwork; "
        "at those positions only a hair-thin, slightly darker mortar line remains, without depth, ledge or relief; the corner of the building is one perfectly straight vertical edge. (2) Make the overexposed white street a normal mid-grey paved street in sunlight. " + STIJL),
    "slaapkamer-frans-balkon-v2": (["plattegrond-slaapkamer-voor.png", "keuken-eethoek.png"], SLK + STIJL),
})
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
        list(ex.map(sb.gen, sys.argv[1:]))
    for n in sys.argv[1:]:
        g = el.ledger(f"beeld-{n}").get("generation_id")
        if g and el.hook:
            el.hook("video", "gemini-3-pro-image", g, {})
