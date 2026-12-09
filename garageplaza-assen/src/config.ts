// Welke clip bij welke zin hoort (harde cuts), en de korte tekstaccenten per zin.
// Shot = [clip, startseconde in de clip]. Een zin wordt gelijk verdeeld over zijn shots.
export type Shot = [string, number];
export type Chip = { na: string; tekst: string }; // verschijnt zodra het woord dat met `na` begint wordt uitgesproken

export const CLIP_DUUR: Record<string, number> = { luchtvideo: 15 };
export const STANDAARD_DUUR = 8;

type Body = {
  hooks: Shot[][];
  scenes: Record<string, { shots: Shot[]; chips?: Chip[] }>;
  knop: string;
};

export const BODIES: Record<string, Body> = {
  b1: {
    hooks: [
      [["schuur-dozen", 0]],
      [["rij-boxen-bg", 0], ["bus-laden", 4]],
      [["schuur-dozen", 3], ["vakman-in-box", 0]],
      [["vakman-in-box", 0], ["drone-park", 0]],
      [["rij-boxen-bg", 3], ["drone-rotonde", 0]],
    ],
    scenes: {
      s1: { shots: [["drone-park", 1], ["open-box-stelling", 0]], chips: [{ na: "nieuwe", tekst: "Nieuwbouw garagebox" }, { na: "begane", tekst: "Begane grond" }] },
      s2: { shots: [["bus-laden", 0], ["rij-boxen-bg", 0]], chips: [{ na: "doorrijhoogte", tekst: "Doorrijhoogte 2,94 m" }] },
      s3: { shots: [["vakman-in-box", 2], ["rij-boxen-bg", 4]], chips: [{ na: "L-box", tekst: "L-box · 21 m²" }, { na: "XL-box", tekst: "XL-box · 24 m²" }, { na: "Hörmann", tekst: "Hörmann-overheaddeur" }] },
      s4: { shots: [["open-box-stelling", 4]], chips: [{ na: "Stroom", tekst: "Stroom + licht" }] },
      s5: { shots: [["keytag", 0], ["camera", 0]], chips: [{ na: "key-tag", tekst: "Eigen key-tag" }, { na: "24/7", tekst: "24/7 camerabewaking" }] },
      s6: { shots: [["straat-render", 0]], chips: [{ na: "inbraak-", tekst: "Inbraak- en brandbeveiliging" }, { na: "meldkamer", tekst: "Gekoppeld aan meldkamer" }] },
      s7: { shots: [["luchtvideo", 0.5], ["drone-rotonde", 2]], chips: [{ na: "Europa-ring", tekst: "Europa-ring Noord" }, { na: "Praxis", tekst: "Naast Praxis en Karwei" }] },
      s8: { shots: [["straat-render", 1], ["drone-park", 4]], chips: [{ na: "39.950", tekst: "Vanaf € 39.950 v.o.n. excl. btw" }, { na: "geen", tekst: "Geen overdrachtsbelasting" }] },
      cta1: { shots: [["vakman-in-box", 4]] },
      cta2: { shots: [["makelaar-gesprek", 0]] },
    },
    knop: "Plan een afspraak",
  },
  b2: {
    hooks: [
      [["schuur-dozen", 0]],
      [["webshop-box", 0], ["drone-park", 0]],
      [["schuur-dozen", 3], ["webshop-box", 4]],
      [["webshop-box", 1]],
      [["webshop-box", 0], ["galerij-verdieping", 0], ["drone-park", 0]],
    ],
    scenes: {
      s1: { shots: [["drone-park", 1], ["webshop-box", 2], ["galerij-verdieping", 0]], chips: [{ na: "voorraadruimte", tekst: "Eigen voorraadruimte" }, { na: "23.500", tekst: "Vanaf € 23.500 v.o.n. excl. btw" }] },
      s2: { shots: [["galerij-render", 0], ["galerij-verdieping", 4]], chips: [{ na: "S-box", tekst: "S-box · 16,5 m²" }, { na: "M-box", tekst: "M-box · 18 m²" }, { na: "eerste", tekst: "Eerste verdieping" }] },
      s3: { shots: [["bus-laden", 0], ["straat-render", 2]], chips: [{ na: "goederenlift", tekst: "Goederenlift tot 2.000 kg" }] },
      s4: { shots: [["bus-laden", 4.5]], chips: [{ na: "sjouwen", tekst: "Niet sjouwen" }] },
      s5: { shots: [["webshop-box", 5], ["open-box-stelling", 2]], chips: [{ na: "postadres", tekst: "Postadres + brievenbus" }, { na: "stroom", tekst: "Stroom + licht" }] },
      s6: { shots: [["keytag", 0], ["camera", 0]], chips: [{ na: "key-tag", tekst: "Eigen key-tag" }, { na: "bewaakt", tekst: "Dag en nacht camerabewaking" }] },
      s7: { shots: [["straat-render", 1.5]], chips: [{ na: "inbraak-", tekst: "Inbraak- en brandbeveiliging" }, { na: "meldkamer", tekst: "Gekoppeld aan meldkamer" }] },
      s8: { shots: [["galerij-render", 4], ["drone-park", 4]], chips: [{ na: "geen", tekst: "Geen overdrachtsbelasting" }, { na: "VvE-bijdrage", tekst: "VvE € 25 per maand" }] },
      cta1: { shots: [["webshop-box", 3]] },
      cta2: { shots: [["makelaar-gesprek", 0]] },
    },
    knop: "Ontvang de documentatie",
  },
  b3: {
    hooks: [
      [["drone-park", 0], ["straat-render", 0]],
      [["galerij-verdieping", 0], ["drone-park", 3]],
      [["makelaar-gesprek", 3], ["rij-boxen-bg", 0]],
      [["straat-render", 0], ["drone-park", 4]],
      [["drone-park", 0], ["galerij-verdieping", 2], ["camera", 2]],
    ],
    scenes: {
      s1: { shots: [["straat-render", 3], ["rij-boxen-bg", 0], ["drone-park", 2]], chips: [{ na: "bedrijfsmatige", tekst: "Bedrijfsmatige exploitatie" }, { na: "23.500", tekst: "Vanaf € 23.500 v.o.n. excl. btw" }] },
      s2: { shots: [["galerij-verdieping", 4]], chips: [{ na: "geen", tekst: "Geen overdrachtsbelasting" }] },
      s3: { shots: [["galerij-render", 0], ["rij-boxen-bg", 4], ["luchtvideo", 9]], chips: [{ na: "16,5", tekst: "16,5 tot 24 m²" }, { na: "verdieping", tekst: "Verdieping of begane grond" }, { na: "meerdere", tekst: "Meerdere boxen mogelijk" }] },
      s4: { shots: [["keytag", 0], ["camera", 0]], chips: [{ na: "key-tag", tekst: "Persoonlijke key-tag" }, { na: "24/7", tekst: "24/7 camerabewaking" }] },
      s5: { shots: [["camera", 4], ["open-box-stelling", 0]], chips: [{ na: "inbraak-", tekst: "Inbraak- en brandbeveiliging" }, { na: "meldkamer", tekst: "Meldkamer belt de eigenaar" }] },
      s6: { shots: [["straat-render", 0]], chips: [{ na: "25", tekst: "VvE € 25 per maand" }] },
      s7: { shots: [["webshop-box", 0], ["vakman-in-box", 1], ["bus-laden", 1]], chips: [{ na: "zakelijk", tekst: "Uitsluitend zakelijk gebruik" }] },
      s8: { shots: [["drone-rotonde", 0], ["makelaar-gesprek", 4]], chips: [{ na: "bespreek", tekst: "Bespreek vooraf met de makelaar" }] },
      cta1: { shots: [["drone-park", 4]] },
      cta2: { shots: [["makelaar-gesprek", 0]] },
    },
    knop: "Plan een afspraak",
  },
};

// Muziek: zacht onder de stem, iets luider in de pauzes, korte fades
export const MUZIEK = { onderStem: 0.15, pauze: 0.32, fadeIn: 0.4, fadeUit: 1.2 };
