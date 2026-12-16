# Boxcomplex Waddinxveen — 3 bodies × 5 hooks (staand 1080×1920)

Elke video = hooksegment (`Seg-b<B>-h<H>`) + bodysegment (`Seg-b<B>`), harde cuts, beeldvullende footage.
Volledige preview incl. audio in de Studio: compositie `Body<B>-Hook<H>`.

## Werkwijze
1. Tekst: `scripts/scripts.json` (`{weergave|uitspraak}` voor bedragen/afkortingen).
2. Voice-over: `python3 scripts/maak_vo.py` via run-script — ElevenLabs **eleven_v4**, stem `YgjXqgzBJa9op0K278OW`
   (provenance per opname in `generatie/vo/*.json`: model, voice, request-id, alignment).
3. Timing + montageplan: `python3 scripts/lijn_uit.py && python3 scripts/plan.py` → `src/timing.json`, `src/plan.json`.
4. Beelden: `public/clips/*.mp4` — Veo 3.1 (ElevenLabs Image & Video, 1080p, 9:16, 8 s) vanaf staande uitsneden
   (`ai-renders/portret*`) van de projectrenders. Prompts, generatie-ID's en instellingen: `generatie/ledger.json`, `generatie/shots.json`.
   Bronrenders zelf staan in de Frame.io-bronnenbibliotheek (ID + SHA256: `generatie/bronnen-bibliotheek.json`);
   startbeelden en clips zijn daar ook opgeslagen (`generatie/portret-bibliotheek.json`, `generatie/clips-bibliotheek.json`).
5. Muziek/SFX: alleen als `productionPolicy` dat aanzet (batch 16-12-2026: beide uit, dus alleen VO).
6. Render: `BROWSER=<chrome-headless-shell> bash scripts/render_all.sh` (segmenten, zonder audio), daarna
   `python3 scripts/assemble.py` (concat -c copy + VO-mix met loudnorm, faststart).

Huisstijl (waddinxveen.boxcomplex.nl): oranje #FC4D00, navy #0A2540, lichtblauw #92CEE8, Roboto Condensed (lokaal in `public/fonts`).
Sleutels staan nooit in deze map; ElevenLabs-authenticatie komt uit de omgeving.

## Revisie 1 (Frame.io-feedback 18-11-2026)
- Body 1: zin "materiaal en gereedschap kwijt" herschreven ("Beneden is plaats voor…"); boven = extra ruimte, *bijvoorbeeld* voor administratie (geen eis).
- Alle bodies: oplevering **eind Q2 2027** (VO + callouts).
- Body 2 Hook 4: hook beantwoordt nu de openingsvraag (vermogen opbouwen i.p.v. huur betalen), met harde cut naar een tweede clip.
- Body 2/3 Hook 5: "Dit zijn de nieuwe bedrijfsunits" (meervoud).
- Nieuw ingesproken met eleven_v4 (stem ongewijzigd): b1_body, b2_body, b3_body, b2_h4, b2_h5, b3_h5. Oude provenance in `generatie/vo-rev0/`.
- Clips (Frame.io-bibliotheek) en muziekbed hergebruikt; geen nieuwe beeldgeneratie, geen geluidseffecten.

## Batch 16-12-2026 (portal-job 90322264, scriptversie 3)
- Nieuwe teksten per doelgroep: Body 1 vakmensen, Body 2 extra locatie/opslaghub, Body 3 beleggers (`scripts/scripts.json`).
- Nieuwe voice-overs met **eleven_v4**, stem ongewijzigd (`YgjXqgzBJa9op0K278OW`); provenance in `generatie/vo/*.json`, ledger-namespace `vo-b3:`.
- Beeld: de 8 bestaande Veo 3.1-clips (Frame.io-bronnenbibliotheek, SHA256 gecontroleerd) hergebruikt; geen nieuwe beeldgeneratie.
- Nieuwe "dikke" animatiestijl (graphics: a_lot, max. 35% van het beeld): stat-blokken met icoon die inslaan, hazard-strepen,
  ondertitels met oranje markeerblok, CTA-knop per body. Muziek en geluidseffecten uit.
- Vorige batch (nov. 2026): `generatie/batch2-2026-11/` (scripts, plan, VO-provenance, muziekscript).

## Revisie 16-12-2026 (Frame.io-feedback op batch 16-12-2026)
- Body 1: oplevering "tweede kwartaal van 2026" → **zomer 2027** (VO + callout "oplevering zomer 2027").
- "btw" klonk vreemd ("bee tee wee"): uitspraakhint nu `{btw|BTW}` in alle bodies.
- Body 3: slotzin eindigt na "zo'n 7,4 procent, exclusief financieringskosten" ("zonder garantie, want huur en
  leegstand…" weg uit VO en callout; callout nu "*indicatief, excl. financieringskosten").
- Nieuw ingesproken met eleven_v4 (stem ongewijzigd): b1_body, b2_body, b3_body (ledger-namespace `vo-r2:`);
  vorige provenance in `generatie/vo-rev1-b3/`. Hooks ongewijzigd hergebruikt (`vo-b3:`, eleven_v4).
- Muziek staat nu AAN: één ElevenLabs music_v1-bed (`scripts/maak_muziek.py`, 62 s, instrumentaal, song-id in
  `generatie/ledger.json` → `muziek-r2`), zacht onder de VO met sidechain-ducking en fade-out (`scripts/assemble.py`). Geen SFX.
- Beeld: dezelfde 8 Veo 3.1-clips uit de Frame.io-bronnenbibliotheek (SHA256 gecontroleerd), geen nieuwe beeldgeneratie.
