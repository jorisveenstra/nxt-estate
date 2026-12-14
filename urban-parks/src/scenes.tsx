import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { colors, fonts } from "./brand";
import { Bike, Car, Cart, Cross, Cup, Home, Leaf, NoGas, Pin, Ruler, Sprout, Train } from "./icons";
import { clamp, Kop, Pill, Scene, usePop, useOut, wordTime } from "./ui";

export type SceneProps = { scene: Scene; outAt: number };
const useF = () => {
  const { fps } = useVideoConfig();
  return (s: number) => Math.round(s * fps);
};
// Accenten staan in de bovenste zone (onder het logo), links uitgelijnd, en bedekken weinig van het beeld
const Zone: React.FC<{ children: React.ReactNode; top?: number }> = ({ children, top = 230 }) => (
  <div style={{ position: "absolute", top, left: 56, right: 56, display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 20 }}>{children}</div>
);

export const HookScene: React.FC<SceneProps & { hook: number }> = ({ scene, outAt, hook }) => {
  const F = useF();
  const label = hook === 1 ? "Nieuw in Rijswijk" : hook === 2 ? "Jouw eigen plek" : "Wonen in het groen";
  return (
    <Zone>
      <Pill at={F(scene.start) + 4} outAt={F(outAt) - 6} variant="sky" icon={<Home size={40} />}>{label}</Pill>
      <Pill at={F(scene.start) + 12} outAt={F(outAt) - 6} icon={<Pin size={40} />}>Havenkwartier Rijswijk</Pill>
    </Zone>
  );
};

export const LiggingScene: React.FC<SceneProps> = ({ scene, outAt }) => {
  const F = useF();
  const frame = useCurrentFrame();
  // Kaartspeld valt op de plek
  const p = usePop(F(scene.start) + 2, { damping: 9, stiffness: 160, mass: 0.8 });
  const o = useOut(F(outAt) - 6);
  const ring = interpolate((frame - F(scene.start)) % 40, [0, 40], [0, 1], clamp);
  return (
    <>
      <Zone>
        <Kop at={F(scene.start) + 2} outAt={F(outAt) - 6}>Urban Parks</Kop>
        <Pill at={F(wordTime(scene, "Burgemeester"))} outAt={F(outAt) - 6} icon={<Pin size={40} />}>Burgemeester Elsenlaan</Pill>
        <Pill at={F(wordTime(scene, "Havenkwartier"))} outAt={F(outAt) - 6} variant="sky">Nieuw Havenkwartier · Rijswijk</Pill>
      </Zone>
      <div style={{ position: "absolute", left: 540 - 40, top: 760, opacity: (1 - o) * Math.min(1, p * 2), transform: `translateY(${(1 - p) * -200}px)` }}>
        <div style={{ position: "absolute", left: 40 - 60 * ring, top: 92 - 18 * ring, width: 120 * ring, height: 36 * ring, borderRadius: "50%", border: `4px solid ${colors.white}`, opacity: 1 - ring }} />
        <Pin size={80} color={colors.white} />
      </div>
    </>
  );
};

export const WoningenScene: React.FC<SceneProps> = ({ scene, outAt }) => {
  const F = useF();
  const frame = useCurrentFrame();
  const t0 = F(wordTime(scene, "studio"));
  const types = ["Studio's", "2-kamer", "3-kamer", "4-kamer"];
  const m2from = F(wordTime(scene, "van"));
  const n = Math.round(interpolate(frame, [m2from, m2from + 30], [36, 107], clamp));
  return (
    <Zone>
      <div style={{ display: "flex", gap: 14, flexWrap: "wrap" }}>
        {types.map((t, i) => (
          <Pill key={t} at={t0 + i * 6} outAt={F(outAt) - 6} variant={i === 0 ? "magenta" : "white"} size={36}>{t}</Pill>
        ))}
      </div>
      <Pill at={m2from} outAt={F(outAt) - 6} variant="sky" icon={<Ruler size={40} />}>
        ca. 36 – <span style={{ display: "inline-block", minWidth: 72 }}>{n}</span> m²
      </Pill>
    </Zone>
  );
};

export const GroenScene: React.FC<SceneProps> = ({ scene, outAt }) => {
  const F = useF();
  return (
    <Zone>
      <Pill at={F(scene.start) + 3} outAt={F(outAt) - 6} variant="sky" icon={<Leaf size={40} />}>Groen dwars door het gebouw</Pill>
      <Pill at={F(wordTime(scene, "eerste"))} outAt={F(outAt) - 6}>Daktuin · 1e verdieping</Pill>
      <Pill at={F(wordTime(scene, "vijfde"))} outAt={F(outAt) - 6}>Daktuin · 5e verdieping</Pill>
    </Zone>
  );
};

export const MoestuinScene: React.FC<SceneProps> = ({ scene, outAt }) => {
  const F = useF();
  return (
    <Zone>
      <Pill at={F(wordTime(scene, "binnentuin"))} outAt={F(outAt) - 6} variant="sky" icon={<Sprout size={40} />}>Samen tuinieren in de binnentuin</Pill>
      <Pill at={F(wordTime(scene, "moestuinbakken"))} outAt={F(outAt) - 6}>Moestuinbakken voor bewoners</Pill>
    </Zone>
  );
};

export const VoorzieningenScene: React.FC<SceneProps> = ({ scene, outAt }) => {
  const F = useF();
  return (
    <Zone>
      <Pill at={F(wordTime(scene, "boodschappen"))} outAt={F(outAt) - 6} icon={<Cart size={40} />}>Boodschappen</Pill>
      <Pill at={F(wordTime(scene, "koffie"))} outAt={F(outAt) - 6} icon={<Cup size={40} />}>Koffie</Pill>
      <Pill at={F(wordTime(scene, "apotheek"))} outAt={F(outAt) - 6} icon={<Cross size={40} />}>Apotheek</Pill>
      <Pill at={F(wordTime(scene, "Urban"))} outAt={F(outAt) - 6} variant="sky">Straks in Urban Parks</Pill>
    </Zone>
  );
};

export const BereikbaarScene: React.FC<SceneProps> = ({ scene, outAt }) => {
  const F = useF();
  const frame = useCurrentFrame();
  const icons = [[<Bike size={56} key="b" />, "fiets"], [<Train size={56} key="t" />, "ov"], [<Car size={56} key="c" />, "auto"]] as const;
  const steden = ["Den", "Delft", "Leiden"];
  const namen = ["Den Haag", "Delft", "Leiden"];
  const o = useOut(F(outAt) - 6);
  return (
    <Zone>
      <div style={{ display: "flex", gap: 18 }}>
        {icons.map(([ic, w], i) => {
          const at = F(wordTime(scene, w));
          const p = interpolate(frame, [at, at + 8], [0, 1], clamp);
          return (
            <div key={i} style={{ width: 104, height: 104, borderRadius: 999, background: colors.magenta, color: colors.white, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${p})`, opacity: 1 - o, boxShadow: "0 10px 30px rgba(20,10,30,0.28)" }}>{ic}</div>
          );
        })}
      </div>
      {steden.map((s, i) => (
        <Pill key={s} at={F(wordTime(scene, s))} outAt={F(outAt) - 6} variant="white" icon={<Pin size={38} />}>{namen[i]}</Pill>
      ))}
    </Zone>
  );
};

export const GasloosScene: React.FC<SceneProps> = ({ scene, outAt }) => {
  const F = useF();
  return (
    <Zone>
      <Pill at={F(wordTime(scene, "gasloos"))} outAt={F(outAt) - 6} icon={<NoGas size={44} />} size={46}>Volledig gasloos</Pill>
    </Zone>
  );
};

export const PlanningScene: React.FC<SceneProps> = ({ scene, outAt }) => {
  const F = useF();
  const frame = useCurrentFrame();
  const a = F(wordTime(scene, "pre-sale"));
  const b = F(wordTime(scene, "oplevering"));
  const p = usePop(a - 4);
  const o = useOut(F(outAt) - 6);
  const fill = interpolate(frame, [b, b + 30], [0, 1], clamp);
  const stops = [["Pre-sale", "eind 2026", a], ["Verkoop", "begin 2027", a + 10], ["Bouw", "begin 2027", a + 16], ["Oplevering", "eind 2029", b]] as const;
  return (
    <div style={{ position: "absolute", top: 230, left: 56, right: 56, opacity: Math.min(1, p * 1.5) * (1 - o), transform: `translateY(${(1 - p) * 40}px)` }}>
      <div style={{ fontFamily: fonts.head, fontWeight: 700, fontSize: 64, color: colors.white, textShadow: "0 4px 24px rgba(0,0,0,0.45)", marginBottom: 26 }}>Planning</div>
      <div style={{ position: "relative", height: 10, borderRadius: 5, background: "rgba(255,255,255,0.55)", margin: "0 22px" }}>
        <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${fill * 100}%`, borderRadius: 5, background: colors.magenta }} />
        {stops.map(([, , at], i) => {
          const q = interpolate(frame, [at, at + 8], [0, 1], clamp);
          return <div key={i} style={{ position: "absolute", left: `${(i / 3) * 100}%`, top: -12, width: 34, height: 34, marginLeft: -17, borderRadius: 999, background: i === 0 || i === 3 ? colors.magenta : colors.sky, border: `5px solid ${colors.white}`, transform: `scale(${q})` }} />;
        })}
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", marginTop: 34 }}>
        {stops.map(([n, d, at], i) => {
          const q = interpolate(frame, [at, at + 8], [0, 1], clamp);
          return (
            <div key={i} style={{ opacity: q, textAlign: i === 0 ? "left" : i === 3 ? "right" : "center", width: 230, fontFamily: fonts.sans, color: colors.white, textShadow: "0 2px 12px rgba(0,0,0,0.7)" }}>
              <div style={{ fontWeight: 700, fontSize: 34 }}>{n}</div>
              <div style={{ fontWeight: 500, fontSize: 30 }}>{d}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const SCENES: Record<string, React.FC<SceneProps>> = {
  ligging: LiggingScene,
  woningen: WoningenScene,
  groen: GroenScene,
  moestuin: MoestuinScene,
  voorzieningen: VoorzieningenScene,
  bereikbaar: BereikbaarScene,
  gasloos: GasloosScene,
  planning: PlanningScene,
};
