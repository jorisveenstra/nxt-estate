import timingJson from "./timing.json";
import shotsJson from "./shots.json";

// Tijdlijn: hook (eigen opname) + korte pauze + body (één opname per body, tijden vanaf body-begin).
// Hook en body zijn losse segmenten, zodat de body één keer gerenderd en met harde cut achter elke hook gezet kan worden.
export const FPS = 24; // gelijk aan de Veo-clips: elk bronbeeld precies één keer
export const PAUZE = 0.35; // stilte tussen hook en body
export const STAART = 0.9; // uitloop na het laatste woord
export const AANLOOP = 0.12; // cut valt net vóór het eerste woord van de zin
export const CLIP_DUUR = 8;

export type Woord = [number, number, string];
type ShotCfg = { clip: string; from: number; bij?: string };
export type Shot = { clip: string; from: number; start: number; eind: number }; // frames binnen de scène
export type Scene = { soort: "hook" | "zin" | "cta"; index: number; start: number; eind: number; woorden: Woord[]; shots: Shot[] };

const T = timingJson as unknown as Record<string, {
  body: { duur: number; zinnen: { soort: "zin" | "cta"; start: number; eind: number; woorden: Woord[] }[] };
  hooks: { duur: number; woorden: Woord[] }[];
}>;
const S = shotsJson as unknown as Record<string, { hooks: ShotCfg[][]; body: ShotCfg[][] }>;

export const BODIES = Object.keys(T);
export const HOOKS = (b: string) => T[b].hooks.map((_, i) => i + 1);
const fr = (s: number) => Math.round(s * FPS);
export const kaal = (w: string) => w.toLowerCase().replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, "");

/** Index van het eerste woord dat met `zoek` begint; -1 als het niet voorkomt. */
export const woordIndex = (woorden: Woord[], zoek: string) => woorden.findIndex((w) => kaal(w[2]).startsWith(zoek.toLowerCase()));

const maakShots = (cfg: ShotCfg[], woorden: Woord[], sceneStart: number, sceneEind: number): Shot[] => {
  const n = sceneEind - sceneStart;
  const starts = cfg.map((c, i) => {
    if (i === 0) return 0;
    if (c.bij) {
      const k = woordIndex(woorden, c.bij);
      if (k < 0) throw new Error(`Woord "${c.bij}" niet gevonden voor shot ${c.clip}`);
      return fr(woorden[k][0] - 0.08) - sceneStart;
    }
    return Math.round((n * i) / cfg.length);
  });
  return cfg.map((c, i) => ({ clip: c.clip, from: c.from, start: starts[i], eind: i + 1 < cfg.length ? starts[i + 1] : n }));
};

export const hookFrames = (b: string, h: number) => fr(T[b].hooks[h - 1].duur + PAUZE);
export const bodyFrames = (b: string) => {
  const z = T[b].body.zinnen;
  return Math.ceil((Math.max(T[b].body.duur, z[z.length - 1].eind) + STAART) * FPS);
};
export const totaalFrames = (b: string, h: number) => hookFrames(b, h) + bodyFrames(b);

export const hookScene = (b: string, h: number): Scene => {
  const eind = hookFrames(b, h);
  const woorden = T[b].hooks[h - 1].woorden;
  return { soort: "hook", index: h - 1, start: 0, eind, woorden, shots: maakShots(S[b].hooks[h - 1], woorden, 0, eind) };
};

export const bodyScenes = (b: string): Scene[] => {
  const z = T[b].body.zinnen;
  const starts = z.map((zin, i) => (i === 0 ? 0 : fr(zin.start - AANLOOP)));
  return z.map((zin, i) => {
    const start = starts[i];
    const eind = i + 1 < z.length ? starts[i + 1] : bodyFrames(b);
    return { soort: zin.soort, index: i, start, eind, woorden: zin.woorden, shots: maakShots(S[b].body[i], zin.woorden, start, eind) };
  });
};

/** Alle spraakintervallen (seconden vanaf videobegin) voor het wegdrukken van de muziek. */
export const spraak = (b: string, h: number): [number, number][] => {
  const off = hookFrames(b, h) / FPS;
  return [
    ...T[b].hooks[h - 1].woorden.map((w) => [w[0], w[1]] as [number, number]),
    ...T[b].body.zinnen.flatMap((z) => z.woorden.map((w) => [w[0] + off, w[1] + off] as [number, number])),
  ];
};

/** Controle: geen shot langer dan de clip, en binnen één video geen stuk clip twee keer. */
export const controleer = () => {
  for (const b of BODIES) {
    for (const h of HOOKS(b)) {
      const gebruikt: Record<string, [number, number][]> = {};
      for (const sc of [hookScene(b, h), ...bodyScenes(b)]) {
        for (const s of sc.shots) {
          const a = s.from;
          const e = s.from + (s.eind - s.start) / FPS;
          const waar = `Body ${b} Hook ${h}, ${sc.soort} ${sc.index + 1}, ${s.clip}`;
          if (s.eind - s.start < FPS) throw new Error(`${waar}: shot korter dan 1 s`);
          if (e > CLIP_DUUR + 1e-6) throw new Error(`${waar}: shot loopt tot ${e.toFixed(2)} s, clip is ${CLIP_DUUR} s`);
          for (const [a2, e2] of gebruikt[s.clip] ?? []) {
            if (a < e2 - 1e-6 && a2 < e - 1e-6) throw new Error(`${waar}: overlapt eerder gebruikt stuk ${a2.toFixed(2)}-${e2.toFixed(2)}`);
          }
          (gebruikt[s.clip] ??= []).push([a, e]);
        }
      }
    }
  }
};
