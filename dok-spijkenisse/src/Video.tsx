import React from "react";
import { AbsoluteFill, Audio, Img, interpolate, OffthreadVideo, Sequence, staticFile } from "remotion";
import { FONT } from "./brand";
import { BODIES, HOOKS, TOTAAL, type Shot } from "./content";
import { Grafiek, Kop, Pin } from "./ui";

const sfx = (n: string) => staticFile(`audio/${n}.mp3`);

const Scene: React.FC<{ s: Shot; hook?: boolean }> = ({ s, hook }) => {
  const cta = s.g?.t === "cta";
  const pops = s.g?.t === "chips" || s.g?.t === "wegen" ? s.g.items.map((_, k) => 10 + k * 8)
    : s.g?.t === "stappen" ? s.g.items.map((_, k) => 8 + k * 14)
    : s.g?.t === "parkeren" ? [10, 20] : s.g?.t === "m2" ? [16, 26] : s.pin ? [16] : [];
  return (
    <AbsoluteFill>
      <OffthreadVideo muted src={staticFile(`clips/${s.clip}.mp4`)} startFrom={s.start ?? 0} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(20,20,18,.74) 0%, rgba(20,20,18,.60) 24%, rgba(20,20,18,.42) 38%, rgba(20,20,18,0) 55%)" }} />
      {s.pin ? <Pin p={s.pin} dur={s.dur} /> : null}
      <div style={{ position: "absolute", left: 72, right: 60, top: 296, fontFamily: FONT }}>
        {/* hook: tekst staat er vanaf het eerste beeld al (goed voor thumbnail en scrollstop) */}
        <Sequence from={hook ? -10 : 0} layout="none"><Kop regels={s.kop} maat={s.maat ?? 96} sub={s.sub} /></Sequence>
        {s.g ? <Grafiek g={s.g} /> : null}
      </div>
      <Audio src={sfx("whoosh-zacht")} volume={hook ? 0.5 : 0.35} />
      {pops.map((d) => <Sequence key={d} from={d}><Audio src={sfx("pop")} volume={0.4} /></Sequence>)}
      {s.sfx ? <Sequence from={s.sfx === "vogels" ? 0 : 10}><Audio src={sfx(s.sfx)} volume={s.sfx === "vogels" ? 1 : 0.45} /></Sequence> : null}
      {cta ? <Sequence from={28}><Audio src={sfx("klik")} volume={0.8} /></Sequence> : null}
    </AbsoluteFill>
  );
};

export const Video: React.FC<{ body: number; hook: number }> = ({ body, hook }) => {
  const shots = [HOOKS[`${body}-${hook}`], ...BODIES[body]];
  let at = 0;
  return (
    <AbsoluteFill style={{ background: "#1a1a1a" }}>
      {shots.map((s, i) => {
        const from = at;
        at += s.dur;
        return <Sequence key={i} from={from} durationInFrames={s.dur}><Scene s={s} hook={i === 0} /></Sequence>;
      })}
      <Img src={staticFile("logo/dok-wit.png")} style={{ position: "absolute", left: 72, top: 176, width: 172 }} />
      <Muziek body={body} />
    </AbsoluteFill>
  );
};

const Muziek: React.FC<{ body: number }> = ({ body }) => {
  const v = { 1: 0.82, 2: 0.8, 3: 1 }[body] ?? 0.8;
  return <Audio src={staticFile(`audio/muziek-body${body}.mp3`)} volume={(f) => interpolate(f, [0, 4, TOTAAL - 24, TOTAAL - 1], [0, v, v, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />;
};
