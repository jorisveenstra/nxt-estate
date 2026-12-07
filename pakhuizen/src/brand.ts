import { continueRender, delayRender, staticFile } from "remotion";

// Huisstijl van depakhuizen.nl: donker marineblauw, oker/goud uit het logo, lichtgrijs
export const colors = {
  navy: "#112337",
  gold: "#D4A017",
  light: "#F5F5F5",
  ink: "#111111",
  white: "#ffffff",
};

// Site: Playfair Display (koppen); Inter als strakke schreefloze letter voor ondertitels.
// Lokale fonts in public/fonts (geen runtime-download).
export const fonts = { head: "Playfair Display", sans: "Inter" };

if (typeof document !== "undefined") {
  const handle = delayRender("fonts");
  Promise.all([
    new FontFace("Playfair Display", `url(${staticFile("fonts/PlayfairDisplay.woff2")})`, { weight: "400 900" }).load(),
    new FontFace("Inter", `url(${staticFile("fonts/Inter.woff2")})`, { weight: "100 900" }).load(),
  ])
    .then((list) => {
      list.forEach((f) => document.fonts.add(f));
      continueRender(handle);
    })
    .catch(() => continueRender(handle));
}

export const FPS = 30;
export const WIDTH = 1080;
export const HEIGHT = 1920;
