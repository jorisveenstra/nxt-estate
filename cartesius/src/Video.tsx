import React from "react";
import {
  AbsoluteFill,
  Audio,
  continueRender,
  delayRender,
  Easing,
  Img,
  interpolate,
  OffthreadVideo,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { colors, fonts } from "./brand";
import clipLengths from "./clips.json";
import { HOOK_SHOTS, MAX_LEN, SCENE_SHOTS, Shot } from "./config";
import timingData from "./timing.json";

export const TAIL = 2.2; // seconden na de laatste zin (CTA blijft staan)
const FPS = 30;

// ---------- fonts (Richmond Display van cartesius-utrecht.nl) ----------
const fontHandle = delayRender("fonts");
Promise.all([
  new FontFace("Richmond Display", `url(${staticFile("fonts/RichmondDisplay-Regular.woff2")})`, { weight: "400" }).load(),
  new FontFace("Richmond Display", `url(${staticFile("fonts/RichmondDisplay-Light.woff2")})`, { weight: "300" }).load(),
])
  .then((fs) => {
    fs.forEach((f) => (document.fonts as any).add(f));
    continueRender(fontHandle);
  })
  .catch(() => continueRender(fontHandle));

// ---------- timing ----------
type Word = [number, number, string];
type Scene = { id: string; start: number; end: number; w0: number; n: number };
type Timing = { duur: number; words: Word[]; scenes: Scene[] };

const norm = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");

const makeTiming = (hook: number) => {
  const t = (timingData as unknown as Record<string, Timing>)[`h${hook}`];
  const total = t.duur + TAIL;
  const scene = (id: string) => t.scenes.find((s) => s.id === id)!;
  const wordStart = (sc: Scene, part: string) => {
    const p = norm(part);
    for (let i = sc.w0; i < sc.w0 + sc.n; i++) if (norm(t.words[i][2]).startsWith(p)) return t.words[i][0];
    throw new Error(`woord ${part} niet in ${sc.id}`);
  };
  const sceneSpan = (sc: Scene) => {
    const i = t.scenes.indexOf(sc);
    const from = i === 0 ? 0 : sc.start - 0.08;
    const to = i + 1 < t.scenes.length ? t.scenes[i + 1].start - 0.08 : total;
    return [from, to] as const;
  };
  return { t, total, scene, wordStart, sceneSpan };
};

// ---------- footage ----------
type Segment = { clip: string; from: number; to: number; offset: number };

const buildSegments = (hook: number): Segment[] => {
  const tm = makeTiming(hook);
  const segs: Segment[] = [];
  for (const sc of tm.t.scenes) {
    const [from, to] = tm.sceneSpan(sc);
    const shots: Shot[] = sc.id === "hook" ? HOOK_SHOTS[hook] : SCENE_SHOTS[sc.id];
    shots.forEach(([clip, word, offset], k) => {
      const a = k === 0 ? from : tm.wordStart(sc, word!) - 0.08;
      const next = shots[k + 1];
      const b = next ? tm.wordStart(sc, next[1]!) - 0.08 : to;
      segs.push({ clip, from: a, to: b, offset });
    });
  }
  return segs;
};

const ClipSegment: React.FC<{ seg: Segment; frames: number }> = ({ seg, frames }) => {
  const len = MAX_LEN[seg.clip] ?? (clipLengths as Record<string, number>)[seg.clip];
  const need = frames / FPS;
  const avail = len - seg.offset - 0.1;
  // Te korte clips licht vertragen (nooit sneller dan origineel, nooit trager dan 0,55x)
  const rate = Math.max(0.55, Math.min(1, avail / need));
  return (
    <AbsoluteFill>
      <OffthreadVideo
        src={staticFile(`clips/${seg.clip}.mp4`)}
        trimBefore={Math.round(seg.offset * FPS)}
        playbackRate={rate}
        muted
        style={{ width: "100%", height: "100%", objectFit: "cover" }}
      />
    </AbsoluteFill>
  );
};

// ---------- helpers ----------
const useIn = (startSec: number, dur = 18) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - Math.round(startSec * FPS), fps, config: { damping: 200 }, durationInFrames: dur });
};

const Visible: React.FC<{ from: number; to: number; children: React.ReactNode }> = ({ from, to, children }) => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  if (t < from || t >= to) return null;
  return <>{children}</>;
};

// ---------- iconen ----------
const Icon: React.FC<{ name: string; size?: number; color?: string }> = ({ name, size = 44, color = colors.beige }) => {
  const p = { fill: "none", stroke: color, strokeWidth: 2, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  return (
    <svg width={size} height={size} viewBox="0 0 24 24">
      {name === "pin" && (<><path {...p} d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z" /><circle {...p} cx="12" cy="9.5" r="2.5" /></>)}
      {name === "bike" && (<><circle {...p} cx="5.5" cy="16.5" r="3.5" /><circle {...p} cx="18.5" cy="16.5" r="3.5" /><path {...p} d="M5.5 16.5 9 9h6l3.5 7.5M9 9 12 16.5h-6.5M13 6h3" /></>)}
      {name === "train" && (<><rect {...p} x="5" y="3" width="14" height="14" rx="3" /><path {...p} d="M5 11h14M8.5 14h.01M15.5 14h.01M8 21l2-4M16 21l-2-4" /></>)}
      {name === "check" && (<><circle {...p} cx="12" cy="12" r="9" /><path {...p} d="m8 12.5 2.8 2.8L16.5 9.5" /></>)}
      {name === "leaf" && (<><path {...p} d="M5 19c0-8 5-13 14-14-1 9-6 14-14 14z" /><path {...p} d="M5 19 13 11" /></>)}
      {name === "home" && (<><path {...p} d="M4 11 12 4l8 7v9H4z" /><path {...p} d="M10 20v-5h4v5" /></>)}
      {name === "sun" && (<><circle {...p} cx="12" cy="12" r="4" /><path {...p} d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></>)}
      {name === "arrow" && <path {...p} d="M12 4v16M5 13l7 7 7-7" />}
    </svg>
  );
};

// ---------- grafische bouwstenen (huisstijl) ----------
const CARD_BG = "rgba(33, 44, 36, 0.78)"; // darkGreen, transparant

const Eyebrow: React.FC<{ text: string; color?: string }> = ({ text, color = colors.beige }) => (
  <div style={{ fontFamily: fonts.sans, fontWeight: 600, fontSize: 28, letterSpacing: 5, textTransform: "uppercase", color }}>{text}</div>
);

const Card: React.FC<{ at: number; children: React.ReactNode; top?: number; width?: number }> = ({ at, children, top = 250, width }) => {
  const s = useIn(at);
  return (
    <div
      style={{
        position: "absolute", left: 64, top, width, maxWidth: 952,
        transform: `translateX(${interpolate(s, [0, 1], [-60, 0])}px)`, opacity: s,
        background: CARD_BG, borderLeft: `6px solid ${colors.beige}`, borderRadius: 6,
        padding: "26px 36px 30px 34px", backdropFilter: "blur(6px)",
      }}
    >
      {children}
    </div>
  );
};

const Chip: React.FC<{ at: number; icon?: string; text: string; strong?: boolean }> = ({ at, icon, text, strong }) => {
  const s = useIn(at, 14);
  return (
    <div
      style={{
        display: "inline-flex", alignItems: "center", gap: 16, marginTop: 14, padding: "12px 26px 12px 18px",
        borderRadius: 999, background: strong ? colors.beige : "rgba(250,249,247,0.92)",
        color: colors.darkGreen, fontFamily: fonts.sans, fontWeight: 600, fontSize: 36,
        transform: `translateY(${interpolate(s, [0, 1], [24, 0])}px) scale(${interpolate(s, [0, 1], [0.9, 1])})`, opacity: s,
        transformOrigin: "left center",
      }}
    >
      {icon && <Icon name={icon} size={38} color={colors.green} />}
      {text}
    </div>
  );
};

const Counter: React.FC<{ at: number; to: number; prefix?: string; suffix?: string; size?: number }> = ({ at, to, prefix = "", suffix = "", size = 150 }) => {
  const frame = useCurrentFrame();
  const v = interpolate(frame, [at * FPS, at * FPS + 22], [0, to], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  return (
    <span style={{ fontFamily: fonts.display, fontSize: size, lineHeight: 1, color: colors.white, opacity: interpolate(frame, [at * FPS - 2, at * FPS + 4], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }}>
      {prefix}{Math.round(v)}{suffix}
    </span>
  );
};

const Title: React.FC<{ children: React.ReactNode; size?: number }> = ({ children, size = 64 }) => (
  <div style={{ fontFamily: fonts.display, fontSize: size, lineHeight: 1.08, color: colors.white, marginTop: 8 }}>{children}</div>
);

const Line: React.FC<{ at: number; width?: number }> = ({ at, width = 220 }) => {
  const s = useIn(at, 20);
  return <div style={{ height: 3, width: width * s, background: colors.beige, marginTop: 16, marginBottom: 4 }} />;
};

// ---------- scènegrafiek ----------
const SceneGraphics: React.FC<{ hook: number }> = ({ hook }) => {
  const tm = makeTiming(hook);
  const S = (id: string) => tm.scene(id);
  const w = (id: string, part: string) => tm.wordStart(S(id), part);
  const span = (id: string) => tm.sceneSpan(S(id));
  const [hf, ht] = span("hook");

  return (
    <>
      {/* HOOKS */}
      <Visible from={hf} to={ht}>
        {hook === 1 && (
          <Card at={w("hook", "ontworpen")}>
            <Eyebrow text="Cartesius Utrecht" />
            <Line at={w("hook", "ontworpen") + 0.1} />
            <Title>Langer gezond &amp; gelukkig wonen</Title>
            <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
              <Chip at={w("hook", "luxe")} icon="home" text="Luxe wonen" />
              <Chip at={w("hook", "gelukkig")} icon="leaf" text="Blue Zones-wijk" />
            </div>
          </Card>
        )}
        {hook === 2 && (
          <Card at={w("hook", "luxe")}>
            <Eyebrow text="Nieuwbouw in Utrecht" />
            <Line at={w("hook", "luxe") + 0.1} />
            <Title>Luxe appartement in het groen</Title>
            <Chip at={w("hook", "acht")} icon="bike" text="8 min fietsen → Utrecht Centraal" strong />
          </Card>
        )}
        {hook === 3 && (
          <Card at={w("hook", "okinawa") + 0.05}>
            <Eyebrow text="Wat hebben ze gemeen?" />
            <Line at={w("hook", "okinawa") + 0.1} />
            <div style={{ display: "flex", flexDirection: "column" }}>
              <Chip at={w("hook", "okinawa")} icon="pin" text="Okinawa · Japan" />
              <Chip at={w("hook", "ikaria")} icon="pin" text="Ikaria · Griekenland" />
              <Chip at={w("hook", "sardinië")} icon="pin" text="Sardinië · Italië" />
              <Chip at={w("hook", "utrecht")} icon="pin" text="Utrecht · Cartesius" strong />
            </div>
          </Card>
        )}
      </Visible>

      {/* BODY */}
      <Visible from={span("bluezones")[0]} to={span("bluezones")[1]}>
        <Card at={w("bluezones", "blue")}>
          <Eyebrow text="Geïnspireerd op de" />
          <Title size={92}>Blue Zones</Title>
          <Line at={w("bluezones", "blue") + 0.2} width={300} />
          <div style={{ display: "flex", flexDirection: "column" }}>
            <Chip at={w("bluezones", "langer")} icon="check" text="Langer" />
            <Chip at={w("bluezones", "gezonder")} icon="check" text="Gezonder" />
            <Chip at={w("bluezones", "gelukkiger")} icon="check" text="Gelukkiger" />
          </div>
        </Card>
      </Visible>

      <Visible from={span("verkoop")[0]} to={span("verkoop")[1]}>
        <Card at={S("verkoop").start}>
          <Chip at={S("verkoop").start} text="Nu in verkoop" strong />
          <Title size={110}>Loma Linda</Title>
          <Eyebrow text="Het nieuwste deelgebied" color={colors.lighterBeige} />
        </Card>
      </Visible>

      <Visible from={span("aantal")[0]} to={span("aantal")[1]}>
        <Card at={w("aantal", "84") - 0.15}>
          <Counter at={w("aantal", "84")} to={84} />
          <Title size={54}>luxe koopappartementen</Title>
          <Line at={w("aantal", "luxe")} />
          <div style={{ display: "flex", flexDirection: "column" }}>
            <Chip at={w("aantal", "drie")} icon="home" text="3 karaktervolle gebouwen" />
            <Chip at={w("aantal", "central")} icon="pin" text="Direct aan Cartesius Central Park" strong />
          </div>
        </Card>
      </Visible>

      <Visible from={span("woningen")[0]} to={span("woningen")[1]}>
        <Card at={w("woningen", "circa") - 0.1}>
          <Eyebrow text="Woonoppervlak" />
          <div style={{ display: "flex", alignItems: "baseline", gap: 18, marginTop: 6 }}>
            <span style={{ fontFamily: fonts.display, fontSize: 60, color: colors.beige }}>±</span>
            <Counter at={w("woningen", "50")} to={50} size={120} />
            <span style={{ fontFamily: fonts.display, fontSize: 80, color: colors.white }}>–</span>
            <Counter at={w("woningen", "100")} to={100} suffix="+" size={120} />
            <span style={{ fontFamily: fonts.display, fontSize: 64, color: colors.white }}>m²</span>
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <Chip at={w("woningen", "lofts")} icon="home" text="Lofts · 4 meter plafondhoogte" />
            <Chip at={w("woningen", "penthouses")} icon="sun" text="Penthouses · uitzicht over het park" strong />
          </div>
        </Card>
      </Visible>

      <Visible from={span("buiten")[0]} to={span("buiten")[1]}>
        <Card at={w("buiten", "royale") - 0.1}>
          <Eyebrow text="Royale buitenruimte" />
          <div style={{ display: "flex", alignItems: "baseline", gap: 14, marginTop: 6 }}>
            <span style={{ fontFamily: fonts.display, fontSize: 56, color: colors.white }}>tot bijna</span>
            <Counter at={w("buiten", "30")} to={30} size={130} />
            <span style={{ fontFamily: fonts.display, fontSize: 64, color: colors.white }}>m²</span>
          </div>
          <Title size={46}>balkon</Title>
          <Chip at={w("buiten", "tuin")} icon="leaf" text="of een eigen tuin aan de binnentuin" strong />
        </Card>
      </Visible>

      <Visible from={span("trein")[0]} to={span("trein")[1]}>
        <Route at={w("trein", "station")} min={w("trein", "drie")} />
      </Visible>

      <Visible from={span("cta")[0]} to={span("cta")[1]}>
        <Cta at={S("cta").start} />
      </Visible>
    </>
  );
};

const Route: React.FC<{ at: number; min: number }> = ({ at, min }) => {
  const frame = useCurrentFrame();
  const s = useIn(at, 16);
  const p = interpolate(frame, [at * FPS + 6, min * FPS + 18], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) });
  const m = useIn(min, 14);
  const W = 720;
  return (
    <div style={{ position: "absolute", left: 64, top: 250, width: 952, opacity: s, background: CARD_BG, borderLeft: `6px solid ${colors.beige}`, borderRadius: 6, padding: "26px 36px 34px 34px", transform: `translateX(${interpolate(s, [0, 1], [-60, 0])}px)` }}>
      <Eyebrow text="Per trein" />
      <div style={{ position: "relative", height: 150, marginTop: 22 }}>
        <div style={{ position: "absolute", left: 20, top: 40, width: W, height: 4, background: "rgba(250,249,247,0.3)" }} />
        <div style={{ position: "absolute", left: 20, top: 40, width: W * p, height: 4, background: colors.beige }} />
        <div style={{ position: "absolute", left: 8, top: 28, width: 28, height: 28, borderRadius: 14, background: colors.beige }} />
        <div style={{ position: "absolute", left: 8 + W, top: 28, width: 28, height: 28, borderRadius: 14, background: p > 0.98 ? colors.beige : "rgba(250,249,247,0.4)" }} />
        <div style={{ position: "absolute", left: W * p - 8, top: -16 }}><Icon name="train" size={48} color={colors.white} /></div>
        <div style={{ position: "absolute", left: 0, top: 80, fontFamily: fonts.sans, fontSize: 30, fontWeight: 600, color: colors.white }}>Utrecht Zuilen</div>
        <div style={{ position: "absolute", left: W - 210, top: 80, fontFamily: fonts.sans, fontSize: 30, fontWeight: 600, color: colors.white }}>Utrecht Centraal</div>
      </div>
      <div style={{ opacity: m, transform: `scale(${interpolate(m, [0, 1], [0.8, 1])})`, transformOrigin: "left center", display: "flex", alignItems: "baseline", gap: 14 }}>
        <span style={{ fontFamily: fonts.display, fontSize: 120, color: colors.white, lineHeight: 1 }}>3</span>
        <span style={{ fontFamily: fonts.display, fontSize: 56, color: colors.beige }}>minuten</span>
      </div>
    </div>
  );
};

const Cta: React.FC<{ at: number }> = ({ at }) => {
  const frame = useCurrentFrame();
  const s = useIn(at, 18);
  const b = useIn(at + 0.5, 16);
  const bounce = Math.sin((frame / FPS) * Math.PI * 2 * 1.2) * 10;
  return (
    <>
      <div style={{ position: "absolute", left: 64, right: 64, top: 250, opacity: s, transform: `translateY(${interpolate(s, [0, 1], [30, 0])}px)` }}>
        <div style={{ background: CARD_BG, borderLeft: `6px solid ${colors.beige}`, borderRadius: 6, padding: "28px 36px 32px 34px" }}>
          <Eyebrow text="Loma Linda · Cartesius Utrecht" />
          <Title size={78}>Een thuis voor het leven</Title>
          <div style={{ fontFamily: fonts.sans, fontSize: 34, color: colors.lighterBeige, marginTop: 12 }}>84 luxe koopappartementen · nu in verkoop</div>
        </div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1560, display: "flex", flexDirection: "column", alignItems: "center", opacity: b, transform: `scale(${interpolate(b, [0, 1], [0.85, 1])})` }}>
        <div style={{ display: "flex", alignItems: "center", gap: 18, background: colors.beige, color: colors.darkGreen, fontFamily: fonts.sans, fontWeight: 700, fontSize: 44, padding: "24px 52px", borderRadius: 999 }}>
          Schrijf je in
          <div style={{ transform: `translateY(${bounce}px)` }}><Icon name="arrow" size={44} color={colors.darkGreen} /></div>
        </div>
        <div style={{ marginTop: 18, fontFamily: fonts.sans, fontWeight: 600, fontSize: 32, color: colors.white, textShadow: "0 2px 12px rgba(0,0,0,0.6)" }}>cartesius-utrecht.nl</div>
      </div>
    </>
  );
};

// ---------- ondertitels (per woord) ----------
const Captions: React.FC<{ hook: number }> = ({ hook }) => {
  const frame = useCurrentFrame();
  const tm = makeTiming(hook);
  const t = frame / FPS;
  const words = tm.t.words;
  // groepen van max 4 woorden, breken na leestekens en op scènegrenzen
  const groups: number[][] = [];
  const sceneStarts = new Set(tm.t.scenes.map((s) => s.w0));
  let cur: number[] = [];
  words.forEach((wd, i) => {
    if (cur.length && sceneStarts.has(i)) { groups.push(cur); cur = []; }
    cur.push(i);
    if (/[,.?:!]$/.test(wd[2]) || cur.length >= 4) { groups.push(cur); cur = []; }
  });
  if (cur.length) groups.push(cur);
  const gi = groups.findIndex((g, k) => {
    const start = words[g[0]][0] - 0.05;
    const end = k + 1 < groups.length ? words[groups[k + 1][0]][0] - 0.05 : words[g[g.length - 1]][1] + 0.6;
    return t >= start && t < end;
  });
  if (gi < 0) return null;
  const g = groups[gi];
  const gStart = words[g[0]][0];
  const pop = spring({ frame: frame - Math.round(gStart * FPS), fps: FPS, config: { damping: 18, stiffness: 220 }, durationInFrames: 8 });
  return (
    <div style={{ position: "absolute", left: 70, right: 70, top: 1190, display: "flex", justifyContent: "center", flexWrap: "wrap", columnGap: 20, transform: `scale(${interpolate(pop, [0, 1], [0.94, 1])})` }}>
      {g.map((i) => {
        const active = t >= words[i][0] - 0.03;
        return (
          <span key={i} style={{ fontFamily: fonts.display, fontSize: 84, lineHeight: 1.12, color: active ? colors.white : "rgba(255,255,255,0.55)", textShadow: "0 3px 18px rgba(0,0,0,0.75), 0 1px 3px rgba(0,0,0,0.6)", borderBottom: active && t < words[i][1] + 0.05 ? `5px solid ${colors.beige}` : "5px solid transparent" }}>
            {words[i][2]}
          </span>
        );
      })}
    </div>
  );
};

// ---------- logo + voortgangslijn ----------
const Branding: React.FC<{ total: number }> = ({ total }) => {
  const frame = useCurrentFrame();
  return (
    <>
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 300, background: "linear-gradient(rgba(0,0,0,0.38), rgba(0,0,0,0))" }} />
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 900, background: "linear-gradient(rgba(0,0,0,0), rgba(0,0,0,0.42))" }} />
      <div style={{ position: "absolute", left: 0, top: 0, height: 6, width: `${(frame / (total * FPS)) * 100}%`, background: colors.beige }} />
      <Img src={staticFile("logo/cartesius-wordmark-wit.svg")} style={{ position: "absolute", top: 108, left: 64, width: 300 }} />
      <div style={{ position: "absolute", top: 110, right: 64, fontFamily: fonts.sans, fontWeight: 600, fontSize: 26, letterSpacing: 4, color: colors.white, textTransform: "uppercase", opacity: 0.9 }}>Loma Linda</div>
    </>
  );
};

// ---------- hoofdcompositie ----------
export const Ad: React.FC<{ hook: number }> = ({ hook }) => {
  const tm = makeTiming(hook);
  const segs = buildSegments(hook);
  return (
    <AbsoluteFill style={{ backgroundColor: colors.darkGreen }}>
      {segs.map((seg, i) => {
        const from = Math.round(seg.from * FPS);
        const frames = Math.round(seg.to * FPS) - from;
        return (
          <Sequence key={i} from={from} durationInFrames={frames} premountFor={30}>
            <ClipSegment seg={seg} frames={frames} />
          </Sequence>
        );
      })}
      <Branding total={tm.total} />
      <SceneGraphics hook={hook} />
      <Captions hook={hook} />
      <Audio src={staticFile(`vo/h${hook}.wav`)} />
    </AbsoluteFill>
  );
};
