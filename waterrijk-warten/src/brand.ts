// Huisstijl van https://www.nieuwbouw-leeuwarden.nl/project/19257/waterrijk-warten-fase-2/
// (app.css + logo-SVG): Roboto Slab 700 voor koppen/logo, Roboto voor tekst,
// navy #071c2c / #062843, blauw #40b4e5 (logo) en #15b0db (accent), lichtgrijs #f1f3fa.
// Fonts lokaal (public/fonts, variabele woff2 van Google Fonts, latin) zodat renderen offline werkt.
import { continueRender, delayRender, staticFile } from "remotion";

const laad = (naam: string, bestand: string) => {
  if (typeof document === "undefined") return;
  const h = delayRender("font " + naam);
  const ff = new FontFace(naam, `url(${staticFile("fonts/" + bestand)}) format("woff2")`, { weight: "100 900" });
  ff.load().then((f) => { document.fonts.add(f); continueRender(h); }).catch(() => continueRender(h));
};
laad("WW Roboto Slab", "RobotoSlab.woff2");
laad("WW Roboto", "Roboto.woff2");
export const SLAB = "'WW Roboto Slab', serif";
export const SANS = "'WW Roboto', sans-serif";

export const C = {
  navy: "#071c2c",
  navy2: "#062843",
  blauw: "#40b4e5",
  accent: "#15b0db",
  licht: "#f1f3fa",
  wit: "#ffffff",
};
export const FPS = 30;
export const WIDTH = 1080;
export const HEIGHT = 1920;
