// Welke clip bij welke hook/zin, en de korte accenten (callouts) per zin.
// veo_* = Veo 3.1 image-to-video uit projectrenders (native 1080x1920)
// anim_* = staande uitsnede uit de projectanimatie (origineel beeld)

export type Icon = "key" | "pin" | "calendar" | "box" | "tools" | "handshake" | "doc" | "chart" | "home" | "check";

export const DOELGROEP: Record<number, string> = {
  1: "Voor auto- en motorliefhebbers",
  2: "Voor zzp'ers en ondernemers",
  3: "Voor beleggers",
};

export const HOOK_CLIPS: Record<number, string[][]> = {
  1: [["veo_D", "veo_C"], ["veo_A", "veo_D"], ["veo_C", "veo_H"], ["veo_D", "veo_A"], ["veo_A", "anim_s02"]],
  2: [["veo_G", "veo_F"], ["veo_F", "veo_I"], ["veo_I", "veo_G"], ["veo_F", "veo_A"], ["veo_A", "veo_I"]],
  3: [["veo_A", "anim_s01"], ["veo_B", "anim_s14"], ["veo_H", "veo_F"], ["veo_B", "veo_A"], ["anim_s02", "veo_H"]],
};

// Per zin (index 0..6) + CTA (index 7)
export const BODY_CLIPS: Record<number, string[][]> = {
  1: [
    ["anim_s02", "anim_s04"],
    ["veo_D", "anim_s12"],
    ["veo_H", "veo_C"],
    ["anim_s11", "anim_s07"],
    ["veo_B", "anim_s03"],
    ["anim_s01"],
    ["veo_J", "anim_s13"],
    ["veo_A", "anim_s14"],
  ],
  2: [
    ["anim_s02", "anim_s05"],
    ["veo_F", "veo_G"],
    ["anim_s10", "veo_I"],
    ["anim_s08", "anim_s07"],
    ["veo_A"],
    ["veo_B"],
    ["anim_s06", "veo_H"],
    ["anim_s01", "anim_s14"],
  ],
  3: [
    ["anim_s02", "anim_s04"],
    ["veo_B", "anim_s01"],
    ["veo_A", "anim_s03"],
    ["veo_J", "anim_s11"],
    ["anim_s08", "veo_I"],
    ["veo_H", "anim_s07"],
    ["anim_s13"],
    ["veo_A", "anim_s14"],
  ],
};

export const CALLOUTS: Record<number, [Icon, string][]> = {
  1: [
    ["key", "Kopen, niet huren"],
    ["home", "Helemaal van jou"],
    ["pin", "Dicht bij huis · 't Gooi"],
    ["chart", "Investeer in je eigen unit"],
    ["check", "Nieuw project · moderne units"],
    ["calendar", "Oplevering Q4 2027"],
    ["key", "Leg je plek alvast vast"],
  ],
  2: [
    ["key", "Eigen bedrijfsunit"],
    ["box", "Voorraad · materiaal · gereedschap"],
    ["check", "Elke werkdag overzicht"],
    ["chart", "Kopen in plaats van huren"],
    ["pin", "Huizen · 't Gooi"],
    ["calendar", "Oplevering Q4 2027"],
    ["handshake", "Twee bedrijfsmakelaars"],
  ],
  3: [
    ["home", "Nieuwbouw in 't Gooi"],
    ["calendar", "Oplevering Q4 2027"],
    ["chart", "Tastbaar vastgoed"],
    ["check", "Rustig doorrekenen"],
    ["handshake", "CMC · Voorma en Walch"],
    ["doc", "Kosten · btw · aankoop"],
    ["doc", "Keuze op basis van de stukken"],
  ],
};

export const CTA_TEXT: Record<number, string> = {
  1: "Bekijk alle informatie",
  2: "Vraag de informatie aan",
  3: "Vraag de stukken aan",
};

// Woorden die in de ondertitels goud oplichten
export const ACCENT = ["kopen", "koop", "eigen", "huren", "huur", "2027", "gooi", "pakhuizen", "huizen", "unit", "opslagunit", "opslagunits", "vastgoed", "bedrijfsmakelaars", "makelaar", "makelaars", "stukken", "klassieker", "motor", "motoren", "voorraad", "gereedschap"];
