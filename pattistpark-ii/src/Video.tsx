// Segmenten: Hook (per body/hook) en Body (body + CTA, één keer per body). Geen audio: scripts/render.py
// plakt hook + body met ffmpeg aan elkaar en mixt voice-over (eleven_v4) en kerstmuziek (music_v1).
// Alleen harde cuts tussen shots; footage altijd full-bleed (cover, geen balken of padding).
import React, { useEffect, useState } from "react";
import {
  AbsoluteFill, continueRender, delayRender, Easing, interpolate, OffthreadVideo, Sequence, spring,
  staticFile, useCurrentFrame, useVideoConfig,
} from "remotion";
import { C, FONT } from "./brand";
import { Callout } from "./config";
import { IconSvg, Lights, Snow, Sparkle } from "./decor";
import { bodySegment, hookSegment, Segment, Word } from "./timeline";

// Lokale fonts (public/fonts), geen Google Fonts tijdens het renderen.
const useFonts = () => {
  const [handle] = useState(() => delayRender("fonts"));
  useEffect(() => {
    const weights = [400, 500, 600, 700, 800];
    Promise.all(
      weights.map((w) => new FontFace(FONT, `url(${staticFile(`fonts/Poppins-${w}.ttf`)})`, { weight: String(w) }).load()),
    ).then((faces) => {
      faces.forEach((f) => document.fonts.add(f));
      continueRender(handle);
    });
  }, [handle]);
};

const Footage: React.FC<{ seg: Segment }> = ({ seg }) => {
  const { fps } = useVideoConfig();
  return (
    <>
      {seg.shots.map((s, i) => {
        const from = Math.round(s.from * fps);
        const to = i + 1 < seg.shots.length ? Math.round(seg.shots[i + 1].from * fps) : seg.frames;
        return (
          <Sequence key={i} from={from} durationInFrames={to - from} premountFor={fps}>
            <OffthreadVideo
              src={staticFile(`clips/${s.clip}.mp4`)}
              muted
              startFrom={Math.round(s.offset * fps)}
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
            />
          </Sequence>
        );
      })}
    </>
  );
};

// Lichte verloopjes boven en onder voor leesbaarheid (geen ondoorzichtige vlakken).
const Shade: React.FC = () => (
  <AbsoluteFill>
    <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 360, background: "linear-gradient(rgba(27,23,20,0.55), rgba(27,23,20,0))" }} />
    <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: 760, background: "linear-gradient(rgba(27,23,20,0), rgba(27,23,20,0.5))" }} />
  </AbsoluteFill>
);

// Woordmerk zoals op de projectsite: "Pattistpark II" + "TERNEUZEN".
const Wordmark: React.FC = () => (
  <div style={{ position: "absolute", top: 118, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
    <div style={{ display: "flex", alignItems: "center", gap: 18, background: "rgba(251,248,244,0.94)", borderRadius: 999, padding: "14px 34px 14px 26px", boxShadow: "0 8px 24px rgba(0,0,0,0.18)" }}>
      <Sparkle size={30} color={C.gold} />
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", lineHeight: 1 }}>
        <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 38, color: C.dark, letterSpacing: -0.5 }}>Pattistpark II</div>
        <div style={{ fontFamily: FONT, fontWeight: 500, fontSize: 15, color: C.brown, letterSpacing: 5, marginTop: 6 }}>TERNEUZEN</div>
      </div>
    </div>
  </div>
);

// Ondertitels per woordgroep; het gesproken woord licht op in goud. Geen achtergrondvlak.
const groups = (words: Word[]) => {
  const out: Word[][] = [];
  let cur: Word[] = [];
  for (const w of words) {
    cur.push(w);
    const len = cur.map((x) => x.w).join(" ").length;
    if (/[.,?!:]$/.test(w.w) || cur.length >= 4 || len > 20) {
      out.push(cur);
      cur = [];
    }
  }
  if (cur.length) out.push(cur);
  return out;
};

const Captions: React.FC<{ words: Word[]; y: number; size?: number; hideAfter?: number }> = ({ words, y, size = 66, hideAfter }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  if (hideAfter !== undefined && t >= hideAfter) return null;
  const gs = groups(words);
  const idx = gs.findIndex((g, i) => t >= g[0].s - 0.05 && (i + 1 >= gs.length ? t <= g[g.length - 1].e + 0.6 : t < gs[i + 1][0].s - 0.05));
  if (idx < 0) return null;
  const g = gs[idx];
  const pop = spring({ frame: frame - Math.round((g[0].s - 0.05) * fps), fps, config: { damping: 14, stiffness: 220 } });
  return (
    <div style={{ position: "absolute", top: y, left: 70, right: 70, textAlign: "center", transform: `scale(${0.9 + 0.1 * pop})` }}>
      <span style={{ fontFamily: FONT, fontWeight: 800, fontSize: size, lineHeight: 1.18, color: C.white, textShadow: "0 3px 14px rgba(0,0,0,0.75), 0 0 3px rgba(0,0,0,0.6)" }}>
        {g.map((w, i) => (
          <span key={i} style={{ color: t >= w.s && t <= w.e + 0.15 ? "#f5c35c" : C.white }}>
            {w.w.replace(/[.,]$/, "")}{i < g.length - 1 ? " " : ""}
          </span>
        ))}
      </span>
    </div>
  );
};

// Kleine feitelijke callout (chip) met icoon, linksboven onder het woordmerk.
const Chip: React.FC<{ c: NonNullable<Callout>; start: number; end: number }> = ({ c, start, end }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const f0 = Math.round(start * fps);
  const f1 = Math.round(end * fps);
  if (frame < f0 || frame >= f1) return null;
  const inn = spring({ frame: frame - f0, fps, config: { damping: 13, stiffness: 160 } });
  return (
    <div style={{ position: "absolute", top: 330, left: 60, transform: `translateX(${(1 - inn) * -80}px)`, opacity: inn }}>
      <div style={{ display: "flex", alignItems: "center", gap: 18, background: C.dark, color: C.cream, borderRadius: 22, padding: "16px 30px 16px 18px", boxShadow: "0 10px 26px rgba(0,0,0,0.3)", border: `2px solid ${C.gold}` }}>
        <div style={{ width: 58, height: 58, borderRadius: 16, background: C.gold, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <IconSvg icon={c.icon} size={36} color={C.dark} />
        </div>
        <span style={{ fontFamily: FONT, fontWeight: 600, fontSize: 36, maxWidth: 720 }}>{c.text}</span>
      </div>
    </div>
  );
};

// Kerstbanner (revisie: chiquer): donker glas met gouden haarlijnen en een klein gouden ornament.
const Festive: React.FC<{ text: string; start: number; end: number }> = ({ text, start, end }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const f0 = Math.round(start * fps);
  if (frame < f0 || frame >= Math.round(end * fps)) return null;
  const inn = spring({ frame: frame - f0, fps, config: { damping: 20, stiffness: 90 } });
  const line = interpolate(frame - f0, [6, 26], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const glint = 0.6 + 0.4 * Math.sin(((frame - f0) / fps) * 2.4) ** 2;
  return (
    <div style={{ position: "absolute", top: 470, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: inn, transform: `translateY(${(1 - inn) * 18}px)` }}>
      <div style={{ position: "relative", background: "rgba(27,23,20,0.62)", borderRadius: 6, padding: "26px 64px 24px", border: `1px solid rgba(217,205,191,0.7)`, boxShadow: "0 14px 34px rgba(0,0,0,0.28)", textAlign: "center" }}>
        <div style={{ position: "absolute", top: -17, left: "50%", transform: "translateX(-50%)" }}><Sparkle size={34} color="#e9d3a6" opacity={glint} /></div>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 16 }}>
          <div style={{ width: 70 * line, height: 1.5, background: C.gold }} />
          <span style={{ fontFamily: FONT, fontWeight: 500, fontSize: 22, color: C.goldLight, letterSpacing: 7 }}>PATTISTPARK II WENST U</span>
          <div style={{ width: 70 * line, height: 1.5, background: C.gold }} />
        </div>
        <div style={{ fontFamily: FONT, fontWeight: 600, fontSize: 56, color: C.paper, letterSpacing: 1, marginTop: 6 }}>{text}</div>
      </div>
    </div>
  );
};

// CTA-kaart (revisie): open dag zonder aanmelding; knop = brochure & prijslijst; optanten: preview op vrijdag.
// Ca. 30% van het beeld, footage blijft erboven zichtbaar.
const CtaCard: React.FC<{ start: number }> = ({ start }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const f0 = Math.round(start * fps);
  if (frame < f0) return null;
  const inn = spring({ frame: frame - f0, fps, config: { damping: 18, stiffness: 120 } });
  const pulse = 1 + 0.025 * Math.sin(((frame - f0) / fps) * 4);
  const arrow = interpolate(((frame - f0) / fps) % 1, [0, 0.5, 1], [0, 8, 0], { easing: Easing.inOut(Easing.ease) });
  const small = { fontFamily: FONT, color: C.goldLight } as const;
  return (
    <div style={{ position: "absolute", left: 64, right: 64, top: 930, transform: `translateY(${(1 - inn) * 90}px)`, opacity: inn }}>
      <div style={{ background: "rgba(27,23,20,0.9)", borderRadius: 28, padding: "40px 40px 34px", border: `1.5px solid ${C.gold}`, boxShadow: "0 16px 40px rgba(0,0,0,0.35)", textAlign: "center", position: "relative" }}>
        <div style={{ position: "absolute", top: -24, left: "50%", transform: "translateX(-50%)", background: C.dark, color: "#e9d3a6", fontFamily: FONT, fontWeight: 600, fontSize: 22, borderRadius: 999, padding: "10px 28px", letterSpacing: 6, whiteSpace: "nowrap", border: `1.5px solid ${C.gold}`, display: "flex", alignItems: "center", gap: 12 }}>
          <Sparkle size={18} color="#e9d3a6" /> KERSTUITNODIGING <Sparkle size={18} color="#e9d3a6" />
        </div>
        <div style={{ ...small, fontWeight: 500, fontSize: 26, letterSpacing: 3 }}>OPEN DAG · VOLLEDIG INGERICHTE MODELWONING</div>
        <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 62, color: C.paper, lineHeight: 1.1, marginTop: 12 }}>Za 9 januari</div>
        <div style={{ fontFamily: FONT, fontWeight: 600, fontSize: 42, color: C.cream, marginTop: 2 }}>11.00 – 15.00 uur · in het gebouw</div>
        <div style={{ display: "inline-flex", alignItems: "center", gap: 12, marginTop: 18, border: `1.5px solid ${C.gold}`, borderRadius: 999, padding: "10px 26px" }}>
          <svg width="30" height="30" viewBox="0 0 24 24"><path d="M5 12.5 L10 17 L19 7" stroke="#e9d3a6" strokeWidth={2.6} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
          <span style={{ fontFamily: FONT, fontWeight: 600, fontSize: 32, color: "#e9d3a6" }}>Vrij binnenlopen · aanmelden niet nodig</span>
        </div>
        <div style={{ display: "inline-flex", alignItems: "center", gap: 16, marginTop: 26, background: C.cream, color: C.dark, borderRadius: 18, padding: "18px 40px", fontFamily: FONT, fontWeight: 700, fontSize: 38, transform: `scale(${pulse})` }}>
          Brochure & prijslijst
          <svg width="30" height="30" viewBox="0 0 24 24" style={{ transform: `translateY(${arrow}px)` }}>
            <path d="M12 3 V19 M5 12 L12 19 L19 12" stroke={C.dark} strokeWidth={3} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
        <div style={{ ...small, fontWeight: 400, fontSize: 27, marginTop: 14 }}>met alle nog beschikbare appartementen</div>
        <div style={{ height: 1, background: "rgba(175,153,130,0.6)", margin: "20px 40px 16px" }} />
        <div style={{ fontFamily: FONT, fontWeight: 500, fontSize: 29, color: C.cream }}>
          Optant? Meld u aan voor de <span style={{ color: "#e9d3a6", fontWeight: 700 }}>exclusieve preview op vrijdag</span>
        </div>
      </div>
    </div>
  );
};

const Frame: React.FC<{ seg: Segment; t0: number }> = ({ seg, t0 }) => {
  useFonts();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const cta = seg.sentences.find((s) => s.cta);
  const inCta = !!cta && frame / fps >= cta.from;
  return (
    <AbsoluteFill style={{ backgroundColor: C.dark }}>
      <Footage seg={seg} />
      <Shade />
      <Snow t0={t0} />
      <Lights t0={t0} />
      <Wordmark />
      {seg.sentences.map((s, i) => (
        <React.Fragment key={i}>
          {s.callout && <Chip c={s.callout} start={s.from + 0.25} end={s.to} />}
          {s.festive && <Festive text={s.festive} start={s.from + 0.1} end={Math.min(s.to, s.from + 3.2)} />}
        </React.Fragment>
      ))}
      {cta && <CtaCard start={cta.from + 0.2} />}
      <Captions words={seg.words} y={inCta ? 1650 : 1330} size={inCta ? 50 : 66} />
    </AbsoluteFill>
  );
};

export const HookVideo: React.FC<{ body: number; hook: number }> = ({ body, hook }) => {
  const { fps } = useVideoConfig();
  return <Frame seg={hookSegment(body, hook, fps)} t0={0} />;
};

export const BodyVideo: React.FC<{ body: number }> = ({ body }) => {
  const { fps } = useVideoConfig();
  return <Frame seg={bodySegment(body, fps)} t0={37} />;
};
