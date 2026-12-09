# Garageplaza Assen – advertentievideo's

3 bodies × 5 hooks, staand 1080×1920 (9:16), harde cuts, beeld schermvullend.

- `scripts/scripts.json` – teksten (hooks, zinnen, CTA) per body
- `scripts/maak_vo.py` – voice-over via ElevenLabs, **model `eleven_v4`**, stem `YgjXqgzBJa9op0K278OW`;
  herkomst per opname (request-id's) in `scripts/vo-herkomst.json`, ruwe antwoorden in `scripts/tts-cache/`
- `scripts/generaties.json` – per clip: bronbeeld + SHA256, verticale uitsnede, Veo 3.1-generation-id, clip-SHA256,
  en de asset-id's in de Frame.io-Bronnenbibliotheek
- `scripts/muziek-herkomst.json` – ElevenLabs Music (`music_v1`, instrumentaal), prompt en song-id
- `bronnen/origineel/` onbewerkte bronnen, `bronnen/portret/` de 1080×1920-startbeelden
- `public/clips/` – Veo 3.1-clips (8 s, 1080×1920) + `luchtvideo.mp4` (origineel dronebeeld, verticale uitsnede)
- `src/config.ts` – welke clip bij welke zin, tekstaccenten, muziekniveaus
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
