// Welke (Veo 3.1, 1080x1920) clip bij welke scène. [clip, start in s, max lengte in s?]
export type Shot = [string, number, number?];
export const HOOK_SHOTS: Record<number, Shot[]> = {
  1: [["p07_terras_mensen", 0]],
  2: [["p03_interieur", 0]],
  3: [["p01_breeze_avond", 0, 2.6], ["p02_breeze_balkon", 0]],
};
export const BODY_SHOTS: Record<string, Shot[]> = {
  s1: [["p04_vogelvlucht", 0]],
  s2: [["p01_breeze_avond", 5.2, 2.8], ["p02_breeze_balkon", 2.6]],
  s3: [["p03_interieur", 0]],
  s4: [["p05_blok_e", 0]],
  s5: [["p09_blok_g", 0]],
  s6: [["p08_grote_markt", 0]],
  s7: [["p06_terras_avond", 3.2]],
  s8: [["p02_breeze_balkon", 0]],
  cta: [["p05_blok_e", 1.7]],
};
// Variant-specifieke uitzonderingen om herhaling binnen één ad te beperken
export const OVERRIDES: Record<number, Record<string, Shot[]>> = {
  1: { s8: [["p02_breeze_balkon", 0]] },
  2: { s3: [["p03_interieur", 3.4]], s8: [["p07_terras_mensen", 3.4]] },
  3: { s8: [["p07_terras_mensen", 3.4]] },
};
