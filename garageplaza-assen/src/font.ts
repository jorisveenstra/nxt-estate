import { useEffect, useState } from "react";
import { continueRender, delayRender, staticFile } from "remotion";

// Lato staat lokaal in public/fonts (geen Google Fonts tijdens het renderen)
let geladen: Promise<unknown> | null = null;
const laad = () => {
  if (!geladen) {
    geladen = Promise.all(
      [400, 700, 900].map((w) => {
        const f = new FontFace("Lato", `url(${staticFile(`fonts/lato-${w}.woff2`)}) format("woff2")`, { weight: String(w) });
        return f.load().then((x) => document.fonts.add(x));
      }),
    );
  }
  return geladen;
};

export const useLato = () => {
  const [h] = useState(() => delayRender("Lato laden"));
  useEffect(() => {
    laad().then(() => continueRender(h));
  }, [h]);
};
