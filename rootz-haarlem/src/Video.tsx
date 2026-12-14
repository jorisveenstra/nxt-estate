import React from "react";
import { AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { C, FPS, body, heading } from "./brand";
import { BODY_SHOTS, HOOK_SHOTS, OVERRIDES, Shot } from "./config";
import timing from "./timing.json";
import { Accent } from "./scenes";

type Cap = { t0: number; t1: number; text: string };
type Seg = { id: string; t0: number; t1: number; text: string; captions: Cap[] };

// Harde cuts: elke shot is een eigen Sequence, beeldvullend (cover), geen overgangen.
const buildShots = (hook: number, segs: Seg[], total: number) => {
  const out: { clip: string; from: number; len: number; start: number }[] = [];
  segs.forEach((s, i) => {
    const a = i === 0 ? 0 : s.t0;
    const b = i + 1 < segs.length ? segs[i + 1].t0 : total;
    const shots: Shot[] = s.id === "hook" ? HOOK_SHOTS[hook] : OVERRIDES[hook]?.[s.id] ?? BODY_SHOTS[s.id];
    const fixed = shots.filter((x) => x[2] !== undefined).reduce((n, x) => n + (x[2] as number), 0);
    const free = shots.filter((x) => x[2] === undefined).length;
    let t = a;
    shots.forEach(([clip, start, max], k) => {
      const len = k === shots.length - 1 ? b - t : max ?? (b - a - fixed) / free;
      out.push({ clip, from: Math.round(t * FPS), len: Math.round((t + len) * FPS) - Math.round(t * FPS), start });
      t += len;
    });
  });
  return out;
};

const Captions: React.FC<{ segs: Seg[] }> = ({ segs }) => {
  const f = useCurrentFrame(); const t = f / FPS;
  const caps = segs.flatMap((s) => s.captions);
  const c = caps.find((x, i) => t >= x.t0 && t < (caps[i + 1]?.t0 ?? x.t1 + 0.4));
  if (!c) return null;
  const local = f - c.t0 * FPS;
  const pop = spring({ frame: local, fps: FPS, config: { damping: 14, mass: 0.5 } });
  const isCta = segs.find((s) => s.id === "cta" && t >= s.t0);
  return (
    <div style={{ position: "absolute", left: 70, right: 70, top: isCta ? 1080 : 1290, textAlign: "center" }}>
      <span style={{ fontFamily: heading, fontWeight: 700, fontSize: 70, lineHeight: 1.15, color: C.white,
        textShadow: "0 3px 14px rgba(10,31,23,.85), 0 0 3px rgba(10,31,23,.9)", display: "inline-block",
        transform: `scale(${0.9 + 0.1 * pop})` }}>{c.text}</span>
    </div>
  );
};

export const BreezeAd: React.FC<{ hook: number }> = ({ hook }) => {
  const d = (timing as any)[`hook${hook}`] as { total: number; segments: Seg[] };
  const { durationInFrames } = useVideoConfig();
  const f = useCurrentFrame();
  const shots = buildShots(hook, d.segments, durationInFrames / FPS);
  return (
    <AbsoluteFill style={{ backgroundColor: C.deep }}>
      {shots.map((s, i) => (
        <Sequence key={i} from={s.from} durationInFrames={s.len}>
          <OffthreadVideo src={staticFile(`clips/${s.clip}.mp4`)} startFrom={Math.round(s.start * FPS)} muted
            style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        </Sequence>
      ))}
      {/* subtiele leesbaarheidsverloop onder/boven, geen balken */}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(10,31,23,.45) 0%, rgba(10,31,23,0) 16%, rgba(10,31,23,0) 58%, rgba(10,31,23,.55) 100%)" }} />
      {/* klein logo + voortgangslijn in lichtgroen */}
      <Img src={staticFile("logo/rootz-logo-lichtgroen.png")} style={{ position: "absolute", top: 92, left: 70, width: 250 }} />
      <div style={{ position: "absolute", top: 70, left: 70, height: 6, borderRadius: 3, background: C.mint,
        width: interpolate(f, [0, durationInFrames], [0, 940]) }} />
      {d.segments.map((s, i) => {
        const from = Math.round((i === 0 ? 0 : s.t0) * FPS);
        const to = i + 1 < d.segments.length ? Math.round(d.segments[i + 1].t0 * FPS) : durationInFrames;
        return (
          <Sequence key={s.id} from={from} durationInFrames={to - from}>
            <Accent id={s.id} hook={hook} dur={to - from} />
          </Sequence>
        );
      })}
      <Captions segs={d.segments} />
      <Audio src={staticFile(`vo/hook${hook}.wav`)} />
    </AbsoluteFill>
  );
};
