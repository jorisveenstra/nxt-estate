# De Ark | Sluiskil — kerstadvertenties (3 bodies × 5 hooks)

Insteek: **volgend jaar kerst vieren in je nieuwe woning.** 15 staande video's, 1080×1920 (9:16), 30 fps.

| Body | Doelgroep |
|---|---|
| 1 | Starters (25-35 jaar) |
| 2 | Jonge gezinnen (doorstromers, 3-4 personen) |
| 3 | Rust- en ruimtezoekers van buiten de regio |

## Opbouw

- `scripts/scripts.json`: hooks en zinnen per body (scène-id + tekst), scriptversie 4 uit de portal.
- `scripts/maak_vo.py`: voice-over via ElevenLabs, **model_id `eleven_v4`**, stem `YgjXqgzBJa9op0K278OW`.
  Body + CTA één keer per body, hooks apart; provenance per aanvraag in `scripts/tts-cache/*.meta.json`
  (model, stem, request-id, character-cost).
- `scripts/maak_muziek.py`: één instrumentaal kerstmuziekbed (ElevenLabs Music `music_v1`, 76 s,
  `force_instrumental`), gedeeld door alle video's; `public/muziek/kerst.meta.json` bevat prompt en song-id.
  Geen geluidseffecten (uitgeschakeld in het productiebeleid).
- `scripts/lijn_uit.py` → `src/timing.json` (woordtiming per video uit de ElevenLabs-timestamps).
- `src/config.ts`: welke clip bij welke hook/scène (alleen harde knippen), `src/callouts.ts`: kerstaccenten.
- `src/Video.tsx`: `HookPart`, `BodyPart` (body één keer renderen), `FullVideo` (studio/revisie, met geluid).
- `scripts/render.sh`: rendert body's en hooks, plakt met `ffmpeg -c copy`, mixt stem + geduckte muziek.

## Beeld

- 9 Veo 3.1-bewegingsclips uit de Frame.io-**Bronnenbibliotheek** van dit project (eerdere batch),
  hergebruikt — niet opnieuw gegenereerd. IDs, SHA256 en generatie-IDs: `scripts/clips-bronnen.json`;
  opnieuw ophalen: `scripts/haal_clips.py`.
- 4 staande uitsneden uit de eigen drone-/locatiebeelden van het project (dorp, SPAR, kindcentrum,
  bouwplaats): bijgesneden boven de ingebrande ondertitels van de bronvideo; ffmpeg-recept in
  `scripts/clips-bronnen.json`. Het zijn geen AI-beelden.

## Huisstijl (bron: https://de-ark.afspraakbij.info/)

Brons `#b07d37` (logo-vlak `#ad7237`), marineblauw `#262d44`, crème `#eee9e2`, groen label `#30b034`;
koppen Josefin Sans (kapitalen), tekst Merriweather (lokaal in `public/fonts`). Logo "De Ark — Wonen in
het hart van Sluiskil" van de site (`public/logo`). Kerst: sneeuw, lichtslinger, kerstballen, kerstboom,
cadeau-iconen, alles in de huisstijlkleuren; grafische elementen ≤ 35% van het beeld, beeld blijft dominant.

## Renderen

```bash
npm install                       # in de root (node_modules-symlink)
CHROME=/pad/naar/chrome-headless-shell bash scripts/render.sh
```
