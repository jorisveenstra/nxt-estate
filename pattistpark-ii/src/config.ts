// Clips: native 1080x1920 bewegingsclips (8 s) uit de Bronnenbibliotheek van Pattistpark II (Frame.io).
// Herkomst (titel, sha256, bronbeeld) staat in clips.json. Alleen harde cuts tussen shots.
export type ClipId = "A" | "B" | "C" | "D" | "E" | "F" | "G" | "H" | "I" | "J" | "K";

// Maximaal bruikbaar deel per clip (s). A: na ca. 6 s schuift de camera voorbij de tafel.
export const CLIP_MAX: Record<ClipId, number> = {
  A: 6.2, B: 8, C: 8, D: 8, E: 8, F: 8, G: 8, H: 8, I: 8, J: 8, K: 8,
};

// Reservecips om een te lange zin te splitsen (harde cut halverwege).
export const SPLIT: Record<ClipId, ClipId> = {
  A: "E", B: "H", C: "J", D: "I", E: "A", F: "G", G: "F", H: "G", I: "D", J: "C", K: "J",
};

export type Icon = "tree" | "home" | "level" | "shop" | "view" | "talk" | "key" | "calendar" | "pin" | "heart" | "gift" | "star";
export type Callout = { icon: Icon; text: string } | null;
export type Festive = string | null;

type BodyCfg = {
  clips: ClipId[]; // één per zin; laatste = CTA
  callouts: Callout[]; // één per zin (null = geen)
  festive: Festive[]; // kerstbanner per zin
  hooks: { clip: ClipId; callout: Callout }[];
};

export const BODIES: Record<number, BodyCfg> = {
  1: {
    clips: ["F", "K", "H", "A", "J", "I", "B", "C", "E"],
    callouts: [
      { icon: "tree", text: "Samen vooruitkijken" },
      { icon: "heart", text: "Zorgeloos zelfstandig wonen" },
      { icon: "level", text: "Alles op één verdieping" },
      { icon: "shop", text: "Voorzieningen dichtbij" },
      { icon: "home", text: "Verkoop & financiering?" },
      { icon: "talk", text: "Persoonlijk advies van lokale makelaars" },
      { icon: "key", text: "Oplevering Q2 2027" },
      { icon: "home", text: "Volledig ingerichte modelwoning" },
      null,
    ],
    festive: ["Fijne feestdagen", null, null, null, null, null, null, "Fijne feestdagen", null],
    hooks: [
      { clip: "K", callout: { icon: "level", text: "Alles op één verdieping" } },
      { clip: "J", callout: { icon: "level", text: "Geen trappen meer" } },
      { clip: "A", callout: { icon: "pin", text: "Pattistpark II · Terneuzen" } },
      { clip: "C", callout: { icon: "home", text: "Ingerichte modelwoning · 9 jan" } },
      { clip: "G", callout: { icon: "tree", text: "Wonen in het nieuwe jaar" } },
    ],
  },
  2: {
    clips: ["I", "K", "B", "A", "F", "J", "I", "H", "C", "E"],
    callouts: [
      { icon: "tree", text: "Kerst in Terneuzen" },
      { icon: "heart", text: "Comfortabeler wonen" },
      { icon: "pin", text: "Nieuwbouw in uw eigen stad" },
      { icon: "view", text: "Gelijkvloers met uitzicht" },
      { icon: "heart", text: "Familie & vrienden dichtbij" },
      { icon: "home", text: "Hoe verkoopbaar is uw woning?" },
      { icon: "talk", text: "Makelaars die Terneuzen kennen" },
      { icon: "key", text: "Meer wooncomfort, zelfde stad" },
      { icon: "home", text: "Volledig ingerichte modelwoning" },
      null,
    ],
    festive: ["Fijne kerstdagen", null, null, null, null, null, null, null, "Fijne feestdagen", null],
    hooks: [
      { clip: "H", callout: { icon: "pin", text: "Gewoon in Terneuzen" } },
      { clip: "J", callout: { icon: "home", text: "Een woning die bij u past" } },
      { clip: "A", callout: { icon: "view", text: "Nieuwbouw met uitzicht" } },
      { clip: "F", callout: { icon: "heart", text: "Blijf waar uw mensen zijn" } },
      { clip: "B", callout: { icon: "key", text: "Pattistpark II in aanbouw" } },
    ],
  },
  3: {
    clips: ["D", "I", "H", "J", "F", "K", "I", "C", "A"],
    callouts: [
      { icon: "gift", text: "Laatste kerstboodschappen" },
      { icon: "shop", text: "Voorzieningen dichtbij" },
      { icon: "level", text: "Gelijkvloers wonen" },
      { icon: "home", text: "Gemak én wooncomfort" },
      { icon: "pin", text: "In de regio die u kent" },
      { icon: "home", text: "Wordt uw woning verkocht?" },
      { icon: "talk", text: "Makelaars die de regio kennen" },
      { icon: "home", text: "Volledig ingerichte modelwoning" },
      null,
    ],
    festive: ["Fijne feestdagen", null, null, null, null, null, null, "Fijne feestdagen", null],
    hooks: [
      { clip: "G", callout: { icon: "shop", text: "Boodschappen om de hoek" } },
      { clip: "I", callout: { icon: "pin", text: "Dichtbij, in de regio" } },
      { clip: "H", callout: { icon: "level", text: "Alles op één verdieping" } },
      { clip: "K", callout: { icon: "talk", text: "Advies over de verkoop" } },
      { clip: "C", callout: { icon: "calendar", text: "Za 9 januari · 11.00–15.00" } },
    ],
  },
};

export const HOOK_PAUSE = 0.35; // s stilte na de hook
export const CTA_TAIL = 2.0; // s na het laatste woord (CTA blijft staan)
