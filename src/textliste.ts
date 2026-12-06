import { link, maskiert, repoLink } from "./html";
import { kontaktHtml } from "./kontakt";
import type { Profil } from "./profil";
import {
  bildPfad,
  type Projekt,
  vorzeigeprojekte,
  weitereProjekte,
} from "./projekte";

function linksHtml(p: Projekt): string {
  const code = p.repo
    ? repoLink(p.repo)
    : `<span>${maskiert(p.codeHinweis)}</span>`;
  const live = p.live
    ? `${link(p.live, "Live-Seite")} <small>${maskiert(p.liveHinweis)}</small>`
    : `<span>${maskiert(p.liveHinweis)}</span>`;
  return `<p class="links">${code} · ${live}</p>`;
}

function stackHtml(p: Projekt): string {
  return `<ul class="stack">${p.stack.map((s) => `<li>${maskiert(s)}</li>`).join("")}</ul>`;
}

function texteHtml(p: Projekt): string {
  return `<div><h4>Problem und Lösung</h4>
  <p>${maskiert(p.problemUndLoesung)}</p></div>
  <div><h4>Was ich gelernt habe</h4>
  <p>${maskiert(p.gelernt)}</p></div>`;
}

/** Nummer einer Fallstudie, zweistellig: „01 / 04“. `i` zählt ab 0. */
export function fallNummer(i: number, anzahl: number): string {
  const zwei = (n: number) => String(n).padStart(2, "0");
  return `${zwei(i + 1)} / ${zwei(anzahl)}`;
}

/** Ein Vorzeigeprojekt als Fallstudie: Nummer, Name, Satz, großes Bild, zwei Textspalten, Stack und Links. */
function fallstudie(p: Projekt, i: number, anzahl: number): string {
  const bild = p.bild
    ? `<img src="${bildPfad(p)}" alt="Bildschirmfoto von ${maskiert(p.name)}" loading="lazy" />`
    : `<div class="bild-folgt" aria-hidden="true">${maskiert(p.name)} · Bild folgt</div>`;
  return `<section id="liste-${p.id}" class="fall">
  <p class="nummer">${fallNummer(i, anzahl)}</p>
  <h3>${maskiert(p.name)}</h3>
  <p class="satz">${maskiert(p.kurzinfo)}</p>
  ${bild}
  <div class="zweispaltig">${texteHtml(p)}</div>
  <div class="fuss">${stackHtml(p)}${linksHtml(p)}</div>
</section>`;
}

/** Ein weiteres Projekt, kompakt ohne Bild. */
function kompakt(p: Projekt): string {
  return `<section id="liste-${p.id}">
  <h3>${maskiert(p.name)}</h3>
  <p class="satz">${maskiert(p.kurzinfo)}</p>
  ${texteHtml(p)}
  ${stackHtml(p)}${linksHtml(p)}
</section>`;
}

/** HTML der Textliste: Profil, Vorzeigeprojekte als Fallstudien, weitere Projekte, Kontakt, Namensnennung. */
export function textlisteHtml(
  projekte: readonly Projekt[],
  profil: Profil,
): string {
  const vorzeige = vorzeigeprojekte(projekte);
  const weitere = weitereProjekte(projekte);
  const sprungmarken = [
    ...vorzeige.map((p) => `<a href="#liste-${p.id}">${maskiert(p.name)}</a>`),
    '<a href="#liste-weitere">Weitere Projekte</a>',
    '<a href="#liste-kontakt">Kontakt</a>',
  ].join("");
  const ueberMich = profil.ueberMich
    ? `<p class="ueber-mich">${maskiert(profil.ueberMich)}</p>`
    : "";
  const kopf = `<header class="held">
<h1>${maskiert(profil.name)}</h1>
<p class="rolle">${maskiert(profil.rolle)}</p>
<p class="leitsatz">${maskiert(profil.leitsatz)}</p>
${ueberMich}
<nav class="sprung">${sprungmarken}</nav>
</header>`;
  const fallstudien = vorzeige
    .map((p, i) => fallstudie(p, i, vorzeige.length))
    .join("\n");
  const rest = `<section id="liste-weitere" class="weitere">
<h2>Weitere Projekte <span class="marke">in Arbeit</span></h2>
${weitere.map(kompakt).join("\n")}
</section>`;
  const kontakt = `<section id="liste-kontakt" class="kontakt-block">
<h2>Kontakt</h2>
${kontaktHtml()}
</section>`;
  const namensnennung = `<footer><p>Grafiken: Ninja Adventure von Pixel-Boy und AAA (CC0), ${link(
    "https://pixel-boy.itch.io/ninja-adventure-asset-pack",
    "zum Grafikpaket",
  )}</p></footer>`;
  return `${kopf}\n${fallstudien}\n${rest}\n${kontakt}\n${namensnennung}`;
}
