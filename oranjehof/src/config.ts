export const FPS = 24;
export const PAUZE = 0.22; // stilte tussen hook en body
export const TAIL = 1.3; // beeld na de laatste zin
// Bruikbaar bereik per clip (s): daarbuiten wijkt de AI-beweging af van de architectuur van het project
export const BEREIK: Record<string, [number, number][]> = {
  "voorzijde-overzicht": [[0, 1.6], [4.1, 7.96]],
  "voordeuren-hoek": [[0, 4.2]],
  "zijde-hoekwoning-xl": [[0, 3.4]],
  "vogelvlucht-woningen": [[0, 7.6]],
  "zonnepanelen-dak": [[0, 7.96]],
  "woonkamer-zithoek": [[0, 7.96]],
  "woonkamer-eethoek-trap": [[0, 7.6]],
  "keuken-eethoek": [[0, 7.96]],
  "leefruimte-tuindeuren": [[0, 7.96]],
  "slaapkamer-frans-balkon": [[0, 6]],
};

// [clip, beginpunt in de clip (s), startwoord in de zin (leeg = begin van de zin)]
export type Shot = [clip: string, offset: number, woord?: string];

export const BODY: Record<number, Record<string, Shot[]>> = {
  1: {
    s1: [["vogelvlucht-woningen", 0]],
    s2: [["leefruimte-tuindeuren", 0], ["slaapkamer-frans-balkon", 0, "twee"], ["zonnepanelen-dak", 4, "een open"]],
    s3: [["voordeuren-hoek", 0], ["leefruimte-tuindeuren", 4.3, "privéberging"]],
    s4: [["zonnepanelen-dak", 0], ["zijde-hoekwoning-xl", 0, "en zijn"]],
    s5: [["keuken-eethoek", 4.1], ["woonkamer-zithoek", 0, "extra"]],
    s6: [["woonkamer-eethoek-trap", 0], ["slaapkamer-frans-balkon", 2.2, "2028"], ["keuken-eethoek", 0, "je keuken"]],
    s7: [["vogelvlucht-woningen", 4.7]],
    cta: [["woonkamer-eethoek-trap", 3.7], ["voorzijde-overzicht", 4.1, "informatie"]],
  },
  2: {
    s1: [["vogelvlucht-woningen", 0]],
    s2: [["voordeuren-hoek", 0], ["zijde-hoekwoning-xl", 0, "dus"]],
    s3: [["slaapkamer-frans-balkon", 0], ["keuken-eethoek", 0, "een open"]],
    s4: [["zonnepanelen-dak", 0]],
    s5: [["woonkamer-eethoek-trap", 0], ["keuken-eethoek", 2, "een uitbouw"]],
    s6: [["leefruimte-tuindeuren", 0], ["vogelvlucht-woningen", 4.8, "de Maas"]],
    s7: [["voorzijde-overzicht", 4.1]],
    cta: [["woonkamer-zithoek", 3.6], ["leefruimte-tuindeuren", 2.5, "Klik"]],
  },
  3: {
    s1: [["voorzijde-overzicht", 4.1], ["zijde-hoekwoning-xl", 0, "twee"]],
    s2: [["zonnepanelen-dak", 0]],
    s3: [["leefruimte-tuindeuren", 0]],
    s4: [["vogelvlucht-woningen", 0]],
    s5: [["voordeuren-hoek", 0]],
    s6: [["woonkamer-eethoek-trap", 0]],
    s7: [["leefruimte-tuindeuren", 4], ["keuken-eethoek", 0, "en je"]],
    s8: [["slaapkamer-frans-balkon", 0]],
    cta: [["woonkamer-eethoek-trap", 4], ["woonkamer-zithoek", 0, "Klik"]],
  },
};

export const HOOK: Record<number, Record<number, Shot[]>> = {
  1: {
    1: [["woonkamer-eethoek-trap", 3], ["voordeuren-hoek", 0, "eigen"]],
    2: [["keuken-eethoek", 0], ["voorzijde-overzicht", 4.6, "bouwt"]],
    3: [["voordeuren-hoek", 0], ["zonnepanelen-dak", 3.6, "nieuwbouw"]],
    4: [["voordeuren-hoek", 0], ["voorzijde-overzicht", 4.6, "vijf"]],
    5: [["voordeuren-hoek", 0], ["leefruimte-tuindeuren", 4.5, "tuin"], ["woonkamer-zithoek", 3, "ben"]],
  },
  2: {
    1: [["keuken-eethoek", 4.2]],
    2: [["voorzijde-overzicht", 4.1], ["keuken-eethoek", 3.5, "zoek"]],
    3: [["woonkamer-eethoek-trap", 2], ["zonnepanelen-dak", 4, "zolder"]],
    4: [["leefruimte-tuindeuren", 3.4], ["zijde-hoekwoning-xl", 0, "de Maas"]],
    5: [["voordeuren-hoek", 0], ["voorzijde-overzicht", 4.6, "eigen"]],
  },
  3: {
    1: [["vogelvlucht-woningen", 2], ["zonnepanelen-dak", 4.5, "vind"]],
    2: [["voordeuren-hoek", 0], ["zijde-hoekwoning-xl", 0, "Heb"]],
    3: [["vogelvlucht-woningen", 2], ["voordeuren-hoek", 0, "nieuwbouwwoning"]],
    4: [["vogelvlucht-woningen", 2.5]],
    5: [["vogelvlucht-woningen", 2.5], ["voordeuren-hoek", 0, "vijf"]],
  },
};

// Korte tekstaccenten (weinig graphics): [zin, startwoord, tekst]
export const ACCENT: Record<number, [string, string, string][]> = {
  1: [["s2", "twee", "2 slaapkamers + open zolder"], ["s4", "voorlopig", "Voorlopig energielabel A++++"], ["s6", "oplevering", "Beoogde oplevering februari 2028"]],
  2: [["s3", "twee", "2 of 3 slaapkamers"], ["s7", "oplevering", "Oplevering gepland februari 2028"]],
  3: [["s1", "twee", "2 hoek- en 3 tussenwoningen"], ["s6", "Gennep", "Gennep op 5 autominuten"], ["s8", "oplevering", "Oplevering gepland februari 2028"]],
};
