export const FPS = 24;
export const PAUZE = 0.22; // stilte tussen hook en body
export const TAIL = 1.3; // beeld na de laatste zin
// Bruikbaar bereik per clip (s): daarbuiten wijkt de AI-beweging af van de architectuur van het project
export const BEREIK: Record<string, [number, number][]> = {
  "voorzijde-overzicht-v3": [[0, 7.96]],
  "zonnepanelen-dak-v4": [[0, 2.92]],
  "vogelvlucht-woningen": [[0, 7.6]],
  "woonkamer-zithoek": [[0, 7.96]],
  "woonkamer-eethoek-trap": [[0, 7.6]],
  "keuken-eethoek": [[0, 7.96]],
  "leefruimte-tuindeuren": [[0, 7.96]],
};

// [clip, beginpunt in de clip (s), startwoord in de zin (leeg = begin van de zin)]
export type Shot = [clip: string, offset: number, woord?: string];

export const BODY: Record<number, Record<string, Shot[]>> = {
  1: {
    s1: [["vogelvlucht-woningen", 0]],
    s2: [["leefruimte-tuindeuren", 0], ["woonkamer-eethoek-trap", 4.6, "twee"], ["zonnepanelen-dak-v4", 0, "een open"], ["woonkamer-zithoek", 5.6, "je hobby"]],
    s3: [["voorzijde-overzicht-v3", 4.3], ["leefruimte-tuindeuren", 4.3, "privéberging"]],
    s4: [["zonnepanelen-dak-v4", 0], ["woonkamer-eethoek-trap", 0, "A++++"]],
    s5: [["keuken-eethoek", 4.1], ["woonkamer-zithoek", 0, "extra"]],
    s6: [["voorzijde-overzicht-v3", 1.5], ["leefruimte-tuindeuren", 0, "heb"], ["keuken-eethoek", 0, "je keuken"]],
    s7: [["vogelvlucht-woningen", 4.7]],
    cta: [["woonkamer-zithoek", 3], ["voorzijde-overzicht-v3", 2.4, "Klik"]],
  },
  2: {
    s1: [["vogelvlucht-woningen", 0]],
    s2: [["voorzijde-overzicht-v3", 3.7], ["woonkamer-zithoek", 4.8, "dus"]],
    s3: [["woonkamer-eethoek-trap", 0], ["keuken-eethoek", 0, "een open"]],
    s4: [["zonnepanelen-dak-v4", 0], ["woonkamer-zithoek", 0, "met"]],
    s5: [["keuken-eethoek", 2], ["voorzijde-overzicht-v3", 0, "een zolderindeling"], ["woonkamer-eethoek-trap", 5.6, "een uitbouw"]],
    s6: [["leefruimte-tuindeuren", 0], ["vogelvlucht-woningen", 4.7, "de Maas"]],
    s7: [["voorzijde-overzicht-v3", 4.0]],
    cta: [["woonkamer-zithoek", 3.6], ["leefruimte-tuindeuren", 2.4, "Klik"]],
  },
  3: {
    s1: [["voorzijde-overzicht-v3", 0]],
    s2: [["zonnepanelen-dak-v4", 0], ["voorzijde-overzicht-v3", 3.8, "en kleuren"]],
    s3: [["leefruimte-tuindeuren", 0]],
    s4: [["vogelvlucht-woningen", 0]],
    s5: [["leefruimte-tuindeuren", 5.1]],
    s6: [["woonkamer-eethoek-trap", 0]],
    s7: [["vogelvlucht-woningen", 3.6], ["keuken-eethoek", 0, "en je"]],
    s8: [["voorzijde-overzicht-v3", 4.0]],
    cta: [["woonkamer-eethoek-trap", 4], ["woonkamer-zithoek", 0, "Klik"]],
  },
};

export const HOOK: Record<number, Record<number, Shot[]>> = {
  1: {
    1: [["woonkamer-eethoek-trap", 3], ["voorzijde-overzicht-v3", 4.6, "eigen"]],
    2: [["keuken-eethoek", 0], ["voorzijde-overzicht-v3", 4.6, "bouwt"]],
    3: [["voorzijde-overzicht-v3", 4.3], ["zonnepanelen-dak-v4", 0, "een voorlopig"]],
    4: [["voorzijde-overzicht-v3", 0]],
    5: [["voorzijde-overzicht-v3", 5.9], ["leefruimte-tuindeuren", 4.5, "tuin"], ["woonkamer-zithoek", 3, "ben"]],
  },
  2: {
    1: [["keuken-eethoek", 4.2]],
    2: [["voorzijde-overzicht-v3", 4.1], ["keuken-eethoek", 3.5, "zoek"]],
    3: [["woonkamer-eethoek-trap", 2], ["zonnepanelen-dak-v4", 0, "zolder"]],
    4: [["leefruimte-tuindeuren", 3.4], ["voorzijde-overzicht-v3", 0, "de Maas"]],
    5: [["woonkamer-zithoek", 1], ["voorzijde-overzicht-v3", 4.8, "eigen"]],
  },
  3: {
    1: [["vogelvlucht-woningen", 2], ["zonnepanelen-dak-v4", 0, "vind"]],
    2: [["voorzijde-overzicht-v3", 4.3], ["vogelvlucht-woningen", 2, "Heb"]],
    3: [["vogelvlucht-woningen", 2], ["zonnepanelen-dak-v4", 0, "nieuwbouwwoning"]],
    4: [["vogelvlucht-woningen", 2.5]],
    5: [["keuken-eethoek", 0], ["vogelvlucht-woningen", 0, "vijf"]],
  },
};

// Korte tekstaccenten (weinig graphics): [zin, startwoord, tekst]
export const ACCENT: Record<number, [string, string, string][]> = {
  1: [["s2", "twee", "2 slaapkamers + open zolder"], ["s4", "voorlopig", "Voorlopig energielabel A++++"], ["s6", "oplevering", "Beoogde oplevering februari 2028"]],
  2: [["s3", "twee", "2 of 3 slaapkamers"], ["s7", "oplevering", "Oplevering gepland februari 2028"]],
  3: [["s1", "twee", "2 hoek- en 3 tussenwoningen"], ["s6", "Gennep", "Gennep op 5 autominuten"], ["s8", "oplevering", "Oplevering gepland februari 2028"]],
};
