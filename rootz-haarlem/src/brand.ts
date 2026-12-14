// Huisstijl Rootz Haarlem (rootzhaarlem.nl): kleuren uit de site-CSS, fonts Red Hat Display + Open Sans.
// Fonts lokaal (public/fonts, Google Fonts latin-subset) zodat renderen geen netwerk nodig heeft.
import { continueRender, delayRender, staticFile } from "remotion";
const FONTS: [string, string, string][] = [
  ["Red Hat Display", "500", "RedHatDisplay-500.woff2"], ["Red Hat Display", "700", "RedHatDisplay-700.woff2"],
  ["Open Sans", "400", "OpenSans-400.woff2"], ["Open Sans", "700", "OpenSans-700.woff2"],
];
if (typeof document !== "undefined") {
  const h = delayRender("fonts");
  Promise.all(FONTS.map(([fam, w, f]) => new FontFace(fam, `url(${staticFile("fonts/" + f)})`, { weight: w }).load().then((ff) => document.fonts.add(ff))))
    .then(() => continueRender(h));
}
export const heading = "'Red Hat Display', sans-serif";
export const body = "'Open Sans', sans-serif";
export const C = {
  green: "#034600", // --color-accent-primary / logo donkergroen
  forest: "#1F4D3A", // --color-base-primary
  deep: "#0A1F17", // --color-body
  mint: "#8FF297", // --color-base-secondary / logo lichtgroen
  pale: "#E8F1EC", // --color-background-secondary
  coral: "#FF9068", // --color-accent-primary (knoppen)
  white: "#FFFFFF",
};
export const FPS = 30, WIDTH = 1080, HEIGHT = 1920;
