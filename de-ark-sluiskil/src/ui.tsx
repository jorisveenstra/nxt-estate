import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, random, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { colors, fonts } from "./brand";
import timingData from "./timing.json";

export type Word = { t: string; s: number; e: number };
export type Scene = { id: string; start: number; end: number; words: Word[] };
export type Timing = { scenes: Scene[]; end: number };

const TIMING = timingData as Record<string, Timing>;
export const getTiming = (body: number, hook: number): Timing => TIMING[`b${body}h${hook}`];

export const norm = (w: string) =>
  w
    .toLowerCase()
    .replace(/[.,?!:;"'*]/g, "")
    .trim();

export const wordTime = (scene: Scene, word: string): number => {
  const w = scene.words.find((x) => norm(x.t).startsWith(norm(word)));
  if (!w) throw new Error(`Woord "${word}" niet gevonden in scène ${scene.id}`);
  return w.s;
};

const clampOpts = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// ---------- Kerst: sneeuw ----------
export const Snow: React.FC<{ count?: number; seed?: string }> = ({ count = 110, seed = "sneeuw" }) => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const t = frame / fps;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {Array.from({ length: count }, (_, i) => {
        const r = (k: string) => random(`${seed}-${i}-${k}`);
        const size = 5 + r("s") * 12;
        const speed = 70 + size * 9 + r("v") * 40; // px/s, grotere vlokken vallen sneller (dichterbij)
        const y = ((r("y") * (height + 100) + t * speed) % (height + 100)) - 50;
        const sway = Math.sin(t * (0.6 + r("f")) + r("p") * 6.28) * (14 + r("a") * 26);
        const x = r("x") * width + sway;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x,
              top: y,
              width: size,
              height: size,
              borderRadius: "50%",
              background: "rgba(255,255,255,0.92)",
              opacity: 0.55 + r("o") * 0.4,
              filter: size > 11 ? "blur(1.5px)" : undefined,
              boxShadow: "0 0 6px rgba(255,255,255,0.6)",
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

// ---------- Kerst: lichtslinger langs de bovenrand ----------
const BULBS = [colors.gold, colors.berry, colors.cream, colors.sage, colors.bronze];
export const Garland: React.FC = () => {
  const frame = useCurrentFrame();
  const { width } = useVideoConfig();
  const n = 13;
  const sag = 58;
  const pts = Array.from({ length: n }, (_, i) => {
    const x = -20 + (i / (n - 1)) * (width + 40);
    const local = ((x + 20) % ((width + 40) / 3)) / ((width + 40) / 3);
    const y = 18 + Math.sin(local * Math.PI) * sag;
    return { x, y };
  });
  const seg = (width + 40) / 3;
  const path = [0, 1, 2].map((k) => `M ${-20 + k * seg} 18 Q ${-20 + k * seg + seg / 2} ${18 + sag * 2} ${-20 + (k + 1) * seg} 18`).join(" ");
  return (
    <svg width={width} height={150} style={{ position: "absolute", top: 0, left: 0 }}>
      <path d={path} stroke="#1f3a2a" strokeWidth={5} fill="none" opacity={0.9} />
      {pts.map((p, i) => {
        const tw = 0.55 + 0.45 * Math.abs(Math.sin(frame / 9 + i * 1.7));
        const c = BULBS[i % BULBS.length];
        return (
          <g key={i} transform={`translate(${p.x} ${p.y})`}>
            <rect x={-6} y={-2} width={12} height={9} rx={2} fill="#3a3a3a" />
            <ellipse cx={0} cy={20} rx={11} ry={16} fill={c} opacity={tw} />
            <ellipse cx={0} cy={20} rx={26} ry={30} fill={c} opacity={tw * 0.28} />
            <ellipse cx={-3} cy={14} rx={3} ry={5} fill="#fff" opacity={0.7} />
          </g>
        );
      })}
    </svg>
  );
};

// ---------- Iconen ----------
type IconName = "tree" | "star" | "bauble" | "snowflake" | "pin" | "euro" | "calendar" | "sun" | "key" | "home" | "car" | "gift" | "check" | "heart";
export const Icon: React.FC<{ name: IconName; size?: number; color?: string }> = ({ name, size = 56, color = colors.bronze }) => {
  const s = { width: size, height: size };
  const st = { stroke: color, strokeWidth: 5, fill: "none", strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  switch (name) {
    case "tree":
      return (
        <svg viewBox="0 0 64 64" style={s}>
          <path d="M32 6 L46 26 H38 L50 42 H40 L54 56 H10 L24 42 H14 L26 26 H18 Z" fill={colors.sage} />
          <rect x="28" y="56" width="8" height="6" fill={colors.bronzeDark} />
          <circle cx="26" cy="38" r="3" fill={colors.berry} />
          <circle cx="38" cy="47" r="3" fill={colors.gold} />
          <circle cx="33" cy="27" r="2.6" fill={colors.gold} />
          <path d="M32 0 l2.4 5 5.4.6-4 3.7 1.1 5.4-4.9-2.8-4.9 2.8 1.1-5.4-4-3.7 5.4-.6z" fill={colors.gold} />
        </svg>
      );
    case "star":
      return (
        <svg viewBox="0 0 64 64" style={s}>
          <path d="M32 4 l8 18 19 2-14 13 4 19-17-10-17 10 4-19L5 24l19-2z" fill={color} />
        </svg>
      );
    case "bauble":
      return (
        <svg viewBox="0 0 64 64" style={s}>
          <rect x="26" y="4" width="12" height="9" rx="2" fill={colors.gold} />
          <circle cx="32" cy="38" r="22" fill={color} />
          <path d="M12 34 Q32 44 52 34" stroke={colors.gold} strokeWidth="3" fill="none" />
          <circle cx="24" cy="30" r="5" fill="#fff" opacity="0.45" />
        </svg>
      );
    case "snowflake":
      return (
        <svg viewBox="0 0 64 64" style={s}>
          {[0, 60, 120].map((a) => (
            <g key={a} transform={`rotate(${a} 32 32)`}>
              <line x1="32" y1="4" x2="32" y2="60" {...st} />
              <path d="M24 12 L32 20 L40 12 M24 52 L32 44 L40 52" {...st} />
            </g>
          ))}
        </svg>
      );
    case "pin":
      return (
        <svg viewBox="0 0 64 64" style={s}>
          <path d="M32 60 C20 44 12 34 12 24 a20 20 0 0 1 40 0 c0 10-8 20-20 36z" {...st} />
          <circle cx="32" cy="24" r="7" {...st} />
        </svg>
      );
    case "euro":
      return (
        <svg viewBox="0 0 64 64" style={s}>
          <path d="M48 14 A20 20 0 1 0 48 50" {...st} />
          <path d="M10 28 H38 M10 37 H34" {...st} />
        </svg>
      );
    case "calendar":
      return (
        <svg viewBox="0 0 64 64" style={s}>
          <rect x="8" y="12" width="48" height="44" rx="6" {...st} />
          <path d="M8 26 H56 M20 6 V16 M44 6 V16" {...st} />
          <path d="M24 40 l6 6 12-12" {...st} />
        </svg>
      );
    case "sun":
      return (
        <svg viewBox="0 0 64 64" style={s}>
          <circle cx="32" cy="32" r="11" {...st} />
          {Array.from({ length: 8 }, (_, i) => (
            <line key={i} x1="32" y1="6" x2="32" y2="13" {...st} transform={`rotate(${i * 45} 32 32)`} />
          ))}
        </svg>
      );
    case "key":
      return (
        <svg viewBox="0 0 64 64" style={s}>
          <circle cx="20" cy="32" r="11" {...st} />
          <path d="M31 32 H58 M50 32 V42 M42 32 V39" {...st} />
        </svg>
      );
    case "home":
      return (
        <svg viewBox="0 0 64 64" style={s}>
          <path d="M8 30 L32 10 L56 30 M14 26 V56 H50 V26" {...st} />
          <path d="M27 56 V40 H37 V56" {...st} />
        </svg>
      );
    case "car":
      return (
        <svg viewBox="0 0 64 64" style={s}>
          <path d="M8 40 V32 l6-14 h36 l6 14 v8 z" {...st} />
          <circle cx="18" cy="44" r="5" {...st} />
          <circle cx="46" cy="44" r="5" {...st} />
        </svg>
      );
    case "gift":
      return (
        <svg viewBox="0 0 64 64" style={s}>
          <rect x="8" y="24" width="48" height="34" rx="3" fill={colors.berry} />
          <rect x="4" y="18" width="56" height="10" rx="3" fill={colors.berry} />
          <rect x="28" y="18" width="8" height="40" fill={colors.gold} />
          <path d="M32 18 C24 4 12 10 20 18 M32 18 C40 4 52 10 44 18" stroke={colors.gold} strokeWidth="4" fill="none" />
        </svg>
      );
    case "check":
      return (
        <svg viewBox="0 0 64 64" style={s}>
          <path d="M12 34 l14 14 26-30" {...st} strokeWidth={7} />
        </svg>
      );
    case "heart":
      return (
        <svg viewBox="0 0 64 64" style={s}>
          <path d="M32 56 C10 40 6 28 12 18 c6-9 16-8 20 2 c4-10 14-11 20-2 c6 10 2 22-20 38z" fill={color} />
        </svg>
      );
  }
};

// ---------- Hulpjes voor animatie ----------
export const usePop = (atFrame: number, damping = 14) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - atFrame, fps, config: { damping, stiffness: 160, mass: 0.7 } });
};

// Klein, hangend kerstbalornament dat zachtjes slingert
export const HangingBauble: React.FC<{ x: number; length: number; color?: string; size?: number; phase?: number }> = ({ x, length, color = colors.berry, size = 70, phase = 0 }) => {
  const frame = useCurrentFrame();
  const rot = Math.sin(frame / 18 + phase) * 7;
  return (
    <div style={{ position: "absolute", left: x, top: 0, transformOrigin: "50% 0", transform: `rotate(${rot}deg)` }}>
      <div style={{ width: 3, height: length, background: colors.gold, margin: "0 auto" }} />
      <div style={{ marginLeft: -size / 2 + 1.5, marginTop: -6 }}>
        <Icon name="bauble" size={size} color={color} />
      </div>
    </div>
  );
};

// ---------- Logo ----------
export const Logo: React.FC<{ width?: number; plate?: boolean }> = ({ width = 210, plate = true }) => (
  <div
    style={{
      background: plate ? colors.bronzeLogo : "transparent",
      padding: plate ? "16px 24px 14px" : 0,
      borderRadius: 18,
      boxShadow: plate ? "0 8px 24px rgba(0,0,0,0.28)" : undefined,
      display: "inline-block",
    }}
  >
    <Img src={staticFile("logo/de-ark-logo-wit.png")} style={{ width, display: "block" }} />
  </div>
);

// ---------- Callout-kaart (kerstaccenten in huisstijl) ----------
export type Chip = { text: string; at?: string; icon?: IconName };
export type CalloutSpec = {
  icon?: IconName;
  kicker?: string; // klein bronzen label boven de kop
  big?: string; // groot getal/kop
  title?: string;
  chips?: Chip[];
  side?: "left" | "right";
};

export const Callout: React.FC<{ spec: CalloutSpec; scene: Scene; offset: number; until: number }> = ({ spec, scene, offset, until }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const F = (s: number) => Math.round((s - offset) * fps);
  const inAt = F(scene.start) + 4;
  const p = usePop(inAt);
  const endF = F(until);
  if (frame < inAt || frame >= endF) return null;
  const side = spec.side ?? "left";
  const bob = Math.sin(frame / 20) * 4;
  return (
    <div
      style={{
        position: "absolute",
        top: 300,
        [side]: 60,
        maxWidth: 760,
        transform: `translateY(${(1 - p) * -40 + bob}px) scale(${0.85 + 0.15 * p})`,
        transformOrigin: side === "left" ? "0 0" : "100% 0",
        opacity: Math.min(1, p * 1.4),
      }}
    >
      <div
        style={{
          position: "relative",
          background: "rgba(247,243,237,0.95)",
          borderRadius: 30,
          padding: "26px 34px 28px",
          boxShadow: "0 14px 40px rgba(20,24,36,0.35)",
          border: `3px solid ${colors.gold}`,
        }}
      >
        {/* sneeuwrandje bovenop de kaart */}
        <svg width="100%" height="26" viewBox="0 0 300 26" preserveAspectRatio="none" style={{ position: "absolute", top: -14, left: 0 }}>
          <path d="M0 18 Q15 2 30 14 T60 12 T95 16 T130 10 T170 15 T210 9 T250 15 T300 12 V26 H0 Z" fill="#ffffff" />
        </svg>
        <div style={{ position: "absolute", top: -34, [side === "left" ? "right" : "left"]: -22 }}>
          <Icon name={spec.icon ?? "star"} size={78} color={colors.bronze} />
        </div>
        {spec.kicker ? (
          <div
            style={{
              display: "inline-block",
              background: colors.bronze,
              color: colors.white,
              fontFamily: fonts.head,
              fontWeight: 700,
              fontSize: 30,
              letterSpacing: 3,
              textTransform: "uppercase",
              padding: "9px 16px 5px",
              borderRadius: 10,
              marginBottom: 10,
            }}
          >
            {spec.kicker}
          </div>
        ) : null}
        {spec.big ? (
          <div style={{ fontFamily: fonts.head, fontWeight: 700, fontSize: 104, lineHeight: 1, color: colors.navy, letterSpacing: 1, marginTop: 6 }}>
            {spec.big}
          </div>
        ) : null}
        {spec.title ? (
          <div style={{ fontFamily: fonts.body, fontWeight: 700, fontSize: 40, lineHeight: 1.25, color: colors.navy, marginTop: 8 }}>{spec.title}</div>
        ) : null}
        {spec.chips ? (
          <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginTop: 16 }}>
            {spec.chips.map((c, i) => {
              const at = c.at ? F(wordTime(scene, c.at)) : inAt + 6 + i * 6;
              const cp = spring({ frame: frame - at, fps, config: { damping: 13, stiffness: 180 } });
              if (frame < at) return null;
              return (
                <div
                  key={i}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    background: colors.navy,
                    color: colors.cream,
                    fontFamily: fonts.head,
                    fontWeight: 600,
                    fontSize: 36,
                    padding: "12px 20px 8px 14px",
                    borderRadius: 40,
                    transform: `scale(${0.6 + 0.4 * cp})`,
                    opacity: Math.min(1, cp * 1.5),
                  }}
                >
                  <Icon name={c.icon ?? "snowflake"} size={36} color={colors.gold} />
                  {c.text}
                </div>
              );
            })}
          </div>
        ) : null}
      </div>
    </div>
  );
};

// ---------- Hooktitel ----------
export const HookTitle: React.FC<{ scene: Scene; accent: string[]; outAt: number }> = ({ scene, accent, outAt }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  if (t >= outAt) return null;
  const p = usePop(2, 13);
  const acc = accent.map(norm);
  return (
    <div style={{ position: "absolute", top: 250, left: 60, right: 60, transform: `scale(${0.88 + 0.12 * p})`, opacity: Math.min(1, p * 1.5), transformOrigin: "50% 0" }}>
      <div style={{ display: "flex", justifyContent: "center", marginBottom: -26, position: "relative", zIndex: 2 }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 12,
            background: colors.berry,
            color: colors.white,
            fontFamily: fonts.head,
            fontWeight: 700,
            fontSize: 34,
            letterSpacing: 4,
            padding: "12px 26px 8px",
            borderRadius: 40,
            boxShadow: "0 6px 18px rgba(0,0,0,0.3)",
          }}
        >
          <Icon name="star" size={32} color={colors.gold} /> KERST 2027 <Icon name="star" size={32} color={colors.gold} />
        </div>
      </div>
      <div
        style={{
          position: "relative",
          background: "rgba(247,243,237,0.95)",
          borderRadius: 34,
          border: `3px solid ${colors.gold}`,
          padding: "52px 40px 36px",
          boxShadow: "0 16px 44px rgba(20,24,36,0.38)",
          textAlign: "center",
        }}
      >
        <svg width="100%" height="30" viewBox="0 0 300 30" preserveAspectRatio="none" style={{ position: "absolute", top: -16, left: 0 }}>
          <path d="M0 20 Q15 3 30 16 T60 13 T95 18 T130 11 T170 17 T210 10 T250 17 T300 13 V30 H0 Z" fill="#ffffff" />
        </svg>
        <div style={{ fontFamily: fonts.head, fontWeight: 700, fontSize: 64, lineHeight: 1.12, color: colors.navy, textTransform: "uppercase" }}>
          {scene.words.map((w, i) => {
            const shown = t >= w.s - 0.08;
            const isAcc = acc.includes(norm(w.t));
            return (
              <span key={i} style={{ color: isAcc ? colors.bronze : colors.navy, opacity: shown ? 1 : 0.22 }}>
                {w.t}{" "}
              </span>
            );
          })}
        </div>
      </div>
      <div style={{ position: "absolute", top: 40, right: -10 }}>
        <Icon name="gift" size={86} />
      </div>
    </div>
  );
};

// ---------- Ondertitels ----------
export const Captions: React.FC<{ words: Word[]; offset: number }> = ({ words, offset }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps + offset;
  const chunks: Word[][] = [];
  let cur: Word[] = [];
  words.forEach((w) => {
    cur.push(w);
    const len = cur.map((c) => c.t).join(" ").length;
    if (/[.,?!:]$/.test(w.t) || cur.length >= 4 || len > 20) {
      chunks.push(cur);
      cur = [];
    }
  });
  if (cur.length) chunks.push(cur);
  const idx = chunks.findIndex((c, i) => t >= c[0].s - 0.05 && (i + 1 >= chunks.length || t < chunks[i + 1][0].s - 0.05));
  const chunk = idx >= 0 ? chunks[idx] : null;
  if (!chunk || t > chunk[chunk.length - 1].e + 0.5) return null;
  const since = (t - chunk[0].s) * fps;
  const pop = interpolate(since, [0, 4], [0.88, 1], { ...clampOpts, easing: Easing.out(Easing.cubic) });
  return (
    <AbsoluteFill style={{ justifyContent: "flex-start", alignItems: "center", paddingTop: 1360 }}>
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          columnGap: 14,
          rowGap: 6,
          maxWidth: 960,
          transform: `scale(${pop})`,
          fontFamily: fonts.head,
          fontWeight: 700,
          fontSize: 66,
          textTransform: "uppercase",
          textAlign: "center",
        }}
      >
        {chunk.map((w, i) => {
          const active = t >= w.s - 0.03 && t < (chunk[i + 1]?.s ?? w.e + 0.5);
          return (
            <span
              key={i}
              style={{
                color: colors.white,
                background: active ? colors.bronze : "transparent",
                padding: "10px 14px 4px",
                borderRadius: 12,
                textShadow: active ? "none" : "0 3px 14px rgba(0,0,0,0.8), 0 1px 3px rgba(0,0,0,0.95)",
              }}
            >
              {w.t}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

// ---------- CTA-kaart ----------
export const CtaCard: React.FC<{ scene: Scene; offset: number; headline: string }> = ({ scene, offset, headline }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const inAt = Math.round((scene.start - offset) * fps) + 3;
  const p = usePop(inAt, 15);
  const btnAt = Math.round((wordTime(scene, "klik") - offset) * fps);
  const bp = usePop(btnAt, 11);
  if (frame < inAt) return null;
  const pulse = 1 + 0.035 * Math.sin((frame - btnAt) / 5);
  const arrow = Math.sin(frame / 6) * 10;
  return (
    <div
      style={{
        position: "absolute",
        left: 70,
        right: 70,
        top: 820,
        transform: `translateY(${(1 - p) * 60}px)`,
        opacity: Math.min(1, p * 1.5),
      }}
    >
      <div
        style={{
          position: "relative",
          background: "rgba(247,243,237,0.96)",
          border: `3px solid ${colors.gold}`,
          borderRadius: 34,
          padding: "56px 40px 40px",
          textAlign: "center",
          boxShadow: "0 18px 48px rgba(20,24,36,0.45)",
        }}
      >
        <svg width="100%" height="30" viewBox="0 0 300 30" preserveAspectRatio="none" style={{ position: "absolute", top: -16, left: 0 }}>
          <path d="M0 20 Q15 3 30 16 T60 13 T95 18 T130 11 T170 17 T210 10 T250 17 T300 13 V30 H0 Z" fill="#ffffff" />
        </svg>
        <div style={{ position: "absolute", top: -70, left: "50%", transform: "translateX(-50%)" }}>
          <Logo width={190} />
        </div>
        <div style={{ fontFamily: fonts.head, fontWeight: 700, fontSize: 56, lineHeight: 1.12, color: colors.navy, textTransform: "uppercase", marginTop: 40 }}>
          {headline}
        </div>
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 14,
            marginTop: 30,
            background: colors.bronze,
            color: colors.white,
            fontFamily: fonts.body,
            fontWeight: 700,
            fontSize: 42,
            padding: "22px 40px",
            borderRadius: 16,
            transform: `scale(${(0.7 + 0.3 * bp) * (frame > btnAt + 12 ? pulse : 1)})`,
            opacity: frame >= btnAt ? 1 : 0,
            boxShadow: "0 10px 24px rgba(176,125,55,0.45)",
          }}
        >
          <Icon name="calendar" size={46} color={colors.white} /> Plan een afspraak
        </div>
        <div style={{ fontFamily: fonts.body, fontSize: 32, color: colors.navy, marginTop: 22, opacity: frame >= btnAt ? 1 : 0 }}>
          Alle informatie via de knop hieronder
        </div>
        <div style={{ marginTop: 6, opacity: frame >= btnAt ? 1 : 0, transform: `translateY(${arrow}px)` }}>
          <svg width="60" height="60" viewBox="0 0 64 64">
            <path d="M32 8 V52 M14 36 L32 54 L50 36" stroke={colors.bronze} strokeWidth="7" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
      </div>
      <div style={{ position: "absolute", top: 120, left: -24 }}>
        <Icon name="tree" size={110} />
      </div>
      <div style={{ position: "absolute", top: 130, right: -20 }}>
        <Icon name="gift" size={90} />
      </div>
    </div>
  );
};
