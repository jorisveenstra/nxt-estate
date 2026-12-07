// Welke grafische accenten bij welke zin horen. `bij` = het woord (begin van het woord) waarop het accent verschijnt.
// De beelden zelf staan in shots.json. Footage blijft leidend: accenten beslaan samen ruim onder 35% van het beeld.
export type Icoon = "pin" | "huis" | "maat" | "euro" | "kalender" | "zon" | "auto" | "fiets" | "vink" | "blad" | "weg";
export type Gfx =
  | { t: "label"; bij?: string; icoon?: Icoon; kicker?: string; titel: string; sub?: string; klein?: boolean; tel?: { van: number; tot: number } }
  | { t: "pills"; kop?: string; icoon?: Icoon; items: { bij: string; tekst: string }[] }
  | { t: "knop"; bij?: string; tekst: string };

// Ondertitels: scriptwoord -> wat er in beeld staat ("" = overslaan)
export const TOON: Record<string, string> = { zeshonderdvijfendertigduizend: "€ 635.000", euro: "" };

export const HOOK_KICKER = "Nieuwbouw · Heerhugowaard";

const wijk: Gfx = { t: "label", bij: "vaandel", icoon: "pin", kicker: "Heerhugowaard", titel: "Vaandel Buiten", sub: "Kleinschalige, groene woonwijk" };
const prijs = (kicker: string): Gfx => ({
  t: "label", bij: "zeshonderd", icoon: "euro", kicker, titel: "€ {n} v.o.n.", sub: "Zonder overdrachtsbelasting", tel: { van: 600000, tot: 635000 },
});
const verkoop = (bij?: string): Gfx => ({
  t: "label", bij, icoon: "kalender", kicker: "Start verkoop", titel: "Di 17 november", sub: "17.00 uur · prijslijst en bouwnummers",
});

export const GFX: Record<string, Gfx[][]> = {
  "1": [
    [wijk],
    [
      { t: "label", bij: "hofmeester", icoon: "huis", kicker: "Fase 1", titel: "Hofmeester III" },
      { t: "label", bij: "rentmeester", icoon: "huis", titel: "Rentmeester 40" },
      { t: "label", bij: "multifunctionele", icoon: "vink", titel: "Kamer en badkamer beneden", klein: true },
    ],
    [{ t: "pills", kop: "Multifunctionele kamer", items: [
      { bij: "slaapkamer", tekst: "Slaapkamer" }, { bij: "hobbykamer", tekst: "Hobbykamer" },
      { bij: "werkkamer", tekst: "Werkkamer" }, { bij: "speelkamer", tekst: "Speelkamer" }] }],
    [
      { t: "label", bij: "toekomstbestendig", icoon: "vink", titel: "Toekomstbestendig", klein: true },
      { t: "label", bij: "gelijkvloers", icoon: "huis", titel: "Gelijkvloers wonen", sub: "Zonder in te leveren op ruimte" },
    ],
    [
      { t: "label", bij: "140", icoon: "maat", kicker: "Woonoppervlak", titel: "{n} – 203 m²", tel: { van: 100, tot: 140 } },
      { t: "label", bij: "noord", icoon: "huis", titel: "Noord-Hollandse boerderijstijl", sub: "Hout en veranda's", klein: true },
    ],
    [{ t: "pills", icoon: "blad", items: [
      { bij: "groene", tekst: "Groene hoven" }, { bij: "collectieve", tekst: "Collectieve moestuinen" }, { bij: "boomgaard", tekst: "Boomgaard" }] }],
    [prijs("Prijzen vanaf")],
    [{ t: "label", bij: "tweede", icoon: "kalender", kicker: "Start bouw (verwacht)", titel: "2e kwartaal 2027" }],
    [verkoop("dinsdag")],
    [verkoop(), { t: "knop", bij: "schrijf", tekst: "Schrijf u in" }],
  ],
  "2": [
    [wijk],
    [
      { t: "label", bij: "tuin", icoon: "maat", kicker: "Hofmeester II", titel: "Tuin 12 – 15 m diep" },
      { t: "label", bij: "deels", icoon: "zon", titel: "Deels op het zuiden", klein: true },
    ],
    [{ t: "pills", kop: "Genoeg ruimte voor", items: [
      { bij: "zandbak", tekst: "Zandbak" }, { bij: "voetbaldoel", tekst: "Voetbaldoel" }, { bij: "zonnige", tekst: "Zonnige plek" }] }],
    [{ t: "pills", icoon: "blad", items: [
      { bij: "kindvriendelijke", tekst: "Kindvriendelijke wijk" }, { bij: "natuurspeelplekken", tekst: "Natuurspeelplekken" }, { bij: "boomgaard", tekst: "Boomgaard" }] }],
    [{ t: "label", bij: "twee", icoon: "auto", titel: "2 auto's", sub: "Op eigen terrein" }],
    [
      { t: "label", bij: "n194", icoon: "weg", titel: "Direct aan de N194", klein: true },
      { t: "label", bij: "tien", icoon: "fiets", titel: "10 min fietsen", sub: "Station Heerhugowaard" },
    ],
    [prijs("Fase 1 · prijzen vanaf")],
    [verkoop("dinsdag")],
    [verkoop(), { t: "knop", bij: "schrijf", tekst: "Schrijf je in" }],
  ],
};
