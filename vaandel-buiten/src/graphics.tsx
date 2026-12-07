import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { FONT, KLEUR } from "./brand";
import { Gfx, Icoon } from "./config";
import { Woord, woordIndex } from "./plan";

const PADEN: Record<Icoon, React.ReactNode> = {
  pin: <><path d="M12 21s-6.5-6.2-6.5-11a6.5 6.5 0 0 1 13 0c0 4.800-6.500 11-6.500 11z" /><circle cx="12" cy="10" r="2.400" /></>,
  huis: <><path d="M3.500 11.500 12 4l8.500 7.500" /><path d="M6 10v9.500h12V10" /><path d="M10 19.500v-5h4v5" /></>,
  maat: <><path d="M3 12h18" /><path d="M6.500 8.500 3 12l3.500 3.500" /><path d="M17.500 8.500 21 12l-3.500 3.500" /></>,
  euro: <><path d="M17.500 6.500a6.500 6.500 0 1 0 0 11" /><path d="M4.500 10.500h9" /><path d="M4.500 13.500h9" /></>,
  kalender: <><rect x="4" y="5.500" width="16" height="14.500" rx="2" /><path d="M4 10h16" /><path d="M8.500 3.500v4" /><path d="M15.500 3.500v4" /></>,
  zon: <><circle cx="12" cy="12" r="4" /><path d="M12 2.500v3M12 18.500v3M2.500 12h3M18.500 12h3M5.300 5.300l2.100 2.100M16.600 16.600l2.100 2.100M5.300 18.700l2.100-2.100M16.600 7.400l2.100-2.100" /></>,
  auto: <><path d="M3 16.500v-3.500l2.200-5a2 2 0 0 1 1.800-1.200h10a2 2 0 0 1 1.800 1.200l2.200 5v3.500" /><path d="M3 13h18" /><circle cx="7.500" cy="17" r="1.800" /><circle cx="16.500" cy="17" r="1.800" /></>,
  fiets: <><circle cx="6" cy="16" r="3.500" /><circle cx="18" cy="16" r="3.500" /><path d="M6 16l4-7.500h5l3 7.500" /><path d="M10 8.500 13 16" /><path d="M8.500 6.500h3" /></>,
  vink: <path d="M5 12.500l4.500 4.500L19 7.500" />,
  blad: <><path d="M5 19c0-8 5-13 14-14 0 9-5 14-14 14z" /><path d="M5 19 13 11" /></>,
  weg: <><path d="M7 21 9.500 3" /><path d="M17 21 14.500 3" /><path d="M12 5v3M12 11v3M12 17v3" /></>,
};

const Ico: React.FC<{ naam: Icoon; maat: number; kleur: string }> = ({ naam, maat, kleur }) => (
  <svg width={maat} height={maat} viewBox="0 0 24 24" fill="none" stroke={kleur} strokeWidth={2.100} strokeLinecap="round" strokeLinejoin="round">
    {PADEN[naam]}
  </svg>
);

/** Frame (binnen de scène) waarop een accent verschijnt; zonder `bij` staat het er vanaf het begin, zonder animatie. */
const verschijnt = (woorden: Woord[], sceneStartSec: number, fps: number, bij?: string) => {
  if (!bij) return -1000;
  const k = woordIndex(woorden, bij);
  if (k < 0) throw new Error(`Accentwoord "${bij}" niet gevonden`);
  return Math.max(0, Math.round((woorden[k][0] - sceneStartSec - 0.06) * fps));
};

const usePop = (start: number) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: frame - start, fps, config: { damping: 15, stiffness: 190, mass: 0.7 } });
  return { p, zichtbaar: frame >= start };
};

const nl = (n: number) => Math.round(n).toLocaleString("nl-NL").replace(/ /g, ".");

const Label: React.FC<{ g: Extract<Gfx, { t: "label" }>; start: number }> = ({ g, start }) => {
  const frame = useCurrentFrame();
  const { p, zichtbaar } = usePop(start);
  if (!zichtbaar) return null;
  const n = g.tel ? interpolate(frame - start, [0, 16], [g.tel.van, g.tel.tot], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 0;
  const titel = g.tel ? g.titel.replace("{n}", nl(n)) : g.titel;
  const wiebel = interpolate(frame - start, [0, 5, 10, 16], [-14, 10, -4, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <div style={{
      display: "flex", alignItems: "center", gap: 22, alignSelf: "flex-start", maxWidth: 900,
      background: "rgba(245,241,232,0.95)", borderRadius: 24, padding: g.klein ? "16px 28px 16px 18px" : "20px 34px 22px 20px",
      boxShadow: "0 10px 34px rgba(0,0,0,0.28)", position: "relative", overflow: "hidden",
      opacity: Math.min(1, p * 1.6), transform: `translateX(${(1 - p) * -60}px) scale(${0.9 + 0.1 * p})`, transformOrigin: "left center",
    }}>
      <div style={{ position: "absolute", left: 0, bottom: 0, width: 9, height: `${p * 100}%`, background: KLEUR.bordeaux }} />
      {g.icoon ? (
        <div style={{
          width: g.klein ? 64 : 84, height: g.klein ? 64 : 84, borderRadius: 999, background: KLEUR.petrol, flexShrink: 0, marginLeft: 8,
          display: "flex", alignItems: "center", justifyContent: "center", transform: `rotate(${wiebel}deg)`,
        }}>
          <Ico naam={g.icoon} maat={g.klein ? 38 : 50} kleur={KLEUR.wit} />
        </div>
      ) : null}
      <div style={{ fontFamily: FONT, lineHeight: 1.12 }}>
        {g.kicker ? <div style={{ fontSize: 27, fontWeight: 900, letterSpacing: 3.200, textTransform: "uppercase", color: KLEUR.bordeaux, marginBottom: 6 }}>{g.kicker}</div> : null}
        <div style={{ fontSize: g.klein ? 44 : 62, fontWeight: 900, color: KLEUR.petrol, fontVariantNumeric: "tabular-nums" }}>{titel}</div>
        {g.sub ? <div style={{ fontSize: 34, fontWeight: 700, color: KLEUR.blauw, marginTop: 6 }}>{g.sub}</div> : null}
      </div>
    </div>
  );
};

const Pill: React.FC<{ tekst: string; start: number; icoon?: Icoon }> = ({ tekst, start, icoon }) => {
  const { p, zichtbaar } = usePop(start);
  if (!zichtbaar) return null;
  return (
    <div style={{
      display: "flex", alignItems: "center", gap: 14, alignSelf: "flex-start", background: KLEUR.petrol, color: KLEUR.wit, fontFamily: FONT,
      fontSize: 48, fontWeight: 900, padding: "14px 34px 16px 26px", borderRadius: 999, boxShadow: "0 8px 26px rgba(0,0,0,0.3)",
      border: `3px solid ${KLEUR.creme}`, opacity: Math.min(1, p * 1.6), transform: `translateY(${(1 - p) * 34}px) scale(${0.8 + 0.2 * p})`, transformOrigin: "left center",
    }}>
      <Ico naam={icoon ?? "vink"} maat={40} kleur={KLEUR.creme} />
      {tekst}
    </div>
  );
};

const Knop: React.FC<{ tekst: string; start: number }> = ({ tekst, start }) => {
  const frame = useCurrentFrame();
  const { p, zichtbaar } = usePop(start);
  if (!zichtbaar) return null;
  const stuiter = Math.abs(Math.sin(((frame - start) / 24) * Math.PI * 1.6)) * 14;
  return (
    <div style={{
      display: "flex", alignItems: "center", gap: 24, alignSelf: "flex-start", background: KLEUR.bordeaux, color: KLEUR.wit, fontFamily: FONT,
      fontSize: 62, fontWeight: 900, padding: "22px 30px 24px 44px", borderRadius: 999, boxShadow: "0 12px 36px rgba(0,0,0,0.35)",
      opacity: Math.min(1, p * 1.6), transform: `scale(${0.8 + 0.2 * p})`, transformOrigin: "left center",
    }}>
      {tekst}
      <div style={{ width: 84, height: 84, borderRadius: 999, background: KLEUR.creme, display: "flex", alignItems: "center", justifyContent: "center", transform: `translateY(${stuiter}px)` }}>
        <svg width={48} height={48} viewBox="0 0 24 24" fill="none" stroke={KLEUR.bordeaux} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 4v15" /><path d="M5.500 13 12 19.500 18.500 13" />
        </svg>
      </div>
    </div>
  );
};

/** Accenten van één scène, links uitgelijnd in het bovenste deel van het beeld. */
export const Accenten: React.FC<{ gfx: Gfx[]; woorden: Woord[]; sceneStartSec: number }> = ({ gfx, woorden, sceneStartSec }) => {
  const { fps } = useVideoConfig();
  const st = (bij?: string) => verschijnt(woorden, sceneStartSec, fps, bij);
  return (
    <div style={{ position: "absolute", left: 56, top: 400, width: 968, display: "flex", flexDirection: "column", gap: 20 }}>
      {gfx.map((g, i) => {
        if (g.t === "label") return <Label key={i} g={g} start={st(g.bij)} />;
        if (g.t === "knop") return <Knop key={i} tekst={g.tekst} start={st(g.bij)} />;
        return (
          <React.Fragment key={i}>
            {g.kop ? <Kop tekst={g.kop} /> : null}
            {g.items.map((it, k) => <Pill key={k} tekst={it.tekst} start={st(it.bij)} icoon={g.icoon} />)}
          </React.Fragment>
        );
      })}
    </div>
  );
};

const Kop: React.FC<{ tekst: string }> = ({ tekst }) => {
  const { p } = usePop(2);
  return (
    <div style={{
      alignSelf: "flex-start", fontFamily: FONT, fontSize: 30, fontWeight: 900, letterSpacing: 3.200, textTransform: "uppercase", color: KLEUR.petrol,
      background: "rgba(245,241,232,0.95)", padding: "10px 22px", borderRadius: 12, opacity: p, boxShadow: "0 6px 20px rgba(0,0,0,0.25)",
    }}>{tekst}</div>
  );
};

export const HookKicker: React.FC<{ tekst: string }> = ({ tekst }) => (
  <div style={{
    position: "absolute", left: 56, top: 400, fontFamily: FONT, fontSize: 32, fontWeight: 900, letterSpacing: 3.200, textTransform: "uppercase",
    color: KLEUR.wit, background: KLEUR.bordeaux, padding: "12px 24px 13px", borderRadius: 12, boxShadow: "0 6px 20px rgba(0,0,0,0.3)",
  }}>{tekst}</div>
);
