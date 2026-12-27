import type { Bild } from "./lernwege";

/** Ein verworfener Entwurf im Papierkorb. `station` ist die Stelle im Lernweg dieses Portfolios, ab 0. */
export type Entwurf = {
  name: string;
  bild: Bild;
  text: string;
  station: number;
};

/* Gründe: ADR 0007, ADR 0008, docs/mocks/2026-12-21-stil-b6.html, Gespräch vom 2026-12-26. Bilder, die auch im Lernweg
   vorkommen, liegen nur dort. */
export const ENTWUERFE: readonly Entwurf[] = [
  {
    name: "insel-entwurf.png",
    bild: {
      datei: "lernweg/portfolio-insel-gewaehlt.webp",
      alt: "Verworfener Entwurf: insel-entwurf.png",
      titel: "insel-entwurf.png",
      breite: 900,
      hoehe: 562,
    },
    text: "Die erste gezeichnete Insel. Der Pixel-Stil wirkte für Bewerbungen zu verspielt.",
    station: 0,
  },
  {
    name: "startinsel.png",
    bild: {
      datei: "lernweg/portfolio-startinsel.webp",
      alt: "Verworfener Entwurf: startinsel.png",
      titel: "startinsel.png",
      breite: 900,
      hoehe: 562,
    },
    text: "Gebaut und online, dann entfernt: Mir gefielen Farben, Aufbau und die Pixel überhaupt nicht mehr.",
    station: 1,
  },
  {
    name: "hausinneres.png",
    bild: {
      datei: "lernweg/portfolio-hausinneres.webp",
      alt: "Verworfener Entwurf: hausinneres.png",
      titel: "hausinneres.png",
      breite: 900,
      hoehe: 505,
    },
    text: "Ein begehbarer Raum je Projekt. Er verschwand zusammen mit der Pixelwelt.",
    station: 1,
  },
  {
    name: "stadt-b5.jpg",
    bild: {
      datei: "entwuerfe/stadt-b5.webp",
      alt: "Verworfener Entwurf: stadt-b5.jpg",
      titel: "stadt-b5.jpg",
      breite: 900,
      hoehe: 562,
    },
    text: "Zu viel Licht: Die breiten, schrägen Säulen zogen sich über die ganze Stadt.",
    station: 4,
  },
  {
    name: "stadt-b6-drei-saeulen.jpg",
    bild: {
      datei: "entwuerfe/stadt-b6-drei-saeulen.webp",
      alt: "Verworfener Entwurf: stadt-b6-drei-saeulen.jpg",
      titel: "stadt-b6-drei-saeulen.jpg",
      breite: 900,
      hoehe: 562,
    },
    text: "Drei Lichtsäulen je Haus waren eine zu viel. Gewählt habe ich zwei.",
    station: 4,
  },
  {
    name: "stadt-b6-final.jpg",
    bild: {
      datei: "lernweg/portfolio-runde-b6-gewaehlt.webp",
      alt: "Verworfener Entwurf: stadt-b6-final.jpg",
      titel: "stadt-b6-final.jpg",
      breite: 900,
      hoehe: 562,
    },
    text: "Diese Fassung ging live. Bis zum Inhalt dauerte es zu lange, und jede Änderung hieß neu rendern.",
    station: 7,
  },
  {
    name: "scrollytelling.png",
    bild: {
      datei: "entwuerfe/scrollytelling.webp",
      alt: "Verworfener Entwurf: scrollytelling.png",
      titel: "scrollytelling.png",
      breite: 900,
      hoehe: 562,
    },
    text: "Eine lange Seite, die beim Scrollen erzählt. Ich wollte lieber etwas zum Durchklicken.",
    station: 7,
  },
  {
    name: "projektkarten.png",
    bild: {
      datei: "lernweg/portfolio-b-projektkarten.webp",
      alt: "Verworfener Entwurf: projektkarten.png",
      titel: "projektkarten.png",
      breite: 900,
      hoehe: 562,
    },
    text: "Alle Projekte auf einen Blick, aber der Weg dorthin kam nicht vor.",
    station: 7,
  },
  {
    name: "zeitstrahl.png",
    bild: {
      datei: "lernweg/portfolio-c-lernweg-uebernommen.webp",
      alt: "Verworfener Entwurf: zeitstrahl.png",
      titel: "zeitstrahl.png",
      breite: 900,
      hoehe: 562,
    },
    text: "Ein Zeitstrahl für alles war zu wenig. Jetzt hat jedes Projekt seinen eigenen Lernweg.",
    station: 7,
  },
  {
    name: "werkbank.png",
    bild: {
      datei: "lernweg/portfolio-d-werkbank-uebernommen.webp",
      alt: "Verworfener Entwurf: werkbank.png",
      titel: "werkbank.png",
      breite: 900,
      hoehe: 562,
    },
    text: "Die Vorlage für diesen Desktop. Der Entwurf selbst war noch eine Webseite mit Symbolen darauf.",
    station: 7,
  },
  {
    name: "3d-vitrine.png",
    bild: {
      datei: "lernweg/portfolio-e-3d-vitrine.webp",
      alt: "Verworfener Entwurf: 3d-vitrine.png",
      titel: "3d-vitrine.png",
      breite: 900,
      hoehe: 562,
    },
    text: "Ein drehbarer 3D-Teller. Hoher Aufwand, und jedes neue Projekt hätte ein eigenes 3D-Objekt gebraucht.",
    station: 7,
  },
  {
    name: "desktop-flach.png",
    bild: {
      datei: "entwuerfe/desktop-flach.webp",
      alt: "Verworfener Entwurf: desktop-flach.png",
      titel: "desktop-flach.png",
      breite: 900,
      hoehe: 562,
    },
    text: "Derselbe Desktop, flach gezeichnet. Mir gefiel das Aussehen nicht, er sollte wie ein echter wirken.",
    station: 7,
  },
];
