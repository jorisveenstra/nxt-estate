import React from "react";
import { AbsoluteFill, Audio, Img, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { colors, fonts } from "./brand";
import clipLengths from "./clips.json";
import { HOOK_ACCENT, HOOK_CLIPS, SCENE_CLIPS } from "./config";
import { Arrow } from "./icons";
import { HookScene, SCENES } from "./scenes";
import { clamp, getTiming, norm, Scene, usePop, useOut, wordTime } from "./ui";

export type VideoProps = { hook: number };
export const TAIL = 2.0;
type Segment = { clip: string; from: number; to: number };

// Harde knippen: elke clip begint precies op een zinsbegin of trefwoord, zonder overgangseffect
const buildSegments = (hook: number, scenes: Scene[], end: number): Segment[] => {
  const segs: Segment[] = [];
  scenes.forEach((sc, i) => {
    const sceneEnd = i + 1 < scenes.length ? scenes[i + 1].start : end;
    const list = sc.id === "hook" ? HOOK_CLIPS[hook] : SCENE_CLIPS[sc.id];
    list.forEach(([clip, word], k) => {
      const from = k === 0 ? (i === 0 ? 0 : sc.start) : wordTime(sc, word!);
      const next = list[k + 1];
      segs.push({ clip, from, to: next ? wordTime(sc, next[1]!) : sceneEnd });
    });
  });
  return segs;
};

// Volledig beeldvullende 1080x1920 clip; alleen de camerabeweging uit de clip zelf
const ClipSegment: React.FC<{ seg: Segment; durationInFrames: number }> = ({ seg, durationInFrames }) => {
  const { fps } = useVideoConfig();
  const len = (clipLengths as Record<string, number>)[seg.clip] - 0.1;
  const rate = Math.min(1, len / (durationInFrames / fps));
  return (
    <AbsoluteFill>
      <OffthreadVideo src={staticFile(`clips/${seg.clip}.mp4`)} muted playbackRate={rate} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
    </AbsoluteFill>
  );
};

// Ondertitels: korte woordgroepen in FF Mark Pro, het gesproken woord op een magenta markering
const Captions: React.FC<{ scenes: Scene[]; accent: string[] }> = ({ scenes, accent }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const words = scenes.filter((s) => s.id !== "cta").flatMap((s) => s.words);
  const chunks: (typeof words)[] = [];
  let cur: typeof words = [];
  words.forEach((w) => {
    cur.push(w);
    const len = cur.map((c) => c.t).join(" ").length;
    if (/[.,?!]$/.test(w.t) || cur.length >= 4 || len > 22) {
      chunks.push(cur);
      cur = [];
    }
  });
  if (cur.length) chunks.push(cur);
  const idx = chunks.findIndex((c, i) => t >= c[0].s - 0.05 && (i + 1 >= chunks.length || t < chunks[i + 1][0].s - 0.05));
  const chunk = idx >= 0 ? chunks[idx] : null;
  if (!chunk || t > chunk[chunk.length - 1].e + 0.5) return null;
  const pop = interpolate((t - chunk[0].s) * fps, [0, 4], [0.88, 1], clamp);
  const acc = accent.map(norm);
  return (
    <AbsoluteFill style={{ justifyContent: "flex-start", alignItems: "center", paddingTop: 1300 }}>
      <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", columnGap: 10, rowGap: 6, maxWidth: 960, transform: `scale(${pop})`, fontFamily: fonts.sans, fontWeight: 700, fontSize: 60, lineHeight: 1.18, textAlign: "center" }}>
        {chunk.map((w, i) => {
          const active = t >= w.s - 0.03 && t < (chunk[i + 1]?.s ?? w.e + 0.5);
          const isAcc = acc.includes(norm(w.t));
          return (
            <span key={i} style={{
              color: active ? colors.white : isAcc ? colors.sky : colors.white,
              background: active ? colors.magenta : "transparent", padding: "0 12px", borderRadius: 10,
              textShadow: active ? "none" : "0 3px 14px rgba(0,0,0,0.8), 0 1px 3px rgba(0,0,0,0.9)",
            }}>{w.t}</span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

const Cta: React.FC<{ scene: Scene; end: number }> = ({ scene, end }) => {
  const { fps } = useVideoConfig();
  const F = (s: number) => Math.round(s * fps);
  const a = F(scene.start);
  const logo = usePop(a + 2);
  const klik = F(wordTime(scene, "Klik"));
  const btn = usePop(klik);
  const frame = useCurrentFrame();
  const pulse = 1 + 0.03 * Math.sin(Math.max(0, frame - klik - 10) / 5);
  const o = useOut(F(end) + 100);
  return (
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 300, opacity: 1 - o }}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 34 }}>
        <Img src={staticFile("logo/urbanparks-wit.png")} style={{ width: 600, opacity: logo, transform: `translateY(${(1 - logo) * 40}px)`, filter: "drop-shadow(0 4px 18px rgba(0,0,0,0.45))" }} />
        <div style={{ fontFamily: fonts.head, fontWeight: 700, fontSize: 64, lineHeight: 1.05, color: colors.white, textAlign: "center", maxWidth: 900, opacity: logo, textShadow: "0 4px 24px rgba(0,0,0,0.55)" }}>
          Wil jij als eerste weten wanneer de verkoop start?
        </div>
        <div style={{ transform: `scale(${btn * pulse})`, display: "flex", alignItems: "center", gap: 18, padding: "28px 48px", borderRadius: 999, background: colors.magenta, color: colors.white, fontFamily: fonts.sans, fontWeight: 700, fontSize: 44, boxShadow: "0 14px 40px rgba(20,10,30,0.4)" }}>
          Schrijf je in voor de nieuwsbrief <Arrow size={46} />
        </div>
        <div style={{ opacity: btn, fontFamily: fonts.sans, fontWeight: 500, fontSize: 36, color: colors.white, textShadow: "0 2px 12px rgba(0,0,0,0.7)" }}>urbanparks.nl · VanWonen</div>
      </div>
    </AbsoluteFill>
  );
};

export const getDuration = (hook: number, fps: number) => Math.ceil((getTiming(hook).end + TAIL) * fps);

export const UrbanParksVideo: React.FC<VideoProps> = ({ hook }) => {
  const { fps } = useVideoConfig();
  const frame = useCurrentFrame();
  const timing = getTiming(hook);
  const end = timing.end + TAIL;
  const F = (s: number) => Math.round(s * fps);
  const segs = buildSegments(hook, timing.scenes, end);
  const cta = timing.scenes.find((s) => s.id === "cta")!;
  const inCta = frame >= F(cta.start);
  return (
    <AbsoluteFill style={{ backgroundColor: colors.ink }}>
      {segs.map((seg, i) => (
        <Sequence key={i} from={F(seg.from)} durationInFrames={Math.max(1, F(seg.to) - F(seg.from))}>
          <ClipSegment seg={seg} durationInFrames={Math.max(1, F(seg.to) - F(seg.from))} />
        </Sequence>
      ))}

      {/* Zachte verlopen boven/onder voor leesbaarheid (geen panelen; beeld blijft volledig zichtbaar) */}
      <AbsoluteFill style={{ background: `linear-gradient(180deg, rgba(20,10,25,0.45) 0%, rgba(20,10,25,0) 30%, rgba(20,10,25,0) 58%, rgba(20,10,25,${inCta ? 0.7 : 0.5}) 100%)` }} />

      {/* Klein projectlogo */}
      {!inCta && (
        <div style={{ position: "absolute", top: 80, left: 56, filter: "drop-shadow(0 2px 8px rgba(0,0,0,0.45))" }}>
          <Img src={staticFile("logo/urbanparks-wit.png")} style={{ width: 300 }} />
        </div>
      )}

      {timing.scenes.map((sc, i) => {
        const next = timing.scenes[i + 1]?.start ?? end;
        if (sc.id === "cta") return null;
        return (
          <Sequence key={sc.id} from={0} durationInFrames={F(next) + 1} layout="none">
            {sc.id === "hook" ? <HookScene scene={sc} outAt={next} hook={hook} /> : React.createElement(SCENES[sc.id], { scene: sc, outAt: next })}
          </Sequence>
        );
      })}

      <Captions scenes={timing.scenes} accent={HOOK_ACCENT[hook]} />
      {inCta && <Cta scene={cta} end={end} />}
      <Audio src={staticFile(`vo/b1h${hook}.wav`)} />
    </AbsoluteFill>
  );
};

