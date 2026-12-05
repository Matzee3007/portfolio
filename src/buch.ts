import { link, maskiert, repoLink } from "./html";
import type { Projekt } from "./projekte";
import { marke } from "./welt";

/** Seiten des Buchs im Hausinneren, in dieser Reihenfolge. Jede Seite außer „titel“ gehört zu einer Station. */
export type Seite = "titel" | "kann" | "stack" | "ki" | "bild" | "links";

export const SEITEN: readonly Seite[] = [
  "titel",
  "kann",
  "stack",
  "ki",
  "bild",
  "links",
];

/** Nächste (1) oder vorige (-1) Seite. Am Anfang und am Ende bleibt das Buch stehen. */
export function blaettern(seite: Seite, richtung: -1 | 1): Seite {
  const ziel = Math.min(
    Math.max(SEITEN.indexOf(seite) + richtung, 0),
    SEITEN.length - 1,
  );
  return SEITEN[ziel];
}

/**
 * Station und Überschrift je Seite. Die Titelseite gehört zu keiner Station.
 * Die Schlüssel `kann` und `ki` stammen von den alten Überschriften („Was es kann“, „Wie es mit KI entstand“). Sie
 * bleiben, weil die Stationen in der Tiled-Karte des Raums sie als `seite` tragen; umbenennen beim Umbau des Hausinneren.
 */
const ABSCHNITT: Record<
  Seite,
  { station: string | null; titel: string; lesezeichen: string }
> = {
  titel: { station: null, titel: "Titel", lesezeichen: "Titel" },
  kann: {
    station: "Regal",
    titel: "Problem und Lösung",
    lesezeichen: "Problem",
  },
  stack: { station: "Werkbank", titel: "Stack", lesezeichen: "Stack" },
  ki: {
    station: "Schreibtisch",
    titel: "Was ich gelernt habe",
    lesezeichen: "Gelernt",
  },
  bild: { station: "Bilderrahmen", titel: "Bild", lesezeichen: "Bild" },
  links: { station: "Briefkasten", titel: "Links", lesezeichen: "Links" },
};

function linksHtml(p: Projekt): string {
  const live = p.live
    ? `${link(p.live, "Live-Seite")} <small>${maskiert(p.liveHinweis)}</small>`
    : `<span>${maskiert(p.liveHinweis)}</span>`;
  const code = p.repo
    ? repoLink(p.repo)
    : `<span>${maskiert(p.codeHinweis)}</span>`;
  return `<ul class="buch-links"><li>${code}</li><li>${live}</li></ul>`;
}

function bildHtml(p: Projekt): string {
  if (!p.bild) return "";
  return `<img class="buch-bild" src="/haus/bilder/${p.id}.png" alt="Bild von ${maskiert(p.name)}" />`;
}

function inhalt(p: Projekt, seite: Seite): string {
  switch (seite) {
    case "titel": {
      const verzeichnis = SEITEN.slice(1)
        .map(
          (s, i) =>
            `<li>${ABSCHNITT[s].titel} <small>${ABSCHNITT[s].station}</small> <span>${i + 2}</span></li>`,
        )
        .join("");
      return `<h2>${maskiert(p.name)}${marke(p)}</h2><p>${maskiert(p.kurzinfo)}</p>${bildHtml(p)}<h3>Inhalt</h3><ol class="buch-inhalt">${verzeichnis}</ol><h3>Eilig?</h3>${linksHtml(p)}`;
    }
    case "kann":
      return `<p>${maskiert(p.problemUndLoesung)}</p>`;
    case "stack":
      return `<ul class="buch-stack">${p.stack.map((s) => `<li>${maskiert(s)}</li>`).join("")}</ul>`;
    case "ki":
      return `<p>${maskiert(p.gelernt)}</p>`;
    case "bild":
      return bildHtml(p) || "<p>Bild folgt.</p>";
    case "links":
      return linksHtml(p);
  }
}

/** HTML einer Seite des Buchs mit Lesezeichen, Überschrift der Station und Seitenzahl. */
export function buchHtml(projekt: Projekt, seite: Seite): string {
  const nr = SEITEN.indexOf(seite) + 1;
  const lesezeichen = SEITEN.map(
    (s) =>
      `<button type="button" data-seite="${s}"${s === seite ? ' aria-current="page"' : ""}>${ABSCHNITT[s].lesezeichen}</button>`,
  ).join("");
  const { station, titel } = ABSCHNITT[seite];
  const kopf = station
    ? `<p class="buch-station">Station ${nr - 1} von 5 · ${station}</p><h2>${titel}</h2>`
    : "";
  return `<nav class="buch-lesezeichen">${lesezeichen}</nav><article class="buch-seite">${kopf}${inhalt(projekt, seite)}</article><footer class="buch-fuss">Seite ${nr} von ${SEITEN.length}</footer>`;
}

/** Überschrift einer Seite, z. B. für das Etikett ihrer Station im Raum. */
export function seitenTitel(seite: Seite): string {
  return ABSCHNITT[seite].titel;
}
