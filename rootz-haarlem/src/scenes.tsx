import React from "react";
import { Img, interpolate, spring, staticFile, useCurrentFrame } from "remotion";
import { C, FPS, body, heading } from "./brand";

// Geanimeerde accenten per zin. Samen max ~20% van het beeld, footage blijft leidend.
const useIn = (delay = 0) => {
  const f = useCurrentFrame();
  return spring({ frame: f - delay, fps: FPS, config: { damping: 16, mass: 0.6 } });
};
// Blad-vorm uit de ROOTZ-beeldtaal (afgeronde boog met één rechte hoek)
const LEAF = "44px 44px 44px 6px";

const Chip: React.FC<{ delay?: number; top: number; left?: number; children: React.ReactNode; tone?: "mint" | "green" | "coral"; size?: number }> =
  ({ delay = 0, top, left = 70, children, tone = "green", size = 52 }) => {
  const p = useIn(delay);
  const bg = tone === "mint" ? C.mint : tone === "coral" ? C.coral : "rgba(3,70,0,.88)";
  const fg = tone === "green" ? C.white : C.deep;
  return (
    <div style={{ position: "absolute", top, left, padding: "20px 34px", borderRadius: LEAF, background: bg, color: fg,
      fontFamily: heading, fontWeight: 700, fontSize: size, lineHeight: 1.1, opacity: p,
      transform: `translateX(${interpolate(p, [0, 1], [-60, 0])}px)`, boxShadow: "0 10px 30px rgba(10,31,23,.25)", whiteSpace: "nowrap" }}>
      {children}
    </div>
  );
};
const Small: React.FC<{ children: React.ReactNode; color?: string }> = ({ children, color }) => (
  <span style={{ fontFamily: body, fontWeight: 400, fontSize: "0.62em", color, marginLeft: 12 }}>{children}</span>
);
const Count: React.FC<{ to: number; delay?: number; prefix?: string; dots?: boolean }> = ({ to, delay = 0, prefix = "", dots }) => {
  const f = useCurrentFrame();
  const v = Math.round(interpolate(f - delay, [0, 24], [0, to], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  return <>{prefix}{dots ? v.toLocaleString("nl-NL") : v}</>;
};
const Leaf: React.FC<{ top: number; right: number; size: number; delay?: number; color?: string }> = ({ top, right, size, delay = 0, color = C.mint }) => {
  const f = useCurrentFrame(); const p = useIn(delay);
  return <div style={{ position: "absolute", top, right, width: size, height: size * 1.4, borderRadius: `${size}px ${size}px ${size}px 4px`,
    background: color, opacity: 0.9 * p, transform: `scale(${p}) rotate(${Math.sin(f / 18) * 6}deg)` }} />;
};
const Tick: React.FC = () => <span style={{ color: C.mint, marginRight: 14 }}>✓</span>;

export const Accent: React.FC<{ id: string; hook: number; dur: number }> = ({ id, hook, dur }) => {
  const T = 250;
  switch (id) {
    case "hook":
      return <>
        <Chip top={T} tone="mint" size={44}>NIEUW IN HAARLEM</Chip>
        <Chip top={T + 104} delay={8} size={64}>{hook === 2 ? "3 of 4 kamers" : hook === 3 ? "Ontdek BREEZE" : "Wonen in het groen"}</Chip>
        <Leaf top={210} right={80} size={70} delay={4} />
      </>;
    case "s1":
      return <>
        <Chip top={T} tone="mint" size={44}>BREEZE</Chip>
        <Chip top={T + 104} delay={6}>ROOTZ<Small>Schalkwijk, Haarlem</Small></Chip>
      </>;
    case "s2":
      return <>
        <Chip top={T}><Count to={84} /> <Small>appartementen</Small></Chip>
        <Chip top={T + 120} delay={10} tone="mint">3 & 4 kamers</Chip>
        <Chip top={T + 240} delay={20}>± 74 – 114 m²</Chip>
      </>;
    case "s3":
      return <>
        <Chip top={T} tone="mint" size={44}>COMPLEET OPGELEVERD</Chip>
        <Chip top={T + 104} delay={8}><Tick />Keuken</Chip>
        <Chip top={T + 210} delay={16}><Tick />Badkamer</Chip>
      </>;
    case "s4":
      return <>
        <Chip top={T}><Count to={80} /> <Small>nieuwe bomen</Small></Chip>
        <Chip top={T + 120} delay={10} tone="mint" size={44}>Wonen in een park</Chip>
        <Leaf top={230} right={90} size={60} delay={6} />
        <Leaf top={350} right={170} size={40} delay={12} color={C.pale} />
      </>;
    case "s5":
      return <>
        <Chip top={T} tone="mint" size={44}>AUTOLUWE WIJK</Chip>
        <Chip top={T + 104} delay={8} size={46}>Parkeren in het<br />centrale parkeergebouw</Chip>
      </>;
    case "s6":
      return <>
        <Chip top={T}>10 min<Small>fietsen</Small></Chip>
        <Chip top={T + 120} delay={10} tone="mint" size={44}>naar hartje Haarlem</Chip>
        <Chip top={T + 220} delay={18} size={40}>Winkels op loopafstand</Chip>
      </>;
    case "s7":
      return <>
        <Chip top={T} tone="mint" size={44}>PRIJZEN VANAF</Chip>
        <Chip top={T + 104} delay={6} size={84}><Count to={475000} prefix="€ " dots delay={6} /><Small>v.o.n.</Small></Chip>
      </>;
    case "s8":
      return <>
        <Chip top={T} tone="mint" size={44}>START VERKOOP</Chip>
        <Chip top={T + 104} delay={6} size={72}>Q1 2027<Small>verwacht</Small></Chip>
      </>;
    case "cta":
      return <CtaPanel dur={dur} />;
  }
  return null;
};

const CtaPanel: React.FC<{ dur: number }> = () => {
  const f = useCurrentFrame(); const p = useIn(0); const b = useIn(12);
  return (
    <div style={{ position: "absolute", left: 50, right: 50, bottom: 110, height: 560, borderRadius: "70px 70px 70px 10px",
      background: "rgba(3,70,0,.9)", transform: `translateY(${interpolate(p, [0, 1], [700, 0])}px)`, padding: "56px 60px",
      display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 26, boxSizing: "border-box" }}>
      <Img src={staticFile("logo/rootz-logo-lichtgroen.png")} style={{ width: 420 }} />
      <div style={{ fontFamily: heading, fontWeight: 700, fontSize: 50, color: C.white, lineHeight: 1.1, whiteSpace: "nowrap" }}>BREEZE<span style={{ fontWeight: 500, color: C.mint }}> · start verkoop Q1 2027</span></div>
      <div style={{ fontFamily: heading, fontWeight: 700, fontSize: 52, color: C.deep, background: C.coral, padding: "22px 44px",
        borderRadius: 999, transform: `scale(${(0.85 + 0.15 * b) * (1 + 0.03 * Math.sin(f / 6))})`, opacity: b }}>Meld je aan ›</div>
      <div style={{ fontFamily: body, fontSize: 38, color: C.pale }}>rootzhaarlem.nl</div>
    </div>
  );
};
