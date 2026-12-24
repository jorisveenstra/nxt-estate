# Oranjehof Mook – 3 bodies × 5 hooks (staand 1080×1920, 24 fps) – revisie 2

- **Stem**: ElevenLabs `eleven_v4`, voice_id `YgjXqgzBJa9op0K278OW` (Tijs), ongewijzigd hergebruikt. Request-id's in `public/vo/*.json`.
- **Muziek**: ElevenLabs `music_v1`, instrumentaal, ongewijzigd hergebruikt; instellingen en song-id in `scripts/generaties.json`.
- **Beeld**: Veo 3.1 (`veo-3.1-generate-001`, 1080p, 9:16, 8 s) vanaf `ai-renders/start`. Id's en prompts in `scripts/generaties.json`, SHA-256 in `scripts/hashes.json`.
- **Geluidseffecten**: uit. **Huisstijl**: 42dot Sans, oranje #EC751D, groen #3B5119, crème #FFF7EA, donker #1F2933.

## Verwerkte feedback (24-12-2026)
- `ai-oranjehof.png` (hier `bron/afgekeurd/voorzijde-overzicht.png`) is FOUT: voordeur en raam verwisseld, geen luifels, banden in reliëf. Ook `gevel-hoek.jpg` en `rechterzijde.png`
  zijn uitsnedes daarvan. NIET meer gebruiken. Alle clips die daarop gebaseerd waren zijn vervangen.
- Maatgevend is `bron/tekening-voorgevel.png` (VK_01-05): bouwnummers 1-4 raam links, voordeur met luifel rechts; nummer 5 gespiegeld. Banden liggen vlak in het metselwerk.
- Slaapkamer: oud beeld verwijderd (bed voor het raam, verkeerde verhoudingen). Nieuw startbeeld op maat via `scripts/maatschets_slaapkamer.py`.
- Slotkaart in alle 15 video's: knop staat onder de tekst, met pijl omlaag.

## Openstaand
ElevenLabs-tegoed was op (`quota_exceeded`, niets in rekening gebracht). Nog te animeren gecorrigeerde startbeelden: `slaapkamer-frans-balkon-v4`, `voordeuren-hoek-v3`
(`zijde-hoekwoning-xl-v7` alleen na controle: de banden zijn daar nog niet helemaal vlak). Ook nog niet geanimeerd: `zolder-werkplek`, `achtertuin-berging`, `badkamer`, `mookerheide`, `dorpsgezicht-mook`, `maas-uiterwaarden`.
Na opwaarderen: haal de `clip-…`-regel met status `geweigerd` uit `scripts/generaties.json`, draai `python3 scripts/clips.py <naam>` en zet ze in `src/config.ts`.

## Let op
`BEREIK` in `src/config.ts` is het bruikbare deel per clip; daarbuiten verzint de AI-beweging bebouwing die niet bij het plan hoort.

## Werken
`npm install`, `npx remotion studio`. Renderen: `python3 scripts/render.py` (zet zo nodig `CHROMIUM=/pad/naar/chrome-headless-shell`). Volledige composities: `Body<b>-Hook<h>`.
De ElevenLabs-sleutel wordt door de netwerkomgeving toegevoegd en staat nergens in dit project. `public/clips` is waar nodig gecomprimeerd; Veo-originelen staan in de Bronnenbibliotheek op Frame.io.
