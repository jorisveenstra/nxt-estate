Bewerkbare Remotion-bron (9:16, 1080x1920), revisie v5. Stappen: npm ci (lockfile meegeleverd), python3 scripts/bouw_timing.py,
BROWSER=<chrome-headless-shell> bash scripts/render.sh (Body + Hook-b<d>h<n>), daarna python3 scripts/assembleer.py
(ffmpeg: concat met stream copy + VO eleven_v4 + muziek met ducking).
Wijzigingen v5 t.o.v. v4 (feedback: body 2 als basis voor alle video's):
(1) Eén universele body + CTA voor alle 15 video's, gebaseerd op body 2 (generatiewonen). Direct na het inpandig appartement staat nu
    in hetzelfde blok de praktijk- of bedrijfsruimte: "... een extra inpandig appartement mogelijk, of een praktijk- of bedrijfsruimte.
    Voor uw ouders, een volwassen kind of een mantelzorger, of voor uw eigen kantoor of praktijk aan huis."
(2) Universele CTA: "Ziet u zich hier al wonen, samen met uw familie of met uw praktijk aan huis? ..."
(3) De hooks (voorzinnen) variëren per doelgroep: "Body 1 Hook n" = huislift/toekomstgericht, "Body 2 Hook n" = generatiewonen/mantelzorg/
    volwassen kind, "Body 3 Hook n" = ondernemers/praktijk aan huis. De titels volgen de oorspronkelijke script- en hooknummering;
    het middenstuk is in alle 15 video's gelijk.
VO: scripts/vo-provenance.json (model eleven_v4, voice YgjXqgzBJa9op0K278OW, request-ids). Universele body+CTA nieuw gegenereerd
(1 request, sleutel "universeel-body"); 15 hooks hergebruikt (eleven_v4, woordtiming scripts/woorden-tts-v3.json).
scripts/tts-cache/<hash>.mp3 = audio, <hash>.json = alignment + meta. Oude v4-body-audio is niet meer meegeleverd (alleen provenance).
Muziek: public/muziek/bed.mp3 = oorspronkelijke ElevenLabs music_v1-stem (bed.json, song-id); bed-v4.mp3 = dezelfde stem,
ffmpeg atempo=0.958, dekt de tijdlijn (max. 75,2 s). Geen nieuwe muziekgeneratie. Geen sound effects.
Footage: hergebruikte, geverifieerde 1080x1920 bibliotheekclips (Frame.io Bronnenbibliotheek), harde knippen, geen nieuwe AI-generaties.
Branding: kleuren/typografie van de Visscherij-site (Gelasio + Instrument Sans lokaal, olijf/crème/rood), logo in public/.
Geen geheimen in dit archief.
