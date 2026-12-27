import type { Projekt } from "../projekte";
import type { AppId } from "./apps";

/** Symbol einer App, passt sich der Größe des Rahmens an. Die Bilder entstehen mit werkzeuge/symbole/symbole.py.
    Programme zeigen das ihres Projekts mit Startzeichen, „Willkommen“ das von „Info“. */
export function symbol(id: AppId): string {
  const bild = id === "willkommen" ? "ueber" : id.replace("start-", "");
  const start = id.startsWith("start-")
    ? '<circle cx="50" cy="50" r="13" fill="#f4f8f9" stroke="#1b2428" stroke-width="2.5"/><path d="M46.5 43.5v13l10-6.5z" fill="#1b2428"/>'
    : "";
  return `<svg class="kachel" viewBox="0 0 64 64" aria-hidden="true"><image href="/desktop/symbole/${bild}.webp" x="6" y="6" width="52" height="52"/>${start}</svg>`;
}

/** Farbe je Projekt, als Fläche hinter dem Symbol, wenn es kein Bildschirmfoto gibt. */
const FARBTON: Record<Projekt["id"], string> = {
  portfolio: "#018994",
  "claude-ecosystem": "#1a7acb",
  "tages-dashboard": "#c85d02",
  "quiz-poker": "#099052",
  "musik-app": "#9057bd",
  "karten-app": "#c84341",
  launcher: "#c14685",
  "sport-fantasy": "#ac7d00",
  "football-sim-27": "#698b01",
};

export const farbton = (id: Projekt["id"]): string => FARBTON[id];

/** Zeichen vor den Filtern im Fenster „Projekte“. */
export const FILTERZEICHEN = {
  alle: '<svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" aria-hidden="true"><path d="M2 5q0-1.5 1.5-1.5H7L9 5.5h5.5Q16 5.5 16 7v6q0 1.5-1.5 1.5h-11Q2 14.5 2 13z"/></svg>',
  fertig:
    '<svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="9" r="7"/><path d="M6 9.3l2.2 2.2L12.2 7"/></svg>',
  arbeit:
    '<svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><circle cx="9" cy="9" r="7"/><path d="M9 5v4.2l2.7 1.6"/></svg>',
};

/** Zeichen auf den Knöpfen der Titelleiste. */
export const KNOPF = {
  zurueck:
    '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12.5 3.5L6 10l6.5 6.5"/></svg>',
  mini: '<svg viewBox="0 0 14 14" aria-hidden="true"><path d="M2.5 7.5h9"/></svg>',
  maxi: '<svg viewBox="0 0 14 14" aria-hidden="true"><rect x="2.5" y="2.5" width="9" height="9" rx="1.8"/></svg>',
  klein:
    '<svg viewBox="0 0 14 14" aria-hidden="true"><rect x="1.5" y="4.5" width="8" height="8" rx="1.6"/><path d="M5 2h5.5q2 0 2 2v5.5"/></svg>',
  zu: '<svg viewBox="0 0 14 14" aria-hidden="true"><path d="M3 3l8 8M11 3l-8 8"/></svg>',
};

/** Dreieck auf Startknöpfen. */
export const STARTZEICHEN =
  '<svg class="spiel" viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2.6v10.8q0 1 .9.5l8.6-5.2q.9-.6 0-1.2L4.9 2.1Q4 1.6 4 2.6z" fill="currentColor"/></svg>';

/** Haken vor dem geltenden Eintrag eines Menüs. */
export const HAKEN =
  '<svg viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 7.5l3.5 3.5L12 3.5"/></svg>';

/** Die Buchstaben MD in der Menüleiste. */
export const LOGO =
  '<svg viewBox="0 0 50 30" fill="none" stroke="currentColor" stroke-width="5" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M4 27V3l10.5 13L25 3v24M25 3h4q17 0 17 12T29 27h-4"/></svg>';
