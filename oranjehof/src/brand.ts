// Huisstijl van https://www.oranjehofmook.nl (website.css): kleuren en 42dot Sans
import { continueRender, delayRender, staticFile } from "remotion";

export const colors = { orange: "#EC751D", green: "#3B5119", cream: "#FFF7EA", sage: "#C6C9B5", ink: "#1F2933", white: "#FFFFFF" };
export const font = "Oranjehof42dot"; // 42dot Sans; eigen naam omdat een familienaam die met een cijfer begint quotes nodig heeft

if (typeof document !== "undefined") {
  const h = delayRender("fonts");
  Promise.all(
    ([["light", "300"], ["medium", "500"], ["extrabold", "800"]] as const).map(([f, w]) =>
      new FontFace(font, `url(${staticFile(`fonts/${f}.woff2`)}) format("woff2")`, { weight: w }).load().then((x) => document.fonts.add(x)),
    ),
  ).then(() => continueRender(h));
}
