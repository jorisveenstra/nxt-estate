import React from "react";

// Eenvoudige lijn-iconen, in de stijl van de witte iconen op urbanparks.nl
type P = { size?: number; color?: string };
const Svg: React.FC<P & { children: React.ReactNode }> = ({ size = 44, color = "currentColor", children }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
    {children}
  </svg>
);
export const Pin: React.FC<P> = (p) => <Svg {...p}><path d="M12 21s-7-6.1-7-11.5A7 7 0 0 1 19 9.5C19 14.9 12 21 12 21z" /><circle cx="12" cy="9.5" r="2.5" /></Svg>;
export const Leaf: React.FC<P> = (p) => <Svg {...p}><path d="M5 19c0-8 5-13 15-14-1 10-6 15-14 15" /><path d="M5 19l8-8" /></Svg>;
export const Sprout: React.FC<P> = (p) => <Svg {...p}><path d="M12 21v-9" /><path d="M12 12c0-4-3-6-7-6 0 4 3 6 7 6z" /><path d="M12 14c0-4 3-6 7-6 0 4-3 6-7 6z" /></Svg>;
export const Cart: React.FC<P> = (p) => <Svg {...p}><circle cx="9" cy="20" r="1.5" /><circle cx="18" cy="20" r="1.5" /><path d="M2 3h3l2.5 12h11.5l2-8H6.2" /></Svg>;
export const Cup: React.FC<P> = (p) => <Svg {...p}><path d="M4 8h13v6a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z" /><path d="M17 10h2a2 2 0 0 1 0 4h-2" /><path d="M8 2v3M12 2v3" /></Svg>;
export const Cross: React.FC<P> = (p) => <Svg {...p}><path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6z" /></Svg>;
export const Bike: React.FC<P> = (p) => <Svg {...p}><circle cx="5.5" cy="17" r="3.5" /><circle cx="18.5" cy="17" r="3.5" /><path d="M5.5 17l4-8h6l3 8M9.5 9L8 6H6M15.5 9l-3 8" /></Svg>;
export const Train: React.FC<P> = (p) => <Svg {...p}><rect x="5" y="3" width="14" height="14" rx="3" /><path d="M5 11h14M9 21l-2-4M15 21l2-4" /><circle cx="9" cy="14" r=".6" /><circle cx="15" cy="14" r=".6" /></Svg>;
export const Car: React.FC<P> = (p) => <Svg {...p}><path d="M3 16v-4l2-5h14l2 5v4z" /><circle cx="7.5" cy="16.5" r="1.8" /><circle cx="16.5" cy="16.5" r="1.8" /><path d="M3 12h18" /></Svg>;
export const NoGas: React.FC<P> = (p) => <Svg {...p}><path d="M12 22c-4 0-6-2.5-6-6 0-4 4-6 4-10 3 2 8 6 8 10 0 3.5-2 6-6 6z" /><path d="M3 3l18 18" /></Svg>;
export const Home: React.FC<P> = (p) => <Svg {...p}><path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z" /></Svg>;
export const Ruler: React.FC<P> = (p) => <Svg {...p}><rect x="2" y="8" width="20" height="8" rx="1.5" /><path d="M6 8v3M10 8v4M14 8v3M18 8v4" /></Svg>;
export const Arrow: React.FC<P> = (p) => <Svg {...p}><path d="M5 12h14M13 6l6 6-6 6" /></Svg>;
