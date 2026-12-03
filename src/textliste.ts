import { link, maskiert } from "./html";
import { kontaktHtml } from "./kontakt";
import type { Projekt } from "./projekte";
import { INSELN, projekteAuf } from "./welt";

/** Marke hinter dem Namen eines Projekts, das noch nicht fertig ist. */
export function marke(p: Projekt): string {
  return p.inArbeit ? ' <span class="marke">in Arbeit</span>' : "";
}

function abschnitt(p: Projekt): string {
  const live = p.live
    ? `${link(p.live, "Live-Seite")} (${maskiert(p.liveHinweis)})`
    : maskiert(p.liveHinweis);
  return `<section id="liste-${p.id}">
  <h3>${maskiert(p.name)}${marke(p)}</h3>
  <p>${maskiert(p.kurzinfo)}</p>
  <h4>Was es kann</h4>
  <p>${maskiert(p.wasEsKann)}</p>
  <h4>Stack</h4>
  <p>${maskiert(p.stack.join(", "))}</p>
  <h4>Wie es mit KI entstand</h4>
  <p>${maskiert(p.wieMitKi)}</p>
  <p>${p.repo ? link(p.repo, "Repo auf GitHub") : maskiert(p.codeHinweis)} · ${live}</p>
</section>`;
}

/** HTML der Textliste: alle Projekte nach Inseln, dann Kontakt, als Ausweg ohne Spielfigur. */
export function textlisteHtml(projekte: readonly Projekt[]): string {
  const inseln = INSELN.filter((i) => i.id !== "start");
  const sprungmarken = [
    ...inseln.map(
      (i) => `<a href="#liste-insel-${i.id}">${maskiert(i.name)}</a>`,
    ),
    '<a href="#liste-kontakt">Kontakt</a>',
  ].join(" · ");
  const teile = inseln.map(
    (i) => `<section id="liste-insel-${i.id}">
<h2>${maskiert(i.name)}</h2>
${projekteAuf(i.id, projekte).map(abschnitt).join("\n")}
</section>`,
  );
  const kontakt = `<section id="liste-kontakt">
<h2>Kontakt</h2>
${kontaktHtml()}
</section>`;
  const namensnennung = `<footer><p>Grafiken: Ninja Adventure von Pixel-Boy und AAA (CC0), ${link(
    "https://pixel-boy.itch.io/ninja-adventure-asset-pack",
    "zum Grafikpaket",
  )}</p></footer>`;
  return `<h1>Alle Projekte</h1>\n<nav>${sprungmarken}</nav>\n${teile.join("\n")}\n${kontakt}\n${namensnennung}`;
}
