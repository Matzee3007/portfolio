import {
  type Projekt,
  projekte,
  vorzeigeprojekte,
  weitereProjekte,
} from "../projekte";
import { programm, type ProgrammId } from "./programme";

type SystemApp =
  | "willkommen"
  | "ich"
  | "projekte"
  | "lernweg"
  | "terminal"
  | "kontakt"
  | "papierkorb"
  | "bild"
  | "ueber";
export type AppId = SystemApp | Projekt["id"] | ProgrammId;

/** Name, Startgröße und Kurzname für enge Stellen (Symbol am Handy, Menüleiste). */
export type App = { name: string; w: number; h: number; kurz?: string };

const SYSTEM: Record<SystemApp, App> = {
  willkommen: { name: "Willkommen", w: 696, h: 540 },
  ich: { name: "Über mich", w: 720, h: 600 },
  projekte: { name: "Projekte", w: 900, h: 640 },
  lernweg: { name: "Lernweg", w: 780, h: 600 },
  terminal: { name: "Terminal", w: 580, h: 370 },
  kontakt: { name: "Kontakt", w: 570, h: 430 },
  papierkorb: { name: "Papierkorb", w: 820, h: 550 },
  bild: { name: "Bild", w: 860, h: 610 },
  ueber: { name: "Über diesen Desktop", w: 540, h: 600, kurz: "Info" },
};

export function app(id: AppId): App {
  const g = programm(id);
  if (g) return { name: g.name, w: g.w, h: g.h };
  const projekt = projekte.find((p) => p.id === id);
  return projekt
    ? { name: projekt.name, w: 800, h: 610 }
    : SYSTEM[id as SystemApp];
}

/** Alle Projekte, fertige zuerst. */
const PROJEKTE: readonly AppId[] = [
  ...vorzeigeprojekte(projekte),
  ...weitereProjekte(projekte),
].map((p) => p.id);

/** Symbole auf dem Desktop, von oben nach unten, dann in der nächsten Spalte links davon. */
export const DESKTOP: readonly AppId[] = [
  "ich",
  "projekte",
  "lernweg",
  ...PROJEKTE,
];

/** Feste Plätze in der App-Leiste. */
export const LEISTE: readonly AppId[] = [
  "ich",
  "projekte",
  "lernweg",
  "terminal",
  "kontakt",
  "papierkorb",
];

/** Untere Leiste am Handy. */
export const HANDY_LEISTE: readonly AppId[] = [
  "projekte",
  "lernweg",
  "ich",
  "kontakt",
];

/** Symbole auf dem Startbildschirm am Handy. */
export const HANDY_RASTER: readonly AppId[] = [
  ...PROJEKTE,
  "terminal",
  "papierkorb",
  "ueber",
];
