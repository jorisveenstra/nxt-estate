# Oranjehof Mook – 3 bodies × 5 hooks (staand 1080×1920, 24 fps)

- **Stem**: ElevenLabs `eleven_v4`, voice_id `YgjXqgzBJa9op0K278OW` (Tijs). Request-id's staan in `public/vo/*.json`.
- **Muziek**: ElevenLabs `music_v1`, instrumentaal; instellingen en song-id in `scripts/generaties.json`.
- **Beeld**: Veo 3.1 (`veo-3.1-generate-001`, 1080p, 9:16, 8 s) vanaf de staande startbeelden in `ai-renders/start`.
  Generatie-id's en prompts in `scripts/generaties.json`, bronnen in `ai-renders/bron`, SHA-256 in `scripts/hashes.json`.
- **Geluidseffecten**: uit.
- **Huisstijl** (oranjehofmook.nl): 42dot Sans, oranje #EC751D, groen #3B5119, crème #FFF7EA, donker #1F2933.

## Openstaand voor een revisie
Het ElevenLabs-tegoed was tijdens de productie op (melding `quota_exceeded`, niets in rekening gebracht). Zes startbeelden zijn
klaar maar nog niet geanimeerd: `zolder-werkplek`, `achtertuin-berging`, `badkamer`, `mookerheide`, `dorpsgezicht-mook`,
`maas-uiterwaarden`. Na opwaarderen: haal hun `clip-…`-regel met status `geweigerd` uit `scripts/generaties.json`, draai
`python3 scripts/clips.py <naam>` en zet ze in `src/config.ts` bij de zinnen over zolder, tuin/berging, badkamer, dorp en natuur.

## Let op
`BEREIK` in `src/config.ts` is het bruikbare deel per clip; daarbuiten verzint de AI-beweging bebouwing die niet bij het plan hoort.

## Werken
`npm install`, `npx remotion studio`. Timing opnieuw: `python3 scripts/timing.py`. Renderen: `python3 scripts/render.py`
(zet zo nodig `CHROMIUM=/pad/naar/chrome-headless-shell`). De volledige composities heten `Body<b>-Hook<h>`.
De ElevenLabs-sleutel wordt door de netwerkomgeving toegevoegd en staat nergens in dit project.
