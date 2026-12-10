import React from "react";
import { AbsoluteFill, Audio, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { colors } from "./brand";
import { CALLOUTS, CTA_HEADLINE } from "./callouts";
import clipLengths from "./clips.json";
import { ClipList, HOOK_ACCENT, HOOK_CLIPS, OVERFLOW_CLIP, SCENE_CLIPS } from "./config";
import { Callout, Captions, CtaCard, Garland, getTiming, HangingBauble, HookTitle, Logo, Scene, Snow, wordTime } from "./ui";

// Productieopzet: elke video = hookdeel + bodydeel. Het bodydeel is per body identiek (tijd relatief t.o.v.
// het begin van de body) en wordt één keer gerenderd; per hook wordt alleen het korte hookdeel gerenderd.
// Daarna: ffmpeg concat (-c copy) + voice-over en kerstmuziek (geduckt) eronder. Alleen harde knippen.

export const TAIL = 1.6; // seconden beeld na het laatste woord
export const LEAD = 0.12; // knip naar de body net voor het eerste bodywoord
const MIN_RATE = 0.7; // korte echte shots niet extreem vertragen; daarna hard naar een vervolgclip

type Segment = { clip: string; from: number; to: number };

// Knippunt hook -> body in seconden (in de tijd van de volledige voice-over van b<body>h<hook>)
export const cutPoint = (body: number, hook: number) => getTiming(body, hook).scenes[1].start - LEAD;
export const hookFrames = (body: number, hook: number, fps: number) => Math.round(cutPoint(body, hook) * fps);
const bodyOffset = (body: number) => cutPoint(body, 1);
export const bodyFrames = (body: number, fps: number) => Math.ceil((getTiming(body, 1).end - bodyOffset(body) + TAIL) * fps);

const LEN = clipLengths as Record<string, number>;

const splitOverflow = (seg: Segment): Segment[] => {
  const usable = LEN[seg.clip] - 0.05;
  const maxDur = usable / MIN_RATE;
  if (seg.to - seg.from <= maxDur || !OVERFLOW_CLIP[seg.clip]) return [seg];
  return [{ ...seg, to: seg.from + maxDur }, ...splitOverflow({ clip: OVERFLOW_CLIP[seg.clip], from: seg.from + maxDur, to: seg.to })];
};

const segmentsFor = (scenes: Scene[], lists: ClipList[], start: number, end: number): Segment[] => {
  const segs: Segment[] = [];
  scenes.forEach((sc, i) => {
    const sceneStart = i === 0 ? start : sc.start - LEAD;
    const sceneEnd = i + 1 < scenes.length ? scenes[i + 1].start - LEAD : end;
    const list = lists[i];
    list.forEach(([clip, word], k) => {
      const from = k === 0 ? sceneStart : wordTime(sc, word!) - 0.05;
      const next = list[k + 1];
      const to = next ? wordTime(sc, next[1]!) - 0.05 : sceneEnd;
      segs.push(...splitOverflow({ clip, from, to }));
    });
  });
  // Twee opeenvolgende stukken met dezelfde clip samenvoegen (geen zichtbare sprong)
  return segs.reduce<Segment[]>((acc, s) => {
    const last = acc[acc.length - 1];
    if (last && last.clip === s.clip) last.to = s.to;
    else acc.push({ ...s });
    return acc;
  }, []);
};

const ClipSegment: React.FC<{ clip: string; dur: number }> = ({ clip, dur }) => {
  const rate = Math.min(1, (LEN[clip] - 0.05) / dur);
  return (
    <AbsoluteFill>
      <OffthreadVideo src={staticFile(`clips/${clip}.mp4`)} muted playbackRate={rate} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
    </AbsoluteFill>
  );
};

const Footage: React.FC<{ segs: Segment[]; offset: number }> = ({ segs, offset }) => {
  const { fps } = useVideoConfig();
  const F = (s: number) => Math.round((s - offset) * fps);
  return (
    <>
      {segs.map((s, i) => {
        const from = Math.max(0, F(s.from));
        const dur = Math.max(1, F(s.to) - from);
        return (
          <Sequence key={i} from={from} durationInFrames={dur}>
            <ClipSegment clip={s.clip} dur={dur / fps} />
          </Sequence>
        );
      })}
    </>
  );
};

const Shade: React.FC = () => (
  <AbsoluteFill
    style={{
      background:
        "linear-gradient(180deg, rgba(24,47,70,0.45) 0%, rgba(24,47,70,0) 16%, rgba(24,47,70,0) 62%, rgba(24,47,70,0.6) 100%)",
    }}
  />
);

const Festive: React.FC = () => (
  <>
    <Snow />
    <Garland />
  </>
);

export const HookPart: React.FC<{ body: number; hook: number }> = ({ body, hook }) => {
  const timing = getTiming(body, hook);
  const cut = cutPoint(body, hook);
  const hookScene = timing.scenes[0];
  const segs = segmentsFor([hookScene], [HOOK_CLIPS[body][hook]], 0, cut);
  return (
    <AbsoluteFill style={{ backgroundColor: colors.navy }}>
      <Footage segs={segs} offset={0} />
      <Shade />
      <Festive />
      <HookTitle scene={hookScene} accent={HOOK_ACCENT[body][hook]} outAt={cut + 1} />
      <HangingBauble x={930} length={180} color={colors.berry} phase={1} />
    </AbsoluteFill>
  );
};

export const BodyPart: React.FC<{ body: number }> = ({ body }) => {
  const { fps } = useVideoConfig();
  const frame = useCurrentFrame();
  const timing = getTiming(body, 1);
  const offset = bodyOffset(body);
  const scenes = timing.scenes.slice(1);
  const end = timing.end + TAIL;
  const lists = scenes.map((sc) => SCENE_CLIPS[body][sc.id]);
  const segs = segmentsFor(scenes, lists, offset, end);
  const cta = scenes.find((s) => s.id === "cta")!;
  const ctaF = Math.round((cta.start - LEAD - offset) * fps);
  const logoIn = interpolate(frame, [0, 8], [0, 1], { extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ backgroundColor: colors.navy }}>
      <Footage segs={segs} offset={offset} />
      <Shade />
      <Festive />
      {frame < ctaF ? (
        <div style={{ position: "absolute", top: 150, right: 50, opacity: logoIn }}>
          <Logo width={170} />
        </div>
      ) : null}
      {scenes.map((sc, i) => {
        const spec = CALLOUTS[body][sc.id];
        if (!spec || sc.id === "cta") return null;
        const until = scenes[i + 1].start - LEAD;
        return <Callout key={sc.id} spec={spec} scene={sc} offset={offset} until={until} />;
      })}
      <Captions words={scenes.filter((s) => s.id !== "cta").flatMap((s) => s.words)} offset={offset} />
      <CtaCard scene={cta} offset={offset} headline={CTA_HEADLINE[body]} />
      {frame >= ctaF ? (
        <>
          <HangingBauble x={140} length={260} color={colors.berry} phase={0} />
          <HangingBauble x={900} length={200} color={colors.bronze} phase={2} size={80} />
        </>
      ) : null}
    </AbsoluteFill>
  );
};

// Volledige video met geluid, voor Remotion Studio en revisies (zelfde opbouw als de productierender)
export const FullVideo: React.FC<{ body: number; hook: number }> = ({ body, hook }) => {
  const { fps, durationInFrames } = useVideoConfig();
  const hf = hookFrames(body, hook, fps);
  const frame = useCurrentFrame();
  const musicVol = interpolate(frame, [0, 10, durationInFrames - 60, durationInFrames], [0, 0.14, 0.14, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <AbsoluteFill>
      <Sequence durationInFrames={hf}>
        <HookPart body={body} hook={hook} />
      </Sequence>
      <Sequence from={hf}>
        <BodyPart body={body} />
      </Sequence>
      <Audio src={staticFile(`vo/b${body}h${hook}.wav`)} />
      <Audio src={staticFile("muziek/kerst.mp3")} volume={musicVol} />
    </AbsoluteFill>
  );
};
