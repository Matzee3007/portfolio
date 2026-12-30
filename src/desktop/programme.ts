import { maskiert } from "../html";
import { type Projekt, projekte } from "../projekte";
import type { Mass } from "./fenster";
import { symbol } from "./symbole";

/* Programme: Projekte, die im Desktop laufen (ADR 0012). Musik-Bingo fehlt bewusst, solange die Regeln von Spotify
   dazu ungeklärt sind. */

export type ProgrammId = "start-quiz-poker" | "start-tages-dashboard";
type Basis = {
  id: ProgrammId;
  projekt: Projekt["id"];
  /** Titel des Fensters. */
  name: string;
  /** Aufschrift des Startknopfs. */
  knopf: string;
  w: number;
  h: number;
};
/** Eine eigene Seite im iframe. */
export type WebProgramm = Basis & {
  art: "web";
  /** Ab dieser Fensterbreite verlangt die Seite mindestens `breite` Pixel. */
  ab: number;
  breite: number;
};
/** Eine Nachbildung mit Beispieldaten, Teil dieser Seite. */
export type DemoProgramm = Basis & { art: "demo" };
export type Programm = WebProgramm | DemoProgramm;

export const PROGRAMME: readonly Programm[] = [
  {
    art: "web",
    id: "start-quiz-poker",
    projekt: "quiz-poker",
    name: "Quiz-Poker läuft",
    knopf: "Starten",
    w: 1040,
    h: 660,
    ab: 701,
    breite: 1100,
  },
  {
    art: "demo",
    id: "start-tages-dashboard",
    projekt: "tages-dashboard",
    name: "Dashboard-Demo",
    knopf: "Demo starten",
    w: 1040,
    h: 660,
  },
];

/** Das Programm zu einem Projekt. */
export const programmVon = (projekt: string | null): Programm | undefined =>
  PROGRAMME.find((g) => g.projekt === projekt);

/** Das Programm mit dieser Kennung. */
export const programm = (id: string): Programm | undefined =>
  PROGRAMME.find((g) => g.id === id);

/** Größe der eingebetteten Seite und der Faktor `k`, mit dem sie genau auf die Bühne passt. */
export function skalierung(g: WebProgramm, buehne: Mass): Mass & { k: number } {
  const { w, h } = buehne;
  if (w < g.ab || w >= g.breite) return { w, h, k: 1 };
  const k = w / g.breite;
  return { w: g.breite, h: h / k, k };
}

/** Das Innere eines Programmfensters. Die Demo füllt dashboard-fenster.ts. Mit dem iframe beginnt das Laden.
    `sandbox` erlaubt Skripte, eigenen Speicher, Formulare, Rückfragen und Links in neue Tabs, aber nicht, den Desktop
    umzuleiten. `allow` ist für „Link kopieren“ im Warteraum. */
export function programmHtml(g: Programm): string {
  if (g.art === "demo")
    return `<div class="progleiste"><span class="demo">Demo mit Beispieldaten. Vereine, Ergebnisse und Meldungen sind erfunden.</span></div><div class="tagdemo"></div>`;
  const { live, name } = projekte.find((p) => p.id === g.projekt)!;
  const titel = maskiert(name);
  const adresse = maskiert(live!);
  return `<div class="progleiste"><span>${new URL(live!).host}</span><a class="zweit" href="${adresse}" target="_blank" rel="noopener">In neuem Tab öffnen</a></div>
<div class="buehne"><iframe title="${titel}" src="${adresse}" sandbox="allow-scripts allow-same-origin allow-forms allow-modals allow-popups" allow="clipboard-write" referrerpolicy="no-referrer"></iframe><div class="laden" role="status">${symbol(g.projekt)}<p>${titel} wird geladen …</p><div class="balken"></div></div></div>`;
}
