import React from "react";
import {
  AbsoluteFill,
  Audio,
  Easing,
  Img,
  interpolate,
  OffthreadVideo,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { colors, fonts } from "./brand";
import data from "./data.json";

type W = [number, number, string];
type Shot = { clip: string; from: number; to: number; offset: number; rate: number };
type Clip = { file: string; len: number; zoom: number; origin: string };
type Callout = { at: number; end: number; text: string };

const D = data as unknown as {
  fps: number;
  pause: number;
  accent: string[];
  clips: Record<string, Clip>;
  bodies: Record<string, { frames: number; scenes: { start: number; end: number; words: W[]; cta: boolean }[]; callouts: Callout[]; shots: Shot[]; ctaStart: number; kicker: string }>;
  hooks: Record<string, { frames: number; words: W[]; shots: Shot[] }>;
};

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const norm = (w: string) => w.toLowerCase().replace(/[^\p{L}\p{N}+-]/gu, "").replace(/-$/, "");

// ---------- footage: full-bleed, hard cuts only ----------
const Footage: React.FC<{ shots: Shot[] }> = ({ shots }) => {
  const { fps } = useVideoConfig();
  return (
    <>
      {shots.map((s, i) => {
        const c = D.clips[s.clip];
        const from = Math.round(s.from * fps);
        const to = Math.round(s.to * fps);
        return (
          <Sequence key={i} from={from} durationInFrames={to - from} layout="absolute-fill">
            <AbsoluteFill style={{ overflow: "hidden", backgroundColor: colors.ink }}>
              <OffthreadVideo
                src={staticFile(c.file)}
                muted
                startFrom={Math.round(s.offset * fps)}
                playbackRate={s.rate}
                style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${c.zoom})`, transformOrigin: c.origin }}
              />
            </AbsoluteFill>
          </Sequence>
        );
      })}
    </>
  );
};

// Lichte verloop-schaduw voor leesbaarheid (geen vlak of balk)
const Shade: React.FC = () => (
  <AbsoluteFill
    style={{
      background:
        "linear-gradient(180deg, rgba(0,0,0,0.42) 0%, rgba(0,0,0,0) 17%, rgba(0,0,0,0) 50%, rgba(0,0,0,0.38) 72%, rgba(0,0,0,0.5) 100%)",
    }}
  />
);

const Logo: React.FC = () => (
  <Img src={staticFile("logo/ccn-logo-wit.png")} style={{ position: "absolute", left: 64, top: 84, width: 380, filter: "drop-shadow(0 2px 8px rgba(0,0,0,0.35))" }} />
);

// ---------- ondertitels per woord ----------
const chunk = (words: W[]) => {
  const out: W[][] = [];
  let cur: W[] = [];
  for (const w of words) {
    cur.push(w);
    const len = cur.map((x) => x[2]).join(" ").length;
    if (cur.length >= 4 || len >= 20 || /[.,?!:]$/.test(w[2])) {
      out.push(cur);
      cur = [];
    }
  }
  if (cur.length) out.push(cur);
  return out;
};

const Captions: React.FC<{ words: W[]; size?: number; top?: number; endAt: number }> = ({ words, size = 74, top = 1150, endAt }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const chunks = React.useMemo(() => chunk(words), [words]);
  const idx = chunks.findIndex((c, i) => t >= c[0][0] - 0.05 && t < (i + 1 < chunks.length ? chunks[i + 1][0][0] - 0.05 : Math.min(c[c.length - 1][1] + 0.6, endAt)));
  if (idx < 0) return null;
  const c = chunks[idx];
  const startF = (c[0][0] - 0.05) * fps;
  const pop = spring({ frame: frame - startF, fps, config: { damping: 14, stiffness: 220, mass: 0.6 } });
  return (
    <div style={{ position: "absolute", left: 70, right: 70, top, textAlign: "center", transform: `translateY(${(1 - pop) * 24}px)`, opacity: Math.min(1, pop * 1.5) }}>
      <span style={{ fontFamily: fonts.body, fontWeight: 700, fontSize: size, lineHeight: 1.12, color: colors.white, textShadow: "0 3px 14px rgba(0,0,0,0.65), 0 1px 3px rgba(0,0,0,0.6)" }}>
        {c.map((w, i) => {
          const active = t >= w[0] - 0.03;
          const accent = D.accent.includes(norm(w[2]));
          const wp = spring({ frame: frame - w[0] * fps, fps, config: { damping: 12, stiffness: 260, mass: 0.5 } });
          return (
            <span
              key={i}
              style={{
                display: "inline-block",
                marginRight: "0.26em",
                color: accent && active ? colors.coral : colors.white,
                opacity: active ? 1 : 0.72,
                transform: accent && active ? `scale(${1 + 0.08 * Math.sin(Math.min(1, wp) * Math.PI)})` : undefined,
              }}
            >
              {w[2]}
            </span>
          );
        })}
      </span>
    </div>
  );
};

// ---------- geanimeerde feitenlabels ----------
const Chip: React.FC<{ text: string; at: number; end: number; slot: number }> = ({ text, at, end, slot }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: frame - at * fps, fps, config: { damping: 15, stiffness: 180, mass: 0.7 } });
  const out = interpolate(frame, [end * fps - 8, end * fps], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  const bar = interpolate(frame, [at * fps + 4, at * fps + 18], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  if (frame < at * fps - 1 || frame > end * fps) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: 64,
        top: 250 + slot * 112,
        display: "flex",
        alignItems: "center",
        gap: 18,
        transform: `translateX(${(1 - p) * -140 - out * 120}px)`,
        opacity: Math.min(1, p * 1.6) * (1 - out),
      }}
    >
      <div style={{ width: 14, height: 76, background: colors.coral, borderRadius: 3, transform: `scaleY(${bar})` }} />
      <div
        style={{
          background: "rgba(43,46,52,0.78)",
          color: colors.white,
          fontFamily: fonts.display,
          fontWeight: 700,
          fontSize: 50,
          letterSpacing: 1,
          padding: "14px 26px 10px",
          borderRadius: 10,
          whiteSpace: "nowrap",
        }}
      >
        {text.split("²").map((part, i) => (
          <React.Fragment key={i}>
            {i > 0 ? <span style={{ fontFamily: fonts.body, fontWeight: 700, fontSize: 34, verticalAlign: "super" }}>2</span> : null}
            {part}
          </React.Fragment>
        ))}
      </div>
    </div>
  );
};

const Callouts: React.FC<{ list: Callout[] }> = ({ list }) => {
  // maximaal twee tegelijk: het oudste label wijkt als er een derde komt
  const items = list.map((c, i) => {
    const later = list[i + 2];
    const end = later && later.at < c.end ? later.at : c.end;
    return { ...c, end };
  });
  return (
    <>
      {items.map((c, i) => {
        const prev = items[i - 1];
        const slot = prev && prev.end > c.at ? 1 : 0;
        return <Chip key={i} text={c.text} at={c.at} end={c.end} slot={slot} />;
      })}
    </>
  );
};

// Draaiend koraal beeldmerk-accent naast het kicker-label
const Mark: React.FC<{ size: number }> = ({ size }) => {
  const frame = useCurrentFrame();
  return <Img src={staticFile("logo/ccn-beeldmerk-koraal.png")} style={{ width: size, height: size * 1.05, transform: `rotate(${frame * 0.6}deg)` }} />;
};

const Kicker: React.FC<{ text: string }> = ({ text }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: frame - 3, fps, config: { damping: 14, stiffness: 160 } });
  return (
    <div style={{ position: "absolute", left: 64, top: 250, display: "flex", alignItems: "center", gap: 18, opacity: p, transform: `translateY(${(1 - p) * -30}px)` }}>
      <Mark size={62} />
      <div style={{ fontFamily: fonts.display, fontWeight: 700, fontSize: 46, color: colors.white, letterSpacing: 2, textShadow: "0 2px 10px rgba(0,0,0,0.6)" }}>
        VOOR {text}
      </div>
    </div>
  );
};

const Cta: React.FC<{ at: number }> = ({ at }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: frame - at * fps, fps, config: { damping: 13, stiffness: 150 } });
  const bob = Math.sin((frame - at * fps) / 7) * 8;
  if (frame < at * fps - 1) return null;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 1440, display: "flex", flexDirection: "column", alignItems: "center", gap: 18, opacity: Math.min(1, p * 1.4), transform: `translateY(${(1 - p) * 80}px)` }}>
      <div style={{ fontFamily: fonts.display, fontWeight: 700, fontSize: 40, color: colors.white, letterSpacing: 2, textShadow: "0 2px 10px rgba(0,0,0,0.6)" }}>KANTOORRUIMTE HUREN · HEERDE</div>
      <div style={{ background: colors.coral, color: colors.ink, fontFamily: fonts.body, fontWeight: 700, fontSize: 60, padding: "26px 56px", borderRadius: 999, boxShadow: "0 16px 40px rgba(0,0,0,0.35)", display: "flex", alignItems: "center", gap: 22 }}>
        Plan een gesprek
        <span style={{ display: "inline-block", transform: `translateY(${bob}px)`, fontSize: 58 }}>↓</span>
      </div>
    </div>
  );
};

// ---------- segmenten ----------
export const HookVisual: React.FC<{ body: number; hook: number }> = ({ body, hook }) => {
  const h = D.hooks[`${body}-${hook}`];
  const b = D.bodies[String(body)];
  return (
    <AbsoluteFill style={{ backgroundColor: colors.ink }}>
      <Footage shots={h.shots} />
      <Shade />
      <Logo />
      <Kicker text={b.kicker} />
      <Captions words={h.words} size={84} top={1080} endAt={h.frames / D.fps} />
    </AbsoluteFill>
  );
};

export const BodyVisual: React.FC<{ body: number }> = ({ body }) => {
  const b = D.bodies[String(body)];
  const words = b.scenes.flatMap((s) => s.words);
  return (
    <AbsoluteFill style={{ backgroundColor: colors.ink }}>
      <Footage shots={b.shots} />
      <Shade />
      <Logo />
      <Callouts list={b.callouts} />
      <Captions words={words} endAt={b.frames / D.fps} top={1150} />
      <Cta at={b.ctaStart + 0.2} />
    </AbsoluteFill>
  );
};

// Muziek onder de stem: ducking op basis van de woordtiming, korte fades
const musicVolume = (words: [number, number][], total: number) => (f: number) => {
  const t = f / D.fps;
  let d = Infinity;
  for (const [s, e] of words) {
    if (t >= s && t <= e) {
      d = 0;
      break;
    }
    d = Math.min(d, t < s ? s - t : t - e);
  }
  const duck = interpolate(d, [0.15, 0.6], [0.14, 0.34], clamp);
  const fadeIn = interpolate(t, [0, 0.4], [0, 1], clamp);
  const fadeOut = interpolate(t, [total - 1.6, total - 0.1], [1, 0], clamp);
  return duck * fadeIn * fadeOut;
};

export const FullVideo: React.FC<{ body: number; hook: number; visuals?: boolean }> = ({ body, hook, visuals = true }) => {
  const h = D.hooks[`${body}-${hook}`];
  const b = D.bodies[String(body)];
  const hookSec = h.frames / D.fps;
  const total = (h.frames + b.frames) / D.fps;
  const speech: [number, number][] = [
    ...h.words.map((w) => [w[0], w[1]] as [number, number]),
    ...b.scenes.flatMap((s) => s.words).map((w) => [w[0] + hookSec, w[1] + hookSec] as [number, number]),
  ];
  const vol = React.useMemo(() => musicVolume(speech, total), [body, hook]);
  return (
    <AbsoluteFill style={{ backgroundColor: colors.ink }}>
      {visuals ? (
        <>
          <Sequence durationInFrames={h.frames} layout="absolute-fill">
            <HookVisual body={body} hook={hook} />
          </Sequence>
          <Sequence from={h.frames} durationInFrames={b.frames} layout="absolute-fill">
            <BodyVisual body={body} />
          </Sequence>
        </>
      ) : null}
      <Audio src={staticFile(`vo/b${body}h${hook}.wav`)} />
      <Sequence from={h.frames}>
        <Audio src={staticFile(`vo/b${body}.wav`)} />
      </Sequence>
      <Audio src={staticFile(`muziek/b${body}.mp3`)} volume={vol} />
    </AbsoluteFill>
  );
};
