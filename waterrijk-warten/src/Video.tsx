import React from "react";
import {
  AbsoluteFill, Audio, Easing, interpolate, OffthreadVideo, Sequence, spring, staticFile,
  useCurrentFrame, useVideoConfig,
} from "remotion";
import { C, FPS, SANS, SLAB } from "./brand";
import { BODY_SHOTS, HOOK_SHOTS, Shot } from "./config";
import timing from "./timing.json";

type W = [number, number, string];
type T = { hook: W[]; body: W[]; cta: W[]; bodyStart: number; duur: number };
const TT = timing as unknown as Record<string, T>;
const CLIPLEN = 8;
const VOORDEUR_MAX = 4.6; // daarna verandert de gevel in de AI-clip: niet gebruiken

export const getDuration = (hook: number) => Math.ceil((TT[`h${hook}`].duur + 0.6) * FPS);

const woordTijd = (t: T, s: Shot) => (s.deel === "hook" ? t.hook : s.deel === "body" ? t.body : t.cta)[s.woord][0];
const bodyZin = (t: T, i: number) => t.body[i][0];

// ---------- footage: altijd beeldvullend, harde cuts ----------
const Footage: React.FC<{ hook: number }> = ({ hook }) => {
  const t = TT[`h${hook}`];
  const shots = [...HOOK_SHOTS[hook], ...BODY_SHOTS];
  const eind = getDuration(hook);
  return (
    <AbsoluteFill style={{ backgroundColor: C.navy }}>
      {shots.map((s, i) => {
        const van = i === 0 ? 0 : Math.round(woordTijd(t, s) * FPS - 2);
        const tot = i + 1 < shots.length ? Math.round(woordTijd(t, shots[i + 1]) * FPS - 2) : eind;
        const dur = tot - van;
        const max = s.clip === "voordeur" ? VOORDEUR_MAX : CLIPLEN;
        const rate = Math.min(1, Math.max(0.6, (max - s.van - 0.05) / (dur / FPS)));
        return (
          <Sequence key={i} from={van} durationInFrames={dur} premountFor={30}>
            <OffthreadVideo src={staticFile(`clips/${s.clip}.mp4`)} startFrom={Math.round(s.van * FPS)}
              playbackRate={rate} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          </Sequence>
        );
      })}
      {/* lichte verlopen voor leesbaarheid, geen balken */}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(7,28,44,0.45) 0%, rgba(7,28,44,0) 16%, rgba(7,28,44,0) 55%, rgba(7,28,44,0.55) 100%)" }} />
    </AbsoluteFill>
  );
};

// ---------- bouwstenen ----------
const useIn = (delay = 0, damping = 14) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  return spring({ frame: f - delay, fps, config: { damping, mass: 0.7 } });
};

const Icon: React.FC<{ naam: string; size?: number; kleur?: string }> = ({ naam, size = 56, kleur = C.wit }) => {
  const p: Record<string, React.ReactNode> = {
    huis: <path d="M4 11 12 4l8 7v9h-5v-6H9v6H4z" />,
    bed: <path d="M3 18V7h2v6h6V9h7a3 3 0 0 1 3 3v6h-2v-2H5v2zM7.5 12.5a2 2 0 1 0 0-4 2 2 0 0 0 0 4z" />,
    meter: <path d="M3 8h18v8H3zm3 0v4m3-4v3m3-3v4m3-4v3m3-3v4" fill="none" stroke={kleur} strokeWidth={1.6} />,
    euro: <path d="M17 6.5A6.5 6.5 0 1 0 17 17.5M5 10.5h8M5 13.5h8" fill="none" stroke={kleur} strokeWidth={2} />,
    fiets: <g fill="none" stroke={kleur} strokeWidth={1.8}><circle cx="6" cy="16" r="3.5" /><circle cx="18" cy="16" r="3.5" /><path d="M6 16l4-7h6l2 7M10 9l3 7h5M9 6h3" /></g>,
    lopen: <g fill="none" stroke={kleur} strokeWidth={1.8}><circle cx="13" cy="4.5" r="1.8" /><path d="M10 21l2-6-2-3 1-4 4 3 3 1M12 15l3 2v4M10 8l-3 3" /></g>,
    boot: <g fill="none" stroke={kleur} strokeWidth={1.8}><path d="M12 3v12M12 4l6 9h-6M3 16h18l-3 4H6z" /></g>,
    pin: <path d="M12 2a7 7 0 0 0-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z" />,
    water: <path d="M2 9c3-3 5 3 8 0s5 3 8 0 4 0 4 0M2 15c3-3 5 3 8 0s5 3 8 0 4 0 4 0" fill="none" stroke={kleur} strokeWidth={2} />,
    blad: <path d="M5 19C5 9 11 5 20 4c-1 9-5 15-15 15zm0 0 8-8" fill="none" stroke={kleur} strokeWidth={1.8} />,
  };
  return <svg width={size} height={size} viewBox="0 0 24 24" fill={kleur}>{p[naam]}</svg>;
};

// Golflijn (water-motief) die zich tekent
const Golf: React.FC<{ breedte: number; delay?: number; kleur?: string }> = ({ breedte, delay = 0, kleur = C.blauw }) => {
  const f = useCurrentFrame();
  const p = interpolate(f - delay, [0, 18], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const d = Array.from({ length: 9 }, (_, i) => `${i === 0 ? "M" : "Q"}${i === 0 ? "0 10" : `${i * breedte / 8 - breedte / 16} ${i % 2 ? 0 : 20} ${i * breedte / 8} 10`}`).join(" ");
  return (
    <svg width={breedte} height={22} style={{ overflow: "visible" }}>
      <path d={d} fill="none" stroke={kleur} strokeWidth={5} strokeLinecap="round" strokeDasharray={breedte * 1.4} strokeDashoffset={breedte * 1.4 * (1 - p)} />
    </svg>
  );
};

const Kaart: React.FC<{ children: React.ReactNode; delay?: number; van?: "links" | "rechts" | "onder"; style?: React.CSSProperties }> = ({ children, delay = 0, van = "links", style }) => {
  const s = useIn(delay);
  const dx = van === "links" ? -80 : van === "rechts" ? 80 : 0;
  const dy = van === "onder" ? 60 : 0;
  return (
    <div style={{ opacity: s, transform: `translate(${dx * (1 - s)}px, ${dy * (1 - s)}px)`, background: "rgba(7,28,44,0.82)", borderLeft: `8px solid ${C.blauw}`, borderRadius: 18, padding: "20px 30px", color: C.wit, display: "flex", alignItems: "center", gap: 20, boxShadow: "0 12px 40px rgba(0,0,0,0.25)", ...style }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ boven?: string; groot: string; icoon?: string; delay?: number; van?: "links" | "rechts" | "onder"; grootte?: number }> = ({ boven, groot, icoon, delay = 0, van, grootte = 58 }) => (
  <Kaart delay={delay} van={van}>
    {icoon && <div style={{ background: C.accent, borderRadius: 14, padding: 10, display: "flex" }}><Icon naam={icoon} size={grootte * 0.85} /></div>}
    <div>
      {boven && <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 28, letterSpacing: 2, textTransform: "uppercase", color: C.blauw }}>{boven}</div>}
      <div style={{ fontFamily: SLAB, fontWeight: 800, fontSize: grootte, lineHeight: 1.05 }}>{groot}</div>
    </div>
  </Kaart>
);

const Tag: React.FC<{ tekst: string; delay?: number; icoon?: string }> = ({ tekst, delay = 0, icoon }) => {
  const s = useIn(delay, 12);
  return (
    <div style={{ transform: `scale(${0.6 + 0.4 * s})`, opacity: s, transformOrigin: "left center", display: "inline-flex", alignItems: "center", gap: 12, background: C.blauw, color: C.navy, fontFamily: SANS, fontWeight: 900, fontSize: 38, padding: "12px 26px", borderRadius: 999 }}>
      {icoon && <Icon naam={icoon} size={40} kleur={C.navy} />}{tekst}
    </div>
  );
};

// ---------- graphics per scène (posities in de bovenste helft; ondertitels onderin) ----------
const Pos: React.FC<{ children: React.ReactNode; top?: number; gap?: number }> = ({ children, top = 300, gap = 22 }) => (
  <div style={{ position: "absolute", left: 64, right: 64, top, display: "flex", flexDirection: "column", alignItems: "flex-start", gap }}>{children}</div>
);

const sceneGraphics = (hook: number, t: T): { van: number; tot: number; el: React.ReactNode }[] => {
  const z = (i: number) => bodyZin(t, i);
  const ctaStart = t.cta[0][0];
  const hookEl: Record<number, React.ReactNode> = {
    1: <Pos top={330}><Tag tekst="Fries watersportdorp" icoon="boot" /><Golf breedte={420} delay={8} /></Pos>,
    2: <Pos top={330}><Tag tekst="Voor starters" icoon="huis" /><Label boven="Vanaf" groot="€ 294.250" icoon="euro" delay={Math.round((t.hook[8][0]) * FPS)} grootte={84} /></Pos>,
    3: <Pos top={330}><Tag tekst="Welkom in Warten" icoon="pin" delay={Math.round(t.hook[11][0] * FPS)} /><Golf breedte={420} delay={Math.round(t.hook[11][0] * FPS) + 6} /></Pos>,
  };
  const L = (s: number) => Math.round(s * FPS);
  return [
    { van: 0, tot: t.bodyStart, el: hookEl[hook] },
    { van: z(0), tot: z(12), el: <Pos><Tag tekst="Nu in verkoop" /><Label boven="Waterrijk Warten · fase 2" groot="8 moderne rijwoningen" icoon="huis" delay={L(t.body[8][0] - z(0))} grootte={60} /></Pos> },
    { van: z(12), tot: z(27), el: <Pos><Label groot="Tussenwoning" icoon="huis" grootte={52} /><Label groot="Hoekwoning" icoon="huis" delay={L(t.body[19][0] - z(12))} grootte={52} /><Label boven="Woonoppervlak" groot="76 – 87 m²" icoon="meter" delay={L(t.body[21][0] - z(12))} van="rechts" grootte={66} /></Pos> },
    { van: z(27), tot: z(44), el: <Pos><Label groot="2 slaapkamers" icoon="bed" delay={L(t.body[30][0] - z(27))} grootte={56} /><Label groot="Slimme indeling" icoon="blad" delay={L(t.body[33][0] - z(27))} grootte={56} /><Label boven="Kavel" groot="138 – 234 m²" icoon="meter" delay={L(t.body[37][0] - z(27))} van="rechts" grootte={66} /></Pos> },
    { van: z(44), tot: z(52), el: <Pos top={360}><Tag tekst="Prijzen" icoon="euro" /><Label boven="van" groot="€ 294.250" delay={L(t.body[48][0] - z(44))} grootte={86} /><Label boven="tot" groot="€ 339.000" delay={L(t.body[50][0] - z(44))} van="rechts" grootte={86} /></Pos> },
    { van: z(52), tot: z(65), el: <Pos><Tag tekst="Rust" icoon="blad" delay={L(t.body[57][0] - z(52))} /><Tag tekst="Ruimte" icoon="huis" delay={L(t.body[57][0] - z(52)) + 6} /><Tag tekst="Waterrijk & groen" icoon="water" delay={L(t.body[61][0] - z(52))} /><Golf breedte={460} delay={L(t.body[61][0] - z(52)) + 6} /></Pos> },
    { van: z(65), tot: z(85), el: <Pos><Label groot="Fietsen" icoon="fiets" grootte={52} /><Label groot="Wandelen" icoon="lopen" delay={L(t.body[69][0] - z(65))} grootte={52} /><Label groot="Varen op de Friese meren" icoon="boot" delay={L(t.body[76][0] - z(65))} grootte={52} /></Pos> },
    { van: z(85), tot: ctaStart, el: <Pos><Label boven="Centrum Leeuwarden" groot="26 minuten" icoon="pin" delay={L(t.body[87][0] - z(85))} grootte={80} /><Golf breedte={520} delay={L(t.body[87][0] - z(85)) + 8} /></Pos> },
  ];
};

// ---------- ondertitels: groepjes van max. 4 woorden, actief woord blauw ----------
const Ondertitels: React.FC<{ t: T; hook: number }> = ({ t }) => {
  const f = useCurrentFrame();
  const nu = f / FPS;
  const alle = [...t.hook, ...t.body, ...t.cta];
  const groepen: W[][] = [];
  let g: W[] = [];
  alle.forEach((w, i) => {
    g.push(w);
    const eindZin = /[.?!:]$/.test(w[2]);
    const pauze = i + 1 < alle.length && alle[i + 1][0] - w[1] > 0.25;
    if (g.length >= 4 || eindZin || pauze || /,$/.test(w[2]) && g.length >= 2) { groepen.push(g); g = []; }
  });
  if (g.length) groepen.push(g);
  const ctaStart = t.cta[0][0];
  const idx = groepen.findIndex((gr, i) => nu >= gr[0][0] - 0.05 && (i + 1 >= groepen.length || nu < groepen[i + 1][0][0] - 0.05));
  if (idx < 0 || nu >= ctaStart - 0.05) return null; // tijdens CTA staat de tekst in de eindkaart
  const gr = groepen[idx];
  const s = spring({ frame: f - Math.round(gr[0][0] * FPS), fps: FPS, config: { damping: 16, mass: 0.5 } });
  return (
    <div style={{ position: "absolute", left: 60, right: 60, top: 1290, textAlign: "center", transform: `scale(${0.85 + 0.15 * s})` }}>
      <span style={{ fontFamily: SANS, fontWeight: 900, fontSize: 70, lineHeight: 1.15, color: C.wit, textShadow: "0 4px 18px rgba(7,28,44,0.85), 0 2px 4px rgba(7,28,44,0.9)" }}>
        {gr.map((w, i) => (
          <span key={i} style={{ color: nu >= w[0] - 0.03 && nu < w[1] + 0.12 ? C.blauw : C.wit }}>{w[2].replace(/[,.:]$/, "")} </span>
        ))}
      </span>
    </div>
  );
};

// ---------- vaste elementen ----------
const Logo: React.FC = () => (
  <div style={{ position: "absolute", top: 90, left: 64, display: "flex", alignItems: "center", gap: 16 }}>
    <div style={{ background: "rgba(255,255,255,0.92)", borderRadius: 14, padding: "12px 20px", lineHeight: 1.0 }}>
      <div style={{ fontFamily: SLAB, fontWeight: 700, fontSize: 34, color: C.navy }}>Waterrijk Warten</div>
      <div style={{ fontFamily: SLAB, fontWeight: 700, fontSize: 34, color: C.blauw }}>Fase 2</div>
    </div>
  </div>
);

const Voortgang: React.FC<{ totaal: number }> = ({ totaal }) => {
  const f = useCurrentFrame();
  return <div style={{ position: "absolute", top: 0, left: 0, height: 10, width: `${(f / totaal) * 100}%`, background: C.blauw }} />;
};

const Eindkaart: React.FC<{ t: T }> = ({ t }) => {
  const f = useCurrentFrame();
  const knop = useIn(Math.round((t.cta[0][1]) * FPS - t.cta[0][0] * FPS) + 8);
  const puls = 1 + 0.03 * Math.sin(f / 5);
  return (
    <div style={{ position: "absolute", left: 64, right: 64, bottom: 200, display: "flex", flexDirection: "column", alignItems: "center", gap: 26 }}>
      <Kaart van="onder" style={{ flexDirection: "column", alignItems: "center", borderLeft: "none", borderTop: `8px solid ${C.blauw}`, padding: "34px 40px", width: "100%" }}>
        <div style={{ fontFamily: SLAB, fontWeight: 800, fontSize: 64, textAlign: "center", lineHeight: 1.08 }}>Waterrijk Warten<span style={{ color: C.blauw }}> · fase 2</span></div>
        <div style={{ fontFamily: SANS, fontWeight: 500, fontSize: 36, color: C.licht }}>8 rijwoningen · € 294.250 – € 339.000</div>
      </Kaart>
      <div style={{ opacity: knop, transform: `scale(${(0.7 + 0.3 * knop) * puls})`, background: C.blauw, color: C.navy, fontFamily: SANS, fontWeight: 900, fontSize: 48, padding: "24px 48px", borderRadius: 999, boxShadow: "0 10px 30px rgba(0,0,0,0.3)" }}>
        Schrijf je vrijblijvend in ›
      </div>
      <div style={{ opacity: knop, fontFamily: SANS, fontWeight: 700, fontSize: 32, color: C.wit, textShadow: "0 2px 10px rgba(7,28,44,0.9)" }}>nieuwbouw-leeuwarden.nl</div>
    </div>
  );
};

export const WartenVideo: React.FC<{ hook: number }> = ({ hook }) => {
  const t = TT[`h${hook}`];
  const totaal = getDuration(hook);
  const ctaStart = Math.round(t.cta[0][0] * FPS - 2);
  return (
    <AbsoluteFill style={{ backgroundColor: C.navy }}>
      <Footage hook={hook} />
      {sceneGraphics(hook, t).map((s, i) => {
        const van = Math.round(s.van * FPS - 2);
        return <Sequence key={i} from={Math.max(0, van)} durationInFrames={Math.round(s.tot * FPS - 2) - Math.max(0, van)}>{s.el}</Sequence>;
      })}
      <Logo />
      <Voortgang totaal={totaal} />
      <Ondertitels t={t} hook={hook} />
      <Sequence from={ctaStart}><Eindkaart t={t} /></Sequence>
      <Audio src={staticFile(`vo/h${hook}.wav`)} />
    </AbsoluteFill>
  );
};
