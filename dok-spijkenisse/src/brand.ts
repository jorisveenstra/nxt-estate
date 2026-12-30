import { continueRender, delayRender, staticFile } from "remotion";

// Huisstijl van https://dok-spijkernisse-versie2.afspraakbij.info/
export const C = {
  zwart: "#1a1a1a",
  olijf: "#8a875e",
  olijfDonker: "#7a7550",
  zand: "#c8be8a",
  creme: "#ebead8",
  wit: "#ffffff",
};
export const FONT = "Poppins";

const h = delayRender("fonts");
Promise.all(
  [400, 600, 700, 800].map((w) => {
    const f = new FontFace(FONT, `url(${staticFile(`fonts/poppins-latin-${w}-normal.woff2`)})`, { weight: String(w) });
    return f.load().then((x) => document.fonts.add(x));
  }),
).then(() => continueRender(h));
