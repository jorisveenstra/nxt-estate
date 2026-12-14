import { continueRender, delayRender, staticFile } from "remotion";

// Huisstijl van urbanparks.nl: magenta (#960E6D, knoppen/koppen), lichtblauw (#A9C3CC), antraciet tekst (#30383B)
export const colors = {
  magenta: "#960E6D",
  magentaDark: "#82065D",
  sky: "#A9C3CC",
  ink: "#30383B",
  white: "#FFFFFF",
  paper: "#F2F6F7",
};

// Site: Roslindale Display (koppen) en FF Mark Pro (tekst); de webfonts van de site, alleen lokaal gebruikt
const faces: [string, string, string][] = [
  ["Roslindale", "fonts/roslindale-display-bold-DwNnVjrJ.woff2", "700"],
  ["MarkPro", "fonts/FFMarkWebProBook-CBAo_92R.woff2", "400"],
  ["MarkPro", "fonts/FFMarkWebProMedium-BneJYAbE.woff2", "500"],
  ["MarkPro", "fonts/FFMarkWebProBold-Dw8XkovL.woff2", "700"],
];
if (typeof document !== "undefined") {
  const handle = delayRender("fonts");
  Promise.all(
    faces.map(([family, file, weight]) => {
      const f = new FontFace(family, `url(${staticFile(file)}) format("woff2")`, { weight });
      document.fonts.add(f);
      return f.load();
    }),
  ).then(() => continueRender(handle));
}

export const fonts = { head: "Roslindale, serif", sans: "MarkPro, sans-serif" };

export const FPS = 30;
export const WIDTH = 1080;
export const HEIGHT = 1920;
