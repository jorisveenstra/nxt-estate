// Bouwt de tijdlijn per segment (hook of body) uit de woordtiming van ElevenLabs (src/vo.json).
// Hooks en bodies worden los gerenderd en daarna met ffmpeg aan elkaar geplakt (scripts/render.py).
import scripts from "../scripts/scripts.json";
import { BODIES, CLIP_MAX, CTA_TAIL, ClipId, HOOK_PAUSE, SPLIT, Callout, Festive } from "./config";
import vo from "./vo.json";

export type Word = { s: number; e: number; w: string };
export type Shot = { clip: ClipId; from: number; to: number; offset: number };
export type Sentence = { from: number; to: number; callout: Callout; festive: Festive; cta: boolean };
export type Segment = { duration: number; words: Word[]; shots: Shot[]; sentences: Sentence[]; frames: number };

type VoEntry = { woorden: [number, number, string][]; duur: number };
const VO = vo as unknown as Record<string, VoEntry>;
const SCRIPTS = scripts as unknown as Record<string, { hooks: string[]; zinnen: string[]; cta: string }>;

const words = (key: string): Word[] => VO[key].woorden.map(([s, e, w]) => ({ s, e, w }));

export const frames = (sec: number, fps: number) => Math.ceil(sec * fps);

export function hookSegment(body: number, hook: number, fps: number): Segment {
  const key = `b${body}_h${hook}`;
  const dur = VO[key].duur + HOOK_PAUSE;
  const cfg = BODIES[body].hooks[hook - 1];
  const f = frames(dur, fps);
  return {
    duration: f / fps,
    frames: f,
    words: words(key),
    shots: [{ clip: cfg.clip, from: 0, to: f / fps, offset: 0 }],
    sentences: [{ from: 0.2, to: f / fps, callout: cfg.callout, festive: null, cta: false }],
  };
}

export function bodySegment(body: number, fps: number): Segment {
  const key = `b${body}_body`;
  const w = words(key);
  const cfg = BODIES[body];
  const s = SCRIPTS[String(body)];
  const texts = [...s.zinnen, s.cta];
  const total = frames(VO[key].duur + CTA_TAIL, fps) / fps;
  // Woorden per zin tellen (zelfde splitsing op witruimte als in maak_vo.py).
  const starts: number[] = [];
  let i = 0;
  for (const t of texts) {
    starts.push(i === 0 ? 0 : w[i].s - 0.05);
    i += t.split(/\s+/).filter(Boolean).length;
  }
  if (i !== w.length) throw new Error(`Woordtelling klopt niet voor ${key}: ${i} vs ${w.length}`);
  const sentences: Sentence[] = texts.map((_, n) => ({
    from: starts[n],
    to: n + 1 < texts.length ? starts[n + 1] : total,
    callout: cfg.callouts[n],
    festive: cfg.festive[n],
    cta: n === texts.length - 1,
  }));
  const shots: Shot[] = [];
  sentences.forEach((z, n) => {
    const clip = cfg.clips[n];
    const len = z.to - z.from;
    if (len <= CLIP_MAX[clip]) {
      shots.push({ clip, from: z.from, to: z.to, offset: 0 });
    } else {
      // Te lang voor één clip: harde cut halverwege naar een andere clip.
      const mid = z.from + len / 2;
      shots.push({ clip, from: z.from, to: mid, offset: 0 });
      shots.push({ clip: SPLIT[clip], from: mid, to: z.to, offset: 0 });
    }
  });
  return { duration: total, frames: Math.round(total * fps), words: w, shots, sentences };
}
