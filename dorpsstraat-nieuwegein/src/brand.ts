import { staticFile } from "remotion";

// Huisstijl afgeleid van de projectbronnen (verkoopplattegronden Dorpsstraat 12/12A/12B):
// diep espressobruin voor koppen, karamel voor subkoppen, warme zand-/perziktinten.
// De opgegeven websitebron (funda-zoekpagina) gaf een botverificatie en kon niet worden geïnspecteerd.
export const colors = {
  espresso: "#2b1c12",
  caramel: "#8a6340",
  peach: "#f6b878",
  sand: "#f5e6d0",
  cream: "#fffaf3",
  white: "#ffffff",
  green: "#2f9e57",
  green2: "#6cc04a",
};

// Lokale fonts (geen runtime-downloads): Caladea Bold (serif koppen) en Inter (tekst)
const face = (family: string, file: string, weight: number) =>
  `@font-face{font-family:'${family}';src:url('${staticFile(`fonts/${file}`)}');font-weight:${weight};font-display:block;}`;
export const fontCss = [
  face("DSSerif", "Caladea-Bold.ttf", 700),
  face("DSSans", "Inter-Medium.otf", 500),
  face("DSSans", "Inter-SemiBold.otf", 600),
  face("DSSans", "Inter-Bold.otf", 700),
  face("DSSans", "Inter-ExtraBold.otf", 800),
].join("\n");
export const fonts = { serif: "DSSerif, serif", sans: "DSSans, sans-serif" };

export const FPS = 30;
export const WIDTH = 1080;
export const HEIGHT = 1920;
