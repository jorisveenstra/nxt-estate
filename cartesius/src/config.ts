// Welke clip bij welke scène. [clip, startwoord (deel van woord, binnen de scène) | null = scènebegin, offset in clip (s)]
export type Shot = [string, string | null, number];

// vogelvlucht en wijk: alleen de eerste ~1,5-1,8 s gebruiken (daarna verzint Veo gebouwen) -> MAX_LEN
export const MAX_LEN: Record<string, number> = { vogelvlucht: 1.8, wijk: 1.5 };

export const HOOK_SHOTS: Record<number, Shot[]> = {
  1: [["vogelvlucht", null, 0], ["film_rennen", "wijk", 0], ["film_stel", "gezond", 0]],
  2: [["ext11", null, 0], ["film_pad", "acht", 0]],
  3: [["film_rennen", null, 0], ["film_stel", "bijzonders", 0], ["wijk", "nu", 0]],
};

export const SCENE_SHOTS: Record<string, Shot[]> = {
  bluezones: [["film_luchtfoto", null, 0], ["film_natuur", "geïnspireerd", 0], ["film_yoga", "plekken", 0], ["film_tomaat", "langer,", 0], ["film_generaties", "gelukkiger", 0]],
  verkoop: [["film_ext", null, 0]],
  aantal: [["ext11", null, 3], ["vogelvlucht", "direct", 0]],
  woningen: [["interieur", null, 0], ["film_interieur", "lofts", 0], ["ext11", "penthouses", 0]],
  buiten: [["binnentuin", null, 0]],
  trein: [["film_stad", null, 0], ["wijk", "drie", 0]],
  cta: [["film_stel", null, 0], ["interieur", "bekijk", 4.5]],
};
