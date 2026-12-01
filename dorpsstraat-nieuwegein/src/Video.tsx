import React from "react";
import { AbsoluteFill, OffthreadVideo, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { colors, fontCss, fonts, FPS } from "./brand";
import { BODIES, Clip, HOOKS, INTERIEUR } from "./config";
import { AccentView, HookLabel, Tag, Wordmark } from "./graphics";
import timing from "./timing.json";

type Woord = [number, number, string];
const CLIP_LEN = 8; // seconden per Veo-clip

// Volledig beeldvullende clip (native 1080x1920), harde cuts: geen overgangen.
const Shot: React.FC<{ clip: Clip; from: number; dur: number }> = ({ clip, from, dur }) => {
  const start = Math.max(0, Math.min(from, CLIP_LEN - dur / FPS - 0.05));
  return (
    <AbsoluteFill>
      <OffthreadVideo muted src={staticFile(`clips/${clip}.mp4`)} startFrom={Math.round(start * FPS)}
        style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      {INTERIEUR.includes(clip) ? <Disclaimer tekst="Sfeerimpressie (AI)" /> : <Disclaimer tekst="Impressie" />}
    </AbsoluteFill>
  );
};

const Disclaimer: React.FC<{ tekst: string }> = ({ tekst }) => (
  <div style={{ position: "absolute", bottom: 60, right: 40, fontFamily: fonts.sans, fontWeight: 500, fontSize: 22, color: "rgba(255,255,255,0.85)", textShadow: "0 1px 6px rgba(0,0,0,0.6)" }}>{tekst}</div>
);

// Leesbaarheid: zachte verloop boven en onder, geen dekkende blokken
const Shade: React.FC = () => (
  <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(20,12,6,0.45) 0%, rgba(20,12,6,0) 22%, rgba(20,12,6,0) 52%, rgba(20,12,6,0.5) 100%)" }} />
);

// Ondertitels per woord: korte groepjes, actief woord in perzik
const Captions: React.FC<{ woorden: Woord[] }> = ({ woorden }) => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const groepen: Woord[][] = [];
  let g: Woord[] = [];
  woorden.forEach((w, i) => {
    g.push(w);
    const eind = /[.,?!:]$/.test(w[2]) || g.length >= 4 || i === woorden.length - 1;
    if (eind) { groepen.push(g); g = []; }
  });
  const huidig = groepen.find((gr, i) => t >= gr[0][0] - 0.05 && (i === groepen.length - 1 ? t <= gr[gr.length - 1][1] + 0.6 : t < groepen[i + 1][0][0] - 0.05));
  if (!huidig) return null;
  return (
    <div style={{ position: "absolute", left: 70, right: 70, top: 1170, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "0 18px" }}>
      {huidig.map((w, i) => {
        const actief = t >= w[0] - 0.03;
        return (
          <span key={i} style={{ fontFamily: fonts.sans, fontWeight: 800, fontSize: 70, lineHeight: 1.2,
            color: actief ? colors.peach : colors.white, WebkitTextStroke: "2px rgba(30,18,8,0.65)",
            textShadow: "0 4px 18px rgba(0,0,0,0.7)", paintOrder: "stroke fill" }}>{w[2]}</span>
        );
      })}
    </div>
  );
};

const Frame: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <AbsoluteFill style={{ backgroundColor: colors.espresso }}>
    <style>{fontCss}</style>
    {children}
  </AbsoluteFill>
);

export const HookVideo: React.FC<{ body: number; hook: number }> = ({ body, hook }) => {
  const k = `b${body}h${hook}` as keyof typeof timing.hooks;
  const h = timing.hooks[k];
  const { durationInFrames } = useVideoConfig();
  const cfg = HOOKS[String(body)][hook - 1];
  return (
    <Frame>
      <Shot clip={cfg.clip} from={0} dur={durationInFrames} />
      <Shade />
      <Wordmark />
      <HookLabel tekst={cfg.label} />
      <Captions woorden={h.woorden as Woord[]} />
    </Frame>
  );
};

export const BodyVideo: React.FC<{ body: number }> = ({ body }) => {
  const b = timing.bodies[String(body) as keyof typeof timing.bodies];
  const { durationInFrames } = useVideoConfig();
  const scenes = BODIES[String(body)].scenes;
  const starts = b.zinnen.map((z, i) => (i === 0 ? 0 : Math.round(z.start * FPS) - 2));
  const woorden = b.zinnen.flatMap((z) => z.woorden) as Woord[];
  return (
    <Frame>
      {scenes.map((s, i) => {
        const from = starts[i];
        const to = i + 1 < scenes.length ? starts[i + 1] : durationInFrames;
        const n = s.clips.length;
        const part = Math.ceil((to - from) / n);
        return (
          <Sequence key={i} from={from} durationInFrames={to - from} name={`zin ${i + 1}`}>
            {s.clips.map(([c, off], j) => (
              <Sequence key={j} from={j * part} durationInFrames={Math.min(part, to - from - j * part)}>
                <Shot clip={c} from={off} dur={Math.min(part, to - from - j * part)} />
              </Sequence>
            ))}
            <Shade />
            {s.accent ? <AccentView a={s.accent} /> : null}
          </Sequence>
        );
      })}
      <Wordmark />
      <Tag tekst={BODIES[String(body)].tag} />
      <Captions woorden={woorden} />
    </Frame>
  );
};
