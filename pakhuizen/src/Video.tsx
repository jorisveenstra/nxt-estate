import React from "react";
import {
  AbsoluteFill, Audio, Easing, Img, interpolate, OffthreadVideo, Sequence, spring, staticFile,
  useCurrentFrame, useVideoConfig,
} from "remotion";
import { colors, fonts } from "./brand";
import clipLengths from "./clips.json";
import { ACCENT, BODY_CLIPS, CALLOUTS, CTA_TEXT, DOELGROEP, HOOK_CLIPS } from "./config";
import { IconSvg } from "./icons";
import timing from "./timing.json";

// Woord: [start, eind, tekst, zin-index]
type Word = [number, number, string, number];
type Part = { duur: number; woorden: Word[] };
const T = timing as unknown as Record<string, Part>;

export const PAUZE = 0.35; // stilte na de hook
export const TAIL = 1.8; // seconden na de laatste zin (CTA blijft staan)

export const hookFrames = (b: number, h: number, fps: number) => Math.ceil((T[`b${b}-h${h}`].duur + PAUZE) * fps);
export const bodyFrames = (b: number, fps: number) => Math.ceil((T[`b${b}-body`].duur + TAIL) * fps);

type Segment = { clip: string; from: number; to: number };

// Verdeel [start, end) over de clips, met knippen op het begin van een woord
const split = (clips: string[], start: number, end: number, words: Word[]): Segment[] => {
  const cuts = [start];
  for (let k = 1; k < clips.length; k++) {
    const target = start + ((end - start) * k) / clips.length;
    const w = words.filter((x) => x[0] > cuts[cuts.length - 1] + 0.8 && x[0] < end - 0.8);
    const best = w.length ? w.reduce((a, x) => (Math.abs(x[0] - target) < Math.abs(a[0] - target) ? x : a))[0] : target;
    cuts.push(best);
  }
  cuts.push(end);
  return clips.map((clip, k) => ({ clip, from: cuts[k], to: cuts[k + 1] }));
};

const Clip: React.FC<{ clip: string; frames: number }> = ({ clip, frames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const len = (clipLengths as Record<string, number>)[clip];
  const rate = Math.max(0.6, Math.min(1, len / (frames / fps)));
  // Hele lichte, doorlopende camerabeweging binnen het shot (geen overgang)
  const scale = interpolate(frame, [0, frames], [1, 1.04], { extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ transform: `scale(${scale})` }}>
      <OffthreadVideo src={staticFile(`clips/${clip}.mp4`)} muted playbackRate={rate}
        style={{ width: "100%", height: "100%", objectFit: "cover" }} />
    </AbsoluteFill>
  );
};

const Footage: React.FC<{ segs: Segment[] }> = ({ segs }) => {
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill style={{ background: colors.navy }}>
      {segs.map((s, i) => {
        const from = Math.round(s.from * fps);
        const dur = Math.round(s.to * fps) - from;
        return dur > 0 ? (
          <Sequence key={i} from={from} durationInFrames={dur}>
            <Clip clip={s.clip} frames={dur} />
          </Sequence>
        ) : null;
      })}
    </AbsoluteFill>
  );
};

const Logo: React.FC = () => (
  <div style={{ position: "absolute", top: 120, width: "100%", display: "flex", justifyContent: "center" }}>
    <Img src={staticFile("logo/de-pakhuizen-logo-wit-tekst.svg")}
      style={{ width: 380, filter: "drop-shadow(0 3px 10px rgba(0,0,0,0.55))" }} />
  </div>
);

const clean = (w: string) => w.toLowerCase().replace(/[^a-z0-9']/g, "").replace(/^'t$/, "");

// Ondertitels: korte groepjes van max. 3 woorden, actief woord in goud-accent
const Captions: React.FC<{ words: Word[] }> = ({ words }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const groups: Word[][] = [];
  let cur: Word[] = [];
  words.forEach((w) => {
    cur.push(w);
    if (cur.length >= 3 || /[.,:?!]$/.test(w[2])) { groups.push(cur); cur = []; }
  });
  if (cur.length) groups.push(cur);
  const gi = groups.findIndex((g, i) => t >= g[0][0] - 0.05 && (i + 1 >= groups.length || t < groups[i + 1][0][0] - 0.05));
  if (gi < 0) return null;
  const g = groups[gi];
  if (gi === groups.length - 1 && t > g[g.length - 1][1] + 0.6) return null;
  const pop = spring({ frame: frame - Math.round((g[0][0] - 0.05) * fps), fps, config: { damping: 14, stiffness: 220 } });
  return (
    <div style={{ position: "absolute", top: 1140, left: 70, right: 70, textAlign: "center",
      transform: `scale(${0.85 + 0.15 * pop})` }}>
      <span style={{ fontFamily: fonts.sans, fontWeight: 800, fontSize: 78, lineHeight: 1.15, letterSpacing: -0.5,
        color: colors.white, textShadow: "0 4px 18px rgba(0,0,0,0.85), 0 0 4px rgba(0,0,0,0.9)",
        WebkitTextStroke: "2px rgba(17,35,55,0.55)", paintOrder: "stroke fill" }}>
        {g.map((w, i) => {
          const active = t >= w[0] - 0.03;
          const acc = ACCENT.includes(clean(w[2]));
          return (
            <span key={i} style={{ color: acc && active ? colors.gold : colors.white, opacity: active ? 1 : 0.55 }}>
              {w[2]}{i < g.length - 1 ? " " : ""}
            </span>
          );
        })}
      </span>
    </div>
  );
};

const Tag: React.FC<{ text: string; icon?: Parameters<typeof IconSvg>[0]["name"]; top: number; big?: boolean }> = ({ text, icon, top, big }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame, fps, config: { damping: 16, stiffness: 160 } });
  const bar = interpolate(frame, [6, 22], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const size = big ? 50 : 44;
  return (
    <div style={{ position: "absolute", top, left: 0, right: 0, display: "flex", justifyContent: "center",
      opacity: p, transform: `translateY(${(1 - p) * 30}px)` }}>
      <div style={{ display: "flex", alignItems: "center", gap: 18, padding: "18px 34px", borderRadius: 999,
        background: "rgba(17,35,55,0.88)", border: `3px solid ${colors.gold}`, boxShadow: "0 8px 30px rgba(0,0,0,0.35)" }}>
        {icon ? <IconSvg name={icon} size={size} color={colors.gold} /> : null}
        <div style={{ fontFamily: fonts.head, fontWeight: 700, fontSize: size, color: colors.white, whiteSpace: "nowrap" }}>
          {text}
          <div style={{ height: 5, marginTop: 4, background: colors.gold, width: `${bar * 100}%`, borderRadius: 3 }} />
        </div>
      </div>
    </div>
  );
};

const CtaCard: React.FC<{ b: number }> = ({ b }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame, fps, config: { damping: 15, stiffness: 140 } });
  const bounce = Math.sin((frame / fps) * Math.PI * 2.2) * 10;
  return (
    <div style={{ position: "absolute", left: 60, right: 60, bottom: 250, opacity: p, transform: `translateY(${(1 - p) * 80}px)`,
      background: "rgba(17,35,55,0.92)", borderRadius: 28, borderTop: `8px solid ${colors.gold}`, padding: "34px 40px",
      display: "flex", flexDirection: "column", alignItems: "center", gap: 14, boxShadow: "0 16px 50px rgba(0,0,0,0.45)" }}>
      <Img src={staticFile("logo/de-pakhuizen-logo-wit-tekst.svg")} style={{ width: 400 }} />
      <div style={{ fontFamily: fonts.sans, fontWeight: 600, fontSize: 34, color: colors.light, letterSpacing: 1 }}>
        Moderne opslagunits te koop · Huizen
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 16, marginTop: 6, background: colors.gold, borderRadius: 999,
        padding: "16px 40px", fontFamily: fonts.sans, fontWeight: 800, fontSize: 44, color: colors.navy }}>
        {CTA_TEXT[b]}
        <svg width={44} height={44} viewBox="0 0 24 24" style={{ transform: `translateY(${bounce}px)` }} fill="none"
          stroke={colors.navy} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round"><path d="M12 4v15M5 12l7 7 7-7" /></svg>
      </div>
    </div>
  );
};

// ---------- Hook (alleen beeld; audio wordt bij het samenvoegen gemixt) ----------
export const HookSection: React.FC<{ body: number; hook: number }> = ({ body, hook }) => {
  const { fps, durationInFrames } = useVideoConfig();
  const part = T[`b${body}-h${hook}`];
  const end = durationInFrames / fps;
  const segs = split(HOOK_CLIPS[body][hook - 1], 0, end, part.woorden);
  return (
    <AbsoluteFill>
      <Footage segs={segs} />
      <Logo />
      <Sequence from={6}><Tag text={DOELGROEP[body]} top={300} /></Sequence>
      <Captions words={part.woorden} />
    </AbsoluteFill>
  );
};

// ---------- Body + CTA (één keer per body, tijd relatief aan begin body) ----------
export const BodySection: React.FC<{ body: number }> = ({ body }) => {
  const { fps, durationInFrames } = useVideoConfig();
  const part = T[`b${body}-body`];
  const end = durationInFrames / fps;
  const n = BODY_CLIPS[body].length; // zinnen + CTA
  const starts = Array.from({ length: n }, (_, i) => {
    const w = part.woorden.find((x) => x[3] === i);
    return i === 0 ? 0 : w ? w[0] - 0.08 : end;
  });
  const segs = BODY_CLIPS[body].flatMap((clips, i) =>
    split(clips, starts[i], i + 1 < n ? starts[i + 1] : end, part.woorden.filter((x) => x[3] === i)));
  const ctaFrom = Math.round(starts[n - 1] * fps);
  return (
    <AbsoluteFill>
      <Footage segs={segs} />
      <Logo />
      {CALLOUTS[body].map(([icon, text], i) => {
        const from = Math.round((starts[i] + 0.25) * fps);
        const to = Math.round(starts[i + 1] * fps) - 4;
        return to > from ? (
          <Sequence key={i} from={from} durationInFrames={to - from}><Tag icon={icon} text={text} top={300} big /></Sequence>
        ) : null;
      })}
      <Captions words={part.woorden} />
      <Sequence from={ctaFrom}><CtaCard b={body} /></Sequence>
    </AbsoluteFill>
  );
};

// ---------- Volledige advertentie (voor preview/bewerken, met audio) ----------
export const FullAd: React.FC<{ body: number; hook: number }> = ({ body, hook }) => {
  const { fps, durationInFrames } = useVideoConfig();
  const hf = hookFrames(body, hook, fps);
  return (
    <AbsoluteFill>
      <Sequence durationInFrames={hf}><HookSection body={body} hook={hook} /></Sequence>
      <Sequence from={hf}><BodySection body={body} /></Sequence>
      <Audio src={staticFile(`vo/b${body}-h${hook}.wav`)} />
      <Sequence from={hf}><Audio src={staticFile(`vo/b${body}-body.wav`)} /></Sequence>
      <Audio src={staticFile("muziek/muziek.mp3")} volume={(f) =>
        interpolate(f, [0, 10, durationInFrames - 30, durationInFrames], [0, 0.12, 0.12, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
    </AbsoluteFill>
  );
};
