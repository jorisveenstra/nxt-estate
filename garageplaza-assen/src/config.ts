// Welke clip bij welke zin hoort (harde cuts), en de korte tekstaccenten per zin.
// Shot = [clip, startseconde in de clip]. Een zin wordt gelijk verdeeld over zijn shots.
export type Shot = [string, number];
export type Chip = { na: string; tekst: string }; // verschijnt zodra het woord dat met `na` begint wordt uitgesproken

// motor-verdieping: alleen de eerste 4,4 s (daarna verschijnt er een niet-bestaande deur in de zijwand)
export const CLIP_DUUR: Record<string, number> = { luchtvideo: 15, "motor-verdieping": 4.4, "fietsen-hobby": 6 };
// fietsen-hobby: alleen de eerste 6 s (daarna loopt de man half uit beeld)
export const STANDAARD_DUUR = 8;

type Body = {
  hooks: Shot[][];
  scenes: Record<string, { shots: Shot[]; chips?: Chip[] }>;
  knop: string;
};

export const BODIES: Record<string, Body> = {
  // Body 1: zzp'ers en kleine ondernemers met extra opslagbehoefte — begane grond verkocht, spullen met de goederenlift naar boven
  b1: {
    hooks: [
      [["schuur-dozen", 0], ["vakman-in-box", 0]],
      [["vakman-in-box", 1], ["drone-park", 0]],
      [["schuur-dozen", 3], ["webshop-box", 0]],
      [["open-box-stelling", 0], ["camera", 0]],
      [["drone-park", 0], ["galerij-verdieping", 0]],
    ],
    scenes: {
      s1: { shots: [["vakman-in-box", 2], ["webshop-box", 1]], chips: [{ na: "eigen", tekst: "Je eigen bedrijfsopslag" }, { na: "gereedschap", tekst: "Gereedschap · voorraad" }] },
      s2: { shots: [["rij-boxen-bg", 0], ["galerij-verdieping", 0]], chips: [{ na: "begane", tekst: "Beneden: uitverkocht" }, { na: "eerste", tekst: "Laatste boxen: boven" }] },
      s3: { shots: [["bus-laden", 0], ["galerij-render", 0]], chips: [{ na: "parkeert", tekst: "Parkeren op het terrein" }, { na: "goederenlift", tekst: "Goederenlift tot 2.000 kg" }] },
      s4: { shots: [["open-box-stelling", 0], ["webshop-box", 3]], chips: [{ na: "16,5", tekst: "16,5 · 18 · 21 m²" }, { na: "stroom", tekst: "Stroom + licht" }, { na: "postadres", tekst: "Postadres + brievenbus" }] },
      s5: { shots: [["keytag", 0], ["camera", 0]], chips: [{ na: "key-tag", tekst: "Eigen key-tag" }, { na: "24/7", tekst: "24/7 camerabewaking" }] },
      s6: { shots: [["straat-render", 0]], chips: [{ na: "inbraak-", tekst: "Inbraak- en brandbeveiliging" }, { na: "meldkamer", tekst: "Gekoppeld aan meldkamer" }] },
      s7: { shots: [["drone-rotonde", 0], ["drone-park", 3]], chips: [{ na: "Europa-ring", tekst: "Aan de Europa-ring Noord" }, { na: "Praxis", tekst: "Naast Praxis en Karwei" }] },
      s8: { shots: [["galerij-verdieping", 4], ["straat-render", 3]], chips: [{ na: "23.500", tekst: "Vanaf € 23.500 v.o.n. excl. btw" }, { na: "geen", tekst: "Geen overdrachtsbelasting" }] },
      cta1: { shots: [["vakman-in-box", 0.5]], chips: [{ na: "vrij", tekst: "Laatste boxen" }] },
      cta2: { shots: [["makelaar-gesprek", 0]] },
    },
    knop: "Plan een afspraak",
  },
  // Body 2: particulieren met ruimtegebrek (volledig omgebogen)
  b2: {
    hooks: [
      [["schuur-dozen", 0]],
      [["fietsen-hobby", 0], ["drone-park", 0]],
      [["schuur-dozen", 2], ["fietsen-hobby", 1]],
      [["open-box-stelling", 0], ["galerij-verdieping", 0]],
      [["drone-park", 0], ["galerij-verdieping", 2], ["fietsen-hobby", 2]],
    ],
    scenes: {
      s1: { shots: [["drone-park", 1], ["fietsen-hobby", 0]], chips: [{ na: "eigen", tekst: "Je eigen box" }, { na: "extra", tekst: "Extra ruimte naast je huis" }] },
      s2: { shots: [["rij-boxen-bg", 0], ["galerij-verdieping", 0]], chips: [{ na: "begane", tekst: "Beneden: uitverkocht" }, { na: "merendeel", tekst: "Boven: merendeel verkocht" }] },
      s3: { shots: [["galerij-render", 0], ["galerij-verdieping", 4]], chips: [{ na: "eerste", tekst: "Eerste verdieping" }, { na: "goederenlift", tekst: "Ruime goederenlift" }] },
      s4: { shots: [["fietsen-hobby", 2], ["motor-verdieping", 0]], chips: [{ na: "motor", tekst: "Zelfs je motor" }, { na: "sjouwen", tekst: "Zonder sjouwen" }] },
      s5: { shots: [["open-box-stelling", 2]], chips: [{ na: "16,5", tekst: "16,5 tot 21 m²" }, { na: "stroom", tekst: "Stroom + licht" }] },
      s6: { shots: [["keytag", 0], ["camera", 0], ["straat-render", 1]], chips: [{ na: "key-tag", tekst: "Eigen key-tag" }, { na: "camera", tekst: "Camerabewaking" }, { na: "meldkamer", tekst: "Alarm met meldkamer" }] },
      s7: { shots: [["drone-rotonde", 0], ["galerij-render", 4]], chips: [{ na: "geen", tekst: "Geen overdrachtsbelasting" }, { na: "23.500", tekst: "Vanaf € 23.500 v.o.n. excl. btw" }] },
      cta1: { shots: [["fietsen-hobby", 1]], chips: [{ na: "vrij", tekst: "Laatste boxen" }] },
      cta2: { shots: [["makelaar-gesprek", 0]] },
    },
    knop: "Ontvang de documentatie",
  },
  // Body 3: particuliere kopers die (zakelijk) verhuren
  b3: {
    hooks: [
      [["drone-park", 0], ["straat-render", 0]],
      [["galerij-verdieping", 0], ["drone-park", 3]],
      [["makelaar-gesprek", 3], ["galerij-render", 0]],
      [["straat-render", 0], ["drone-park", 4]],
      [["drone-park", 0], ["galerij-verdieping", 2]],
    ],
    scenes: {
      s1: { shots: [["straat-render", 3], ["drone-park", 2]], chips: [{ na: "particulier", tekst: "Kopen als particulier" }, { na: "23.500", tekst: "Vanaf € 23.500 v.o.n. excl. btw" }] },
      s2: { shots: [["rij-boxen-bg", 0], ["galerij-verdieping", 4]], chips: [{ na: "begane", tekst: "Beneden: uitverkocht" }, { na: "merendeel", tekst: "Boven: merendeel verkocht" }] },
      s3: { shots: [["galerij-render", 0], ["luchtvideo", 9]], chips: [{ na: "16,5", tekst: "16,5 tot 21 m²" }, { na: "goederenlift", tekst: "Goederenlift tot 2.000 kg" }] },
      s4: { shots: [["keytag", 0], ["camera", 0]], chips: [{ na: "key-tag", tekst: "Persoonlijke key-tag" }, { na: "24/7", tekst: "24/7 camerabewaking" }] },
      s5: { shots: [["camera", 4], ["open-box-stelling", 0]], chips: [{ na: "inbraak-", tekst: "Inbraak- en brandbeveiliging" }, { na: "meldkamer", tekst: "Gekoppeld aan meldkamer" }] },
      s6: { shots: [["straat-render", 0]], chips: [{ na: "geen", tekst: "Geen overdrachtsbelasting" }, { na: "25", tekst: "VvE € 25 per maand" }] },
      s7: { shots: [["webshop-box", 0], ["vakman-in-box", 1]], chips: [{ na: "zakelijk", tekst: "Verhuur: alleen zakelijk" }] },
      s8: { shots: [["drone-rotonde", 0], ["makelaar-gesprek", 4]], chips: [{ na: "bespreek", tekst: "Bespreek vooraf met de makelaar" }] },
      cta1: { shots: [["drone-park", 4]], chips: [{ na: "vrij", tekst: "Laatste boxen" }] },
      cta2: { shots: [["makelaar-gesprek", 0]] },
    },
    knop: "Plan een afspraak",
  },
};

// Muziek: zacht onder de stem, iets luider in de pauzes, korte fades
export const MUZIEK = { onderStem: 0.15, pauze: 0.32, fadeIn: 0.4, fadeUit: 1.2 };
