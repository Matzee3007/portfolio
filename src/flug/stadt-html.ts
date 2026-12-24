import { maskiert } from "../html";
import { KONTAKT } from "../kontakt";
import { PROFIL, type Profil } from "../profil";
import { type Projekt, VIERTEL_NAME, type Viertel } from "../projekte";
import { FLUG, type Halt, type HaltId } from "./daten";

const zwei = (n: number) => String(n).padStart(2, "0");

/** GitHub-Adresse ohne `https://`, zum Lesen. */
const githubText = KONTAKT.github.replace(/^https:\/\//, "");

/** Link nach außen mit Klasse, öffnet in neuem Tab ohne Zugriff auf diese Seite. `text` ist schon HTML. */
const aussen = (klasse: string, adresse: string, text: string) =>
  `<a class="${klasse}" href="${maskiert(adresse)}" target="_blank" rel="noopener">${text}</a>`;

/** Die Projekthäuser in Flugreihenfolge. */
function haeuser(projekte: readonly Projekt[]): Projekt[] {
  return FLUG.halte
    .map((h) => projekte.find((p) => p.id === h.id))
    .filter((p): p is Projekt => p !== undefined);
}

/** Tafel eines Projekthauses: Nummer im Flug, Viertel, Stand, Texte, Stack, Links und der Weg in die Liste. */
export function tafelHtml(p: Projekt, nr: number, anzahl: number): string {
  const stand = p.inArbeit
    ? '<span class="st wip">In Arbeit</span>'
    : '<span class="st ok">Fertig</span>';
  const links = [
    p.live ? aussen("primaer", p.live, "Live ansehen ↗") : "",
    p.repo
      ? aussen(p.live ? "zweit" : "primaer", p.repo, "Code auf GitHub ↗")
      : "",
    `<a class="zweit" href="#liste-${p.id}">Mehr in der Liste</a>`,
  ].join("");
  const hinweis = [p.repo ? "" : p.codeHinweis, p.liveHinweis]
    .filter(Boolean)
    .map(maskiert)
    .join(" · ");
  return `<article class="tafel projekt karte" data-stop="${p.id}"><header class="t-kopf"><span class="nr">${zwei(nr)}<i> / ${zwei(anzahl)}</i></span>${maskiert(VIERTEL_NAME[p.viertel])}${stand}</header>
<h2>${maskiert(p.name)}</h2><p class="kurz">${maskiert(p.kurzinfo)}</p>
<dl class="fakten"><div class="lang"><dt>Problem und Lösung</dt><dd>${maskiert(p.problemUndLoesung)}</dd></div><div><dt>Stack</dt><dd class="stack">${p.stack.map(maskiert).join(" · ")}</dd></div></dl>
<p class="links">${links}<small>${hinweis}</small></p></article>`;
}

/** Tafel am Tor: wer ich bin und die zwei Wege, Flug oder Liste. */
export function introHtml(profil: Profil, anzahl: number): string {
  const rolle = profil.rolle.split(" · ").map(maskiert).join("<i></i>");
  const ueber = profil.ueberMich
    ? `<p class="ueber-mich">${maskiert(profil.ueberMich)}</p>`
    : "";
  return `<div class="tafel intro" data-stop="intro"><h1>${maskiert(profil.name)}</h1>
<p class="rolle">${rolle}</p>
<p class="leitsatz">${maskiert(profil.leitsatz)}</p>${ueber}
<div class="weiter"><span class="scrollhinweis"><svg viewBox="0 0 18 28" aria-hidden="true"><rect x="1" y="1" width="16" height="26" rx="8"/><path d="M9 7v6"/></svg>Scrollen für den Flug durch ${anzahl} Projekte</span><a href="#liste">Direkt zur Liste</a></div></div>`;
}

/** Tafel am Kontakt-Platz mit den echten Kontaktwegen. */
export function kontaktTafelHtml(): string {
  const email = maskiert(KONTAKT.email);
  return `<article class="tafel kontakt karte" data-stop="kontakt"><header class="t-kopf">Letzter Halt</header><h2>Kontakt</h2>
<p class="kurz">Sie suchen jemanden, der KI-Projekte plant, baut und prüft? Ich freue mich über eine Nachricht.</p>
<dl><dt>E-Mail</dt><dd><a href="mailto:${email}">${email}</a></dd><dt>GitHub</dt><dd>${aussen("", KONTAKT.github, maskiert(githubText))}</dd></dl></article>`;
}

/** Tafel der Totale am Ende des Flugs. */
export function totaleHtml(anzahl: number): string {
  return `<article class="tafel kapitel karte" data-stop="totale"><p class="zaehler">Ende des Flugs</p><h2>Die ganze Stadt</h2><p>${anzahl} Projekthäuser in drei Vierteln, vom Tor bis zum Kontakt-Platz.</p><p class="links"><a class="primaer" href="#liste">Alle Projekte als Liste</a></p></article>`;
}

/** Fun-Fact-Banner am Haus als Overlay (ADR 0009). Vereinsfarben als Streifen, keine Logos. */
export function bannerHtml(p: Projekt): string {
  const f = p.funFact;
  const text = f
    ? `<p>${maskiert(f.text)}</p>`
    : '<p class="platzhalter">Hier steht bald ein Fun Fact.</p>';
  const streifen = f?.farben.length
    ? `<span class="vf">${f.farben.map((c) => `<i style="background:${maskiert(c)}"></i>`).join("")}</span>`
    : "";
  return `<div class="ue-flaeche ue-banner" data-ue="banner_${p.id}"><small>Fun Fact</small>${text}${streifen}</div>`;
}

/** Kontakt-Leinwand am Platz als Overlay. Nur Text: Das Overlay nimmt keine Klicks an, die Links stehen auf der Tafel. */
export function leinwandHtml(): string {
  return `<div class="ue-flaeche ue-kontakt" data-ue="kontakt"><small>Letzter Halt</small><b>Kontakt</b><p>Ich freue mich über eine Nachricht.</p><ul><li>${maskiert(KONTAKT.email)}</li><li>${maskiert(githubText)}</li></ul></div>`;
}

/** Name und Unterzeile eines Halts für Liniennetz, „Nächster Halt“ und Durchsage. */
export function haltText(
  id: HaltId,
  projekte: readonly Projekt[],
): { name: string; unter: string } {
  if (id === "intro") return { name: "Tor", unter: "Start" };
  if (id === "kontakt") return { name: "Kontakt", unter: "Letzter Halt" };
  if (id === "totale") return { name: "Die ganze Stadt", unter: "Überblick" };
  const liste = haeuser(projekte);
  const i = liste.findIndex((p) => p.id === id);
  const p = liste[i];
  return {
    name: p.name,
    unter: `${VIERTEL_NAME[p.viertel]} · ${zwei(i + 1)} / ${zwei(liste.length)}`,
  };
}

/** Leiste oben: Name, Kapitel (Tor, je Viertel das erste Haus, Kontakt), Link zur Liste, Liniennetz mit allen Halten. */
export function leisteHtml(
  halte: readonly Halt[],
  projekte: readonly Projekt[],
): string {
  const liste = haeuser(projekte);
  const viertel: Viertel[] = [];
  for (const p of liste)
    if (!viertel.includes(p.viertel)) viertel.push(p.viertel);
  const kapitel: [HaltId, string][] = [
    ["intro", "Start"],
    ...viertel.map((v): [HaltId, string] => [
      liste.find((p) => p.viertel === v)!.id,
      VIERTEL_NAME[v],
    ]),
    ["kontakt", "Kontakt"],
  ];
  const knoepfe = kapitel
    .map(
      ([id, name], i) =>
        `<button type="button" data-ziel="${id}"><span>${zwei(i)}</span>${maskiert(name)}</button>`,
    )
    .join("");
  const punkte = halte
    .map(
      (h) =>
        `<li data-halt="${h.id}"><i></i><span>${maskiert(haltText(h.id, projekte).name)}</span></li>`,
    )
    .join("");
  return `<nav class="leiste" aria-label="Kapitel der Fahrt"><a class="marke" href="#fahrt"><b>${maskiert(PROFIL.name)}</b><span>Portfolio</span></a>
<div class="kapitel-nav">${knoepfe}</div>
<a class="listenlink" href="#liste">Projektliste</a><div class="verlauf" aria-hidden="true"><i></i></div></nav>
<div class="linie" aria-hidden="true"><ol>${punkte}</ol><i class="zug"></i></div>`;
}
