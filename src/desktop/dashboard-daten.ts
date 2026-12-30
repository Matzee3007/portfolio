/* Beispieldaten für die Demo des Tages-Dashboards (ADR 0012). Vereine, Ergebnisse und Meldungen sind erfunden, es gibt
   keine Verbindung zur echten Seite. */

export type VereinId = "mus" | "bei" | "pro" | "fik" | "tes" | "pha";
type Verein = { name: string; links: string; rechts: string };

export const VEREINE: Record<VereinId, Verein> = {
  mus: { name: "FC Musterstadt", links: "#c8452f", rechts: "#f1f2f4" },
  bei: { name: "SV Beispielhausen", links: "#2f6fc8", rechts: "#f1f2f4" },
  pro: { name: "Probe 04", links: "#2c9a5c", rechts: "#f3d34a" },
  fik: { name: "TSV Fiktivdorf", links: "#7a4fc0", rechts: "#f1f2f4" },
  tes: { name: "Testheimer SC", links: "#d9a520", rechts: "#20242c" },
  pha: { name: "VfB Phantasia", links: "#39a7b5", rechts: "#20242c" },
};

export type Partie = {
  heim: VereinId;
  gast: VereinId;
} & (
  | { art: "geplant"; zeit: string }
  | {
      art: "live" | "ende";
      tore: [number, number];
      schuetzen: [string[], string[]];
      bericht?: string;
    }
);
type Tabellenplatz = {
  verein: VereinId;
  spiele: number;
  differenz: number;
  punkte: number;
};
type Liga = {
  name: string;
  kuerzel: string;
  farbe: string;
  runde: string;
  partien: Partie[];
  tabelle: Tabellenplatz[];
  /** Nur Rennserie: Termine des Wochenendes. */
  termine: { name: string; tag: string; zeit: string }[];
};
export type LigaId = "muster" | "pokal" | "rennen";

export const LIGEN: Record<LigaId, Liga> = {
  muster: {
    name: "Musterliga",
    kuerzel: "ML",
    farbe: "#c8452f",
    runde: "Beispiel-Spieltag 12",
    partien: [
      {
        heim: "mus",
        gast: "bei",
        art: "live",
        tore: [1, 1],
        schuetzen: [["12. Muster A"], ["40. Beispiel B"]],
      },
      {
        heim: "pro",
        gast: "fik",
        art: "ende",
        tore: [2, 0],
        schuetzen: [["23. Probe C", "71. Probe D"], []],
        bericht:
          "Beispielbericht: Probe 04 ging früh in Führung und brachte das 2:0 ruhig über die Zeit. In der echten App schreibt hier ein lokales Sprachmodell.",
      },
      { heim: "tes", gast: "pha", art: "geplant", zeit: "20:30" },
    ],
    tabelle: [
      { verein: "mus", spiele: 12, differenz: 14, punkte: 28 },
      { verein: "pro", spiele: 12, differenz: 9, punkte: 25 },
      { verein: "bei", spiele: 12, differenz: 6, punkte: 21 },
      { verein: "pha", spiele: 12, differenz: -4, punkte: 14 },
      { verein: "fik", spiele: 12, differenz: -10, punkte: 9 },
      { verein: "tes", spiele: 12, differenz: -15, punkte: 6 },
    ],
    termine: [],
  },
  pokal: {
    name: "Beispielpokal",
    kuerzel: "BP",
    farbe: "#2c7d6b",
    runde: "Beispiel-Viertelfinale",
    partien: [
      { heim: "mus", gast: "tes", art: "geplant", zeit: "21:00" },
      {
        heim: "pha",
        gast: "pro",
        art: "ende",
        tore: [0, 3],
        schuetzen: [[], ["9. Probe C", "55. Probe E", "88. Probe D"]],
        bericht:
          "Beispielbericht: Drei Tore auswärts, die Gäste stehen im Halbfinale.",
      },
      { heim: "bei", gast: "fik", art: "geplant", zeit: "18:30" },
    ],
    tabelle: [],
    termine: [],
  },
  rennen: {
    name: "Rennserie",
    kuerzel: "RS",
    farbe: "#3b5fc4",
    runde: "Großer Preis von Musterland",
    partien: [],
    tabelle: [],
    termine: [
      { name: "Training", tag: "Fr", zeit: "13:30" },
      { name: "Qualifying", tag: "Sa", zeit: "16:00" },
      { name: "Rennen", tag: "So", zeit: "15:00" },
    ],
  },
};

export type Meldung = {
  titel: string;
  wann: string;
  neu: boolean;
  text?: string;
};
export const NEWS: {
  absender: string;
  farbe: string;
  meldungen: Meldung[];
}[] = [
  {
    absender: "Muster-Magazin",
    farbe: "#3fa796",
    meldungen: [
      {
        titel: "Beispielmeldung: Kleines Sprachmodell läuft auf dem Laptop",
        wann: "vor 12 Min.",
        neu: true,
        text: "Beispieltext: Hier stehen in der echten App zwei bis drei Sätze, die ein lokales Sprachmodell aus dem Artikel zusammenfasst.",
      },
      {
        titel: "Beispielmeldung: Neue Bibliothek für Agenten erschienen",
        wann: "vor 2 Std.",
        neu: true,
        text: "Beispieltext: Eine Zusammenfassung spart das Öffnen jedes Artikels.",
      },
      {
        titel: "Beispielmeldung: Rechenzentrum testet leisere Kühlung",
        wann: "gestern",
        neu: false,
      },
    ],
  },
  {
    absender: "Probe-Blog",
    farbe: "#d9772b",
    meldungen: [
      {
        titel: "Beispielmeldung: So prüft man Antworten einer KI",
        wann: "vor 1 Std.",
        neu: true,
        text: "Beispieltext: Länge, Sprache und Fakten werden geprüft, bevor ein Text erscheint.",
      },
      {
        titel: "Beispielmeldung: Sprachmodelle im Vergleich",
        wann: "vor 2 Tagen",
        neu: false,
      },
    ],
  },
  {
    absender: "Testkanal",
    farbe: "#7a7fe0",
    meldungen: [
      {
        titel: "Beispielmeldung: Offene Daten für den Unterricht",
        wann: "vor 3 Std.",
        neu: true,
      },
      {
        titel: "Beispielmeldung: Rückblick auf eine Konferenz",
        wann: "vor 4 Tagen",
        neu: false,
      },
    ],
  },
];
