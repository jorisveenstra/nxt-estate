import { continueRender, delayRender, staticFile } from "remotion";

// Huisstijl van https://de-ark.afspraakbij.info/ (CSS-variabelen en logo):
// brons/goud als hoofdkleur, diep marineblauw voor tekst, warm crème als achtergrond, salie/groen als accent.
export const colors = {
  bronze: "#b07d37",
  bronzeLogo: "#ad7237", // vlakkleur achter het logo
  bronzeDark: "#9a732f",
  gold: "#e2c98d",
  navy: "#262d44",
  navyDeep: "#182f46",
  cream: "#eee9e2",
  creamLight: "#f7f3ed",
  sage: "#4c9e6a", // hsl(142 30% 45%)
  green: "#30b034", // "Nu in verkoop"-label
  berry: "#b3262e", // kerstrood, spaarzaam (ornamenten, lampjes)
  white: "#ffffff",
};

// Site: "Josefin Sans" voor koppen (kapitalen), "Merriweather" voor broodtekst. Lokaal geladen (public/fonts).
export const fonts = { head: "Josefin Sans", body: "Merriweather" };

const fontFiles: [string, string][] = [
  ["Josefin Sans", "fonts/JosefinSans.woff2"],
  ["Merriweather", "fonts/Merriweather.woff2"],
];

if (typeof window !== "undefined" && "FontFace" in window) {
  const handle = delayRender("Lokale fonts laden");
  Promise.all(
    fontFiles.map(([family, file]) => {
      const face = new FontFace(family, `url(${staticFile(file)}) format("woff2")`, { weight: "100 900" });
      return face.load().then((f) => {
        document.fonts.add(f);
      });
    }),
  )
    .then(() => continueRender(handle))
    .catch((err) => {
      console.error(err);
      continueRender(handle);
    });
}

export const FPS = 30;
export const WIDTH = 1080;
export const HEIGHT = 1920;
