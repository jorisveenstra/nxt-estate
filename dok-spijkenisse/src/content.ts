// Alle teksten, clips en timing. 24 fps; 12 frames = 1 tel bij 120 BPM.
// [woord] in een kop = accent in crème vlak. ~woord~ = wordt doorgestreept.
export type Graphic =
  | { t: "chips"; items: [icon: string, label: string][] }
  | { t: "wegen"; items: string[] }
  | { t: "m2" }
  | { t: "deur" }
  | { t: "parkeren" }
  | { t: "stappen"; items: string[] }
  | { t: "tijdlijn" }
  | { t: "prijs"; sub: string }
  | { t: "cta"; knop: string };

export type Shot = {
  clip: string;
  start?: number; // startframe in de clip
  dur: number;
  kop: string[];
  maat?: number;
  sub?: string;
  g?: Graphic;
  // aanwijzer naar het gebouw in droneshots: [x,y] begin en eind van het shot
  pin?: [[number, number], [number, number]];
  sfx?: "roldeur" | "vogels" | "stroom";
};

export const FPS = 24;
export const HOOK = 96;

const PIN_M: Shot["pin"] = [[650, 930], [650, 950]];
const PIN_S: Shot["pin"] = [[670, 990], [755, 1060]];
const PRIJS: Shot = {
  clip: "ext-front-breed", dur: 84, kop: ["Bedrijfsunits vanaf"], maat: 84,
  g: { t: "prijs", sub: "Oplevering gepland in 2027" },
};

export const HOOKS: Record<string, Shot> = {
  "1-1": { clip: "int-bus-ramen", dur: HOOK, kop: ["Staat je", "gereedschap nog", "in de [garage?]"], sub: "Of in een gehuurde loods?" },
  "1-2": { clip: "ext-hoek-laag", dur: HOOK, kop: ["Zzp'er of vakman?", "Toe aan een", "[eigen werkplaats?]"], sub: "In Spijkenisse", maat: 88 },
  "1-3": { clip: "ext-front", dur: HOOK, kop: ["Circa [88 m²]", "eigen werkruimte"], sub: "Twee parkeerplaatsen voor bus en auto" },
  "1-4": { clip: "int-bus-ramen", dur: HOOK, kop: ["Droom je van een", "[eigen werkplaats?]"], sub: "Met je bus op je eigen parkeerplek", maat: 90 },
  "1-5": { clip: "drone-mallebos", dur: HOOK, kop: ["Al gezien wat hier", "[gebouwd wordt?]"], sub: "Edisonweg, Spijkenisse", pin: PIN_M },
  "2-1": { clip: "ext-hoek-laag", dur: HOOK, kop: ["Elke maand", "[huur] betalen?"], sub: "Je kunt ook eigenaar worden" },
  "2-2": { clip: "int-showroom-push", dur: HOOK, kop: ["Groeit je bedrijf?", "Liever [eigenaar]", "dan ~huurder?~"] },
  "2-3": { clip: "int-bus-ramen", dur: HOOK, kop: ["Loopt je", "[huurcontract]", "binnenkort af?"], sub: "Kijk naar een eigen unit in Spijkenisse" },
  "2-4": { clip: "drone-mallebos", dur: HOOK, kop: ["Eigen bedrijfsunit", "vanaf [€ 189.500]"], sub: "Vlak bij de A15 en Rotterdam", pin: PIN_M },
  "2-5": { clip: "ext-hoek-laag", dur: HOOK, kop: ["Droom je van een", "pand dat echt", "[van jou] is?"], sub: "Niet afhankelijk van een verhuurder", maat: 88 },
  "3-1": { clip: "ext-hoek-laag", dur: HOOK, kop: ["Klanten ontvangen", "met [uitstraling?]"], sub: "Niet op een grauw bedrijventerrein", maat: 86 },
  "3-2": { clip: "int-showroom-push", dur: HOOK, kop: ["De [eerste indruk]", "begint waar klanten", "binnenstappen"], maat: 88 },
  "3-3": { clip: "ext-hof-a", dur: HOOK, kop: ["Showroom of", "kantoor met [opslag?]"], sub: "Waar klanten makkelijk parkeren", maat: 86 },
  "3-4": { clip: "drone-groen", dur: HOOK, kop: ["Ondernemen met", "het [Mallebos]", "dichtbij"], sub: "Wist je dat dit kan in Spijkenisse?", maat: 88, sfx: "vogels" },
  "3-5": { clip: "drone-groen", start: 92, dur: HOOK, kop: ["Moderne unit met", "[vrij uitzicht]"], sub: "Over het Mallebos, vlak bij de A15", sfx: "vogels" },
};

export const BODIES: Record<number, Shot[]> = {
  1: [
    { clip: "ext-hoek-hoog", dur: 84, kop: ["Dit is", "[Dok Spijkenisse]"], g: { t: "chips", items: [["MapPin", "Edisonweg"]] } },
    { clip: "drone-stad", dur: 84, kop: ["Goed [bereikbaar]"], g: { t: "wegen", items: ["A15", "N218", "Rotterdam"] }, pin: PIN_S },
    { clip: "ext-hof-a", dur: 84, kop: ["Unit type B"], g: { t: "m2" } },
    { clip: "int-showroom-pan", dur: 84, kop: ["Ruimte voor", "[jouw vak]"], g: { t: "chips", items: [["Hammer", "Werkplaats"], ["Package", "Materiaal"], ["Laptop", "Kantoorplek"]] } },
    { clip: "int-bus-overheaddeur", dur: 84, kop: ["Hoge", "[overheaddeuren]"], sub: "Materiaal makkelijk naar binnen", g: { t: "deur" }, sfx: "roldeur" },
    { clip: "ext-front-push", dur: 72, kop: ["Twee eigen", "[parkeerplaatsen]"], g: { t: "parkeren" } },
    { clip: "ext-hoek-fiets", dur: 96, kop: ["[Startklaar]", "geleverd"], g: { t: "chips", items: [["FlameKindling", "Gasloos"], ["Leaf", "Energiezuinig"], ["Plug", "Met stroom"]] }, sfx: "stroom" },
    { clip: "ext-hof-b", dur: 84, kop: ["Financieren", "als [zzp'er?]"], sub: "Onze financieringspartners:", g: { t: "chips", items: [["Handshake", "Finaforte"], ["Handshake", "Credion"]] } },
    PRIJS,
    { clip: "ext-hoek-rechts", dur: 96, kop: ["Welke unit past", "bij [jouw vak?]"], g: { t: "cta", knop: "Vraag de brochure aan" }, sub: "Brochure met plattegronden" },
  ],
  2: [
    { clip: "ext-hoek-hoog", dur: 84, kop: ["Dit is", "[Dok Spijkenisse]"], g: { t: "chips", items: [["MapPin", "Edisonweg"]] } },
    { clip: "omgeving-rotterdam", dur: 84, kop: ["Dicht bij [klanten]", "en leveranciers"], g: { t: "wegen", items: ["A15", "N218", "Rotterdam"] } },
    { clip: "ext-front", dur: 84, kop: ["Van ~huurder~", "naar [eigenaar]"], g: { t: "chips", items: [["KeyRound", "Je eigen bedrijfsruimte"]] } },
    { clip: "ext-hoek-fiets", dur: 84, kop: ["Dit krijg je", "met [type B]"], g: { t: "chips", items: [["FlameKindling", "Gasloos"], ["Leaf", "Energiezuinig"], ["CircleParking", "Eigen parkeerplaatsen"]] } },
    { clip: "int-showroom-pan", dur: 84, kop: ["Bespreek je", "[financiering]"], sub: "Met onze partners:", g: { t: "chips", items: [["Handshake", "Finaforte"], ["Handshake", "Credion"]] } },
    { clip: "ext-hof-a", dur: 96, kop: ["Kopen in [4 stappen]"], maat: 84, g: { t: "stappen", items: ["Documentatie aanvragen", "Unit kiezen", "Bedrijfsgegevens delen", "Tekenen"] } },
    { clip: "drone-stad", dur: 84, kop: ["Oplevering", "gepland in [2027]"], g: { t: "tijdlijn" }, pin: PIN_S },
    { clip: "int-bus-overheaddeur", dur: 72, kop: ["Rustig je", "[verhuizing] plannen"], sub: "En het einde van je huurcontract", maat: 90 },
    { ...PRIJS, g: { t: "prijs", sub: "Type B met hoge overheaddeuren" } },
    { clip: "ext-hof-b", dur: 96, kop: ["Wat betekent [kopen]", "voor jouw bedrijf?"], maat: 86, g: { t: "cta", knop: "Vraag documentatie aan" }, sub: "Bespreek het met ons salesteam" },
  ],
  3: [
    { clip: "drone-mallebos", dur: 84, kop: ["Dit is", "[Dok Spijkenisse]"], sub: "Vrij uitzicht over het Mallebos", pin: PIN_M, sfx: "vogels" },
    { clip: "ext-hoek-hoog", dur: 84, kop: ["~Grauwe loods?~", "Strak en [modern]"] },
    { clip: "drone-stad", dur: 96, kop: ["Makkelijk", "[bereikbaar]"], g: { t: "wegen", items: ["A15", "N218", "Bushalte"] }, pin: PIN_S },
    { clip: "ext-front-push", dur: 84, kop: ["Eigen [parkeerplaatsen]"], maat: 74, sub: "Dus ruimte voor je bezoekers", g: { t: "parkeren" } },
    { clip: "ext-hof-a", dur: 84, kop: ["Unit type B"], g: { t: "m2" } },
    { clip: "int-bus-overheaddeur", dur: 72, kop: ["Hoge", "[overheaddeuren]"], sub: "Robuuste bouwkwaliteit", g: { t: "deur" }, sfx: "roldeur" },
    { clip: "int-showroom-pan", dur: 84, kop: ["Deel de ruimte", "[zelf in]"], g: { t: "chips", items: [["Store", "Showroom"], ["Stethoscope", "Praktijk"], ["Laptop", "Kantoor"]] } },
    { clip: "ext-hoek-fiets", dur: 84, kop: ["[Startklaar]", "geleverd"], g: { t: "chips", items: [["FlameKindling", "Gasloos"], ["Leaf", "Energiezuinig"], ["Plug", "Met stroom"]] }, sfx: "stroom" },
    PRIJS,
    { clip: "ext-hof-b", dur: 96, kop: ["Welke unit past", "bij [jouw zaak?]"], g: { t: "cta", knop: "Vraag de brochure aan" }, sub: "Met plattegronden en specificaties" },
  ],
};

export const TOTAAL = HOOK + BODIES[1].reduce((a, s) => a + s.dur, 0);
