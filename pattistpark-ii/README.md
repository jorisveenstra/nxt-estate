# Pattistpark II — kerstadvertenties open dag modelwoning

Terneuzen, open dag modelwoning **za 9 januari 11.00–15.00**. 3 doelgroepen (bodies) × 5 hooks = 15 video's,
staand 1080×1920, alleen harde cuts.

| Body | Doelgroep |
|---|---|
| 1 | Senioren die zorgeloos en dichtbij willen wonen |
| 2 | Lokale Terneuzenaren die in hun vertrouwde omgeving willen blijven |
| 3 | Regionale verhuizers uit Zeeuws-Vlaanderen en Zeeland |

## Werkwijze

1. Teksten: `scripts/scripts.json`.
2. Voice-over: `python3 scripts/maak_vo.py` — ElevenLabs `eleven_v4`, stem `YgjXqgzBJa9op0K278OW`; body+CTA één keer
   per body, hooks los. Woordtiming → `src/vo.json`, herkomst → `scripts/tts-cache/*.meta.json`.
3. Muziek: `python3 scripts/maak_muziek.py 64000` — ElevenLabs Music `music_v1`, instrumentaal, "Kerstvibes";
   één stem voor alle varianten.
4. Clips: 11 native 1080×1920 bewegingsclips uit de Frame.io-Bronnenbibliotheek, zie `src/clips.json`
   (asset-id + sha256), lokaal in `public/clips/<letter>.mp4` (niet in git). Per zin één clip in `src/config.ts`.
5. Renderen: `python3 scripts/render.py --browser <chrome-headless-shell>` — rendert `Body<b>` één keer en
   `Hook<b>-<h>` per hook, plakt ze met ffmpeg (`-c copy`) en mixt VO + muziek (ducking). Uitvoer in `out/`.
6. Bronarchief per variant: `python3 scripts/maak_zip.py <body> <hook> <zip>`.

Huisstijl van https://pattistpark-ii-modelwoning.afspraakbij.info: Poppins (lokaal in `public/fonts`),
donker `#1b1714`, crème `#f3ece3`, taupe `#AF9982`, woordmerk "Pattistpark II / TERNEUZEN".
Kerstdecor: sneeuw, lichtsnoer, kerstbanner; footage blijft dominant (decor ≤ 35% van het beeld).
