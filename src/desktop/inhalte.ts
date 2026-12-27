import { link, maskiert } from "../html";
import { KONTAKT } from "../kontakt";
import { PROFIL } from "../profil";
import { projekte } from "../projekte";
import type { AppId } from "./apps";
import { symbol } from "./symbole";

/** Rollbarer Bereich eines Fensters, mit der Tastatur erreichbar. */
const rolle = (html: string, klasse = "") =>
  `<div class="rolle ${klasse}" tabindex="0">${html}</div>`;

const zaehleWoerter = (html: string) =>
  html.replace(/<[^>]+>/g, " ").match(/\S+/g)?.length ?? 0;

/** „Über mich“ als Dokument in einer Textverarbeitung. */
function ueberMich(): string {
  const fakten = projekte.flatMap((p) => p.funFact ?? []);
  const absatz = PROFIL.ueberMich
    ? `<p class="vor">${maskiert(PROFIL.ueberMich)}</p>`
    : "";
  const dokument = `<h3>${maskiert(PROFIL.name)}</h3>
<p class="vor"><strong>${maskiert(PROFIL.rolle)}</strong></p>
<p class="vor">${maskiert(PROFIL.leitsatz)}</p>
${absatz}
<h4>Wie ich arbeite</h4>
<p>Jedes Projekt startet aus derselben Vorlage. Entscheidungen halte ich schriftlich fest, ein Skript läuft vor jedem Commit, und ein zweiter Agent prüft mit frischem Kontext gegen den Plan. <button type="button" class="text" data-auf="claude-ecosystem">KI-Werkstatt öffnen</button></p>
<h4>Neben dem Code</h4>
<ul>${fakten.map((f) => `<li>${maskiert(f)}</li>`).join("")}</ul>`;
  return `<div class="leiste-oben"><span class="mut">Über mich, nur lesen</span><div class="zoom"><button type="button" data-zoom="-10" aria-label="Kleiner">−</button><output>100 %</output><button type="button" data-zoom="10" aria-label="Größer">+</button></div></div>
<div class="lineal"><svg aria-hidden="true"><defs><pattern id="lineal" width="50" height="22" patternUnits="userSpaceOnUse"><path d="M.5 22V11M10.5 22v-4M20.5 22v-4M30.5 22v-4M40.5 22v-4" stroke="currentColor" fill="none"/></pattern></defs><rect width="100%" height="22" fill="url(#lineal)"/></svg></div>
${rolle(`<article class="dokument">${dokument}</article>`, "dok")}
<div class="fuss"><span>${zaehleWoerter(dokument)} Wörter</span><span>Deutsch</span></div>`;
}

/** „Kontakt“ als geöffnete Mail. */
function kontakt(): string {
  const mail = maskiert(KONTAKT.email);
  const name = maskiert(PROFIL.name);
  const github = maskiert(KONTAKT.github);
  return `<div class="leiste-oben mail"><a class="haupt" href="mailto:${mail}">Antworten</a><a class="zweit" href="${github}" target="_blank" rel="noopener">GitHub ansehen</a></div>
<div class="mailkopf">${symbol("ich")}<div><b>So erreichst du mich</b><span>Von ${name} an dich</span></div></div>
${rolle(`<div class="mailtext"><p>Hallo,</p><p>schreib mir gern an <a href="mailto:${mail}">${mail}</a>. „Antworten“ öffnet dein Mailprogramm.</p><p>Meinen Code findest du unter ${link(KONTAKT.github, "github.com/Matzee3007")}.</p><p>Viele Grüße<br>${name}</p></div>`)}`;
}

/** HTML für das Innere eines Fensters. */
export function inhaltHtml(id: AppId): string {
  if (id === "ich") return ueberMich();
  if (id === "kontakt") return kontakt();
  // Die übrigen Apps folgen mit den Aufgaben 5 bis 8 (docs/plaene/2026-12-27-desktop.md)
  return rolle('<p class="mut">Dieser Inhalt folgt.</p>');
}
