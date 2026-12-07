# Pattistpark II — huisstijl en productie-notities

Bronnen (alleen als referentie gebruikt):
- https://topvast-pattistpark-ii-versie-3.afspraakbij.info (gerenderd in Chromium, 27-11-2026):
  lettertype **Poppins**; tekst #1B221F, achtergrond #F8F6F1, accent taupe #AF9982 (koppen, voortgangsbalk);
  woordmerk "Pattistpark II" met daaronder "TERNEUZEN" in taupe kapitalen; rustige, warme toon (u-vorm in de ads).
- Brochure "DEF PP II Brochure.pdf" (SHA256 598bd315…05ab): PP-monogram en woordmerk in brons/taupe,
  donker antraciet en gebroken wit — sluit aan op de site.

Toepassing in de video's: Poppins (lokaal, public/fonts, OFL), woordmerk bovenin, taupe accent op het gesproken
woord, lichte chips met taupe icoonvlak, eindkaart met knop "Klik hieronder".

Productieregels: staand 1080x1920, beelden altijd beeldvullend, alleen harde knippen (geen overgangen),
grafisch niveau "a_lot" maar maximaal ~35% van het beeld, muziek aan (music_v1, onder de stem met ducking),
geluidseffecten uit, voice-over uitsluitend eleven_v4 met stem YgjXqgzBJa9op0K278OW.

Batch 2 (scriptversie 4, 2 bodies x 5 hooks: 'Genieters van uitzicht' en 'Twijfelaars'): kijkmoment
zaterdag 19 december in het modelappartement op de 14e verdieping; eindkaart "Plan uw bezoek aan het kijkmoment".
Nieuwe eleven_v4-voice-overs en een nieuw music_v1-bed; geen SFX.

Clips: alle 11 bewegingsclips komen uit de Frame.io-bronnenbibliotheek (zie scripts/clips-herkomst.json).
Er is voor deze batch geen nieuw beeld gegenereerd. Ophalen: download de assets op ID uit de bibliotheek,
controleer de SHA256 en zet ze als public/clips/<naam>.mp4 neer.

Revisie 7-12-2026 (feedback: "Wordt zaterdag 9 januari van 11:00-15:00"): kijkmoment verplaatst naar
zaterdag 9 januari, 11:00-15:00 uur. Aangepast: scripts/scripts.json (datum in hooks B1H3/B2H4, body en CTA; tijd
in de kijkmoment-zin, uitgesproken als "van elf tot drie uur", ondertiteld als "11:00-15:00 uur"), het
datum-accent ("9 jan") en de eindkaart. Nieuw ingesproken met eleven_v4: beide bodies en hooks B1H3 en B2H4
(zie scripts/tts-cache/herkomst.json); overige hooks, muziekbed en alle bibliotheekclips zijn hergebruikt.
