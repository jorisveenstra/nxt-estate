import React from "react";
import { AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, Series, interpolate, spring, staticFile, useCurrentFrame } from "remotion";
import { C, HEAD, TEXT } from "./brand";
import { loadFonts } from "./fonts";
import planJson from "./plan.json";
import timingJson from "./timing.json";

// Batch 16-12-2026: "dikke" animatiestijl in de huisstijl. Footage blijft beeldvullend met harde cuts;
// graphics (excl. ondertitels en klein logo) blijven ruim onder 35% van het beeld.
type Shot = { clip: string; from: number; start: number; frames: number };
type Callout = { start: number; end: number; title: string; sub: string; icon: string };
type Seg = { type: "hook" | "body"; vo: string; frames: number; shots: Shot[]; tag?: string; callouts?: Callout[]; ctaFrom?: number; buttonFrom?: number; button?: string };
type Word = { t0: number; t1: number; w: string; s: number };
export const plan = planJson as unknown as { fps: number; segments: Record<string, Seg> };
const timing = timingJson as unknown as Record<string, { duur: number; woorden: Word[]; zinnen: { t0: number; t1: number }[] }>;
const FPS = 30;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// Beeld: altijd volledig vullend (cover), harde cuts tussen shots, geen overgangen.
const Footage: React.FC<{ shots: Shot[] }> = ({ shots }) => (
  <AbsoluteFill style={{ backgroundColor: C.navy }}>
    {shots.map((s, i) => (
      <Sequence key={i} from={s.start} durationInFrames={s.frames} layout="none">
        <AbsoluteFill>
          <OffthreadVideo src={staticFile(`clips/${s.clip}.mp4`)} startFrom={Math.round(s.from * FPS)} muted
            style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        </AbsoluteFill>
      </Sequence>
    ))}
  </AbsoluteFill>
);

// Subtiele leesbaarheidsverloop onderin (geen kader, footage blijft zichtbaar).
const Shade: React.FC = () => (
  <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(10,37,64,0.35) 0%, rgba(10,37,64,0) 18%, rgba(10,37,64,0) 52%, rgba(10,37,64,0.55) 100%)" }} />
);

const Logo: React.FC<{ big?: boolean }> = ({ big }) => {
  const frame = useCurrentFrame();
  const s = big ? spring({ frame, fps: FPS, config: { damping: 11, mass: 0.7 } }) : 1;
  return (
    <Img src={staticFile("logo/boxcomplex-logo-wit.png")}
      style={{ position: "absolute", left: big ? 240 : 56, top: big ? 300 : 64, width: big ? 600 : 220, transform: `scale(${s})`,
        filter: "drop-shadow(0 4px 12px rgba(0,0,0,0.6))" }} />
  );
};

const Stripes: React.FC<{ w: number; h: number; progress: number }> = ({ w, h, progress }) => (
  <div style={{ width: w * progress, height: h, overflow: "hidden",
    backgroundImage: `repeating-linear-gradient(-45deg, ${C.orange} 0 18px, ${C.navy} 18px 36px)` }} />
);

const Icon: React.FC<{ name: string }> = ({ name }) => {
  const p = { fill: "none", stroke: C.white, strokeWidth: 9, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  const g: Record<string, React.ReactNode> = {
    pin: <><path d="M50 90 C50 90 20 58 20 38 A30 30 0 0 1 80 38 C80 58 50 90 50 90Z" {...p} /><circle cx="50" cy="38" r="10" {...p} /></>,
    ruler: <><rect x="10" y="32" width="80" height="36" rx="4" {...p} /><path d="M26 32v14M42 32v20M58 32v14M74 32v20" {...p} /></>,
    door: <><path d="M14 88V24L50 8l36 16v64" {...p} /><path d="M28 88V44h44v44M28 58h44M28 72h44" {...p} /></>,
    weight: <><path d="M22 88h56L68 34H32Z" {...p} /><circle cx="50" cy="22" r="10" {...p} /></>,
    tools: <><path d="M20 80l38-38M64 16a16 16 0 0 0 20 20l-10 10-20-20Z" {...p} /><path d="M30 30l40 40M24 18l12 12-6 6-12-12Z" {...p} /></>,
    road: <><path d="M34 90L44 10M66 90L56 10" {...p} /><path d="M50 22v10M50 46v10M50 70v10" {...p} /></>,
    euro: <><path d="M76 24a32 32 0 1 0 0 52" {...p} /><path d="M14 42h44M14 58h44" {...p} /></>,
    target: <><circle cx="50" cy="50" r="36" {...p} /><circle cx="50" cy="50" r="18" {...p} /><circle cx="50" cy="50" r="3" {...p} /></>,
    shield: <><path d="M50 10l34 12v24c0 22-15 36-34 44C31 82 16 68 16 46V22Z" {...p} /><path d="M34 50l11 11 21-22" {...p} /></>,
    key: <><circle cx="30" cy="50" r="16" {...p} /><path d="M46 50h42M74 50v14M86 50v10" {...p} /></>,
    chart: <><path d="M12 88h78" {...p} /><path d="M22 76V56M42 76V44M62 76V32M82 76V16" {...p} /></>,
  };
  return <svg viewBox="0 0 100 100" width="100" height="100">{g[name] ?? g.pin}</svg>;
};

// Dikke stat-blokken: icoonblok slaat in, titelblok schuift met skew in, onderregel wipe't eronder.
const StatSlam: React.FC<{ c: Callout }> = ({ c }) => {
  const frame = useCurrentFrame(); const len = c.end - c.start;
  const ic = spring({ frame, fps: FPS, config: { damping: 9, mass: 0.6, stiffness: 180 } });
  const bl = spring({ frame: frame - 4, fps: FPS, config: { damping: 13, mass: 0.7 } });
  const sub = interpolate(frame, [12, 22], [0, 1], clamp);
  const stripe = interpolate(frame, [16, 30], [0, 1], clamp);
  const out = interpolate(frame, [len - 7, len], [0, 1], clamp);
  const pulse = 1 + 0.04 * Math.sin(Math.max(0, frame - 20) / 5) * interpolate(frame, [20, 40], [1, 0], clamp);
  const big = c.title.length <= 12;
  return (
    <div style={{ position: "absolute", left: 48, top: 230, transform: `translateX(${-out * 1100}px)` }}>
      <div style={{ display: "flex", alignItems: "stretch" }}>
        <div style={{ width: 150, minHeight: 150, background: C.orange, display: "flex", alignItems: "center", justifyContent: "center",
          transform: `scale(${ic * pulse}) rotate(${(1 - ic) * -25}deg)`, boxShadow: "0 10px 28px rgba(0,0,0,0.45)", zIndex: 2 }}>
          <Icon name={c.icon} />
        </div>
        <div style={{ background: C.navy, padding: "18px 34px 14px 30px", display: "flex", alignItems: "center", maxWidth: 800,
          transform: `translateX(${(1 - bl) * -380}px) skewX(${(1 - bl) * -14}deg)`, opacity: Math.min(1, bl * 1.6),
          boxShadow: "0 10px 28px rgba(0,0,0,0.45)" }}>
          <div style={{ fontFamily: HEAD, fontWeight: 800, fontSize: big ? 104 : 74, color: C.white, lineHeight: 0.95, textTransform: "uppercase", letterSpacing: 0.5 }}>{c.title}</div>
        </div>
      </div>
      {c.sub ? (
        <div style={{ marginLeft: 150, marginTop: 0, overflow: "hidden", width: "fit-content", maxWidth: 800, clipPath: `inset(0 ${(1 - sub) * 100}% 0 0)` }}>
          <div style={{ background: C.orange, color: C.white, fontFamily: TEXT, fontWeight: 700, fontSize: 36, padding: "10px 24px" }}>{c.sub}</div>
        </div>
      ) : null}
      <div style={{ marginLeft: 150, marginTop: 10 }}><Stripes w={260} h={18} progress={stripe} /></div>
    </div>
  );
};

const HookTag: React.FC<{ tag: string }> = ({ tag }) => {
  const frame = useCurrentFrame();
  const s = spring({ frame: frame - 2, fps: FPS, config: { damping: 10, mass: 0.6, stiffness: 160 } });
  const stripe = interpolate(frame, [8, 22], [0, 1], clamp);
  return (
    <div style={{ position: "absolute", left: 48, top: 230 }}>
      <div style={{ transform: `scale(${0.4 + 0.6 * s}) rotate(${(1 - s) * -8}deg)`, transformOrigin: "left center", opacity: Math.min(1, s * 2),
        background: C.orange, color: C.white, fontFamily: HEAD, fontWeight: 800, fontSize: 60, padding: "14px 30px", letterSpacing: 1,
        boxShadow: "0 10px 28px rgba(0,0,0,0.45)", width: "fit-content" }}>{tag}</div>
      <div style={{ marginTop: 10 }}><Stripes w={320} h={18} progress={stripe} /></div>
    </div>
  );
};

// Ondertitels per woord in groepjes; actief woord krijgt een dik oranje markeerblok.
const chunk = (words: Word[], max: number) => {
  const out: Word[][] = []; let cur: Word[] = [];
  for (const w of words) {
    const len = cur.reduce((a, x) => a + x.w.length + 1, 0) + w.w.length;
    if (cur.length && (len > max || cur[cur.length - 1].s !== w.s || /[.?!,]$/.test(cur[cur.length - 1].w))) { out.push(cur); cur = []; }
    cur.push(w);
  }
  if (cur.length) out.push(cur);
  return out;
};

const Captions: React.FC<{ vo: string; size: number; top: number; max: number }> = ({ vo, size, top, max }) => {
  const frame = useCurrentFrame(); const t = frame / FPS;
  const groups = chunk(timing[vo].woorden, max);
  const gi = groups.findIndex((g, i) => t >= g[0].t0 - 0.05 && (i === groups.length - 1 || t < groups[i + 1][0].t0 - 0.05));
  if (gi < 0) return null;
  const g = groups[gi]; const lastEnd = g[g.length - 1].t1;
  if (gi === groups.length - 1 && t > lastEnd + 0.6) return null;
  const pop = spring({ frame: frame - Math.round((g[0].t0 - 0.05) * FPS), fps: FPS, config: { damping: 12, mass: 0.5 } });
  return (
    <div style={{ position: "absolute", left: 60, right: 60, top, textAlign: "center", transform: `translateY(${(1 - pop) * 40}px)`, opacity: Math.min(1, pop * 2) }}>
      {g.map((w, i) => {
        const on = t >= w.t0 - 0.03 && t < w.t1 + 0.12;
        const k = spring({ frame: frame - Math.round((w.t0 - 0.03) * FPS), fps: FPS, config: { damping: 10, mass: 0.4 } });
        return (
          <span key={i} style={{ fontFamily: HEAD, fontWeight: 800, fontSize: size, lineHeight: 1.18, textTransform: "uppercase",
            color: C.white, margin: "0 0.08em", padding: "0 0.12em", display: "inline-block",
            background: on ? C.orange : "transparent", transform: on ? `scale(${1 + 0.08 * k}) rotate(-1.5deg)` : "none",
            WebkitTextStroke: on ? "0px" : "3px rgba(10,37,64,0.95)", paintOrder: "stroke fill",
            textShadow: on ? "none" : "0 4px 18px rgba(0,0,0,0.75), 0 0 3px rgba(0,0,0,0.9)",
            boxShadow: on ? "0 8px 20px rgba(0,0,0,0.4)" : "none" }}>{w.w}</span>
        );
      })}
    </div>
  );
};

const Button: React.FC<{ label: string }> = ({ label }) => {
  const frame = useCurrentFrame();
  const inn = spring({ frame, fps: FPS, config: { damping: 9, stiffness: 170 } });
  const bob = Math.sin(frame / 5) * 10;
  const ring = (frame % 36) / 36;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 1440, display: "flex", flexDirection: "column", alignItems: "center", transform: `scale(${inn})` }}>
      <div style={{ position: "relative" }}>
        <div style={{ position: "absolute", inset: 0, border: `8px solid ${C.orange}`, transform: `scale(${1 + ring * 0.25})`, opacity: 1 - ring }} />
        <div style={{ background: C.orange, color: C.white, fontFamily: HEAD, fontWeight: 800, fontSize: label.length > 24 ? 50 : 60, padding: "26px 44px",
          boxShadow: "0 12px 32px rgba(0,0,0,0.5)", display: "flex", alignItems: "center", gap: 22, borderBottom: `10px solid ${C.navy}` }}>
          {label}
          <span style={{ display: "inline-block", transform: `translateY(${bob}px)`, fontSize: 66 }}>↓</span>
        </div>
      </div>
      <div style={{ marginTop: 18, background: C.navy, color: C.sand, fontFamily: HEAD, fontWeight: 700, fontSize: 38, padding: "8px 22px", letterSpacing: 1 }}>
        BEDRIJVENPARK COENECOOP · WADDINXVEEN
      </div>
    </div>
  );
};

const Progress: React.FC<{ frames: number }> = ({ frames }) => {
  const frame = useCurrentFrame();
  return (
    <div style={{ position: "absolute", left: 0, top: 0, right: 0, height: 16, background: "rgba(10,37,64,0.6)" }}>
      <div style={{ height: 16, width: `${(frame / frames) * 100}%`, background: C.orange }} />
    </div>
  );
};

export const Segment: React.FC<{ seg: string; audio?: boolean }> = ({ seg, audio }) => {
  loadFonts();
  const s = plan.segments[seg];
  const cta = s.ctaFrom ?? Infinity;
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ backgroundColor: C.navy }}>
      <Footage shots={s.shots} />
      <Shade />
      {s.type === "body" ? <Progress frames={s.frames} /> : null}
      {frame < cta ? <Logo /> : <Sequence from={cta} layout="none"><Logo big /></Sequence>}
      {s.type === "hook" ? (
        <>
          <HookTag tag={s.tag!} />
          <Captions vo={s.vo} size={96} top={1060} max={20} />
        </>
      ) : (
        <>
          {(s.callouts ?? []).map((c, i) => (
            <Sequence key={i} from={c.start} durationInFrames={c.end - c.start} layout="none"><StatSlam c={c} /></Sequence>
          ))}
          <Captions vo={s.vo} size={78} top={frame < cta ? 1150 : 1080} max={20} />
          <Sequence from={s.buttonFrom!} layout="none"><Button label={s.button!} /></Sequence>
        </>
      )}
      {audio ? <Audio src={staticFile(`vo/${s.vo}.mp3`)} /> : null}
    </AbsoluteFill>
  );
};

// Volledige video voor bekijken in de Studio (incl. VO; geen muziek in deze batch). De eindrender gebeurt per segment + ffmpeg-mix.
export const Full: React.FC<{ body: number; hook: number }> = ({ body, hook }) => {
  const h = plan.segments[`b${body}_h${hook}`]; const b = plan.segments[`b${body}`];
  return (
    <AbsoluteFill>
      <Series>
        <Series.Sequence durationInFrames={h.frames}><Segment seg={`b${body}_h${hook}`} audio /></Series.Sequence>
        <Series.Sequence durationInFrames={b.frames}><Segment seg={`b${body}`} audio /></Series.Sequence>
      </Series>
    </AbsoluteFill>
  );
};
