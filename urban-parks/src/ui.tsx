import React from "react";
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { colors, fonts } from "./brand";
import timing from "./timing.json";

export type Word = { t: string; s: number; e: number };
export type Scene = { id: string; start: number; end: number; words: Word[] };
export type HookTiming = { scenes: Scene[]; end: number };

export const getTiming = (hook: number) => (timing as Record<string, HookTiming>)[`b1h${hook}`];
export const norm = (w: string) => w.toLowerCase().replace(/[^a-z0-9]/g, "");
export const wordTime = (scene: Scene, text: string): number => {
  const hit = scene.words.find((w) => norm(w.t).startsWith(norm(text)));
  if (!hit) throw new Error(`Woord "${text}" niet gevonden in scène ${scene.id}`);
  return hit.s;
};
export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

export const usePop = (at: number, config = { damping: 13, stiffness: 180, mass: 0.7 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - at, fps, config });
};
export const useOut = (at: number, dur = 7) => {
  const frame = useCurrentFrame();
  return interpolate(frame, [at, at + dur], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
};

// Pil zoals de knoppen op urbanparks.nl: magenta met wit, of lichtblauw met magenta
export const Pill: React.FC<{ at: number; outAt: number; variant?: "magenta" | "sky" | "white"; icon?: React.ReactNode; children: React.ReactNode; size?: number }> = ({
  at, outAt, variant = "magenta", icon, children, size = 40,
}) => {
  const p = usePop(at);
  const o = useOut(outAt);
  const bg = variant === "magenta" ? colors.magenta : variant === "sky" ? colors.sky : colors.white;
  const fg = variant === "magenta" ? colors.white : colors.magenta;
  return (
    <div style={{
      display: "inline-flex", alignItems: "center", gap: 16, padding: `${size * 0.38}px ${size * 0.75}px`, borderRadius: 999,
      background: bg, color: fg, fontFamily: fonts.sans, fontWeight: 700, fontSize: size, lineHeight: 1.1,
      boxShadow: "0 10px 30px rgba(20,10,30,0.28)", opacity: Math.min(1, p * 1.5) * (1 - o),
      transform: `translateX(${(1 - p) * -90 + o * -60}px) scale(${0.9 + 0.1 * p})`, transformOrigin: "left center", whiteSpace: "nowrap",
    }}>
      {icon}
      <span>{children}</span>
    </div>
  );
};

// Kleine kop in Roslindale, zoals de H1 op de site
export const Kop: React.FC<{ at: number; outAt: number; children: React.ReactNode; size?: number; color?: string }> = ({ at, outAt, children, size = 92, color = colors.white }) => {
  const p = usePop(at);
  const o = useOut(outAt);
  return (
    <div style={{
      fontFamily: fonts.head, fontWeight: 700, fontSize: size, lineHeight: 1.02, color,
      textShadow: "0 4px 24px rgba(0,0,0,0.45)", opacity: Math.min(1, p * 1.4) * (1 - o),
      transform: `translateY(${(1 - p) * 50 - o * 30}px)`,
    }}>{children}</div>
  );
};
