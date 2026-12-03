// Welke clips bij welke hook/scène horen, en welke feiten als kaartje in beeld komen.
// Clips: public/clips/<naam>.mp4 — allemaal native 1080x1920 (zie scripts/clips-bron.json en
// scripts/clips-generaties.json voor herkomst, hashes en generatie-ID's).

export type Callout = { icon: Icon; text: string; sub?: string };
export type Icon = "pin" | "home" | "size" | "car" | "shop" | "euro" | "chat" | "tree" | "crane" | "leaf" | "gift" | "star";
export type Scene = { clips: string[]; callout?: Callout; cta?: boolean };

export const HOOK_CLIPS: Record<string, string[]> = {
  b1h1: ["int-h", "gevel-avond"],
  b1h2: ["gevel-avond", "hoek-kruispunt"],
  b1h3: ["gevel-avond", "int-a"],
  b1h4: ["gevel-dag", "int-f"],
  b1h5: ["ruwbouw-overzicht", "kraan"],
  b2h1: ["int-a", "gevel-avond"],
  b2h2: ["int-h", "gevel-avond"],
  b2h3: ["int-f", "int-h"],
  b2h4: ["int-a", "hoek-straat"],
  b2h5: ["gevel-avond", "gevel-dag"],
  b3h1: ["bouwterrein-wijk", "gevel-avond"],
  b3h2: ["bouwput", "hoek-straat"],
  b3h3: ["kraan", "vloeren"],
  b3h4: ["graaf-laag", "hoek-kruispunt"],
  b3h5: ["gevel-avond", "int-h"],
};

export const BODY_SCENES: Record<string, Scene[]> = {
  b1: [
    { clips: ["hoek-straat", "gevel-dag"], callout: { icon: "pin", text: "Singelkwartier, Vlissingen", sub: "De zee op loopafstand" } },
    { clips: ["drone-boven", "ruwbouw-overzicht", "kraan"], callout: { icon: "crane", text: "73 duurzame koopappartementen", sub: "De eerste paal is geslagen" } },
    { clips: ["int-a", "int-f"], callout: { icon: "size", text: "12 typen", sub: "Van ca. 51 tot 141 m²" } },
    { clips: ["carport"], callout: { icon: "car", text: "Eigen parkeerplaats", sub: "+ privéberging" } },
    { clips: ["hoek-kruispunt"], callout: { icon: "shop", text: "Alles om de hoek", sub: "Winkels, supermarkten en ov" } },
    { clips: ["int-f", "int-h"], callout: { icon: "chat", text: "Vrijblijvend hypotheekgesprek", sub: "Direct bij je inschrijving" } },
    { clips: ["gevel-dag", "ruwbouw-blok-straat"], callout: { icon: "euro", text: "Vanaf € 340.000 v.o.n.", sub: "Nog enkele appartementen beschikbaar" } },
    { clips: ["int-h", "gevel-avond"], callout: { icon: "tree", text: "Je eerste eigen kerstboom", sub: "In je eigen appartement aan zee" } },
    { clips: ["gevel-avond", "hoek-straat"], cta: true },
  ],
  b2: [
    { clips: ["hoek-straat", "hoek-kruispunt"], callout: { icon: "pin", text: "Hoek Singel / Van Dishoeckstraat", sub: "Rand van het centrum van Vlissingen" } },
    { clips: ["int-a", "int-f"], callout: { icon: "size", text: "3- en 4-kamerappartementen", sub: "Tot ca. 141 m²" } },
    { clips: ["int-h"], callout: { icon: "gift", text: "Kerst met de hele familie", sub: "Ruimte voor kinderen en kleinkinderen" } },
    { clips: ["drone-boven", "carport"], callout: { icon: "leaf", text: "Duurzame nieuwbouw", sub: "Privéberging + eigen parkeerplaats" } },
    { clips: ["gevel-dag", "hoek-kruispunt"], callout: { icon: "shop", text: "Centrum om de hoek", sub: "Boulevard en zee op loopafstand" } },
    { clips: ["gevel-avond"] },
    { clips: ["hoek-straat", "topdown-straat"], callout: { icon: "star", text: "Winterwandeling na het kerstdiner", sub: "Langs de Westerschelde" } },
    { clips: ["ruwbouw-overzicht", "kraan"], callout: { icon: "euro", text: "Vanaf € 340.000 v.o.n.", sub: "De bouw is gestart" } },
    { clips: ["int-h"], callout: { icon: "tree", text: "Uw kerstwens wordt een plan" } },
    { clips: ["gevel-avond", "int-a"], cta: true },
  ],
  b3: [
    { clips: ["bouwrijp-overzicht", "bouwterrein-straat"], callout: { icon: "pin", text: "Voormalig Prinsglas-terrein", sub: "Scheldekwartier, Vlissingen" } },
    { clips: ["hoek-straat", "drone-boven"], callout: { icon: "home", text: "73 duurzame koopappartementen", sub: "Een bekende plek krijgt nieuw leven" } },
    { clips: ["graaf-laag", "sleuf", "ruwbouw-overzicht", "kraan"], callout: { icon: "crane", text: "Geen plan op papier", sub: "De bouw is officieel gestart" } },
    { clips: ["int-a", "int-f", "carport"], callout: { icon: "size", text: "2, 3 en 4 kamers · ca. 51–141 m²", sub: "Met privéberging + eigen parkeerplaats" } },
    { clips: ["bouwterrein-wijk", "hoek-kruispunt"], callout: { icon: "shop", text: "Gewoon in je eigen stad", sub: "Centrum, winkels en boulevard dichtbij" } },
    { clips: ["int-h", "int-f"], callout: { icon: "chat", text: "Vrijblijvend hypotheekgesprek", sub: "Vraag het aan bij je inschrijving" } },
    { clips: ["gevel-dag", "ruwbouw-blok-straat"], callout: { icon: "euro", text: "Vanaf € 340.000 v.o.n.", sub: "Nog enkele appartementen beschikbaar" } },
    { clips: ["gevel-avond", "int-h"], callout: { icon: "tree", text: "Volgend jaar kerst hier?", sub: "Op een plek die je al jaren kent" } },
    { clips: ["hoek-straat", "gevel-avond", "drone-boven"], cta: true },
  ],
};

export const CTA: Record<string, { title: string; button: string; sub: string }> = {
  b1: { title: "Maak van je kerstwens een plan", button: "Bekijk beschikbaarheid", sub: "Inschrijven + vrijblijvend hypotheekgesprek" },
  b2: { title: "Volgend jaar kerst aan deze tafel?", button: "Bekijk het actuele aanbod", sub: "Plan een afspraak met de makelaar in Vlissingen" },
  b3: { title: "Maak van je kerstwens een plan", button: "Bekijk beschikbaarheid", sub: "Aerssens & Partners · Boulevard Bankert, Vlissingen" },
};
