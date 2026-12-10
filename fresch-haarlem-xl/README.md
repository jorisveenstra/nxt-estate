# FRESCH | STOCK Haarlem XL — 3 bodies × 5 hooks (staand 1080×1920)

Portal-job "nxt-content-video-v1", scriptversie 1. Hook + body + CTA, harde cuts, footage-first.

- **Beeld**: echte staande dronebeelden (Frame.io `Bronnenbibliotheek/Staand`, 4K HEVC → 1080×1920 H.264
  via `scripts/transcode.sh`) gecombineerd met de bestaande Veo 3.1 image-to-video impressies uit de
  projectbibliotheek (1080×1920, label "Impressie" in beeld). Geen nieuwe beeldgeneratie nodig: alle
  9 bronfoto's hadden al een geverifieerde staande clip. Herkomst: `scripts/bronnen.json`.
- **Voice-over**: ElevenLabs `eleven_v4`, stem `YgjXqgzBJa9op0K278OW` (`scripts/maak_vo.py`),
  body één keer per body, hooks apart. Uitspraak via `uitspraak` in `scripts/scripts.json`.
- **Muziek**: één instrumentaal bed via ElevenLabs Music `music_v1` (`scripts/maak_muziek.py`), gedeeld door
  alle varianten, gemixt onder de stem met sidechain-ducking (`scripts/render.py`). Geen geluidseffecten.
- **Huisstijl** (bron: fresch-haarlem-xl-versie1.afspraakbij.info): witte STOCK-woordmerk, Poppins 500–800
  (lokaal in `public/fonts`, OFL), teal `#42BAA5`, bijna-zwart `#1A1A1A`, gebroken wit `#F8F6F1`,
  hoofdletter-labels met letterspatiëring. Graphics-niveau "a_lot": callout per zin, max ~35% van het beeld.

## Werkwijze

```bash
python3 scripts/maak_vo.py        # TTS (gecachet in scripts/tts-cache, nooit dubbel betalen)
python3 scripts/maak_muziek.py    # muziekbed (één keer)
npm run timing                    # src/timing.json + src/clips.json
npx remotion studio               # bekijken: compositie Body<b>-Hook<h>
python3 scripts/render.py --browser <chrome-headless-shell>   # out/final/Body<b>-Hook<h>.mp4
```

`render.py` rendert per body het body-segment één keer en per variant alleen de hook, plakt ze met
`ffmpeg -c copy`, mixt de audio en controleert elk bestand met ffprobe (1080×1920, geen rotatie, volledig decodeerbaar).
