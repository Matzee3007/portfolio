import type { Projekt } from "./projekte";

/** Macht Text sicher für HTML: Zeichen wie < und & werden nicht als Markup gelesen. */
function maskiert(text: string): string {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function link(adresse: string, text: string): string {
  return `<a href="${maskiert(adresse)}" target="_blank" rel="noopener">${text}</a>`;
}

function abschnitt(p: Projekt): string {
  const live = p.live
    ? `${link(p.live, "Live-Seite")} (${maskiert(p.liveHinweis)})`
    : maskiert(p.liveHinweis);
  return `<section id="liste-${p.id}">
  <h2>${maskiert(p.name)}</h2>
  <p>${maskiert(p.kurzinfo)}</p>
  <h3>Was es kann</h3>
  <p>${maskiert(p.wasEsKann)}</p>
  <h3>Stack</h3>
  <p>${maskiert(p.stack.join(", "))}</p>
  <h3>Wie es mit KI entstand</h3>
  <p>${maskiert(p.wieMitKi)}</p>
  <p>${link(p.repo, "Repo auf GitHub")} · ${live}</p>
</section>`;
}

/** HTML der Textliste: alle Projekte untereinander, als Ausweg ohne Spielfigur. */
export function textlisteHtml(projekte: readonly Projekt[]): string {
  const namensnennung = `<footer><p>Grafiken: Ninja Adventure von Pixel-Boy und AAA (CC0), ${link(
    "https://pixel-boy.itch.io/ninja-adventure-asset-pack",
    "zum Grafikpaket",
  )}</p></footer>`;
  return `<h1>Alle Projekte</h1>\n${projekte.map(abschnitt).join("\n")}\n${namensnennung}`;
}
