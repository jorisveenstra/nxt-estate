# Singelkwartier Vlissingen — kerst-ads (3 bodies × 5 hooks)

Staand 1080x1920, 30 fps, harde cuts. Doelgroepen: b1 starters, b2 senioren/empty nesters, b3 lokale doorstromers.

| Stap | Commando |
|---|---|
| Voice-overs (ElevenLabs `eleven_v4`, stem `YgjXqgzBJa9op0K278OW`) | `python3 scripts/maak_vo.py` |
| Timing (ondertitels + scènes) | `python3 scripts/lijn_uit.py` → `src/timing.json` |
| Muziekbed (ElevenLabs Music `music_v1`, instrumentaal, kerst/uplifting) | `python3 scripts/maak_muziek.py 80000` |
| Interieurclips (veo-3.1, 1080p, 9:16, vanaf staande startbeelden) | `python3 scripts/genereer_clips.py` |
| Renderen (body 1×, hook apart, ffmpeg-join + audio) | `python3 scripts/render.py` → `out/Body <b> Hook <h>.mp4` |
| Bronarchief per video | `python3 scripts/maak_bronzip.py b1h1 out/bron/x.zip` |
| Studio | `npx remotion studio src/index.ts` (compositie `Body1-Hook1` = volledige preview) |

- Clips: `src/config.ts` (per hook/scène). Herkomst: `scripts/clips-bron.json` (hergebruikt uit de Frame.io
  Bronnenbibliotheek, met asset-ID + SHA256) en `scripts/clips-generaties.json` (nieuw: generatie-ID's, start-hash).
- Verbruik/herkomst van elke betaalde aanvraag: `scripts/provenance.jsonl` (request-id, character-cost; geen sleutels).
- Media staan niet in git; zie de bronarchieven/Frame.io.

## Revisie 2 (december 2026) — klantfeedback

- **Geen overdekte parkeerplaatsen**: de bibliotheekclip "Binnenterrein carport" (render met overkapping) is uit alle
  drie de bodies gehaald. Bij de zinnen over de eigen parkeerplaats staat nu echte dronefootage van het binnenterrein
  (`ruwbouw-binnenterrein`) naast een gevelbeeld. Gebruik bij parkeren geen carport-/overkappingsbeelden.
- **Oplevering = 4e kwartaal 2027** (vierde kwartaal van volgend jaar; nooit als maand noemen): goud label
  `DeliveryBadge` in elke hook, in de bouw-/kerstscènes van elke body (`oplevering: true` in `src/config.ts`) en op de
  CTA-kaart. Tekst staat op één plek: `OPLEVERING` in `src/config.ts`.
- Script, voice-overs (`eleven_v4`, zie `scripts/provenance.jsonl`) en het kerst-muziekbed zijn ongewijzigd hergebruikt;
  er zijn voor deze revisie geen nieuwe betaalde ElevenLabs-aanvragen gedaan.
