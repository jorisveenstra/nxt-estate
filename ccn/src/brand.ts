import { continueRender, delayRender, staticFile } from "remotion";

// Huisstijl van ccn.nl (kantoorruimte-huren): koraal beeldmerk, warme grijstinten, Jokker + Mono45 Headline.
export const colors = {
  coral: "#EF7F78",
  sand: "#EBE7E5",
  taupe: "#D0C5C0",
  ink: "#2B2E34",
  black: "#000000",
  white: "#FFFFFF",
};

export const fonts = {
  body: "Jokker, sans-serif",
  display: "Mono45, monospace",
};

// Lokale fonts (public/fonts), geen runtime-downloads
const FONTS: [string, string, string][] = [
  ["Jokker", "fonts/Jokker-Medium.ttf", "500"],
  ["Jokker", "fonts/Jokker-Semibold.ttf", "600"],
  ["Jokker", "fonts/Jokker-Bold.ttf", "700"],
  ["Mono45", "fonts/Mono45-Headline-Regular.ttf", "400"],
  ["Mono45", "fonts/Mono45-Headline-Bold.ttf", "700"],
];

if (typeof document !== "undefined") {
  const handle = delayRender("fonts");
  Promise.all(
    FONTS.map(([family, file, weight]) => {
      const face = new FontFace(family, `url(${staticFile(file)})`, { weight });
      document.fonts.add(face);
      return face.load();
    }),
  )
    .then(() => continueRender(handle))
    .catch((e) => {
      console.error(e);
      continueRender(handle);
    });
}
