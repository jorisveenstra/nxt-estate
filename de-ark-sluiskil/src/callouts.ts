import type { CalloutSpec } from "./ui";

// Kerstaccenten per scène. "at" = het woord waarop een chip verschijnt. Alleen feiten uit het script.
const energie: CalloutSpec = {
  icon: "snowflake",
  kicker: "Energielabel",
  big: "A+++",
  chips: [
    { text: "Zonnepanelen", at: "zonnepanelen", icon: "sun" },
    { text: "Gasloos", at: "gasloos", icon: "snowflake" },
    { text: "Goed geïsoleerd", at: "goed", icon: "home" },
  ],
};

export const CALLOUTS: Record<number, Record<string, CalloutSpec>> = {
  1: {
    intro: { icon: "star", kicker: "Nu in verkoop", title: "De Ark · wonen in het hart van Sluiskil" },
    kerk: { icon: "home", big: "12", title: "nieuwbouwwoningen, waaronder 3 appartementen" },
    prijs: { icon: "bauble", kicker: "Prijzen vanaf", big: "€ 289.000" },
    financiering: { icon: "key", kicker: "Starterstip", title: "Geen voorfinanciering: je betaalt bij oplevering" },
    keuken: {
      icon: "gift",
      chips: [
        { text: "Sanitair inbegrepen", at: "sanitair", icon: "check" },
        { text: "Keuken naar eigen smaak", at: "keuken", icon: "heart" },
        { text: "Klaar voor je kerstdiner", at: "kerstdiner", icon: "star" },
      ],
    },
    energie: { ...energie, chips: [
      { text: "Zonnepanelen", at: "zonnepanelen", icon: "sun" },
      { text: "Goede isolatie", at: "goede", icon: "home" },
      { text: "Geen aardgas", at: "aardgas", icon: "snowflake" },
    ] },
    dorp: {
      icon: "pin",
      kicker: "Alles in het dorp",
      chips: [
        { text: "Supermarkt", at: "supermarkt", icon: "pin" },
        { text: "Huisarts", at: "huisarts", icon: "pin" },
        { text: "Kapper", at: "kapper", icon: "pin" },
        { text: "Terneuzen ± 15 min", at: "terneuzen", icon: "car" },
      ],
    },
    oplevering: { icon: "calendar", kicker: "Verwachte oplevering", big: "Q1 2027" },
    kerstboom: { icon: "tree", kicker: "December 2027", title: "Je eerste eigen kerstboom" },
    kerst: { icon: "star", kicker: "Kerst 2027", title: "Niet in een huurhuis, maar in je eigen huis" },
  },
  2: {
    intro: { icon: "star", kicker: "Nu in verkoop", title: "De Ark · wonen in het hart van Sluiskil" },
    types: { icon: "home", big: "12", title: "nieuwbouwwoningen in 6 verschillende types" },
    indeling: {
      icon: "gift",
      kicker: "Kies jullie indeling",
      chips: [
        { text: "Dakkapel", at: "dakkapel", icon: "home" },
        { text: "Extra slaapkamer", at: "extra", icon: "star" },
        { text: "Verlengde woonkamer", at: "verlengde", icon: "tree" },
      ],
    },
    energie,
    dorp: {
      icon: "pin",
      kicker: "Gewoon in het dorp",
      chips: [
        { text: "Basisschool", at: "basisschool", icon: "pin" },
        { text: "Huisarts", at: "huisarts", icon: "pin" },
        { text: "Supermarkt", at: "supermarkt", icon: "pin" },
      ],
    },
    financiering: { icon: "key", kicker: "Doorstromen", title: "Geen voorfinanciering nodig tot de oplevering" },
    oplevering: { icon: "calendar", kicker: "Verwachte oplevering", big: "Q1 2027", chips: [{ text: "Er is nog keus", at: "keus", icon: "check" }] },
    kerst: { icon: "tree", kicker: "Kerst 2027", title: "Samen de feestdagen vieren in jullie nieuwe huis" },
  },
  3: {
    kerk: { icon: "home", big: "12", title: "nieuwbouwwoningen, midden in Sluiskil" },
    dorp: { icon: "heart", kicker: "Sluiskil", title: "Een hechte, trotse dorpsgemeenschap" },
    voorzieningen: {
      icon: "pin",
      kicker: "Voorzieningen dichtbij",
      chips: [
        { text: "Supermarkt", at: "supermarkt", icon: "pin" },
        { text: "Dorpswinkels", at: "dorpswinkels", icon: "pin" },
        { text: "Huisarts", at: "huisarts", icon: "pin" },
        { text: "Apotheek", at: "apotheek", icon: "pin" },
      ],
    },
    bereikbaar: {
      icon: "car",
      kicker: "Met de auto",
      chips: [
        { text: "Terneuzen ± 15 min", at: "terneuzen", icon: "car" },
        { text: "Gent ± 30 min", at: "gent", icon: "car" },
        { text: "Middelburg ± 30 min", at: "middelburg", icon: "car" },
        { text: "Goes ± 30 min", at: "goes", icon: "car" },
      ],
    },
    energie: { ...energie, chips: [
      { text: "Gasloos", at: "gasloos", icon: "snowflake" },
      { text: "Zonnepanelen", at: "zonnepanelen", icon: "sun" },
    ] },
    prijs: { icon: "bauble", kicker: "Prijzen vanaf", big: "€ 289.000" },
    oplevering: { icon: "calendar", kicker: "Verwachte oplevering", big: "Q1 2027", chips: [{ text: "Er is nog keus", at: "keus", icon: "check" }] },
    kerst: { icon: "tree", kicker: "December 2027", title: "De kerstverlichting aan in je nieuwe huis in Zeeland" },
  },
};

export const CTA_HEADLINE: Record<number, string> = {
  1: "Volgend jaar kerst in je eigen huis?",
  2: "Volgend jaar kerst met het gezin in jullie nieuwe huis?",
  3: "Kom kennismaken met Sluiskil en De Ark",
};
