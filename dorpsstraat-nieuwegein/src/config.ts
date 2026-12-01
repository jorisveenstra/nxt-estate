// Welke clip bij welke hook/zin, en welk grafisch accent per zin.
// Clips: native 1080x1920 Veo 3.1-bewegingsclips (8 s) uit public/clips, zie bronnen/provenance.json.
export type Clip = "gevel-hoek" | "gevel-straat" | "woonkamer-ramen" | "woonkamer-keuken" | "slaapkamer" | "badkamer";
export const INTERIEUR: Clip[] = ["woonkamer-ramen", "woonkamer-keuken", "slaapkamer", "badkamer"];

export type Accent =
  | { t: "drie" }
  | { t: "checklist"; items: string[] }
  | { t: "chip"; icon: "leaf" | "coin" | "key" | "info" | "heart" | "home"; tekst: string }
  | { t: "label"; tekst: string }
  | { t: "pop"; tekst: string }
  | { t: "lening"; sub: string }
  | { t: "kleuren" }
  | { t: "voortgang" }
  | { t: "cta"; tekst: string };

export type Scene = { clips: [Clip, number][]; accent?: Accent };

const CHECK = ["Keuken", "Badkamer met sanitair", "Vloerafwerking", "Afgewerkte wanden"];

export const BODIES: Record<string, { tag: string; scenes: Scene[] }> = {
  "1": {
    tag: "Starters",
    scenes: [
      { clips: [["gevel-straat", 0]], accent: { t: "drie" } },
      { clips: [["woonkamer-keuken", 1.5]], accent: { t: "checklist", items: CHECK } },
      { clips: [["badkamer", 0]], accent: { t: "chip", icon: "coin", tekst: "Niet eerst sparen voor keuken of badkamer" } },
      { clips: [["woonkamer-ramen", 0]], accent: { t: "label", tekst: "2× A+++  ·  1× A++" } },
      { clips: [["slaapkamer", 0]], accent: { t: "chip", icon: "leaf", tekst: "Meteen energiezuinig wonen" } },
      { clips: [["gevel-hoek", 4]], accent: { t: "pop", tekst: "Het mooiste?" } },
      { clips: [["gevel-straat", 2]], accent: { t: "lening", sub: "Onze makelaar vertelt je of jij in aanmerking komt" } },
      { clips: [["woonkamer-keuken", 0]], accent: { t: "kleuren" } },
      { clips: [["gevel-hoek", 0], ["woonkamer-ramen", 3]], accent: { t: "cta", tekst: "Plan een afspraak met onze makelaar" } },
    ],
  },
  "2": {
    tag: "Samenwonen",
    scenes: [
      { clips: [["gevel-hoek", 0]], accent: { t: "drie" } },
      { clips: [["woonkamer-keuken", 0]], accent: { t: "kleuren" } },
      { clips: [["badkamer", 0]], accent: { t: "voortgang" } },
      { clips: [["woonkamer-ramen", 0]], accent: { t: "chip", icon: "key", tekst: "Instapklaar opgeleverd" } },
      { clips: [["woonkamer-keuken", 1]], accent: { t: "checklist", items: CHECK } },
      { clips: [["slaapkamer", 0], ["woonkamer-ramen", 3]], accent: { t: "label", tekst: "Energielabel A++ of A+++" } },
      { clips: [["gevel-straat", 3]], accent: { t: "pop", tekst: "Samen je eerste huis?" } },
      { clips: [["gevel-straat", 0]], accent: { t: "lening", sub: "Vraag na wat die voor jullie kan betekenen" } },
      { clips: [["gevel-hoek", 0], ["woonkamer-keuken", 3]], accent: { t: "cta", tekst: "Plan samen een afspraak met onze makelaar" } },
    ],
  },
  "3": {
    tag: "Zelfstandig kopen",
    scenes: [
      { clips: [["gevel-straat", 0]], accent: { t: "drie" } },
      { clips: [["gevel-hoek", 2]], accent: { t: "chip", icon: "info", tekst: "Precies weten waar je aan toe bent" } },
      { clips: [["woonkamer-keuken", 0], ["badkamer", 2]], accent: { t: "checklist", items: CHECK } },
      { clips: [["woonkamer-ramen", 0]], accent: { t: "chip", icon: "coin", tekst: "Geen extra geld opzij voor keuken of vloer" } },
      { clips: [["slaapkamer", 0]], accent: { t: "label", tekst: "2× A+++  ·  1× A++" } },
      { clips: [["woonkamer-ramen", 3]], accent: { t: "chip", icon: "home", tekst: "Energiezuinig én helemaal af" } },
      { clips: [["gevel-hoek", 4]], accent: { t: "pop", tekst: "Kopen op één inkomen?" } },
      { clips: [["gevel-straat", 2]], accent: { t: "lening", sub: "Vraag na of je er gebruik van kunt maken" } },
      { clips: [["gevel-hoek", 0], ["slaapkamer", 3]], accent: { t: "cta", tekst: "Plan een afspraak met onze makelaar" } },
    ],
  },
};

// Hook-shots per body (hook 1..5) en het korte label bovenin
export const HOOKS: Record<string, { clip: Clip; label: string }[]> = {
  "1": [
    { clip: "woonkamer-ramen", label: "Eerste koopwoning" },
    { clip: "gevel-straat", label: "Stoppen met huren" },
    { clip: "slaapkamer", label: "Je eerste eigen plek" },
    { clip: "woonkamer-keuken", label: "Instapklaar" },
    { clip: "gevel-hoek", label: "Nu in verbouwing" },
  ],
  "2": [
    { clip: "woonkamer-ramen", label: "Samenwonen" },
    { clip: "woonkamer-keuken", label: "Samen kiezen" },
    { clip: "badkamer", label: "Kies samen je tegels" },
    { clip: "gevel-straat", label: "Zonder verbouwstress" },
    { clip: "gevel-hoek", label: "Bepaal nu nog mee" },
  ],
  "3": [
    { clip: "woonkamer-keuken", label: "Zelfstandig kopen" },
    { clip: "gevel-straat", label: "Stoppen met huren" },
    { clip: "badkamer", label: "Alles al inbegrepen" },
    { clip: "slaapkamer", label: "Thuiskomen" },
    { clip: "gevel-hoek", label: "Slechts drie appartementen" },
  ],
};
