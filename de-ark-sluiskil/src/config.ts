// Welke clip bij welke hook en scène hoort. Een clip-lijst is [clip, woord waarop naar deze clip geknipt wordt];
// de eerste heeft null. Alleen harde knippen, geen overgangen.
// Clips: 9 Veo-bewegingsclips uit de Frame.io-bronnenbibliotheek (native 1080x1920) en 4 uitsneden uit de
// eigen dronebeelden/opnames van het project (dorp-*, bouw-luchtbeeld), staand 9:16 boven de ingebrande ondertitels.
export type ClipList = [string, string | null][];

export const BODIES = [1, 2, 3] as const;
export const HOOKS = [1, 2, 3, 4, 5] as const;

export const HOOK_CLIPS: Record<number, Record<number, ClipList>> = {
  1: {
    1: [["gevel-gouden-uur", null], ["straat-avond", "in"]],
    2: [["straat-avond", null], ["voorgevel-dag", "nieuwbouwwoning"]],
    3: [["achtertuin-fiets", null], ["achtergevel-zonnepanelen", "energielabel"]],
    4: [["bouw-luchtbeeld", null], ["dorp-luchtbeeld", "sluiskil"]],
    5: [["voorgevel-dag", null], ["gevel-gouden-uur", "bij"]],
  },
  2: {
    1: [["woonkamer", null], ["gevel-gouden-uur", "gloednieuw"]],
    2: [["achtertuin-fiets", null]],
    3: [["voorgevel-dag", null], ["dorp-basisschool", "basisschool"]],
    4: [["eetkamer-keuken", null]],
    5: [["straat-avond", null], ["achtergevel-zonnepanelen", "zonder"]],
  },
  3: {
    1: [["dorp-luchtbeeld", null], ["gevel-gouden-uur", "in"]],
    2: [["dorp-luchtbeeld", null], ["luchtbeeld-zonsondergang", "met"]],
    3: [["gevel-gouden-uur", null], ["dorp-supermarkt", "met"], ["straat-avond", "dichtbij"]],
    4: [["dorp-luchtbeeld", null], ["straat-avond", "dan"]],
    5: [["achtertuin-fiets", null], ["voorgevel-dag", "energiezuinige"]],
  },
};

// Woorden in de hooktitel die brons oplichten
export const HOOK_ACCENT: Record<number, Record<number, string[]>> = {
  1: { 1: ["kerst", "2027", "eigen", "huis,"], 2: ["klaar", "huren", "289.000"], 3: ["eerste", "koophuis:", "A+++"], 4: ["hart", "sluiskil"], 5: ["betaalbare", "keus."] },
  2: { 1: ["kerst", "2027", "gezin"], 2: ["ruimte", "tekort"], 3: ["zes", "types,", "basisschool"], 4: ["welke", "woning", "gezin"], 5: ["doorstromen", "voorfinanciering"] },
  3: { 1: ["kerst", "2027", "zeeuws", "dorp?"], 2: ["hechte", "dorpsgemeenschap,"], 3: ["289.000", "zeeuws"], 4: ["sluiskil"], 5: ["nieuwe", "start"] },
};

export const SCENE_CLIPS: Record<number, Record<string, ClipList>> = {
  1: {
    intro: [["luchtbeeld-zonsondergang", null]],
    kerk: [["bouw-luchtbeeld", null], ["voorgevel-dag", "twaalf"]],
    prijs: [["gevel-gouden-uur", null]],
    financiering: [["straat-avond", null]],
    keuken: [["keuken-eiland", null], ["eetkamer-keuken", "keuken"]],
    energie: [["achtergevel-zonnepanelen", null]],
    dorp: [["dorp-supermarkt", null], ["dorp-luchtbeeld", "huisarts"], ["luchtbeeld-zonsondergang", "terneuzen"]],
    oplevering: [["voorgevel-dag", null]],
    kerstboom: [["woonkamer", null]],
    kerst: [["gevel-gouden-uur", null]],
    cta: [["straat-avond", null]],
  },
  2: {
    intro: [["luchtbeeld-zonsondergang", null]],
    types: [["voorgevel-dag", null]],
    indeling: [["woonkamer", null], ["eetkamer-keuken", "verlengde"]],
    energie: [["achtergevel-zonnepanelen", null]],
    dorp: [["dorp-basisschool", null], ["dorp-supermarkt", "supermarkt"], ["dorp-luchtbeeld", "gewoon"]],
    financiering: [["achtertuin-fiets", null]],
    oplevering: [["straat-avond", null]],
    kerst: [["woonkamer", null], ["gevel-gouden-uur", "vieren"]],
    cta: [["eetkamer-keuken", null]],
  },
  3: {
    kerk: [["bouw-luchtbeeld", null], ["luchtbeeld-zonsondergang", "worden"]],
    dorp: [["dorp-luchtbeeld", null], ["straat-avond", "hechte"]],
    voorzieningen: [["dorp-supermarkt", null], ["gevel-gouden-uur", "dorpswinkels,"]],
    bereikbaar: [["luchtbeeld-zonsondergang", null]],
    energie: [["achtergevel-zonnepanelen", null]],
    prijs: [["voorgevel-dag", null]],
    oplevering: [["achtertuin-fiets", null]],
    kerst: [["woonkamer", null], ["gevel-gouden-uur", "steek"]],
    cta: [["straat-avond", null]],
  },
};

// Als een kort echt shot opraakt, wordt hard naar deze clip geknipt (geen herhaling, geen extreme slow-motion)
export const OVERFLOW_CLIP: Record<string, string> = {
  "bouw-luchtbeeld": "luchtbeeld-zonsondergang",
  "dorp-supermarkt": "dorp-luchtbeeld",
  "dorp-basisschool": "dorp-luchtbeeld",
  "dorp-luchtbeeld": "straat-avond",
};
