import React from "react";
import { AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, Series, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import timingData from "./timing.json";
import { FONT, FPS, KLEUR } from "./brand";
import { BODIES, CLIP_DUUR, MUZIEK, STANDAARD_DUUR, Shot } from "./config";
import { useLato } from "./font";

type Woord = { t: string; s: number; e: number };
type Scene = { id: string; start: number; end: number; words: Woord[] };
export type Timing = { frames: number; scenes: Scene[] };
const timing = timingData as unknown as Record<string, Timing>;

const sleutel = (body: string, hook: number) => (hook ? `${body}h${hook}-hook` : `${body}-body`);

// ---------- beeld: clips met harde cuts ----------
type Gepland = { clip: string; van: number; start: number; frames: number };

const planShots = (body: string, hook: number): Gepland[] => {
  const t = timing[sleutel(body, hook)];
  const uit: Gepland[] = [];
  t.scenes.forEach((sc, i) => {
    const shots: Shot[] = hook ? BODIES[body].hooks[hook - 1] : BODIES[body].scenes[sc.id].shots;
    const a = i === 0 ? 0 : Math.round(sc.start * FPS);
    const b = i === t.scenes.length - 1 ? t.frames : Math.round(t.scenes[i + 1].start * FPS);
    const per = (b - a) / shots.length;
    shots.forEach(([clip, van], k) => {
      const start = Math.round(a + per * k);
      uit.push({ clip, van, start, frames: Math.round(a + per * (k + 1)) - start });
    });
  });
  return uit;
};

const Beeld: React.FC<{ body: string; hook: number }> = ({ body, hook }) => (
  <AbsoluteFill style={{ backgroundColor: "#000" }}>
    {planShots(body, hook).map((s, i) => {
      const beschikbaar = (CLIP_DUUR[s.clip] ?? STANDAARD_DUUR) - s.van - 0.1;
      const nodig = s.frames / FPS;
      return (
        <Sequence key={i} from={s.start} durationInFrames={s.frames}>
          <OffthreadVideo muted src={staticFile(`clips/${s.clip}.mp4`)} startFrom={Math.round(s.van * FPS)}
            playbackRate={Math.min(1, beschikbaar / nodig)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        </Sequence>
      );
    })}
    {/* lichte verloopjes voor leesbaarheid van logo en ondertitels; het beeld blijft schermvullend */}
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.38) 0%, rgba(0,0,0,0) 16%, rgba(0,0,0,0) 62%, rgba(0,0,0,0.5) 100%)" }} />
  </AbsoluteFill>
);

// ---------- ondertitels per woord ----------
const groepen = (woorden: Woord[]) => {
  const uit: Woord[][] = [];
  let cur: Woord[] = [];
  for (const w of woorden) {
    const len = cur.reduce((n, x) => n + x.t.length + 1, 0);
    if (cur.length && (cur.length >= 4 || len + w.t.length > 22)) {
      uit.push(cur);
      cur = [];
    }
    cur.push(w);
    if (/[,.?!]$/.test(w.t)) {
      uit.push(cur);
      cur = [];
    }
  }
  if (cur.length) uit.push(cur);
  return uit;
};

const Ondertitels: React.FC<{ t: Timing }> = ({ t }) => {
  const frame = useCurrentFrame();
  const sec = frame / FPS;
  const alle = t.scenes.flatMap((s) => groepen(s.words));
  const i = alle.findIndex((g, k) => sec >= g[0].s - 0.05 && sec < (alle[k + 1] ? Math.min(alle[k + 1][0].s - 0.05, g[g.length - 1].e + 0.6) : g[g.length - 1].e + 0.4));
  if (i < 0) return null;
  const g = alle[i];
  return (
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 430 }}>
      <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "6px 14px", maxWidth: 900, fontFamily: FONT, fontWeight: 900, fontSize: 66, lineHeight: 1.12, color: KLEUR.wit, textShadow: "0 3px 14px rgba(0,0,0,0.85), 0 0 3px rgba(0,0,0,0.9)" }}>
        {g.map((w, k) => {
          const actief = sec >= w.s - 0.03 && sec < (g[k + 1] ? g[k + 1].s - 0.03 : w.e + 0.6);
          return (
            <span key={k} style={{ padding: "2px 12px", borderRadius: 8, backgroundColor: actief ? KLEUR.rood : "transparent", textShadow: actief ? "none" : undefined }}>
              {w.t}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

// ---------- tekstaccenten ----------
const Chips: React.FC<{ body: string; t: Timing }> = ({ body, t }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const items: { tekst: string; van: number; tot: number; rij: number }[] = [];
  t.scenes.forEach((sc, i) => {
    const chips = BODIES[body].scenes[sc.id]?.chips ?? [];
    const eind = Math.round((t.scenes[i + 1]?.start ?? t.frames / FPS) * FPS) - 2;
    chips.forEach((c, k) => {
      const w = sc.words.find((x) => x.t.toLowerCase().startsWith(c.na.toLowerCase()));
      if (!w) throw new Error(`Chip-woord "${c.na}" niet gevonden in ${body} ${sc.id}`);
      items.push({ tekst: c.tekst, van: Math.round(w.s * FPS), tot: eind, rij: k });
    });
  });
  return (
    <AbsoluteFill>
      {items.map((c, i) => {
        if (frame < c.van || frame >= c.tot) return null;
        const p = spring({ frame: frame - c.van, fps, config: { damping: 15, stiffness: 150 } });
        return (
          <div key={i} style={{ position: "absolute", left: 0, top: 300 + c.rij * 112, transform: `translateX(${interpolate(p, [0, 1], [-760, 0])}px)`, display: "flex", alignItems: "stretch", boxShadow: "0 6px 22px rgba(0,0,0,0.35)" }}>
            <div style={{ width: 14, backgroundColor: KLEUR.koper }} />
            <div style={{ backgroundColor: KLEUR.rood, color: KLEUR.wit, fontFamily: FONT, fontWeight: 900, fontSize: 46, padding: "20px 34px 22px 28px", borderRadius: "0 12px 12px 0", whiteSpace: "nowrap", textTransform: "uppercase", letterSpacing: 0.5 }}>
              {c.tekst}
            </div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// ---------- CTA-knop in de laatste zin ----------
const Knop: React.FC<{ body: string; t: Timing }> = ({ body, t }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const cta = t.scenes.find((s) => s.id === "cta2");
  if (!cta) return null;
  const van = Math.round(cta.start * FPS) + 6;
  if (frame < van) return null;
  const p = spring({ frame: frame - van, fps, config: { damping: 13, stiffness: 140 } });
  const pols = 1 + 0.035 * Math.sin(((frame - van) / fps) * Math.PI * 2.2);
  const pijl = 10 * Math.sin(((frame - van) / fps) * Math.PI * 2.2);
  return (
    <AbsoluteFill style={{ alignItems: "center" }}>
      <div style={{ position: "absolute", top: 1000, transform: `scale(${p * pols})`, display: "flex", flexDirection: "column", alignItems: "center", gap: 18 }}>
        <div style={{ backgroundColor: KLEUR.rood, color: KLEUR.wit, fontFamily: FONT, fontWeight: 900, fontSize: 58, padding: "30px 56px 34px", borderRadius: 60, textTransform: "uppercase", boxShadow: "0 10px 30px rgba(0,0,0,0.45)", border: `5px solid ${KLEUR.wit}`, whiteSpace: "nowrap" }}>
          {BODIES[body].knop}
        </div>
        <svg width="90" height="90" viewBox="0 0 90 90" style={{ transform: `translateY(${pijl}px)`, filter: "drop-shadow(0 4px 10px rgba(0,0,0,0.6))" }}>
          <path d="M45 10 V70 M20 46 L45 72 L70 46" stroke={KLEUR.wit} strokeWidth="11" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
    </AbsoluteFill>
  );
};

const Logo: React.FC = () => (
  <Img src={staticFile("logo-wit.svg")} style={{ position: "absolute", top: 96, left: 56, width: 330, filter: "drop-shadow(0 2px 8px rgba(0,0,0,0.55))" }} />
);

// ---------- één deel (hook of body) ----------
export const Deel: React.FC<{ body: string; hook: number; metAudio?: boolean }> = ({ body, hook, metAudio }) => {
  useLato();
  const t = timing[sleutel(body, hook)];
  return (
    <AbsoluteFill>
      <Beeld body={body} hook={hook} />
      <Logo />
      {!hook && <Chips body={body} t={t} />}
      {!hook && <Knop body={body} t={t} />}
      <Ondertitels t={t} />
      {metAudio && <Audio src={staticFile(`vo/${sleutel(body, hook)}.wav`)} />}
    </AbsoluteFill>
  );
};

// ---------- muziek met ducking ----------
export const muziekVolume = (body: string, hook: number) => {
  const th = timing[sleutel(body, hook)];
  const tb = timing[sleutel(body, 0)];
  const off = th.frames / FPS;
  const totaal = (th.frames + tb.frames) / FPS;
  const zinnen = [...th.scenes.map((s) => [s.start, s.end]), ...tb.scenes.map((s) => [s.start + off, s.end + off])];
  return (f: number) => {
    const sec = f / FPS;
    // afstand tot de dichtstbijzijnde gesproken zin -> vloeiend tussen 'onder stem' en 'pauze'
    const afstand = Math.min(...zinnen.map(([a, b]) => (sec < a ? a - sec : sec > b ? sec - b : 0)));
    const niveau = interpolate(afstand, [0.1, 0.5], [MUZIEK.onderStem, MUZIEK.pauze], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    const fade = Math.min(interpolate(sec, [0, MUZIEK.fadeIn], [0, 1], { extrapolateRight: "clamp" }), interpolate(sec, [totaal - MUZIEK.fadeUit, totaal - 0.05], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
    return niveau * fade;
  };
};

// ---------- complete video ----------
export const Video: React.FC<{ body: string; hook: number; alleenAudio?: boolean }> = ({ body, hook, alleenAudio }) => {
  const th = timing[sleutel(body, hook)];
  const tb = timing[sleutel(body, 0)];
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <Series>
        <Series.Sequence durationInFrames={th.frames}>
          {alleenAudio ? <Audio src={staticFile(`vo/${sleutel(body, hook)}.wav`)} /> : <Deel body={body} hook={hook} metAudio />}
        </Series.Sequence>
        <Series.Sequence durationInFrames={tb.frames}>
          {alleenAudio ? <Audio src={staticFile(`vo/${sleutel(body, 0)}.wav`)} /> : <Deel body={body} hook={0} metAudio />}
        </Series.Sequence>
      </Series>
      <Audio src={staticFile("muziek/muziek.mp3")} volume={muziekVolume(body, hook)} />
    </AbsoluteFill>
  );
};
