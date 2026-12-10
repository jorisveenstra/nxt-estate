// Kerstdecor: sneeuw, lichtsnoer, sterretjes en iconen. Klein van oppervlak; footage blijft dominant.
import React from "react";
import { AbsoluteFill, random, useCurrentFrame, useVideoConfig } from "remotion";
import { C } from "./brand";
import { Icon } from "./config";

// Sneeuw: deterministisch per vlok, loopt door op de absolute tijd (seconden), dus geen sprong
// in het patroon binnen een shot. Kleine vlokken; samen < 3% van het beeld.
export const Snow: React.FC<{ t0?: number; count?: number }> = ({ t0 = 0, count = 150 }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = t0 + frame / fps;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <svg width={width} height={height}>
        <defs>
          <radialGradient id="flake">
            <stop offset="0%" stopColor="#fff" stopOpacity="1" />
            <stop offset="60%" stopColor="#fff" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#fff" stopOpacity="0" />
          </radialGradient>
        </defs>
        {Array.from({ length: count }, (_, i) => {
          const depth = random(`d${i}`); // 0 = ver weg, 1 = dichtbij
          const r = 2.5 + depth * 7;
          const speed = 60 + depth * 150; // px/s
          const x0 = random(`x${i}`) * width;
          const y0 = random(`y${i}`) * (height + 100);
          const y = ((y0 + t * speed) % (height + 100)) - 50;
          const sway = Math.sin(t * (0.6 + random(`s${i}`) * 0.9) + i) * (12 + depth * 22);
          return <circle key={i} cx={x0 + sway} cy={y} r={r} fill="url(#flake)" opacity={0.55 + depth * 0.4} />;
        })}
      </svg>
    </AbsoluteFill>
  );
};

// Lichtsnoer langs de bovenrand met twinkelende lampjes (ca. 6% van het beeld).
export const Lights: React.FC<{ t0?: number }> = ({ t0 = 0 }) => {
  const frame = useCurrentFrame();
  const { fps, width } = useVideoConfig();
  const t = t0 + frame / fps;
  const n = 15;
  const colors = [C.gold, C.red, "#f5d77a", C.green, "#f5d77a"];
  const sag = (x: number) => 26 + Math.sin((x / width) * Math.PI * 3) ** 2 * 34;
  const pts = Array.from({ length: 61 }, (_, k) => {
    const x = (k / 60) * width;
    return `${x},${sag(x)}`;
  }).join(" ");
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <svg width={width} height={130}>
        <defs>
          <filter id="glow" x="-100%" y="-100%" width="300%" height="300%">
            <feGaussianBlur stdDeviation="7" />
          </filter>
        </defs>
        <polyline points={pts} fill="none" stroke="#2b241f" strokeWidth={3} opacity={0.85} />
        {Array.from({ length: n }, (_, i) => {
          const x = ((i + 0.5) / n) * width;
          const y = sag(x) + 6;
          const col = colors[i % colors.length];
          const tw = 0.55 + 0.45 * Math.sin(t * 3.1 + i * 1.7) ** 2;
          return (
            <g key={i}>
              <circle cx={x} cy={y + 14} r={20} fill={col} opacity={0.55 * tw} filter="url(#glow)" />
              <rect x={x - 4} y={y - 2} width={8} height={8} rx={2} fill="#2b241f" />
              <ellipse cx={x} cy={y + 15} rx={7.5} ry={11} fill={col} opacity={0.6 + 0.4 * tw} />
              <ellipse cx={x - 2} cy={y + 11} rx={2.2} ry={3.5} fill="#fff" opacity={0.6 * tw} />
            </g>
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};

export const Sparkle: React.FC<{ size: number; color?: string; opacity?: number }> = ({ size, color = C.gold, opacity = 1 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={{ opacity }}>
    <path d="M12 0 C13 8 16 11 24 12 C16 13 13 16 12 24 C11 16 8 13 0 12 C8 11 11 8 12 0Z" fill={color} />
  </svg>
);

const P: Record<Icon, React.ReactNode> = {
  tree: <path d="M12 2 L17 9 H14.5 L19 15 H15.5 L20 21 H4 L8.5 15 H5 L9.5 9 H7 Z M11 21 h2 v2 h-2z" />,
  home: <path d="M3 11 L12 3 L21 11 V21 H14 V15 H10 V21 H3 Z" />,
  level: <path d="M3 18 H21 V20 H3 Z M5 9 H19 V16 H5 Z M8 4 H16 V7 H8 Z" />,
  shop: <path d="M5 8 H19 L18 21 H6 Z M9 8 V6 a3 3 0 0 1 6 0 V8 H13.4 V6 a1.4 1.4 0 0 0 -2.8 0 V8 Z" />,
  view: <path d="M2 18 Q7 13 12 16 T22 15 V20 H2 Z M15 4 a3 3 0 1 1 0 6 a3 3 0 1 1 0 -6 Z" />,
  talk: <path d="M3 4 H17 V13 H9 L5 17 V13 H3 Z M19 8 H21 V17 H19 V20 L16 17 H10 V15 H19 Z" />,
  key: <path d="M8 3 a5 5 0 1 1 0 10 a5 5 0 1 1 0 -10 Z M8 6 a2 2 0 1 0 0 4 a2 2 0 1 0 0 -4 Z M12 10 L21 19 L19 21 L17.5 19.5 L16 21 L14.5 19.5 L16 18 L10.6 12.6 Z" />,
  calendar: <path d="M4 5 H20 V21 H4 Z M6 10 V19 H18 V10 Z M7 2 H9 V7 H7 Z M15 2 H17 V7 H15 Z M8 12 H11 V15 H8 Z" />,
  pin: <path d="M12 2 a7 7 0 0 1 7 7 c0 5 -7 13 -7 13 S5 14 5 9 a7 7 0 0 1 7 -7 Z M12 6 a3 3 0 1 0 0 6 a3 3 0 1 0 0 -6 Z" />,
  heart: <path d="M12 21 L4 13 a5 5 0 0 1 8 -6 a5 5 0 0 1 8 6 Z" />,
  gift: <path d="M3 8 H21 V12 H3 Z M4.5 12 H11 V21 H4.5 Z M13 12 H19.5 V21 H13 Z M11 8 V21 H13 V8 Z M12 8 C9 3 5 5 7.5 8 Z M12 8 C15 3 19 5 16.5 8 Z" />,
  star: <path d="M12 2 L14.9 8.6 L22 9.3 L16.6 14 L18.2 21 L12 17.3 L5.8 21 L7.4 14 L2 9.3 L9.1 8.6 Z" />,
};

export const IconSvg: React.FC<{ icon: Icon; size: number; color: string }> = ({ icon, size, color }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={color} fillRule="evenodd">
    {P[icon]}
  </svg>
);
