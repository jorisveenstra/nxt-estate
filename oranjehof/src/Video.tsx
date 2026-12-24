import React from "react";
import { AbsoluteFill, Audio, Img, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { colors, font } from "./brand";
import { ACCENT, BEREIK, BODY, FPS, HOOK, PAUZE, Shot, TAIL } from "./config";
import timing from "./timing.json";

type Woord = [number, number, string];
type Zin = { id: string; woorden: Woord[] };
type Deel = { duur: number; zinnen: Zin[] };
const T = timing as unknown as Record<string, Deel>;
const F = (s: number) => Math.round(s * FPS);

export const hookFrames = (b: number, h: number) => F(T[`b${b}h${h}`].duur + PAUZE);
export const bodyFrames = (b: number) => F(T[`b${b}`].duur + TAIL);

const kaal = (s: string) => s.replace(/[.,?!:]/g, "");
const woordTijd = (z: Zin, zoek: string) => {
  const q = zoek.split(" ");
  const i = z.woorden.findIndex((_, k) => q.every((w, j) => kaal(z.woorden[k + j]?.[2] ?? "") === w));
  if (i < 0) throw new Error(`"${zoek}" niet gevonden in ${z.id}`);
  return z.woorden[i][0];
};

type Seg = { clip: string; from: number; to: number; offset: number };
export const segmenten = (deel: Deel, shots: (id: string) => Shot[], eind: number): Seg[] => {
  const ruw = deel.zinnen.flatMap((z, zi) =>
    shots(z.id).map(([clip, offset, w]) => ({ clip, offset, at: w ? woordTijd(z, w) - 0.04 : zi === 0 ? 0 : z.woorden[0][0] - 0.06 })),
  );
  return ruw.map((s, i) => {
    const from = F(s.at);
    const to = i + 1 < ruw.length ? F(ruw[i + 1].at) : eind;
    const len = (to - from) / FPS;
    if (len < 0.6 || !BEREIK[s.clip].some(([a, b]) => s.offset >= a && s.offset + len <= b + 0.03)) {
      throw new Error(`${s.clip} @${s.offset}: shot van ${len.toFixed(2)} s valt buiten het bruikbare bereik (${eind})`);
    }
    return { clip: s.clip, from, to, offset: s.offset };
  });
};

const schaduw = "0 2px 5px rgba(0,0,0,0.65), 0 4px 26px rgba(0,0,0,0.6)";

const tekstLengte = (g: Woord[]) => g.map((w) => w[2]).join(" ").length;

// Zin -> zinsdelen op leestekens -> evenwichtige groepjes van maximaal ~26 tekens (geen losse woorden)
const verdeel = (woorden: Woord[]): Woord[][] => {
  const delen: Woord[][] = [[]];
  woorden.forEach((w, i) => {
    delen[delen.length - 1].push(w);
    if (/[.,?!:]$/.test(w[2]) && i < woorden.length - 1 && tekstLengte(delen[delen.length - 1]) > 10 && tekstLengte(woorden.slice(i + 1)) > 10) delen.push([]);
  });
  return delen.flatMap((d) => {
    const n = Math.ceil(tekstLengte(d) / 26);
    const doel = tekstLengte(d) / n;
    const uit: Woord[][] = [[]];
    let lengte = 0;
    d.forEach((w) => {
      if (uit.length < n && lengte + w[2].length / 2 > doel * uit.length) uit.push([]);
      uit[uit.length - 1].push(w);
      lengte += w[2].length + 1;
    });
    return uit;
  });
};

// Ondertitels: korte groepjes, het gesproken woord in het oranje van Oranjehof
const Ondertitels: React.FC<{ zinnen: Zin[]; groot?: boolean; top?: number }> = ({ zinnen, groot, top = 1130 }) => {
  const t = useCurrentFrame() / FPS;
  const groepen = zinnen.flatMap((z) => verdeel(z.woorden));
  const i = groepen.findIndex((g, k) => t >= g[0][0] - 0.05 && t < Math.min((groepen[k + 1]?.[0][0] ?? 1e9) - 0.05, g[g.length - 1][1] + 0.5));
  if (i < 0) return null;
  const g = groepen[i];
  return (
    <div style={{ position: "absolute", left: 70, right: 70, top, display: "flex", flexWrap: "wrap", justifyContent: "center", columnGap: 16, fontFamily: font, fontWeight: 800, fontSize: groot ? 72 : 62, lineHeight: 1.18, color: colors.white, textShadow: schaduw }}>
      {g.map((w, k) => (
        <span key={k} style={{ color: t >= w[0] - 0.03 && t < (g[k + 1]?.[0] ?? 1e9) - 0.03 ? "#FF9A4A" : colors.white }}>
          {w[2]}
        </span>
      ))}
    </div>
  );
};

const Accent: React.FC<{ van: number; tekst: string }> = ({ van, tekst }) => {
  const f = useCurrentFrame() - F(van);
  if (f < 0 || f > F(2.6)) return null;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 985, display: "flex", justifyContent: "center", opacity: interpolate(f, [0, 4], [0, 1], { extrapolateRight: "clamp" }) }}>
      <div style={{ background: colors.green, color: colors.cream, fontFamily: font, fontWeight: 500, fontSize: 42, padding: "18px 38px 20px", borderRadius: "34px 0 0 0", borderBottom: `6px solid ${colors.orange}` }}>{tekst}</div>
    </div>
  );
};

const Merk: React.FC = () => (
  <>
    <div style={{ position: "absolute", left: 60, top: 250, background: colors.cream, borderRadius: "30px 0 0 0", padding: "16px 24px 14px" }}>
      <Img src={staticFile("logo/oranjehof.png")} style={{ width: 176, display: "block" }} />
    </div>
    <div style={{ position: "absolute", right: 60, top: 262, fontFamily: font, fontWeight: 500, fontSize: 26, color: colors.white, textShadow: schaduw }}>Sfeerimpressie</div>
  </>
);

// Slot: slogan boven, ondertitel in het midden, knop ONDER de tekst met een pijl omlaag ("klik op de knop hieronder")
const Cta: React.FC = () => (
  <>
    <div style={{ position: "absolute", left: 190, width: 700, top: 700, height: 215, background: colors.green, borderRadius: "80px 0 0 0", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: font }}>
      <div style={{ color: colors.cream, fontWeight: 800, fontSize: 54, lineHeight: 1.15, textAlign: "center" }}>
        Nieuw wonen in Mook.
        <br />
        Welkom in <span style={{ color: colors.orange }}>Oranjehof</span>.
      </div>
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1165, display: "flex", flexDirection: "column", alignItems: "center", fontFamily: font }}>
      <div style={{ background: colors.orange, color: colors.white, fontWeight: 800, fontSize: 46, padding: "24px 60px 27px", borderRadius: 70, boxShadow: "0 6px 26px rgba(0,0,0,0.35)" }}>Plan een afspraak</div>
      <svg width={74} height={92} viewBox="0 0 74 92" style={{ marginTop: 20, filter: "drop-shadow(0 2px 8px rgba(0,0,0,0.6))" }}>
        <path d="M37 6 V80 M9 52 L37 82 L65 52" fill="none" stroke={colors.white} strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </div>
  </>
);

const Beeld: React.FC<{ segs: Seg[] }> = ({ segs }) => (
  <>
    {segs.map((s, i) => (
      <Sequence key={i} from={s.from} durationInFrames={s.to - s.from}>
        <OffthreadVideo src={staticFile(`clips/${s.clip}.mp4`)} startFrom={Math.round(s.offset * FPS)} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </Sequence>
    ))}
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0) 50%, rgba(0,0,0,0.28) 63%, rgba(0,0,0,0) 78%)" }} />
  </>
);

export const HookDeel: React.FC<{ body: number; hook: number }> = ({ body, hook }) => {
  const d = T[`b${body}h${hook}`];
  return (
    <AbsoluteFill style={{ background: colors.ink }}>
      <Beeld segs={segmenten(d, () => HOOK[body][hook], hookFrames(body, hook))} />
      <Merk />
      <Ondertitels zinnen={d.zinnen} groot />
    </AbsoluteFill>
  );
};

export const BodyDeel: React.FC<{ body: number }> = ({ body }) => {
  const d = T[`b${body}`];
  const cta = d.zinnen[d.zinnen.length - 1];
  const inCta = useCurrentFrame() >= F(cta.woorden[0][0] - 0.06);
  return (
    <AbsoluteFill style={{ background: colors.ink }}>
      <Beeld segs={segmenten(d, (id) => BODY[body][id], bodyFrames(body))} />
      <Merk />
      {ACCENT[body].map(([z, w, tekst]) => (
        <Accent key={tekst} van={woordTijd(d.zinnen.find((x) => x.id === z)!, w)} tekst={tekst} />
      ))}
      {inCta ? <Cta /> : null}
      <Ondertitels zinnen={d.zinnen} top={inCta ? 960 : 1130} />
    </AbsoluteFill>
  );
};

export const Volledig: React.FC<{ body: number; hook: number }> = ({ body, hook }) => {
  const { durationInFrames } = useVideoConfig();
  const hf = hookFrames(body, hook);
  const stemEind = hf + F(T[`b${body}`].duur);
  return (
    <AbsoluteFill>
      <Sequence durationInFrames={hf}>
        <HookDeel body={body} hook={hook} />
        <Audio src={staticFile(`vo/b${body}h${hook}.wav`)} />
      </Sequence>
      <Sequence from={hf}>
        <BodyDeel body={body} />
        <Audio src={staticFile(`vo/b${body}.wav`)} />
      </Sequence>
      {/* Muziek (ElevenLabs music_v1) zacht onder de stem, na de laatste zin iets op en dan uit */}
      <Audio
        src={staticFile("muziek/achtergrond.mp3")}
        volume={(f) => interpolate(f, [0, 8, stemEind, stemEind + 8, durationInFrames - 12, durationInFrames], [0, 0.13, 0.13, 0.26, 0.26, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}
      />
    </AbsoluteFill>
  );
};
