// Shotlijst: elke shot start op een woord (deel + woordindex) en loopt tot de volgende shot (harde cut).
// clip = public/clips/<naam>.mp4 (Veo 3.1, 8 s, 1080x1920), van = startseconde in de clip.
export type Deel = "hook" | "body" | "cta";
export type Shot = { deel: Deel; woord: number; clip: string; van: number };

// Body-woordindex per zin (zie scripts/scripts.json): Z1 0, Z2 12, Z3 27, Z4 44, Z5 52, Z6 65, Z7 85
export const BODY_SHOTS: Shot[] = [
  { deel: "body", woord: 0, clip: "ext_rij", van: 0 },
  { deel: "body", woord: 12, clip: "ext_hoek", van: 0 },
  { deel: "body", woord: 20, clip: "voordeur", van: 0 },
  { deel: "body", woord: 27, clip: "interieur", van: 0 },
  { deel: "body", woord: 35, clip: "lucht_wijk", van: 0 },
  { deel: "body", woord: 44, clip: "ext_hoek", van: 3.4 },
  { deel: "body", woord: 52, clip: "ext_links", van: 0 },
  { deel: "body", woord: 65, clip: "lucht_haven", van: 0 },
  { deel: "body", woord: 85, clip: "lucht_wijk", van: 4 },
  { deel: "cta", woord: 0, clip: "ext_rij", van: 3.8 },
];

export const HOOK_SHOTS: Record<number, Shot[]> = {
  1: [{ deel: "hook", woord: 0, clip: "lucht_haven", van: 2.5 }],
  2: [
    { deel: "hook", woord: 0, clip: "ext_links", van: 4.4 },
    { deel: "hook", woord: 8, clip: "interieur", van: 1.5 },
  ],
  3: [
    { deel: "hook", woord: 0, clip: "lucht_haven", van: 0 },
    { deel: "hook", woord: 8, clip: "ext_links", van: 4.4 },
  ],
};
