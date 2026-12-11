// Kerstdecor (revisie 2: chiquer): fijne sneeuwkristallen/bokeh, gouden slinger met lichtjes, sterretjes en iconen. Klein van oppervlak; footage blijft dominant.
import React from "react";
import { AbsoluteFill, random, useCurrentFrame, useVideoConfig } from "remotion";
import { C } from "./brand";
import { Icon } from "./config";

// Sneeuw (revisie: chiquer): weinig, fijne ijskristallen en zachte bokeh-lichtjes in warm wit en goud.
// Deterministisch per deeltje en doorlopend op de absolute tijd, dus geen sprong binnen een shot. Samen < 2% van het beeld.
const Crystal: React.FC<{ r: number; rot: number; op: number; x: number; y: number }> = ({ r, rot, op, x, y }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`} opacity={op}>
    {[0, 60, 120].map((a) => (
      <g key={a} transform={`rotate(${a})`}>
        <line x1={-r} y1={0} x2={r} y2={0} stroke="#fffaf0" strokeWidth={1.6} strokeLinecap="round" />
        {[-1, 1].map((s) => (
          <g key={s}>
            <line x1={s * r * 0.55} y1={0} x2={s * r * 0.8} y2={r * 0.22} stroke="#fffaf0" strokeWidth={1.2} strokeLinecap="round" />
            <line x1={s * r * 0.55} y1={0} x2={s * r * 0.8} y2={-r * 0.22} stroke="#fffaf0" strokeWidth={1.2} strokeLinecap="round" />
          </g>
        ))}
      </g>
    ))}
    <circle r={r * 0.16} fill="#fffaf0" />
  </g>
);

export const Snow: React.FC<{ t0?: number; count?: number }> = ({ t0 = 0, count = 46 }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = t0 + frame / fps;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <svg width={width} height={height}>
        <defs>
          <radialGradient id="bokeh">
            <stop offset="0%" stopColor="#fff6e0" stopOpacity="0.9" />
            <stop offset="45%" stopColor="#f5dfb0" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#f5dfb0" stopOpacity="0" />
          </radialGradient>
          <filter id="soft"><feGaussianBlur stdDeviation="1.1" /></filter>
        </defs>
        {Array.from({ length: count }, (_, i) => {
          const depth = random(`d${i}`);
          const speed = 26 + depth * 55; // rustig vallen
          const x0 = random(`x${i}`) * width;
          const y0 = random(`y${i}`) * (height + 120);
          const y = ((y0 + t * speed) % (height + 120)) - 60;
          const x = x0 + Math.sin(t * (0.35 + random(`s${i}`) * 0.5) + i) * (18 + depth * 26);
          const tw = 0.6 + 0.4 * Math.sin(t * 1.6 + i * 2.3) ** 2;
          if (i % 3 === 0) {
            return <Crystal key={i} x={x} y={y} r={7 + depth * 9} rot={(t * (12 + depth * 20) + i * 37) % 360} op={(0.5 + depth * 0.4) * tw} />;
          }
          const r = 5 + depth * 14;
          return <circle key={i} cx={x} cy={y} r={r} fill="url(#bokeh)" opacity={(0.35 + depth * 0.4) * tw} filter="url(#soft)" />;
        })}
      </svg>
    </AbsoluteFill>
  );
};

// Kerstslinger (revisie: chiquer): twee in elkaar gedraaide gouden snoeren met fijne warmwitte lichtjes
// en drie kleine hangende gouden sterren. Smalle band langs de bovenrand (ca. 5% van het beeld).
export const Lights: React.FC<{ t0?: number }> = ({ t0 = 0 }) => {
  const frame = useCurrentFrame();
  const { fps, width } = useVideoConfig();
  const t = t0 + frame / fps;
  const sag = (x: number) => 30 + Math.sin((x / width) * Math.PI * 2) ** 2 * 26;
  const strand = (phase: number) =>
    Array.from({ length: 121 }, (_, k) => {
      const x = (k / 120) * width;
      return `${x.toFixed(1)},${(sag(x) + Math.sin((x / width) * Math.PI * 14 + phase) * 5).toFixed(1)}`;
    }).join(" ");
  const n = 38;
  const stars = [0.25, 0.5, 0.75];
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <svg width={width} height={170}>
        <defs>
          <linearGradient id="goldline" x1="0" x2="1">
            <stop offset="0%" stopColor="#8a7358" />
            <stop offset="50%" stopColor="#e8d5b0" />
            <stop offset="100%" stopColor="#8a7358" />
          </linearGradient>
          <radialGradient id="warm">
            <stop offset="0%" stopColor="#fffbea" stopOpacity="1" />
            <stop offset="35%" stopColor="#ffe6a8" stopOpacity="0.65" />
            <stop offset="100%" stopColor="#ffd27a" stopOpacity="0" />
          </radialGradient>
        </defs>
        <polyline points={strand(0)} fill="none" stroke="url(#goldline)" strokeWidth={2.2} opacity={0.95} />
        <polyline points={strand(Math.PI)} fill="none" stroke="url(#goldline)" strokeWidth={1.4} opacity={0.75} />
        {Array.from({ length: n }, (_, i) => {
          const x = ((i + 0.5) / n) * width;
          const y = sag(x) + Math.sin((x / width) * Math.PI * 14 + (i % 2 ? Math.PI : 0)) * 5;
          const tw = 0.45 + 0.55 * Math.sin(t * 1.4 + i * 2.1) ** 2;
          return (
            <g key={i}>
              <circle cx={x} cy={y} r={13} fill="url(#warm)" opacity={0.85 * tw} />
              <circle cx={x} cy={y} r={2.6} fill="#fffdf4" opacity={0.7 + 0.3 * tw} />
            </g>
          );
        })}
        {stars.map((f, i) => {
          const x = f * width;
          const top = sag(x);
          const len = 34 + i * 10;
          const swing = Math.sin(t * 1.1 + i * 1.9) * 4;
          return (
            <g key={i} transform={`rotate(${swing} ${x} ${top})`}>
              <line x1={x} y1={top} x2={x} y2={top + len} stroke="#d9c39a" strokeWidth={1.2} />
              <g transform={`translate(${x - 13} ${top + len - 2})`}>
                <svg width={26} height={26} viewBox="0 0 24 24">
                  <path d="M12 0 C13 8 16 11 24 12 C16 13 13 16 12 24 C11 16 8 13 0 12 C8 11 11 8 12 0Z" fill="#e9d3a6" />
                </svg>
              </g>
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
