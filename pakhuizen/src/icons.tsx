import React from "react";
import { Icon } from "./config";

// Eenvoudige lijn-iconen (24x24) in de stijl van de site
const paths: Record<Icon, React.ReactNode> = {
  key: (<><circle cx="8" cy="15" r="4" /><path d="M11 12l8-8M16 7l3 3M14 9l2 2" /></>),
  pin: (<><path d="M12 21s-7-6.5-7-12a7 7 0 0114 0c0 5.5-7 12-7 12z" /><circle cx="12" cy="9" r="2.5" /></>),
  calendar: (<><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 10h18M8 3v4M16 3v4" /></>),
  box: (<><path d="M3 7l9-4 9 4-9 4-9-4z" /><path d="M3 7v10l9 4 9-4V7M12 11v10" /></>),
  tools: (<><path d="M14 7l3-3 3 3-3 3M4 20l9-9" /></>),
  handshake: (<><path d="M2 12l4-4 4 2 4-2 4 0 4 4" /><path d="M6 12l5 5c1 1 2 1 3 0l4-4" /></>),
  doc: (<><path d="M6 3h8l4 4v14H6z" /><path d="M14 3v4h4M9 12h6M9 16h6" /></>),
  chart: (<><path d="M4 20V4M4 20h16" /><path d="M7 15l4-4 3 3 5-6" /></>),
  home: (<><path d="M3 11l9-7 9 7" /><path d="M5 10v10h14V10" /></>),
  check: (<><circle cx="12" cy="12" r="9" /><path d="M8 12l3 3 5-6" /></>),
};

export const IconSvg: React.FC<{ name: Icon; size: number; color: string }> = ({ name, size, color }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    {paths[name]}
  </svg>
);
