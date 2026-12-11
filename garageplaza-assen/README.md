# Garageplaza Assen – advertentievideo's

3 bodies × 5 hooks, staand 1080×1920 (9:16), harde cuts, beeld schermvullend.

**Revisie december 2026:** de begane grond is uitverkocht (niet meer met de auto naar binnen), boven is het merendeel verkocht.
Scripts omgebogen naar particulieren: body 1 motorliefhebbers (motor via de goederenlift naar boven), body 2 particulieren met
ruimtegebrek (volledig herschreven), body 3 particuliere kopers die zakelijk verhuren. Nieuwe Veo-clips `motor-verdieping`
(alleen 0–4,4 s bruikbaar) en `fietsen-hobby` (0–6 s); zie `scripts/maak_clips.py`. Muziek hergebruikt (zelfde stem, `music_v1`).

**Revisie 2 (december 2026):** body 1 omgebogen naar zzp'ers en kleine ondernemers die extra opslag nodig hebben
(gereedschap, materiaal, voorraad): nieuwe hooks en body, ingesproken met `eleven_v4` (stem `YgjXqgzBJa9op0K278OW`).
Begane grond blijft uitverkocht: spullen gaan via de goederenlift naar boven. Alleen bestaande, geverifieerde clips uit de
Bronnenbibliotheek hergebruikt (geen nieuwe Veo-generaties); muziekstem hergebruikt (langste video 63,6 s < 76 s stem).

- `scripts/scripts.json` – teksten (hooks, zinnen, CTA) per body
- `scripts/maak_vo.py` – voice-over via ElevenLabs, **model `eleven_v4`**, stem `YgjXqgzBJa9op0K278OW`;
  herkomst per opname (request-id's) in `scripts/vo-herkomst.json`, ruwe antwoorden in `scripts/tts-cache/`
- `scripts/generaties.json` – per clip: bronbeeld + SHA256, verticale uitsnede, Veo 3.1-generation-id, clip-SHA256,
  en de asset-id's in de Frame.io-Bronnenbibliotheek
- `scripts/muziek-herkomst.json` – ElevenLabs Music (`music_v1`, instrumentaal), prompt en song-id
- `bronnen/origineel/` onbewerkte bronnen, `bronnen/portret/` de 1080×1920-startbeelden
- `public/clips/` – Veo 3.1-clips (8 s, 1080×1920) + `luchtvideo.mp4` (origineel dronebeeld, verticale uitsnede)
- `src/config.ts` – welke clip bij welke zin, tekstaccenten, muziekniveaus
- `scripts/maak_clips.py` – nieuwe Veo 3.1-clips uit `bronnen/portret/` (status per generatie in generaties.json, nooit blind opnieuw)
- `scripts/render.py` – rendert bodies en hooks los en plakt ze aan elkaar → `out/Body <b> Hook <h>.mp4`

Huisstijl (garageplaza-assen.nl): Lato, rood `#E50000`, donkergrijs `#3C3C3B`, logo `public/logo.svg`
(witte variant voor op beeld: `public/logo-wit.svg`).

Niet gebruikt: `bus-dozen` (door de provider geweigerd, niet in rekening gebracht) en de bestaande
video's met ingebrande teksten.

```bash
npm install            # in de map boven deze (of hier), daarna:
python3 scripts/maak_vo.py     # alleen bij tekstwijzigingen; de cache voorkomt dubbele kosten
python3 scripts/render.py      # of: python3 scripts/render.py b1h1
```
