import React from "react";
import { AbsoluteFill, Img, interpolate, random, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { C, FONT } from "./brand";
import type { Icon } from "./config";

export const Fonts: React.FC = () => (
  <style>{[400, 600, 700, 800]
    .map((w) => `@font-face{font-family:'${FONT}';font-weight:${w};font-style:normal;src:url('${staticFile(`fonts/poppins-latin-${w}-normal.woff2`)}') format('woff2');}`)
    .join("\n")}</style>
);

// ---------- Kerstdecoratie (klein, footage blijft dominant) ----------

const BULB = [C.red, C.gold, C.green, C.white, C.red, C.gold, C.green];

/** Lichtslinger langs de bovenrand, rechts van het logo. ~6% van het beeld. */
export const Garland: React.FC = () => {
  const f = useCurrentFrame();
  const x0 = 250, x1 = 1110, n = 11;
  const pts = Array.from({ length: n }, (_, i) => {
    const t = i / (n - 1);
    const x = x0 + (x1 - x0) * t;
    const y = 34 + Math.sin(t * Math.PI * 3) * 22 + 16;
    return { x, y };
  });
  const d = pts.reduce((acc, p, i) => (i === 0 ? `M${p.x},${p.y}` : `${acc} Q${(pts[i - 1].x + p.x) / 2},${Math.max(pts[i - 1].y, p.y) + 26} ${p.x},${p.y}`), "");
  return (
    <svg width={1080} height={150} style={{ position: "absolute", top: 0, left: 0 }}>
      <defs>
        <radialGradient id="glow">
          <stop offset="0%" stopColor="#fff" stopOpacity={0.9} />
          <stop offset="100%" stopColor="#fff" stopOpacity={0} />
        </radialGradient>
      </defs>
      <path d={d} stroke="#20372B" strokeWidth={5} fill="none" />
      {pts.slice(0, -1).map((p, i) => {
        const on = 0.55 + 0.45 * Math.sin(f / 7 + i * 1.9);
        const col = BULB[i % BULB.length];
        return (
          <g key={i} transform={`translate(${p.x + 30},${p.y + 18})`}>
            <circle r={26} fill={col} opacity={on * 0.35} />
            <rect x={-6} y={-14} width={12} height={9} rx={2} fill="#3B3B3B" />
            <ellipse cx={0} cy={6} rx={10} ry={15} fill={col} opacity={0.6 + 0.4 * on} />
            <ellipse cx={-3} cy={1} rx={3} ry={6} fill="#fff" opacity={0.6 * on} />
          </g>
        );
      })}
    </svg>
  );
};

/** Sneeuw: kleine vlokken, deterministisch per frame. */
export const Snow: React.FC<{ count?: number }> = ({ count = 70 }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <svg width={1080} height={1920}>
        {Array.from({ length: count }, (_, i) => {
          const sp = 1.2 + random(`s${i}`) * 2.6;
          const r = 2.5 + random(`r${i}`) * 5;
          const y = (random(`y${i}`) * 2100 + f * sp) % 2100 - 90;
          const x = random(`x${i}`) * 1080 + Math.sin(f / (22 + random(`w${i}`) * 30) + i) * 28;
          return <circle key={i} cx={x} cy={y} r={r} fill="#fff" opacity={0.55 + random(`o${i}`) * 0.4} />;
        })}
      </svg>
    </AbsoluteFill>
  );
};

/** Twee schommelende kerstballen aan de slinger, rechtsboven. */
export const Baubles: React.FC = () => {
  const f = useCurrentFrame();
  const ball = (x: number, len: number, col: string, ph: number) => {
    const a = Math.sin(f / 18 + ph) * 7;
    return (
      <g transform={`translate(${x},60) rotate(${a})`} key={x}>
        <line x1={0} y1={0} x2={0} y2={len} stroke={C.gold} strokeWidth={3} />
        <rect x={-9} y={len - 2} width={18} height={12} rx={3} fill={C.gold} />
        <circle cx={0} cy={len + 38} r={32} fill={col} />
        <path d={`M-30,${len + 32} Q0,${len + 48} 30,${len + 32}`} stroke={C.gold} strokeWidth={4} fill="none" />
        <circle cx={-11} cy={len + 26} r={8} fill="#fff" opacity={0.45} />
      </g>
    );
  };
  return (
    <svg width={1080} height={420} style={{ position: "absolute", top: 0, left: 0 }}>
      {ball(905, 120, C.red, 0)}
      {ball(1010, 60, C.green, 1.4)}
    </svg>
  );
};

/** Klein Singelkwartier-logo (hangend label uit de huisstijl), linksboven. */
export const Logo: React.FC<{ height?: number }> = ({ height = 250 }) => (
  <Img src={staticFile("brand/skv-logo.svg")} style={{ position: "absolute", top: 0, left: 54, height, filter: "drop-shadow(0 8px 18px rgba(0,0,0,.35))" }} />
);

export const Star: React.FC<{ x: number; y: number; size: number; phase?: number; color?: string }> = ({ x, y, size, phase = 0, color = C.gold }) => {
  const f = useCurrentFrame();
  const s = 0.6 + 0.4 * Math.abs(Math.sin(f / 10 + phase));
  return (
    <svg width={size} height={size} viewBox="-50 -50 100 100" style={{ position: "absolute", left: x - size / 2, top: y - size / 2, transform: `scale(${s}) rotate(${f * 1.5 + phase * 40}deg)` }}>
      <path d="M0,-48 C6,-10 10,-6 48,0 C10,6 6,10 0,48 C-6,10 -10,6 -48,0 C-10,-6 -6,-10 0,-48Z" fill={color} />
    </svg>
  );
};

/** Leesbaarheid: zachte verloop boven en onder (geen vlakken/kaders). */
export const Shade: React.FC = () => (
  <AbsoluteFill>
    <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 360, background: "linear-gradient(rgba(10,25,35,.55), rgba(10,25,35,0))" }} />
    <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: 820, background: "linear-gradient(rgba(10,25,35,0), rgba(10,25,35,.62))" }} />
  </AbsoluteFill>
);

// ---------- Iconen ----------

export const IconSvg: React.FC<{ icon: Icon; size?: number; color?: string }> = ({ icon, size = 56, color = "#fff" }) => {
  const p = { fill: "none", stroke: color, strokeWidth: 3.2, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  const g: Record<Icon, React.ReactNode> = {
    pin: <><path {...p} d="M24 44s-13-12-13-23a13 13 0 0 1 26 0c0 11-13 23-13 23z" /><circle {...p} cx={24} cy={21} r={5} /></>,
    home: <><path {...p} d="M6 22 24 7l18 15" /><path {...p} d="M11 19v22h26V19" /><path {...p} d="M20 41V29h8v12" /></>,
    size: <><rect {...p} x={8} y={8} width={32} height={32} rx={3} /><path {...p} d="M15 33 33 15M24 15h9v9M15 24v9h9" /></>,
    car: <><path {...p} d="M8 32V24l5-10h22l5 10v8z" /><circle {...p} cx={15} cy={34} r={4} /><circle {...p} cx={33} cy={34} r={4} /><path {...p} d="M8 24h32" /></>,
    shop: <><path {...p} d="M9 17h30l-3 24H12z" /><path {...p} d="M17 17a7 7 0 0 1 14 0" /></>,
    euro: <><path {...p} d="M35 12a14 14 0 1 0 0 24" /><path {...p} d="M9 21h20M9 28h18" /></>,
    chat: <><path {...p} d="M8 10h32v22H22l-9 8v-8H8z" /><path {...p} d="M15 19h18M15 25h12" /></>,
    tree: <><path {...p} d="M24 5 12 21h7L10 33h28l-9-12h7z" /><path {...p} d="M24 33v9" /></>,
    crane: <><path {...p} d="M14 42V8h4v34M8 42h16M18 10h22M18 16l8-6M36 10v12" /><rect {...p} x={32} y={22} width={8} height={6} /></>,
    leaf: <><path {...p} d="M10 38C10 18 22 9 40 8c0 20-10 30-28 30z" /><path {...p} d="M10 38 28 20" /></>,
    gift: <><rect {...p} x={8} y={18} width={32} height={22} rx={2} /><path {...p} d="M6 12h36v6H6zM24 12v28" /><path {...p} d="M24 12c-4-8-14-6-10 0M24 12c4-8 14-6 10 0" /></>,
    star: <path {...p} d="M24 6l5 12 13 1-10 8 3 13-11-7-11 7 3-13-10-8 13-1z" />,
    calendar: <><rect {...p} x={7} y={11} width={34} height={30} rx={4} /><path {...p} d="M7 20h34M16 6v9M32 6v9" /><path {...p} d="M17 31l5 5 10-10" /></>,
  };
  return <svg width={size} height={size} viewBox="0 0 48 48">{g[icon]}</svg>;
};

/** Rode strik op een hoek. */
export const Bow: React.FC<{ size?: number }> = ({ size = 90 }) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    <path d="M50 50 C30 20 8 26 14 46 C18 58 36 56 50 50Z" fill={C.red} stroke={C.redDeep} strokeWidth={3} />
    <path d="M50 50 C70 20 92 26 86 46 C82 58 64 56 50 50Z" fill={C.red} stroke={C.redDeep} strokeWidth={3} />
    <path d="M46 52 L34 86 L44 80 L48 90 Z" fill={C.red} stroke={C.redDeep} strokeWidth={2} />
    <path d="M54 52 L66 86 L56 80 L52 90 Z" fill={C.red} stroke={C.redDeep} strokeWidth={2} />
    <circle cx={50} cy={50} r={9} fill={C.redDeep} />
  </svg>
);

// ---------- Feitenkaartje ----------

export const CalloutChip: React.FC<{ icon: Icon; text: string; sub?: string; dur: number }> = ({ icon, text, sub, dur }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const inn = spring({ frame: f - 5, fps, config: { damping: 13, mass: 0.7 } });
  const out = interpolate(f, [dur - 6, dur], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const subIn = spring({ frame: f - 14, fps, config: { damping: 16 } });
  const s = Math.min(inn, 1) * out;
  return (
    <div style={{ position: "absolute", top: 330, left: 60, transform: `scale(${0.6 + 0.4 * s}) translateY(${(1 - inn) * -40}px)`, transformOrigin: "left top", opacity: s, maxWidth: 900 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 24, background: "rgba(20,48,61,.9)", border: `3px solid ${C.gold}`, borderRadius: 30, padding: "22px 36px 22px 22px", boxShadow: "0 14px 40px rgba(0,0,0,.35)" }}>
        <div style={{ width: 92, height: 92, borderRadius: 46, background: C.red, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, border: `3px solid ${C.gold}` }}>
          <IconSvg icon={icon} size={56} />
        </div>
        <div style={{ fontFamily: FONT }}>
          <div style={{ color: "#fff", fontWeight: 800, fontSize: 46, lineHeight: 1.12 }}>{text}</div>
          {sub ? <div style={{ color: C.cream, fontWeight: 600, fontSize: 31, marginTop: 6, opacity: subIn, transform: `translateX(${(1 - subIn) * 20}px)` }}>{sub}</div> : null}
        </div>
      </div>
      <div style={{ position: "absolute", top: -42, right: -34 }}><Bow size={92} /></div>
      <Star x={-4} y={-6} size={46} phase={1} />
    </div>
  );
};

// ---------- Opleveringslabel ----------

/** Goud label "Oplevering · 4e kwartaal 2027". delay = frames tot het verschijnt; dur = lengte van de scène (optioneel). */
export const DeliveryBadge: React.FC<{ label: string; when: string; top: number; center?: boolean; delay?: number; dur?: number }> = ({ label, when, top, center, delay = 16, dur }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const inn = spring({ frame: f - delay, fps, config: { damping: 12, mass: 0.7 } });
  const out = dur ? interpolate(f, [dur - 6, dur], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 1;
  const s = Math.min(inn, 1) * out;
  const shine = interpolate((f - delay) % 75, [20, 45], [-30, 130], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <div style={{ position: "absolute", top, left: center ? 0 : 60, right: center ? 0 : undefined, display: "flex", justifyContent: center ? "center" : "flex-start", opacity: s, transform: `translateX(${center ? 0 : (1 - inn) * -60}px) scale(${center ? 0.7 + 0.3 * s : 1})` }}>
      <div style={{ position: "relative", overflow: "hidden", display: "flex", alignItems: "center", gap: 18, background: C.gold, border: `3px solid ${C.navyDeep}`, borderRadius: 999, padding: "12px 34px 12px 14px", boxShadow: "0 12px 30px rgba(0,0,0,.35)", fontFamily: FONT }}>
        <div style={{ width: 66, height: 66, borderRadius: 33, background: C.navyDeep, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
          <IconSvg icon="calendar" size={42} color={C.gold} />
        </div>
        <div style={{ lineHeight: 1.05 }}>
          <div style={{ color: C.navyDeep, fontWeight: 700, fontSize: 25, letterSpacing: 3, textTransform: "uppercase" }}>{label}</div>
          <div style={{ color: C.navyDeep, fontWeight: 800, fontSize: 44 }}>{when}</div>
        </div>
        <div style={{ position: "absolute", top: 0, bottom: 0, left: `${shine}%`, width: 60, background: "linear-gradient(90deg, rgba(255,255,255,0), rgba(255,255,255,.55), rgba(255,255,255,0))", transform: "skewX(-20deg)" }} />
      </div>
    </div>
  );
};

// ---------- Ondertitels per woord ----------

type W = [number, number, string];

export function chunk(words: W[], max = 4, maxChars = 24): W[][] {
  const out: W[][] = [];
  let cur: W[] = [];
  for (const w of words) {
    const len = cur.map((x) => x[2]).join(" ").length + w[2].length;
    if (cur.length && (cur.length >= max || len > maxChars)) {
      out.push(cur);
      cur = [];
    }
    cur.push(w);
    if (/[.,?!:;]$/.test(w[2])) {
      out.push(cur);
      cur = [];
    }
  }
  if (cur.length) out.push(cur);
  return out;
}

export const Captions: React.FC<{ words: W[]; big?: boolean; top?: number }> = ({ words, big, top = 1290 }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = f / fps;
  const chunks = chunk(words, big ? 3 : 4, big ? 18 : 24);
  const idx = chunks.findIndex((c, i) => t >= c[0][0] - 0.05 && t < (chunks[i + 1] ? chunks[i + 1][0][0] - 0.05 : c[c.length - 1][1] + 0.4));
  if (idx < 0) return null;
  const c = chunks[idx];
  const age = t - (c[0][0] - 0.05);
  const pop = interpolate(age, [0, 0.12], [0.88, 1], { extrapolateRight: "clamp" });
  return (
    <div style={{ position: "absolute", top, left: 50, right: 50, textAlign: "center", fontFamily: FONT, fontWeight: 800, fontSize: big ? 84 : 66, lineHeight: 1.18, transform: `scale(${pop})` }}>
      {c.map(([s, , w], i) => {
        const active = t >= s - 0.03;
        return (
          <span key={i} style={{ color: active ? (big ? C.gold : "#fff") : "rgba(255,255,255,.82)", textShadow: "0 4px 18px rgba(0,0,0,.75)", WebkitTextStroke: `${big ? 12 : 10}px ${C.navyDeep}`, paintOrder: "stroke fill", marginRight: "0.26em", display: "inline-block" }}>
            {w}
          </span>
        );
      })}
    </div>
  );
};
