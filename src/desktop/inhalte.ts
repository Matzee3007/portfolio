import { link, maskiert } from "../html";
import { KONTAKT } from "../kontakt";
import { PROFIL } from "../profil";
import {
  bildPfad,
  type Projekt,
  projekte,
  vorzeigeprojekte,
  weitereProjekte,
} from "../projekte";
import { app, type AppId } from "./apps";
import { ENTWUERFE } from "./entwuerfe";
import { bildAdresse, lernwegHtml, lernwegListe } from "./lernweg-html";
import { type Bild, LERNWEGE } from "./lernwege";
import { zeigerHtml } from "./mauszeiger";
import { HINTERGRUENDE } from "./menues";
import { programm, programmHtml, programmVon } from "./programme";
import { farbton, FILTERZEICHEN, STARTZEICHEN, symbol } from "./symbole";

export type Filter = "alle" | "fertig" | "arbeit";
export type Reiter = "ueberblick" | "lernweg";

/** Was der Bildbetrachter zeigt. `station` führt zur Stelle im Lernweg dieses Portfolios. */
export type Ansicht = {
  bild: Bild;
  titel: string;
  text: string;
  station?: number;
};

/** Projekte, mit denen die Seite beginnt: fertig und mit echtem Bild. */
const VORNE: readonly Projekt["id"][] = ["quiz-poker", "tages-dashboard"];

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

/** Ein Projekt als Karte, auf dem Bild der Startknopf, wenn es im Desktop läuft. Ohne Bildschirmfoto steht sein Symbol auf einer Fläche in seiner Farbe. */
function karte(p: Projekt): string {
  const bild = p.bild
    ? `<span class="vorschaubild"><img src="${bildPfad(p)}" alt="" draggable="false"></span>`
    : `<span class="vorschaubild leer" style="--f:${farbton(p.id)}">${symbol(p.id)}</span>`;
  const stand = p.inArbeit ? "<small>in Arbeit</small>" : "";
  const g = programmVon(p.id);
  const start = g
    ? `<span class="startplatz"><button type="button" class="startknopf" data-auf="${g.id}" aria-label="${maskiert(p.name)}: ${g.knopf}">${STARTZEICHEN}<span>${g.knopf}</span></button></span>`
    : "";
  return `<div class="karte"><button type="button" class="projekt${p.bild ? "" : " ohne"}" data-auf="${p.id}">${bild}<span class="angaben"><span class="kopfzeile">${p.bild ? symbol(p.id) : ""}<b>${maskiert(p.name)}</b>${stand}</span><span class="satz">${maskiert(p.kurzinfo)}</span></span></button>${start}</div>`;
}

/** Die wichtigsten Projekte und der Weg zu allen, für „Willkommen“ und den Startbildschirm am Handy. */
export function vorneHtml(): string {
  const karten = projekte.filter((p) => VORNE.includes(p.id)).map(karte);
  return `<div class="vorne">${karten.join("")}</div><div class="wege"><button type="button" class="haupt" data-auf="projekte">Alle Projekte</button></div>`;
}

const willkommen = () =>
  `<div class="willk"><h3>${maskiert(PROFIL.name)}</h3><p class="r">${maskiert(PROFIL.rolle)}</p>${vorneHtml()}</div>`;

/** Die Karten im Fenster „Projekte“. */
export function galerieHtml(filter: Filter): string {
  const mitBildZuerst = vorzeigeprojekte(projekte).sort(
    (a, b) => Number(b.bild) - Number(a.bild),
  );
  const fertig = `<h3>Fertig</h3><div class="gross-klein">${mitBildZuerst.map(karte).join("")}</div>`;
  const arbeit = `<h3>In Arbeit</h3><div class="kompakt">${weitereProjekte(projekte).map(karte).join("")}</div>`;
  return (
    (filter === "arbeit" ? "" : fertig) + (filter === "fertig" ? "" : arbeit)
  );
}

/** „Projekte“ als Dateimanager: links Filter und Orte, rechts die Karten. */
function projekteFenster(): string {
  const inArbeit = projekte.filter((p) => p.inArbeit).length;
  const knopf = (filter: Filter, name: string, anzahl: number) =>
    `<button type="button" data-filter="${filter}" aria-pressed="${filter === "alle"}">${FILTERZEICHEN[filter]}${name}<span>${anzahl}</span></button>`;
  const ort = (id: AppId) =>
    `<button type="button" data-auf="${id}">${symbol(id)}${app(id).name}</button>`;
  return `<div class="dateien"><div class="seite"><p>Projekte</p>${knopf("alle", "Alle", projekte.length)}${knopf("fertig", "Fertig", projekte.length - inArbeit)}${knopf("arbeit", "In Arbeit", inArbeit)}<p>Orte</p>${ort("lernweg")}${ort("papierkorb")}</div><div class="galerie">${galerieHtml("alle")}</div></div>`;
}

function ueberblick(p: Projekt): string {
  const bild = p.bild
    ? `<img class="foto" src="${bildPfad(p)}" alt="Bildschirmfoto von ${maskiert(p.name)}">`
    : `<div class="ohnebild" style="--f:${farbton(p.id)}">${symbol(p.id)}${p.id === "portfolio" ? "<span>Den Weg hierher zeigt der Reiter Lernweg.</span>" : ""}</div>`;
  const g = programmVon(p.id);
  const start = g
    ? `<button type="button" class="haupt" data-auf="${g.id}">${STARTZEICHEN}${g.knopf}</button>`
    : "";
  const live = p.live
    ? `<a class="${g ? "zweit" : "haupt"}" href="${maskiert(p.live)}" target="_blank" rel="noopener">${g ? "In neuem Tab öffnen" : "Live ausprobieren"}</a>`
    : "";
  const code = p.repo
    ? link(p.repo, "Code auf GitHub")
    : `<span class="mut">${maskiert(p.codeHinweis)}</span>`;
  return `<h3 class="gross">${maskiert(p.name)}</h3>
<p class="vor">${maskiert(p.kurzinfo)}</p>
<div class="wege">${start}${live}${code}<span class="mut">${maskiert(p.liveHinweis)}</span></div>
${bild}
<div class="zwei"><div><h3 class="m">Problem und Lösung</h3><p>${maskiert(p.problemUndLoesung)}</p></div><div><h3 class="m">Was ich gelernt habe</h3><p>${maskiert(p.gelernt)}</p></div></div>
<h3 class="m">Technik</h3><p class="mut">${maskiert(p.stack.join(", "))}</p>`;
}

/** Das Innere eines Projektfensters mit den Reitern „Überblick“ und „Lernweg“. */
export function projektHtml(p: Projekt, reiter: Reiter): string {
  const knopf = (r: Reiter, name: string) =>
    `<button type="button" role="tab" id="${p.id}-${r}" data-reiter="${r}" aria-selected="${r === reiter}" tabindex="${r === reiter ? 0 : -1}">${name}</button>`;
  const inhalt = reiter === "ueberblick" ? ueberblick(p) : lernwegHtml(p.id);
  return `<div class="leiste-oben mitte"><div class="umschalter" role="tablist">${knopf("ueberblick", "Überblick")}${knopf("lernweg", "Lernweg")}</div></div>
<div class="rolle" role="tabpanel" tabindex="0" aria-labelledby="${p.id}-${reiter}">${inhalt}</div>`;
}

const zurStelle = (station: number) =>
  `<button type="button" class="text" data-auf="portfolio" data-reiter="lernweg" data-station="${station}">Zur Stelle im Lernweg</button>`;

/** Rechts im Papierkorb: der gewählte Entwurf mit dem Grund, warum er dort liegt. */
export function vorschauHtml(nr: number): string {
  const e = ENTWUERFE[nr];
  return `<button type="button" class="bild" data-gross="${nr}"><img src="${bildAdresse(e.bild)}" alt="" width="${e.bild.breite}" height="${e.bild.hoehe}" draggable="false"><span>Groß ansehen</span></button><h3>${maskiert(e.name)}</h3><p>${maskiert(e.text)}</p>${zurStelle(e.station)}`;
}

function papierkorb(): string {
  const symbole = ENTWUERFE.map(
    (e, i) =>
      `<button type="button" class="symbol${i ? "" : " an"}" data-muell="${i}" aria-pressed="${i === 0}"><span class="bildchen foto-k"><img src="${bildAdresse(e.bild)}" alt="" draggable="false"></span><span class="n">${maskiert(e.name).replace(".", "<wbr>.")}</span></button>`,
  );
  return `<div class="dateien mit-vorschau"><div class="ablage">${symbole.join("")}</div><div class="vorschau" aria-live="polite">${vorschauHtml(0)}</div></div><div class="fuss"><span>${ENTWUERFE.length} verworfene Entwürfe dieses Portfolios</span></div>`;
}

export function ansichtVonEntwurf(nr: number): Ansicht {
  const { bild, name, text, station } = ENTWUERFE[nr];
  return { bild, titel: name, text, station };
}

/** Sucht ein Bild der Lernwege über seine Datei. */
export function ansichtVonBild(datei: string): Ansicht {
  const bild = Object.values(LERNWEGE)
    .flatMap((w) => w.stationen.flatMap((s) => s.bilder))
    .find((b) => b.datei === datei)!;
  return { bild, titel: bild.titel, text: bild.alt };
}

/** Der Bildbetrachter. */
export function bildHtml({ bild, text, station }: Ansicht): string {
  return `<div class="betrachter"><img src="${bildAdresse(bild)}" alt="${maskiert(bild.alt)}" width="${bild.breite}" height="${bild.hoehe}" draggable="false"></div><div class="unterschrift"><span>${maskiert(text)}</span>${station === undefined ? "" : zurStelle(station)}</div>`;
}

const TERMINAL = `<div class="konsole"><pre>Tippe help und drücke Enter.</pre><form><label for="eingabe">besucher@md ~ </label><input id="eingabe" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Befehl"></form></div>`;

/** „Über diesen Desktop“. Welcher Hintergrund gilt, trägt desktop.ts ein. */
function ueber(): string {
  const wahl = HINTERGRUENDE.map(
    ([id, name]) =>
      `<button type="button" data-hintergrund="${id}" aria-pressed="false">${name}</button>`,
  );
  return `<h3 class="gross">Ein Desktop, den es nur hier gibt</h3>
<p>Symbole, Fenster, Mauszeiger und Hintergründe sind eigens für diese Seite entstanden.</p>
<h3 class="m">Hintergrund</h3>
<div class="wahlreihe">${wahl.join("")}</div>
<p class="mut klein">Die 3D-Stadt war bis Dezember 2026 mein Portfolio. ${zurStelle(4)}</p>
<div class="nur-pc"><h3 class="m">Mauszeiger</h3>${zeigerHtml()}</div>
<p class="nur-handy"><button type="button" class="zweit" data-tu="abmelden">Abmelden</button></p>`;
}

/** HTML für das Innere eines Fensters. Das Fenster „Bild“ füllt `bildHtml`. */
export function inhaltHtml(id: AppId): string {
  const projekt = projekte.find((p) => p.id === id);
  if (projekt) return projektHtml(projekt, "ueberblick");
  const g = programm(id);
  if (g) return programmHtml(g);
  if (id === "willkommen") return willkommen();
  if (id === "projekte") return projekteFenster();
  if (id === "lernweg") return rolle(lernwegListe());
  if (id === "ich") return ueberMich();
  if (id === "kontakt") return kontakt();
  if (id === "papierkorb") return papierkorb();
  if (id === "terminal") return TERMINAL;
  return rolle(ueber());
}
