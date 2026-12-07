import { continueRender, delayRender, staticFile } from "remotion";

// Huisstijl Vaandel Buiten (vaandelbuiten.nl): logo-schild in petrol, site in donkerblauw en bordeaux, Lato.
export const KLEUR = {
  petrol: "#325059", // logo
  blauw: "#373D58", // koppen en vlakken op de site
  bordeaux: "#822949", // accentvlak op de site
  creme: "#F5F1E8",
  wit: "#FFFFFF",
};
export const FONT = "Lato, sans-serif";

// Lokale fonts (public/fonts), geen Google Fonts tijdens het renderen
if (typeof document !== "undefined") {
  const h = delayRender("fonts");
  const varianten: [string, string][] = [["400", "normal"], ["700", "normal"], ["900", "normal"], ["400", "italic"]];
  Promise.all(
    varianten.map(([weight, style]) =>
      new FontFace("Lato", `url(${staticFile(`fonts/lato-latin-${weight}-${style}.woff2`)})`, { weight, style }).load(),
    ),
  )
    .then((fs) => {
      fs.forEach((f) => document.fonts.add(f));
      continueRender(h);
    })
    .catch((e) => {
      throw e;
    });
}
