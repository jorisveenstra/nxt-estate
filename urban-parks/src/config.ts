// Welke clip bij welke hook/scène; [clip, woord waarop hard naar deze clip geknipt wordt]. Alle clips zijn
// veo-3.1-generate-001 animaties van de projectimpressies van urbanparks.nl (ai-renders/generations.json).
export type ClipList = [string, string | null][];

export const HOOKS = 3;

export const HOOK_CLIPS: Record<number, ClipList> = {
  1: [["vogelvlucht-zonsondergang", null], ["straat-avond", "Den"]],
  2: [["man-fiets", null], ["daktuin-mensen", "daktuin"]],
  3: [["vrouw-koffie", null], ["daktuin-boven", "groen"]],
};

export const HOOK_ACCENT: Record<number, string[]> = {
  1: ["Havenkwartier", "Rijswijk,"],
  2: ["eerste", "eigen", "plek", "daktuin"],
  3: ["alles", "dichtbij,", "groen"],
};

export const SCENE_CLIPS: Record<string, ClipList> = {
  ligging: [["vogelvlucht-dag", null]],
  woningen: [["straat-avond", null], ["woonkamer", "van"]],
  groen: [["binnenhof-straat", null], ["daktuin-boven", "daktuin"]],
  moestuin: [["daktuin-mensen", null]],
  voorzieningen: [["vrouw-koffie", null], ["terras", "koffie"]],
  bereikbaar: [["man-fiets", null]],
  gasloos: [["binnenhof-straat", null]],
  planning: [["vogelvlucht-dag", null]],
  cta: [["vogelvlucht-zonsondergang", null]],
};
