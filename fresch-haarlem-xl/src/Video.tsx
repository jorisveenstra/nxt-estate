import React from "react";
import { AbsoluteFill, Img, OffthreadVideo, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { C, FONT, FontFace, FPS } from "./brand";
import { Icon } from "./icons";
import clipsJson from "./clips.json";
import timing from "./timing.json";

type Word = { t: string; s: number; e: number };
type Callout = { label: string; items?: string[]; chips?: string[]; stats?: [string, string][]; checks?: string[]; icon?: string };
type Zin = { t: string; s: number; e: number; words: Word[]; shots: string[]; callout?: Callout; cta?: boolean };
type Hook = { tekst: string; shot: string; label: string; words: Word[]; frames: number };
type Body = { frames: number; zinnen: Zin[]; hooks: Hook[]; cta: { titel: string; knop: string } };

const clips = clipsJson as Record<string, { src: string; dur: number; impressie: boolean }>;
export const BODIES = (timing as unknown as { bodies: Record<string, Body> }).bodies;

const f = (s: number) => Math.round(s * FPS);
const norm = (w: string) => w.toLowerCase().replace(/[^a-z0-9à-ÿ]/g, "");

// ---------- Shots (hard cuts only) ----------
type Shot = { alias: string; from: number; frames: number; startFrom: number };

function parseShot(spec: string) {
  const [alias, at] = spec.split("@");
  return { alias, at: Number(at ?? 0) };
}

function placeShot(spec: string, from: number, frames: number): Shot {
  const { alias, at } = parseShot(spec);
  const clip = clips[alias];
  if (!clip) throw new Error(`Onbekende clip ${alias}`);
  const len = frames / FPS;
  if (len > clip.dur - 0.05) throw new Error(`Shot ${spec} (${len.toFixed(2)}s) langer dan clip (${clip.dur}s)`);
  const start = Math.max(0, Math.min(at, clip.dur - len - 0.05));
  return { alias, from, frames, startFrom: f(start) };
}

export function bodyShots(body: Body): Shot[] {
  const out: Shot[] = [];
  body.zinnen.forEach((z, i) => {
    const a = i === 0 ? 0 : f(z.s - 0.05);
    const b = i + 1 < body.zinnen.length ? f(body.zinnen[i + 1].s - 0.05) : body.frames;
    const n = z.shots.length;
    for (let k = 0; k < n; k++) {
      const s0 = a + Math.round(((b - a) * k) / n);
      const s1 = a + Math.round(((b - a) * (k + 1)) / n);
      out.push(placeShot(z.shots[k], s0, s1 - s0));
    }
  });
  return out;
}

const Footage: React.FC<{ shots: Shot[] }> = ({ shots }) => (
  <AbsoluteFill style={{ backgroundColor: "#000" }}>
    {shots.map((s, i) => (
      <Sequence key={i} from={s.from} durationInFrames={s.frames} layout="none">
        <AbsoluteFill>
          <OffthreadVideo src={staticFile(clips[s.alias].src)} startFrom={s.startFrom} muted
            style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          {clips[s.alias].impressie ? <ImpressieTag /> : null}
        </AbsoluteFill>
      </Sequence>
    ))}
  </AbsoluteFill>
);

const ImpressieTag: React.FC = () => (
  <div style={{ position: "absolute", right: 44, bottom: 64, fontFamily: FONT, fontWeight: 600, fontSize: 24, letterSpacing: 2,
    color: "rgba(255,255,255,0.92)", textTransform: "uppercase", textShadow: "0 2px 8px rgba(0,0,0,0.7)" }}>
    Impressie
  </div>
);

// ---------- Chrome: logo, subtle gradients, progress ----------
const Chrome: React.FC<{ progress?: { total: number } }> = ({ progress }) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 300, background: "linear-gradient(rgba(0,0,0,0.42), rgba(0,0,0,0))" }} />
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 760, background: "linear-gradient(rgba(0,0,0,0), rgba(0,0,0,0.5))" }} />
      <Img src={staticFile("logo/stock-wit.png")} style={{ position: "absolute", top: 92, left: "50%", transform: "translateX(-50%)", height: 64, filter: "drop-shadow(0 2px 10px rgba(0,0,0,0.45))" }} />
      <div style={{ position: "absolute", top: 172, left: 0, right: 0, textAlign: "center", fontFamily: FONT, fontWeight: 600, fontSize: 24, letterSpacing: 6, color: "rgba(255,255,255,0.95)", textShadow: "0 2px 8px rgba(0,0,0,0.6)" }}>
        HAARLEM XL
      </div>
      {progress ? (
        <div style={{ position: "absolute", top: 0, left: 0, height: 8, width: `${Math.min(100, (frame / progress.total) * 100)}%`, backgroundColor: C.teal }} />
      ) : null}
    </AbsoluteFill>
  );
};

// ---------- Captions (word by word, no opaque container) ----------
function pages(words: Word[]) {
  const out: Word[][] = [];
  let cur: Word[] = [];
  for (const w of words) {
    if (w.t === "|") continue;
    cur.push(w);
    const len = cur.map((x) => x.t).join(" ").length;
    if (cur.length >= 4 || len > 20 || /[.,?!:]$/.test(w.t)) {
      out.push(cur);
      cur = [];
    }
  }
  if (cur.length) out.push(cur);
  return out;
}

const Captions: React.FC<{ words: Word[]; top: number }> = ({ words, top }) => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const ps = pages(words);
  const idx = ps.findIndex((p, i) => t >= p[0].s - 0.05 && (i + 1 >= ps.length || t < ps[i + 1][0].s - 0.05));
  if (idx < 0) return null;
  const p = ps[idx];
  if (t > p[p.length - 1].e + 0.6) return null;
  const pop = interpolate(t - (p[0].s - 0.05), [0, 0.12], [0.92, 1], { extrapolateRight: "clamp" });
  return (
    <div style={{ position: "absolute", left: 60, right: 60, top, textAlign: "center", transform: `scale(${pop})` }}>
      <span style={{ fontFamily: FONT, fontWeight: 800, fontSize: 66, lineHeight: 1.18, color: C.white,
        textShadow: "0 3px 0 rgba(0,0,0,0.35), 0 0 22px rgba(0,0,0,0.75), 0 2px 6px rgba(0,0,0,0.9)" }}>
        {p.map((w, i) => (
          <span key={i} style={{ color: t >= w.s && t < w.e + 0.15 ? C.teal : C.white }}>{w.t}{i < p.length - 1 ? " " : ""}</span>
        ))}
      </span>
    </div>
  );
};

// ---------- Callout card ----------
const Pill: React.FC<{ children: React.ReactNode; icon?: string }> = ({ children, icon }) => (
  <div style={{ display: "inline-flex", alignItems: "center", gap: 12, backgroundColor: C.teal, borderRadius: 999, padding: "10px 24px 10px 18px" }}>
    {icon ? <Icon name={icon} size={30} color={C.ink} stroke={2.4} /> : null}
    <span style={{ fontFamily: FONT, fontWeight: 700, fontSize: 25, letterSpacing: 3, color: C.ink }}>{children}</span>
  </div>
);

function appearAt(z: Zin, text: string, i: number, n: number) {
  // Element verschijnt op het moment dat het eerste woord ervan wordt uitgesproken; anders gespreid.
  const first = norm(text.split(" ")[0]);
  const hit = z.words.find((w) => norm(w.t) === first && first.length > 1);
  if (hit) return hit.s - 0.1;
  return z.s + 0.25 + ((z.e - z.s) * 0.55 * i) / Math.max(1, n);
}

const CalloutCard: React.FC<{ z: Zin; until: number }> = ({ z, until }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const c = z.callout!;
  const t = frame / fps;
  const start = Math.max(0, z.s - 0.05);
  const inS = spring({ frame: frame - f(start), fps, config: { damping: 16, stiffness: 140 } });
  const out = interpolate(t, [until - 0.2, until], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const el = (i: number, n: number, text: string) => {
    const s = spring({ frame: frame - f(appearAt(z, text, i, n)), fps, config: { damping: 14, stiffness: 170 } });
    return { opacity: s, transform: `translateY(${(1 - s) * 24}px) scale(${0.9 + 0.1 * s})` };
  };
  return (
    <div style={{ position: "absolute", left: 56, top: 262, maxWidth: 820, opacity: out, transform: `translateX(${(1 - inS) * -120}px)` }}>
      <div style={{ opacity: inS }}><Pill icon={c.icon}>{c.label}</Pill></div>
      <div style={{ marginTop: 16, display: "flex", flexDirection: c.chips ? "row" : "column", flexWrap: "wrap", gap: c.chips ? 12 : 10, alignItems: "flex-start" }}>
        {c.items?.map((it, i, a) => (
          <div key={i} style={{ ...el(i, a.length, it), backgroundColor: "rgba(248,246,241,0.96)", borderRadius: 16, padding: "14px 24px",
            fontFamily: FONT, fontWeight: 700, fontSize: 44, color: C.ink, borderLeft: `8px solid ${C.teal}` }}>{it}</div>
        ))}
        {c.chips?.map((it, i, a) => (
          <div key={i} style={{ ...el(i, a.length, it), backgroundColor: "rgba(26,26,26,0.82)", border: `3px solid ${C.teal}`, borderRadius: 999,
            padding: "10px 26px", fontFamily: FONT, fontWeight: 600, fontSize: 36, color: C.white }}>{it}</div>
        ))}
        {c.checks?.map((it, i, a) => (
          <div key={i} style={{ ...el(i, a.length, it), display: "flex", alignItems: "center", gap: 16, backgroundColor: "rgba(248,246,241,0.96)",
            borderRadius: 16, padding: "12px 24px 12px 14px" }}>
            <div style={{ width: 46, height: 46, borderRadius: 23, backgroundColor: C.teal, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Icon name="check" size={30} color={C.ink} stroke={3} />
            </div>
            <span style={{ fontFamily: FONT, fontWeight: 700, fontSize: 40, color: C.ink }}>{it}</span>
          </div>
        ))}
        {c.stats ? (
          <div style={{ display: "flex", gap: 14 }}>
            {c.stats.map(([v, l], i, a) => (
              <div key={i} style={{ ...el(i, a.length, i === 0 ? l : l), backgroundColor: "rgba(248,246,241,0.96)", borderRadius: 18, padding: "14px 26px 16px",
                borderBottom: `8px solid ${C.teal}` }}>
                <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 64, color: C.ink, lineHeight: 1.05 }}>{v}</div>
                <div style={{ fontFamily: FONT, fontWeight: 600, fontSize: 26, color: C.sage, marginTop: 4 }}>{l}</div>
              </div>
            ))}
          </div>
        ) : null}
      </div>
    </div>
  );
};

// ---------- CTA ----------
const CtaCard: React.FC<{ from: number; titel: string; knop: string }> = ({ from, titel, knop }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: frame - from, fps, config: { damping: 15, stiffness: 120 } });
  const pulse = 1 + 0.035 * Math.max(0, Math.sin(((frame - from) / fps) * Math.PI * 1.6));
  return (
    <div style={{ position: "absolute", left: 60, right: 60, top: 1180, opacity: s, transform: `translateY(${(1 - s) * 80}px)` }}>
      <div style={{ backgroundColor: "rgba(248,246,241,0.97)", borderRadius: 28, padding: "34px 40px 38px", boxShadow: "0 18px 50px rgba(0,0,0,0.35)" }}>
        <div style={{ display: "flex", gap: 10, alignItems: "center", fontFamily: FONT, fontWeight: 600, fontSize: 24, letterSpacing: 3, color: C.sage }}>
          <div style={{ width: 14, height: 14, borderRadius: 7, backgroundColor: C.teal }} /> NU TE HUUR · JAN VAN KRIMPENWEG, HAARLEM
        </div>
        <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 56, lineHeight: 1.12, color: C.ink, marginTop: 14 }}>{titel}</div>
        <div style={{ marginTop: 26, display: "inline-flex", alignItems: "center", gap: 16, backgroundColor: C.teal, borderRadius: 10,
          padding: "22px 34px", transform: `scale(${pulse})`, transformOrigin: "left center" }}>
          <span style={{ fontFamily: FONT, fontWeight: 700, fontSize: 36, color: C.ink }}>{knop}</span>
          <Icon name="arrow" size={38} color={C.ink} stroke={2.6} />
        </div>
      </div>
    </div>
  );
};

// ---------- Segments ----------
export const BodySegment: React.FC<{ b: string }> = ({ b }) => {
  const body = BODIES[b];
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const shots = bodyShots(body);
  const words = body.zinnen.flatMap((z) => z.words);
  const ctaIdx = body.zinnen.findIndex((z) => z.cta);
  const ctaFrom = f(body.zinnen[ctaIdx].s - 0.05);
  const inCta = frame >= ctaFrom;
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <style>{FontFace}</style>
      <Footage shots={shots} />
      <Chrome progress={{ total: body.frames }} />
      {body.zinnen.map((z, i) => {
        if (!z.callout) return null;
        const until = i + 1 < body.zinnen.length ? body.zinnen[i + 1].s - 0.05 : body.frames / FPS;
        const from = f(Math.max(0, z.s - 0.1));
        return (
          <Sequence key={i} from={0} durationInFrames={f(until)} layout="none">
            {t >= from / FPS ? <CalloutCard z={z} until={until} /> : null}
          </Sequence>
        );
      })}
      {inCta ? <CtaCard from={ctaFrom} titel={body.cta.titel} knop={body.cta.knop} /> : null}
      <Captions words={words} top={inCta ? 930 : 1330} />
    </AbsoluteFill>
  );
};

export const HookSegment: React.FC<{ b: string; h: number }> = ({ b, h }) => {
  const hook = BODIES[b].hooks[h - 1];
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const shot = placeShot(hook.shot, 0, hook.frames);
  const label = spring({ frame, fps, config: { damping: 15, stiffness: 160 } });
  const words = hook.words.filter((w) => w.t !== "|");
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <style>{FontFace}</style>
      <Footage shots={[shot]} />
      <Chrome />
      <div style={{ position: "absolute", left: 70, right: 70, top: 640 }}>
        <div style={{ opacity: label, transform: `translateY(${(1 - label) * -20}px)` }}>
          <Pill>{hook.label}</Pill>
        </div>
        <div style={{ marginTop: 26, fontFamily: FONT, fontWeight: 800, fontSize: 82, lineHeight: 1.12, color: C.white,
          textShadow: "0 3px 0 rgba(0,0,0,0.3), 0 0 26px rgba(0,0,0,0.7), 0 2px 8px rgba(0,0,0,0.9)" }}>
          {words.map((w, i) => {
            const on = t >= w.s - 0.08;
            const s = spring({ frame: frame - f(w.s - 0.08), fps, config: { damping: 18, stiffness: 220 } });
            return (
              <span key={i} style={{ display: "inline-block", marginRight: 20, opacity: on ? 0.35 + 0.65 * s : 0.35,
                color: on && t < w.e + 0.2 ? C.teal : C.white, transform: `translateY(${on ? (1 - s) * 10 : 0}px)` }}>{w.t}</span>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};

// Volledige variant (alleen voor de studio/preview; de render plakt de segmenten met ffmpeg -c copy)
export const FullVideo: React.FC<{ b: string; h: number }> = ({ b, h }) => {
  const hf = BODIES[b].hooks[h - 1].frames;
  return (
    <AbsoluteFill>
      <Sequence durationInFrames={hf}><HookSegment b={b} h={h} /></Sequence>
      <Sequence from={hf}><BodySegment b={b} /></Sequence>
    </AbsoluteFill>
  );
};
