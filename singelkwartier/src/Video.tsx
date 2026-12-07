import React from "react";
import { AbsoluteFill, Audio, OffthreadVideo, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { C, FONT } from "./brand";
import { BODY_SCENES, CTA, HOOK_CLIPS, OPLEVERING } from "./config";
import clipsJson from "./clips.json";
import timing from "./timing.json";
import { Baubles, Bow, CalloutChip, Captions, DeliveryBadge, Fonts, Garland, IconSvg, Logo, Shade, Snow, Star } from "./ui";

const CLIPS = clipsJson as Record<string, number>;
const FPS = timing.fps;
type W = [number, number, string];

/** Clips achter elkaar met harde cuts; elke clip vult het hele staande beeld (cover). */
const ClipTrack: React.FC<{ parts: { clip: string; from: number; dur: number }[] }> = ({ parts }) => (
  <>
    {parts.map((p, i) => {
      const len = (CLIPS[p.clip] ?? 4) * FPS - 3;
      const rate = p.dur > len ? Math.max(0.6, len / p.dur) : 1;
      return (
        <Sequence key={i} from={p.from} durationInFrames={p.dur} premountFor={20}>
          <OffthreadVideo src={staticFile(`clips/${p.clip}.mp4`)} muted playbackRate={rate} style={{ width: 1080, height: 1920, objectFit: "cover" }} />
        </Sequence>
      );
    })}
  </>
);

function split(clips: string[], from: number, dur: number) {
  const n = clips.length;
  return clips.map((clip, i) => {
    const a = from + Math.round((dur * i) / n);
    const b = from + Math.round((dur * (i + 1)) / n);
    return { clip, from: a, dur: b - a };
  });
}

const Decor: React.FC = () => (
  <>
    <Shade />
    <Snow />
    <Garland />
    <Baubles />
    <Logo />
  </>
);

// ---------- Hook ----------

export const HookSegment: React.FC<{ id: string }> = ({ id }) => {
  const h = (timing.hooks as Record<string, { frames: number; words: W[] }>)[id];
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Fonts />
      <ClipTrack parts={split(HOOK_CLIPS[id], 0, h.frames)} />
      <Decor />
      <HookTag />
      <DeliveryBadge label={OPLEVERING.label} when={OPLEVERING.wanneer} top={470} center delay={14} />
      <Captions words={h.words} big top={1120} />
    </AbsoluteFill>
  );
};

/** Klein kerstlabel bij de hook: "Kerst aan zee · Vlissingen". */
const HookTag: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: f - 3, fps, config: { damping: 12 } });
  return (
    <div style={{ position: "absolute", top: 340, left: 0, right: 0, display: "flex", justifyContent: "center", transform: `scale(${s}) rotate(${(1 - s) * -8}deg)` }}>
      <div style={{ position: "relative", background: C.red, border: `3px solid ${C.gold}`, borderRadius: 999, padding: "16px 44px 16px 30px", display: "flex", alignItems: "center", gap: 16, boxShadow: "0 12px 30px rgba(0,0,0,.35)" }}>
        <IconSvg icon="tree" size={52} />
        <span style={{ fontFamily: FONT, fontWeight: 800, fontSize: 40, color: "#fff", letterSpacing: 0.5 }}>Kerst aan zee · Vlissingen</span>
        <Star x={-6} y={-4} size={50} phase={2} />
      </div>
    </div>
  );
};

// ---------- Body ----------

export const BodySegment: React.FC<{ id: string }> = ({ id }) => {
  const b = (timing.bodies as Record<string, { frames: number; words: W[]; scenes: number[][] }>)[id];
  const scenes = BODY_SCENES[id];
  if (scenes.length !== b.scenes.length) throw new Error(`scènes ${id}: config ${scenes.length} vs timing ${b.scenes.length}`);
  const fr = b.scenes.map(([s, e], i) => {
    const a = Math.round(s * FPS);
    const z = i === b.scenes.length - 1 ? b.frames : Math.round(e * FPS);
    return [a, z - a];
  });
  const parts = scenes.flatMap((sc, i) => split(sc.clips, fr[i][0], fr[i][1]));
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Fonts />
      <ClipTrack parts={parts} />
      <Decor />
      {scenes.map((sc, i) =>
        sc.callout ? (
          <Sequence key={i} from={fr[i][0]} durationInFrames={fr[i][1]}>
            <CalloutChip {...sc.callout} dur={fr[i][1]} />
            {sc.oplevering ? <DeliveryBadge label={OPLEVERING.label} when={OPLEVERING.wanneer} top={sc.callout.sub ? 590 : 540} delay={22} dur={fr[i][1]} /> : null}
          </Sequence>
        ) : sc.cta ? (
          <Sequence key={i} from={fr[i][0]}>
            <CtaCard id={id} />
          </Sequence>
        ) : null,
      )}
      <Captions words={b.words} />
    </AbsoluteFill>
  );
};

const CtaCard: React.FC<{ id: string }> = ({ id }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const c = CTA[id];
  const s = spring({ frame: f - 8, fps, config: { damping: 14 } });
  const btn = spring({ frame: f - 22, fps, config: { damping: 10 } });
  const bounce = Math.abs(Math.sin(f / 7)) * 14;
  return (
    <div style={{ position: "absolute", top: 360, left: 80, right: 80, transform: `scale(${0.7 + 0.3 * s})`, opacity: s, transformOrigin: "center top" }}>
      <div style={{ background: "rgba(20,48,61,.92)", border: `4px solid ${C.gold}`, borderRadius: 40, padding: "44px 40px 40px", textAlign: "center", fontFamily: FONT, boxShadow: "0 18px 50px rgba(0,0,0,.4)" }}>
        <div style={{ color: C.gold, fontWeight: 700, fontSize: 30, letterSpacing: 4, textTransform: "uppercase" }}>Singelkwartier · Vlissingen</div>
        <div style={{ color: "#fff", fontWeight: 800, fontSize: 58, lineHeight: 1.12, marginTop: 14 }}>{c.title}</div>
        <div style={{ display: "flex", justifyContent: "center", marginTop: 24 }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 14, background: C.gold, borderRadius: 999, padding: "10px 30px 10px 16px", transform: `scale(${spring({ frame: f - 16, fps, config: { damping: 12 } })})` }}>
            <IconSvg icon="calendar" size={44} color={C.navyDeep} />
            <span style={{ color: C.navyDeep, fontWeight: 800, fontSize: 38 }}>{OPLEVERING.label}: {OPLEVERING.wanneer}</span>
          </div>
        </div>
        <div style={{ display: "inline-flex", alignItems: "center", gap: 18, marginTop: 26, background: C.red, border: `3px solid ${C.gold}`, borderRadius: 999, padding: "20px 44px", transform: `scale(${btn})` }}>
          <span style={{ color: "#fff", fontWeight: 800, fontSize: 42 }}>{c.button}</span>
          <svg width={40} height={40} viewBox="0 0 40 40" style={{ transform: `translateY(${bounce / 2}px)` }}>
            <path d="M20 6v26M8 22l12 12 12-12" stroke="#fff" strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
        <div style={{ color: C.cream, fontWeight: 600, fontSize: 30, marginTop: 24 }}>{c.sub}</div>
      </div>
      <div style={{ position: "absolute", top: -50, left: -40 }}><Bow size={110} /></div>
      <Star x={900} y={8} size={64} phase={0.5} />
      <Star x={30} y={420} size={44} phase={2.2} color="#fff" />
    </div>
  );
};

// ---------- Volledige video (voor studio/preview; definitieve audio wordt in ffmpeg gemixt) ----------

export const FullVideo: React.FC<{ body: string; hook: string }> = ({ body, hook }) => {
  const h = (timing.hooks as Record<string, { frames: number }>)[hook];
  const b = (timing.bodies as Record<string, { frames: number }>)[body];
  const total = h.frames + b.frames;
  const f = useCurrentFrame();
  const fade = interpolate(f, [total - 30, total], [1, 0], { extrapolateLeft: "clamp" });
  return (
    <AbsoluteFill>
      <Sequence durationInFrames={h.frames}><HookSegment id={hook} /></Sequence>
      <Sequence from={h.frames}><BodySegment id={body} /></Sequence>
      <Audio src={staticFile(`vo/${hook}-hook.mp3`)} />
      <Sequence from={h.frames}><Audio src={staticFile(`vo/${body}-body.mp3`)} /></Sequence>
      <Audio src={staticFile("muziek/kerst-uplifting.mp3")} volume={0.12 * fade} />
    </AbsoluteFill>
  );
};
