// Huisstijl afgeleid van https://fresch-haarlem-xl-versie1.afspraakbij.info (STOCK Haarlem XL):
// Poppins 500-800, teal accent #42BAA5, bijna-zwart #1A1A1A, gebroken wit #F8F6F1, witte STOCK-woordmerk.
import { staticFile } from "remotion";

export const C = {
  teal: "#42BAA5",
  tealDark: "#209B87",
  ink: "#1A1A1A",
  inkGreen: "#1B221F",
  paper: "#F8F6F1",
  white: "#FFFFFF",
  sage: "#6A7C73",
};

export const FONT = "Poppins";
const css = [500, 600, 700, 800]
  .map((w) => `@font-face{font-family:'${FONT}';font-weight:${w};font-style:normal;font-display:block;src:url('${staticFile(`fonts/poppins-${w}.woff2`)}') format('woff2');}`)
  .join("");
export const FontFace = css;
export const FPS = 30;
export const W = 1080;
export const H = 1920;
