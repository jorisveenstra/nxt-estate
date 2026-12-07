# Vaandel Buiten (Heerhugowaard)

Advertentievideo's 1080×1920 (9:16), 24 fps: 2 bodies × 5 hooks.

| Body | Doelgroep | Invalshoek |
|---|---|---|
| 1 | Doorstromers 55+ (u-vorm) | Gelijkvloers wonen zonder kleiner te gaan wonen |
| 2 | Doorgroeiende gezinnen (je-vorm) | Diepe tuin waar de kinderen buiten kunnen spelen |

## Opbouw

- `scripts/scripts.json`: de teksten, letterlijk uit het portaal (scriptversie 4).
- `scripts/maak_vo.py`: voice-over met ElevenLabs, stem `YgjXqgzBJa9op0K278OW`, model `eleven_v4`.
  Per body één opname (zinnen + CTA), per hook één opname. Schrijft `public/vo/*.wav` en `src/timing.json`.
  Request-id's en kosten per opname staan in `scripts/tts-cache/*.meta.json`.
- `scripts/maak_muziek.py`: één instrumentale stem (ElevenLabs Music, `music_v1`) in `public/muziek/bed.mp3`,
  gedeeld door alle video's; instellingen en song-id in `public/muziek/bed.meta.json`.
- `src/shots.json`: welk stuk van welke clip bij welke hook/zin hoort. `src/plan.ts` rekent de tijdlijn uit en
  controleert dat geen shot langer is dan de clip en dat binnen één video geen stuk clip twee keer voorkomt.
- `src/config.ts`: grafische accenten per zin en de weergave van ondertitels.
- `src/Video.tsx`, `src/graphics.tsx`, `src/brand.ts`: opbouw, accenten en huisstijl.
- `scripts/render.mjs`: rendert de body één keer per body en elke hook apart, en plakt ze met een harde cut.

Composities: `Body<b>-Hook<h>` (volledige video met geluid), `Hook<b>-<h>` en `BodyDeel<b>` (stille segmenten).

```bash
npm install                       # in de root van de repo
python3 scripts/maak_vo.py        # alleen nodig na tekstwijzigingen (gebruikt de cache)
node scripts/render.mjs           # alles -> out/Vaandel Buiten - Body <b> Hook <h>.mp4
npx remotion studio               # bekijken
```

## Beeld

Alle beelden zijn bestaande Veo 3.1-clips (8 s, 1080×1920) uit de Bronnenbibliotheek van het project op Frame.io;
er is voor deze batch geen nieuw beeld gegenereerd. `src/clips.json` bevat per clip het bibliotheek-id, de titel,
de SHA256 van het origineel, de SHA256 van de staande startfoto en het generatie-id van ElevenLabs.
In `public/clips/` staan werkkopieën (H.264, CRF 21, max. 14 Mbit/s) zodat het bronarchief onder 200 MB blijft;
de onbewerkte originelen staan in de Bronnenbibliotheek.
`scripts/render.mjs` pakt elke clip eerst uit naar losse beelden in `public/frames/` (niet in git of het bronarchief);
de compositie leest die beelden, wat weinig geheugen kost en per frame exact het juiste bronbeeld geeft.
Voor `npx remotion studio` moeten die beelden er dus staan: draai eerst één keer `node scripts/render.mjs stills '{}'`.

Alleen harde cuts tussen shots. Beeld is altijd beeldvullend; accenten blijven ruim onder 35% van het beeld.

De video uit de map "Video slider" (16:9, 30 s) is bekeken maar niet gebruikt: er staan teksten en kaarten in
het beeld gebrand, waardoor een staande uitsnede niet kan. Hij is wel gebruikt als referentie voor de huisstijl.

## Huisstijl

Bron: vaandelbuiten.nl. Logo (schild, petrol `#325059`), donkerblauw `#373D58`, bordeaux `#822949`, lettertype Lato
(lokaal in `public/fonts/`, uit `@fontsource/lato`).

## Uitspraak en weergave

De stem krijgt getallen uitgeschreven (`UITSPRAAK` in `maak_vo.py`: "17.00" → "zeventien", "III" → "drie",
"N194" → "N honderdvierennegentig"). Ondertitels tonen de scripttekst; alleen
"zeshonderdvijfendertigduizend euro" staat in beeld als "€ 635.000" (`TOON` in `src/config.ts`).
