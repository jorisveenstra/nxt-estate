// Welke bibliotheekclip (public/clips/<naam>.mp4) bij welke hook en zin hoort, plus de grafische accenten.
// Alle clips komen uit de Frame.io-bronnenbibliotheek van Pattistpark II (zie scripts/clips-herkomst.json).
export type Accent =
  | { kind: "stat"; big: string; label: string; icon?: string }
  | { kind: "chips"; items: { icon: string; text: string }[] }
  | { kind: "price"; lines: string[] }
  | { kind: "cta" };

export type ScenePlan = { clips: string[]; accent?: Accent };

export const HOOK_CLIPS: Record<string, string> = {
  b1h1: "kust",
  b1h2: "balkon-ontbijt",
  b1h3: "balkon-d",
  b1h4: "bouw-lucht",
  b1h5: "zonsondergang",
  b2h1: "woon-d",
  b2h2: "toren-park",
  b2h3: "woonwijk",
  b2h4: "keuken-f",
  b2h5: "woon-a",
};

const kijkmoment: Accent = { kind: "stat", big: "9 jan", label: "Zaterdag 11:00\u201115:00\u00a0uur, kijkmoment in het modelappartement, 14e verdieping" };
const oplevering: Accent = { kind: "stat", big: "Q2", label: "Oplevering gepland in het tweede kwartaal van 2027" };
const cta: ScenePlan = { clips: ["balkon-d", "torens-dijk"], accent: { kind: "cta" } };

export const BODY_PLAN: Record<string, Record<string, ScenePlan>> = {
  b1: {
    intro: { clips: ["torens-dijk"], accent: { kind: "chips", items: [{ icon: "pin", text: "Pattistpark, Terneuzen" }] } },
    uitzicht: { clips: ["balkon-d"], accent: { kind: "chips", items: [{ icon: "house", text: "Nieuwe appartementen" }, { icon: "water", text: "Locatie met uitzicht" }] } },
    koffie: { clips: ["balkon-ontbijt"], accent: { kind: "chips", items: [{ icon: "cup", text: "Koffie met uitzicht" }] } },
    comfort: { clips: ["bouw-lucht"], accent: { kind: "chips", items: [{ icon: "heart", text: "Comfortabel wonen" }, { icon: "bag", text: "Voorzieningen dichtbij" }] } },
    voelen: { clips: ["woon-a"], accent: { kind: "chips", items: [{ icon: "walk", text: "Ervaar het zelf" }] } },
    kijkmoment: { clips: ["woon-d", "keuken-f"], accent: kijkmoment },
    open: { clips: ["kust", "woonwijk"], accent: { kind: "chips", items: [{ icon: "door", text: "3 extra appartementen open" }, { icon: "water", text: "Zeezijde" }, { icon: "tree", text: "Landzijde" }] } },
    makelaar: { clips: ["toren-park"], accent: { kind: "chips", items: [{ icon: "people", text: "Onze makelaars" }, { icon: "chart", text: "Verkoopbaarheid huidige woning" }] } },
    oplevering: { clips: ["zonsondergang"], accent: oplevering },
    cta,
  },
  b2: {
    intro: { clips: ["torens-dijk"], accent: { kind: "chips", items: [{ icon: "pin", text: "Pattistpark, Terneuzen" }, { icon: "level", text: "Gelijkvloerse appartementen" }] } },
    tekening: { clips: ["toren-park"], accent: { kind: "chips", items: [{ icon: "chat", text: "Kiezen op tekening? Lastig." }] } },
    kijkmoment: { clips: ["woon-d", "keuken-f"], accent: kijkmoment },
    open: { clips: ["bouw-lucht"], accent: { kind: "chips", items: [{ icon: "door", text: "3 extra appartementen open" }, { icon: "box", text: "Met sanitair en tegelwerk" }] } },
    rondlopen: { clips: ["balkon-d"], accent: { kind: "chips", items: [{ icon: "water", text: "Zeezijde" }, { icon: "tree", text: "Landzijde" }, { icon: "chat", text: "Stel al uw vragen" }] } },
    zorgen: { clips: ["woonwijk"], accent: { kind: "chips", items: [{ icon: "house", text: "Huidige woning verkopen?" }, { icon: "chart", text: "Inzicht in verkoopbaarheid" }] } },
    leen: { clips: ["woon-a"], accent: { kind: "chips", items: [{ icon: "euro", text: "Leencapaciteit in kaart" }] } },
    weten: { clips: ["balkon-ontbijt"], accent: { kind: "chips", items: [{ icon: "shield", text: "Eerst weten, dan kiezen" }] } },
    oplevering: { clips: ["zonsondergang"], accent: oplevering },
    cta,
  },
};

// Startpunt in elke clip (s): de allereerste frames overslaan
export const CLIP_OFFSET = 0.3;
export const HOOK_PAUSE = 0.45; // stilte tussen hook en body
export const TAIL = 2.0; // eindbeeld na de CTA
