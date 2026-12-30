import React from "react";
import * as Lucide from "lucide-react";
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { C, FONT } from "./brand";
import type { Graphic } from "./content";

export const useIn = (delay = 0, damping = 16) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: f - delay, fps, config: { damping, stiffness: 170, mass: 0.7 } });
};
const lerp = (f: number, a: number, b: number, v0: number, v1: number) =>
  interpolate(f, [a, b], [v0, v1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });

const schaduw = "0 2px 18px rgba(0,0,0,.45)";
export const Icon: React.FC<{ n: string; s: number; c?: string; w?: number }> = ({ n, s, c = C.wit, w = 2.2 }) => {
  const I = (Lucide as unknown as Record<string, React.FC<{ size: number; color: string; strokeWidth: number }>>)[n];
  return <I size={s} color={c} strokeWidth={w} />;
};

// Kopregel: schuift omhoog uit een masker; [accent] in crème vlak, ~x~ doorgestreept.
const Regel: React.FC<{ tekst: string; i: number; maat: number }> = ({ tekst, i, maat }) => {
  const f = useCurrentFrame();
  const p = useIn(i * 3);
  const vlak = lerp(f, 4 + i * 3, 13 + i * 3, 0, 1);
  const streep = lerp(f, 20, 32, 0, 1);
  const delen = tekst.split(/(\[[^\]]*\]?|~[^~]+~)/).filter(Boolean);
  return (
    <div style={{ overflow: "hidden", height: maat * 1.3, display: "flex", alignItems: "center" }}>
      <div style={{ transform: `translateY(${(1 - p) * 120}%)`, whiteSpace: "pre", display: "flex", alignItems: "center" }}>
        {delen.map((d, k) => {
          if (d[0] === "[")
            return (
              <span key={k} style={{ position: "relative", color: C.zwart, padding: `0 ${maat * 0.17}px`, lineHeight: 1.18 }}>
                <span style={{ position: "absolute", inset: 0, background: C.creme, borderRadius: 10, transformOrigin: "left", transform: `scaleX(${vlak})` }} />
                <span style={{ position: "relative", color: vlak > 0.5 ? C.zwart : C.wit }}>{d.replace(/[[\]]/g, "")}</span>
              </span>
            );
          if (d[0] === "~")
            return (
              <span key={k} style={{ position: "relative", opacity: 1 - streep * 0.25, textShadow: schaduw }}>
                {d.slice(1, -1)}
                <span style={{ position: "absolute", left: -6, right: -6, top: "52%", height: maat * 0.09, background: "#d92d20", borderRadius: 6, transformOrigin: "left", transform: `scaleX(${streep})` }} />
              </span>
            );
          return <span key={k} style={{ textShadow: schaduw }}>{d}</span>;
        })}
      </div>
    </div>
  );
};

export const Kop: React.FC<{ regels: string[]; maat: number; sub?: string }> = ({ regels, maat, sub }) => {
  const f = useCurrentFrame();
  const s = useIn(9);
  return (
    <div style={{ position: "relative", paddingLeft: 34 }}>
      <div style={{ position: "absolute", left: 0, top: 14, bottom: 8, width: 10, borderRadius: 5, background: C.zand, transformOrigin: "top", transform: `scaleY(${lerp(f, 0, 14, 0, 1)})` }} />
      <div style={{ fontWeight: 800, fontSize: maat, letterSpacing: "-0.025em", color: C.wit }}>
        {regels.map((r, i) => <Regel key={i} tekst={r} i={i} maat={maat} />)}
      </div>
      {sub ? (
        <div style={{ marginTop: 12, fontWeight: 600, fontSize: 44, lineHeight: 1.25, color: C.wit, textShadow: "0 2px 14px rgba(0,0,0,.6)", opacity: s, transform: `translateX(${(1 - s) * -40}px)` }}>{sub}</div>
      ) : null}
    </div>
  );
};

const Chip: React.FC<{ icon: string; label: string; d: number }> = ({ icon, label, d }) => {
  const p = useIn(d, 12);
  const f = useCurrentFrame();
  const wieg = Math.sin((f - d) / 7) * 5 * p;
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 18, transform: `translateX(${(1 - p) * -80}px)`, opacity: Math.min(1, p), background: "rgba(26,26,26,.68)", borderRadius: 45, padding: "6px 34px 6px 6px" }}>
      <div style={{ width: 78, height: 78, borderRadius: 39, background: C.olijf, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${p}) rotate(${wieg}deg)`, position: "relative" }}>
        <Icon n={icon} s={42} />
        {label === "Gasloos" ? <div style={{ position: "absolute", width: 62, height: 6, borderRadius: 3, background: C.wit, transform: `rotate(-45deg) scaleX(${lerp(f, d + 8, d + 16, 0, 1)})` }} /> : null}
      </div>
      <div style={{ fontWeight: 700, fontSize: 46, color: C.wit, textShadow: "0 2px 14px rgba(0,0,0,.65)" }}>{label}</div>
    </div>
  );
};

const Bord: React.FC<{ label: string; d: number }> = ({ label, d }) => {
  const p = useIn(d, 11);
  const st = label[0] === "A" ? { background: "#c8102e", color: C.wit } : label[0] === "N" ? { background: "#ffcc00", color: C.zwart } : { background: C.creme, color: C.zwart };
  const ic = label === "Bushalte" ? "Bus" : label === "Rotterdam" ? "Navigation" : null;
  return (
    <div style={{ ...st, height: 88, padding: "0 28px", borderRadius: 14, display: "flex", alignItems: "center", gap: 14, fontWeight: 800, fontSize: 48, transform: `scale(${p}) rotate(${(1 - p) * -12}deg)`, boxShadow: "0 6px 24px rgba(0,0,0,.3)" }}>
      {ic ? <Icon n={ic} s={42} c={C.zwart} /> : null}
      {label}
    </div>
  );
};

const euro = (n: number) => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");

export const Grafiek: React.FC<{ g: Graphic }> = ({ g }) => {
  const f = useCurrentFrame();
  const p = useIn(8, 13);
  const rij: React.CSSProperties = { display: "flex", alignItems: "center", gap: 18, marginTop: 26, paddingLeft: 34 };
  if (g.t === "chips")
    return <div style={{ ...rij, flexDirection: "column", alignItems: "flex-start", gap: 16 }}>{g.items.map(([i, l], k) => <Chip key={k} icon={i} label={l} d={10 + k * 8} />)}</div>;
  if (g.t === "wegen")
    return (
      <div style={{ ...rij, position: "relative" }}>
        <svg width={860} height={10} style={{ position: "absolute", left: 34, top: 39 }}>
          <line x1={0} x2={lerp(f, 6, 34, 0, 720)} y1={5} y2={5} stroke={C.wit} strokeWidth={8} strokeDasharray="28 18" />
        </svg>
        {g.items.map((l, k) => <Bord key={k} label={l} d={10 + k * 8} />)}
      </div>
    );
  if (g.t === "m2") {
    // twee bouwlagen, isometrisch getekend
    const laag = (y: number, d: number, vul: string) => {
      const q = lerp(f, d, d + 14, 0, 1);
      return (
        <g transform={`translate(0 ${y - (1 - q) * 70})`} opacity={q}>
          <path d="M20 70 L150 15 L280 70 L150 125 Z" fill={vul} stroke={C.wit} strokeWidth={6} strokeLinejoin="round" />
          <path d="M20 70 V112 L150 167 L280 112 V70" fill="rgba(26,26,26,.55)" stroke={C.wit} strokeWidth={6} strokeLinejoin="round" />
          <path d="M150 125 V167" stroke={C.wit} strokeWidth={6} />
          <path d="M20 70 L150 125 L280 70 L150 15 Z" fill={vul} stroke={C.wit} strokeWidth={6} strokeLinejoin="round" />
        </g>
      );
    };
    return (
      <div style={{ ...rij, gap: 36, marginTop: 6 }}>
        <div style={{ transform: `scale(${p})`, transformOrigin: "left center", color: C.wit, textShadow: schaduw }}>
          <div style={{ fontWeight: 800, fontSize: 190, lineHeight: 1, letterSpacing: "-0.04em" }}>{Math.round(lerp(f, 6, 30, 10, 88))}<span style={{ fontSize: 92, color: C.zand }}> m²</span></div>
          <div style={{ fontWeight: 600, fontSize: 46 }}>circa, over twee lagen</div>
        </div>
        <svg width={300} height={280}>{laag(100, 14, C.olijf)}{laag(8, 24, C.zand)}</svg>
      </div>
    );
  }
  if (g.t === "deur") {
    const o = lerp(f, 12, 52, 0, 1);
    return (
      <div style={rij}>
        <svg width={220} height={190} style={{ transform: `scale(${p})`, transformOrigin: "left center" }}>
          <defs><clipPath id="dk"><rect x={22} y={30} width={176} height={154} /></clipPath></defs>
          <rect x={22} y={30} width={176} height={154} fill={C.zand} />
          <g clipPath="url(#dk)"><g transform={`translate(0 ${-o * 130})`}>{[0, 1, 2, 3].map((k) => <rect key={k} x={22} y={30 + k * 39} width={176} height={37} fill={C.zwart} />)}</g></g>
          <path d="M14 186 V22 H206 V186" fill="none" stroke={C.wit} strokeWidth={12} strokeLinejoin="round" strokeLinecap="round" />
        </svg>
        <div style={{ transform: `translateY(${Math.sin(f / 4) * 8}px)` }}><Icon n="ArrowUp" s={92} w={3} /></div>
      </div>
    );
  }
  if (g.t === "parkeren")
    return (
      <div style={{ ...rij, gap: 26 }}>
        {["Truck", "CarFront"].map((ic, k) => <PBord key={ic} ic={ic} d={10 + k * 10} />)}
      </div>
    );
  if (g.t === "stappen")
    return (
      <div style={{ ...rij, flexDirection: "column", alignItems: "flex-start", gap: 12, position: "relative" }}>
        <div style={{ position: "absolute", left: 66, top: 30, width: 6, height: lerp(f, 10, 58, 0, 270), background: C.zand }} />
        {g.items.map((l, k) => <Stap key={k} n={k + 1} l={l} d={8 + k * 14} />)}
      </div>
    );
  if (g.t === "tijdlijn") {
    const b = lerp(f, 10, 44, 0, 1);
    return (
      <div style={{ paddingLeft: 34, marginTop: 44, position: "relative", height: 120, width: 780 }}>
        <div style={{ position: "absolute", left: 34, top: 24, width: 700, height: 12, borderRadius: 6, background: "rgba(255,255,255,.4)" }} />
        <div style={{ position: "absolute", left: 34, top: 24, width: 700 * b, height: 12, borderRadius: 6, background: C.zand }} />
        <div style={{ position: "absolute", left: 34 + 700 * b - 44, top: -14, width: 88, height: 88, borderRadius: 44, background: C.olijf, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Icon n={b > 0.97 ? "KeyRound" : "HardHat"} s={48} />
        </div>
      </div>
    );
  }
  if (g.t === "prijs")
    return (
      <div style={{ paddingLeft: 34, transform: `scale(${p})`, transformOrigin: "left top", color: C.wit }}>
        <div style={{ display: "inline-block", marginTop: 12, background: C.creme, color: C.zwart, borderRadius: 14, padding: "0 28px", fontWeight: 800, fontSize: 142, lineHeight: 1.22, letterSpacing: "-0.04em", fontVariantNumeric: "tabular-nums" }}>€ {euro(lerp(f, 6, 30, 100000, 189500))}</div>
        <div style={{ marginTop: 16, fontWeight: 600, fontSize: 44, textShadow: schaduw }}>{g.sub}</div>
      </div>
    );
  // cta
  const puls = 1 + Math.max(0, Math.sin((f - 30) / 5)) * 0.035 * (f > 30 ? 1 : 0);
  const druk = interpolate(f, [26, 30, 34], [1, 0.93, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <div style={{ paddingLeft: 34, marginTop: 30 }}>
      <div style={{ display: "inline-flex", alignItems: "center", gap: 20, background: C.olijfDonker, border: `4px solid ${C.creme}`, borderRadius: 18, padding: "24px 38px", fontWeight: 700, fontSize: 50, color: C.wit, transform: `scale(${p * puls * druk})`, transformOrigin: "left center", boxShadow: "0 10px 34px rgba(0,0,0,.35)" }}>
        {g.knop}<Icon n="ArrowRight" s={52} w={2.8} />
      </div>
      <div style={{ marginTop: 22, opacity: lerp(f, 20, 30, 0, 1) }}>
        <div style={{ display: "inline-flex", alignItems: "center", gap: 14, background: "rgba(26,26,26,.68)", borderRadius: 40, padding: "10px 30px 10px 22px", color: C.wit, fontWeight: 600, fontSize: 40 }}>
          <div style={{ display: "flex", transform: `translateY(${Math.sin(f / 3.2) * 7}px)` }}><Icon n="ArrowDown" s={44} w={3} /></div>
          Klik op de knop hieronder
        </div>
      </div>
    </div>
  );
};

const PBord: React.FC<{ ic: string; d: number }> = ({ ic, d }) => {
  const p = useIn(d, 10);
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 18, transform: `scale(${p})`, transformOrigin: "left bottom" }}>
      <div style={{ width: 124, height: 124, borderRadius: 18, border: "6px solid #fff", background: "#1f5fa8", color: C.wit, fontWeight: 800, fontSize: 92, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 6px 24px rgba(0,0,0,.3)" }}>P</div>
      <Icon n={ic} s={92} />
    </div>
  );
};

const Stap: React.FC<{ n: number; l: string; d: number }> = ({ n, l, d }) => {
  const p = useIn(d, 12);
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 22, position: "relative" }}>
      <div style={{ width: 70, height: 70, borderRadius: 35, background: C.creme, color: C.zwart, fontWeight: 800, fontSize: 40, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${p})` }}>{n}</div>
      <div style={{ fontWeight: 700, fontSize: 46, color: C.wit, opacity: Math.min(1, p), transform: `translateX(${(1 - p) * -30}px)`, textShadow: "0 2px 14px rgba(0,0,0,.7)" }}>{l}</div>
    </div>
  );
};

// Pin die het echte gebouw aanwijst in dronebeelden.
export const Pin: React.FC<{ p: [[number, number], [number, number]]; dur: number }> = ({ p, dur }) => {
  const f = useCurrentFrame();
  const v = useIn(14, 9);
  const t = Math.min(1, f / dur);
  const x = p[0][0] + (p[1][0] - p[0][0]) * t;
  const y = p[0][1] + (p[1][1] - p[0][1]) * t;
  const r = ((f - 20) % 24) / 24;
  if (f < 14) return null;
  return (
    <div style={{ position: "absolute", left: x, top: y }}>
      {f > 20 ? <div style={{ position: "absolute", left: -70 * r, top: -35 * r, width: 140 * r, height: 70 * r, borderRadius: "50%", border: `6px solid ${C.wit}`, opacity: 1 - r, boxSizing: "border-box" }} /> : null}
      <svg width={120} height={150} viewBox="0 0 120 150" style={{ position: "absolute", left: -60, top: -146 - (1 - v) * 160, opacity: Math.min(1, v * 2) }}>
        <path d="M60 148 C22 100 6 82 6 56 A54 54 0 0 1 114 56 C114 82 98 100 60 148 Z" fill={C.olijf} stroke={C.wit} strokeWidth={6} />
        <text x={60} y={72} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={42} fill={C.wit}>dok</text>
      </svg>
    </div>
  );
};
