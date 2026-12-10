import React from "react";
import { AbsoluteFill, Audio, Img, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { FONT, KLEUR } from "./brand";
import { GFX, HOOK_KICKER, TOON } from "./config";
import { Accenten, HookKicker } from "./graphics";
import { bodyFrames, bodyScenes, CLIP_DUUR, FPS, hookFrames, hookScene, kaal, Scene, spraak, totaalFrames, Woord } from "./plan";

// Muziek (public/muziek/bed.mp3): 0,54 s stilte vooraf, het slotakkoord sterft uit rond 66,9 s.
const MUZIEK_BEGIN = 0.54;
const MUZIEK_SLOT = 66.9;
const MUZIEK_LAAG = 0.12; // onder de stem (ca. 18 dB onder de voice-over)
const MUZIEK_HOOG = 0.26; // in pauzes en de uitloop

/** Eén bronbeeld uit public/frames/<clip>/ (door scripts/render.mjs met ffmpeg uit de clip gehaald, 24 fps = 1 op 1). */
const ClipBeeld: React.FC<{ clip: string; vanaf: number }> = ({ clip, vanaf }) => {
  const frame = useCurrentFrame();
  const n = Math.min(CLIP_DUUR * FPS, vanaf + frame + 1);
  return (
    <Img
      src={staticFile(`frames/${clip}/${String(n).padStart(4, "0")}.jpg`)}
      style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }}
    />
  );
};

/** Beeldvullende clips met harde cuts; geen overgangen. */
const Beeld: React.FC<{ scene: Scene }> = ({ scene }) => (
  <>
    {scene.shots.map((s, i) => (
      <Sequence key={i} from={s.start} durationInFrames={s.eind - s.start} layout="none">
        <ClipBeeld clip={s.clip} vanaf={Math.round(s.from * FPS)} />
      </Sequence>
    ))}
  </>
);

type Blok = { start: number; eind: number; woorden: { s: number; e: number; t: string }[] };

/** Knipt de woorden in korte ondertitelblokken (max. 3 woorden / ca. 20 tekens, breekt op leestekens). */
const blokken = (woorden: Woord[]): Blok[] => {
  const uit: Blok[] = [];
  let cur: Blok["woorden"] = [];
  const klaar = () => {
    if (cur.length) uit.push({ start: cur[0].s, eind: cur[cur.length - 1].e, woorden: cur });
    cur = [];
  };
  for (const [s, e, w] of woorden) {
    const k = kaal(w);
    const t = k in TOON ? TOON[k] : w;
    if (t) {
      const lengte = cur.reduce((n, x) => n + x.t.length + 1, 0);
      if (cur.length >= 3 || (cur.length > 0 && lengte + t.length > 20)) klaar();
      cur.push({ s, e, t });
    }
    if (/[.?!,:]$/.test(w)) klaar();
  }
  klaar();
  return uit;
};

const Ondertitels: React.FC<{ woorden: Woord[] }> = ({ woorden }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const bl = React.useMemo(() => blokken(woorden), [woorden]);
  const i = bl.findIndex((b, k) => t >= b.start - 0.05 && t < (k + 1 < bl.length ? Math.min(bl[k + 1].start - 0.05, b.eind + 0.6) : b.eind + 0.5));
  if (i < 0) return null;
  const b = bl[i];
  const sinds = t - (b.start - 0.05);
  const schaal = 0.94 + 0.06 * Math.min(1, sinds / 0.1);
  return (
    <div style={{ position: "absolute", left: 60, right: 60, bottom: 690, display: "flex", justifyContent: "center", transform: `scale(${schaal})` }}>
      <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "6px 10px", fontFamily: FONT, fontSize: 70, fontWeight: 900, lineHeight: 1.15 }}>
        {b.woorden.map((w, k) => {
          const actief = t >= w.s - 0.03 && t < w.e + 0.08;
          return (
            <span key={k} style={{
              color: KLEUR.wit, padding: "2px 14px 6px", borderRadius: 14,
              background: actief ? KLEUR.bordeaux : "transparent",
              textShadow: actief ? "none" : "0 3px 10px rgba(0,0,0,0.85), 0 0 4px rgba(0,0,0,0.9), 0 0 22px rgba(0,0,0,0.55)",
            }}>{w.t}</span>
          );
        })}
      </div>
    </div>
  );
};

const Logo: React.FC = () => (
  <Img src={staticFile("logo/vaandel-buiten.png")} style={{ position: "absolute", left: 28, top: 70, width: 300, height: 300 }} />
);

/** Hooksegment: één zin, eigen beeld. */
export const HookDeel: React.FC<{ b: string; h: number }> = ({ b, h }) => {
  const sc = hookScene(b, h);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Beeld scene={sc} />
      <HookKicker tekst={HOOK_KICKER} />
      <Ondertitels woorden={sc.woorden} />
      <Logo />
    </AbsoluteFill>
  );
};

/** Bodysegment (zinnen + CTA), tijden vanaf het begin van de body; identiek voor alle hooks. */
export const BodyDeel: React.FC<{ b: string }> = ({ b }) => {
  const scenes = bodyScenes(b);
  const woorden = React.useMemo(() => scenes.flatMap((s) => s.woorden), [scenes]);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {scenes.map((sc) => (
        <Sequence key={sc.index} from={sc.start} durationInFrames={sc.eind - sc.start}>
          <Beeld scene={sc} />
          <Accenten gfx={GFX[b][sc.index]} woorden={sc.woorden} sceneStartSec={sc.start / FPS} />
        </Sequence>
      ))}
      <Ondertitels woorden={woorden} />
      <Logo />
    </AbsoluteFill>
  );
};

const muziekVolume = (b: string, h: number) => {
  const sp = spraak(b, h);
  const totaal = totaalFrames(b, h) / FPS;
  return (f: number) => {
    const t = f / FPS;
    let d = Infinity; // afstand tot het dichtstbijzijnde gesproken woord
    for (const [s, e] of sp) {
      if (t >= s && t <= e) { d = 0; break; }
      d = Math.min(d, t < s ? s - t : t - e);
    }
    const ruimte = Math.max(0, Math.min(1, (d - 0.2) / 0.35));
    const in_ = Math.min(1, t / 0.25);
    const uit = Math.max(0, Math.min(1, (totaal - t) / 0.5));
    return (MUZIEK_LAAG + (MUZIEK_HOOG - MUZIEK_LAAG) * ruimte) * in_ * uit;
  };
};

/** Volledige video: hook + body, met voice-over en muziek. */
export const Advertentie: React.FC<{ b: string; h: number }> = ({ b, h }) => {
  const hf = hookFrames(b, h);
  const totaal = totaalFrames(b, h) / FPS;
  // Laat het slot van de muziek samenvallen met het einde van de video als de video korter is dan de muziek
  const muziekVanaf = Math.max(MUZIEK_BEGIN, MUZIEK_SLOT - totaal);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Sequence durationInFrames={hf}><HookDeel b={b} h={h} /></Sequence>
      <Sequence from={hf} durationInFrames={bodyFrames(b)}><BodyDeel b={b} /></Sequence>
      <Audio src={staticFile(`vo/b${b}h${h}.wav`)} />
      <Sequence from={hf} layout="none"><Audio src={staticFile(`vo/b${b}.wav`)} /></Sequence>
      <Audio src={staticFile("muziek/bed.mp3")} trimBefore={Math.round(muziekVanaf * FPS)} volume={muziekVolume(b, h)} />
    </AbsoluteFill>
  );
};
