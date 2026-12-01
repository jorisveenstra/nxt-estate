import React from "react";
import { Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { colors, fonts } from "./brand";
import type { Accent } from "./config";

// Alle accenten blijven binnen ~35% van het beeld; beelden blijven dominant.
const usePop = (delay = 0) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: f - delay, fps, config: { damping: 14, stiffness: 140, mass: 0.7 } });
};

const card: React.CSSProperties = {
  background: "rgba(255,250,243,0.94)",
  borderRadius: 28,
  boxShadow: "0 18px 50px rgba(30,18,8,0.35)",
  color: colors.espresso,
};

const Icon: React.FC<{ name: string; size?: number; color?: string }> = ({ name, size = 56, color = colors.caramel }) => {
  const p: Record<string, React.ReactNode> = {
    leaf: <path d="M5 21c0-9 6-15 16-16-1 10-7 16-16 16zm0 0l8-8" />,
    coin: <><circle cx="12" cy="12" r="9" /><path d="M15 8.5a4 4 0 100 7M7.5 11h6M7.5 13.5h6" /></>,
    key: <><circle cx="8" cy="15" r="4" /><path d="M11 12l9-9M17 6l3 3M15 8l2 2" /></>,
    info: <><circle cx="12" cy="12" r="9" /><path d="M12 11v6M12 7.5v.5" /></>,
    heart: <path d="M12 20s-8-5-8-11a4.5 4.5 0 018-2.8A4.5 4.5 0 0120 9c0 6-8 11-8 11z" />,
    home: <path d="M3 11l9-7 9 7v9a1 1 0 01-1 1h-5v-6h-6v6H4a1 1 0 01-1-1z" />,
    pin: <><path d="M12 21s-7-6.5-7-12a7 7 0 0114 0c0 5.5-7 12-7 12z" /><circle cx="12" cy="9" r="2.5" /></>,
    check: <path d="M4 12.5l5 5L20 6.5" />,
    down: <path d="M12 4v15M5 12l7 7 7-7" />,
  };
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
      {p[name]}
    </svg>
  );
};

export const Wordmark: React.FC = () => (
  <div style={{ position: "absolute", top: 70, left: 60, display: "flex", flexDirection: "column", textShadow: "0 2px 14px rgba(0,0,0,0.55)" }}>
    <div style={{ fontFamily: fonts.serif, fontSize: 46, color: colors.white, lineHeight: 1 }}>Dorpsstraat 12</div>
    <div style={{ fontFamily: fonts.sans, fontWeight: 600, fontSize: 22, letterSpacing: 6, color: colors.sand, marginTop: 8 }}>NIEUWEGEIN</div>
  </div>
);

export const Tag: React.FC<{ tekst: string }> = ({ tekst }) => (
  <div style={{ position: "absolute", top: 78, right: 50, fontFamily: fonts.sans, fontWeight: 600, fontSize: 22, color: colors.white,
    background: "rgba(43,28,18,0.45)", padding: "8px 16px", borderRadius: 30, letterSpacing: 1 }}>{tekst}</div>
);

export const HookLabel: React.FC<{ tekst: string }> = ({ tekst }) => {
  const s = usePop(4);
  return (
    <div style={{ position: "absolute", top: 250, left: 60, transform: `translateX(${(1 - s) * -80}px)`, opacity: s }}>
      <div style={{ ...card, display: "inline-flex", alignItems: "center", gap: 16, padding: "18px 30px", background: colors.peach }}>
        <Icon name="pin" size={44} color={colors.espresso} />
        <span style={{ fontFamily: fonts.sans, fontWeight: 800, fontSize: 44 }}>{tekst}</span>
      </div>
    </div>
  );
};

const Drie: React.FC = () => {
  const s = usePop(3);
  const plans = ["12", "12A", "12B"];
  return (
    <div style={{ position: "absolute", top: 230, left: 60, right: 60, display: "flex", alignItems: "flex-start", gap: 34 }}>
      <div style={{ ...card, padding: "22px 30px", transform: `scale(${s})`, transformOrigin: "left top", textAlign: "center" }}>
        <div style={{ fontFamily: fonts.serif, fontSize: 130, lineHeight: 0.95, color: colors.espresso }}>3</div>
        <div style={{ fontFamily: fonts.sans, fontWeight: 700, fontSize: 30, color: colors.caramel }}>appartementen</div>
      </div>
      <div style={{ position: "relative", width: 520, height: 300 }}>
        {plans.map((p, i) => {
          const k = usePop(12 + i * 6);
          return (
            <div key={p} style={{ position: "absolute", left: i * 150, top: i * 14, width: 210, transform: `rotate(${(i - 1) * 5}deg) scale(${k})`, opacity: k }}>
              <Img src={staticFile(`plattegronden/dorpsstraat-${p}.jpg`)} style={{ width: 210, borderRadius: 14, boxShadow: "0 12px 30px rgba(0,0,0,0.35)" }} />
            </div>
          );
        })}
      </div>
    </div>
  );
};

const Checklist: React.FC<{ items: string[] }> = ({ items }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: "absolute", top: 230, left: 60, display: "flex", flexDirection: "column", gap: 16 }}>
      {items.map((it, i) => {
        const d = 6 + i * 22;
        const k = spring({ frame: f - d, fps: 30, config: { damping: 14, stiffness: 150 } });
        return (
          <div key={it} style={{ ...card, display: "flex", alignItems: "center", gap: 16, padding: "14px 26px 14px 16px", transform: `translateX(${(1 - k) * -120}px)`, opacity: k }}>
            <div style={{ width: 50, height: 50, borderRadius: 25, background: colors.green, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Icon name="check" size={34} color={colors.white} />
            </div>
            <span style={{ fontFamily: fonts.sans, fontWeight: 700, fontSize: 38 }}>{it}</span>
          </div>
        );
      })}
    </div>
  );
};

const Chip: React.FC<{ icon: string; tekst: string }> = ({ icon, tekst }) => {
  const s = usePop(4);
  return (
    <div style={{ position: "absolute", top: 250, left: 60, right: 140, transform: `translateY(${(1 - s) * -40}px)`, opacity: s }}>
      <div style={{ ...card, display: "inline-flex", alignItems: "center", gap: 20, padding: "22px 30px" }}>
        <Icon name={icon} size={60} />
        <span style={{ fontFamily: fonts.sans, fontWeight: 800, fontSize: 42, lineHeight: 1.15 }}>{tekst}</span>
      </div>
    </div>
  );
};

const Label: React.FC<{ tekst: string }> = ({ tekst }) => {
  const f = useCurrentFrame();
  const bars = [
    { l: "A+++", c: "#0b8a3a", w: 230 },
    { l: "A++", c: "#2fa84a", w: 290 },
    { l: "A+", c: "#7cc243", w: 350 },
    { l: "A", c: "#c6d92f", w: 410 },
  ];
  const s = usePop(2);
  return (
    <div style={{ position: "absolute", top: 230, left: 60, ...card, padding: "24px 28px", transform: `scale(${s})`, transformOrigin: "left top" }}>
      <div style={{ fontFamily: fonts.sans, fontWeight: 700, fontSize: 28, color: colors.caramel, marginBottom: 12, letterSpacing: 1 }}>ENERGIELABEL</div>
      {bars.map((b, i) => {
        const w = interpolate(f, [8 + i * 4, 22 + i * 4], [0, b.w], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        const hl = i < 2;
        return (
          <div key={b.l} style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 8, opacity: hl ? 1 : 0.45 }}>
            <div style={{ width: w, height: 54, background: b.c, clipPath: "polygon(0 0, calc(100% - 24px) 0, 100% 50%, calc(100% - 24px) 100%, 0 100%)", display: "flex", alignItems: "center", paddingLeft: 16, overflow: "hidden" }}>
              <span style={{ fontFamily: fonts.sans, fontWeight: 800, fontSize: 34, color: "#fff" }}>{b.l}</span>
            </div>
            {hl && w > b.w - 2 ? <Icon name="check" size={40} color={colors.green} /> : null}
          </div>
        );
      })}
      <div style={{ fontFamily: fonts.sans, fontWeight: 800, fontSize: 36, marginTop: 10 }}>{tekst}</div>
    </div>
  );
};

const Pop: React.FC<{ tekst: string }> = ({ tekst }) => {
  const s = usePop(0);
  return (
    <div style={{ position: "absolute", top: 300, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
      <div style={{ ...card, background: colors.peach, padding: "26px 44px", transform: `scale(${0.6 + 0.4 * s}) rotate(${(1 - s) * -6}deg)`, opacity: s }}>
        <span style={{ fontFamily: fonts.serif, fontSize: 84, color: colors.espresso }}>{tekst}</span>
      </div>
    </div>
  );
};

const Lening: React.FC<{ sub: string }> = ({ sub }) => {
  const s = usePop(3);
  return (
    <div style={{ position: "absolute", top: 230, left: 60, right: 60, ...card, padding: "28px 34px", transform: `translateY(${(1 - s) * -50}px)`, opacity: s, display: "flex", gap: 24, alignItems: "center" }}>
      <div style={{ width: 96, height: 96, borderRadius: 48, background: colors.peach, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
        <Icon name="key" size={60} color={colors.espresso} />
      </div>
      <div>
        <div style={{ fontFamily: fonts.serif, fontSize: 56, lineHeight: 1 }}>Starterslening</div>
        <div style={{ fontFamily: fonts.sans, fontWeight: 700, fontSize: 30, color: colors.caramel, marginTop: 6 }}>van de gemeente Nieuwegein</div>
        <div style={{ fontFamily: fonts.sans, fontWeight: 600, fontSize: 28, marginTop: 10 }}>{sub}</div>
      </div>
    </div>
  );
};

const Kleuren: React.FC = () => {
  const f = useCurrentFrame();
  const sets = [
    ["Tegels", ["#d8cfc4", "#8f8a84", "#e9e2d6"]],
    ["Keuken", ["#cbbba6", "#3e4a3d", "#f1ede6"]],
    ["Vloer", ["#c79a6b", "#9c7450", "#e2c9a6"]],
  ] as const;
  return (
    <div style={{ position: "absolute", top: 230, left: 60, ...card, padding: "22px 28px" }}>
      <div style={{ fontFamily: fonts.sans, fontWeight: 800, fontSize: 36, marginBottom: 14 }}>Kies zelf je kleuren</div>
      <div style={{ display: "flex", gap: 22 }}>
        {sets.map(([n, cs], i) => {
          const k = spring({ frame: f - 8 - i * 7, fps: 30, config: { damping: 13 } });
          const idx = Math.floor(Math.max(0, f - 20 - i * 5) / 24) % cs.length;
          return (
            <div key={n} style={{ textAlign: "center", transform: `scale(${k})` }}>
              <div style={{ width: 130, height: 130, borderRadius: 22, background: cs[idx], border: "4px solid #fff", boxShadow: "0 6px 16px rgba(0,0,0,0.2)" }} />
              <div style={{ fontFamily: fonts.sans, fontWeight: 700, fontSize: 28, marginTop: 8, color: colors.caramel }}>{n}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

const Voortgang: React.FC = () => {
  const f = useCurrentFrame();
  const s = usePop(2);
  const w = interpolate(f, [10, 100], [100, 28], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <div style={{ position: "absolute", top: 230, left: 60, right: 60, ...card, padding: "24px 30px", opacity: s, transform: `scale(${0.9 + 0.1 * s})` }}>
      <div style={{ fontFamily: fonts.sans, fontWeight: 800, fontSize: 38 }}>Keuzes nog mogelijk</div>
      <div style={{ height: 34, borderRadius: 17, background: "#eadccb", marginTop: 16, overflow: "hidden" }}>
        <div style={{ width: `${w}%`, height: "100%", background: colors.peach, borderRadius: 17 }} />
      </div>
      <div style={{ fontFamily: fonts.sans, fontWeight: 600, fontSize: 28, color: colors.caramel, marginTop: 12 }}>Hoe verder de verbouwing, hoe minder keuze</div>
    </div>
  );
};

const Cta: React.FC<{ tekst: string }> = ({ tekst }) => {
  const f = useCurrentFrame();
  const s = usePop(4);
  const bob = Math.sin(f / 6) * 10;
  return (
    <div style={{ position: "absolute", left: 60, right: 60, top: 1500, display: "flex", flexDirection: "column", alignItems: "center", opacity: s, transform: `translateY(${(1 - s) * 60}px)` }}>
      <div style={{ ...card, background: colors.peach, padding: "26px 40px", display: "flex", alignItems: "center", gap: 18 }}>
        <span style={{ fontFamily: fonts.sans, fontWeight: 800, fontSize: 40 }}>{tekst}</span>
      </div>
      <div style={{ marginTop: 18, transform: `translateY(${bob}px)` }}>
        <Icon name="down" size={70} color={colors.white} />
      </div>
    </div>
  );
};

export const AccentView: React.FC<{ a: Accent }> = ({ a }) => {
  switch (a.t) {
    case "drie": return <Drie />;
    case "checklist": return <Checklist items={a.items} />;
    case "chip": return <Chip icon={a.icon} tekst={a.tekst} />;
    case "label": return <Label tekst={a.tekst} />;
    case "pop": return <Pop tekst={a.tekst} />;
    case "lening": return <Lening sub={a.sub} />;
    case "kleuren": return <Kleuren />;
    case "voortgang": return <Voortgang />;
    case "cta": return <Cta tekst={a.tekst} />;
  }
};
