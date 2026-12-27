import { maskiert } from "../html";
import {
  type Projekt,
  projekte,
  vorzeigeprojekte,
  weitereProjekte,
} from "../projekte";
import { type Art, type Bild, LERNWEGE, type Station } from "./lernwege";
import { KNOPF, symbol } from "./symbole";

const NAME: Record<Art, string> = {
  entscheidung: "Entscheidung",
  verworfen: "Verworfen",
  stolperstein: "Stolperstein",
  durchbruch: "Durchbruch",
  aktuell: "Aktueller Stand",
};

/** Jede Art hat eine eigene Form, damit sie auch ohne Farbe zu erkennen ist. */
const FORM: Record<Art, string> = {
  entscheidung: '<circle cx="12" cy="12" r="6.5" fill="currentColor"/>',
  verworfen:
    '<path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="3.5" fill="none"/>',
  stolperstein: '<path d="M12 3.5L21.5 20h-19z" fill="currentColor"/>',
  durchbruch: '<path d="M12 2l10 10-10 10L2 12z" fill="currentColor"/>',
  aktuell:
    '<circle cx="12" cy="12" r="7" fill="var(--marke)" stroke="currentColor" stroke-width="3"/>',
};

const zeichen = (art: Art) =>
  `<svg class="z a-${art}" viewBox="0 0 24 24" aria-hidden="true">${FORM[art]}</svg>`;

const anzahlVerworfen = (stationen: readonly Station[]) =>
  stationen.filter((s) => s.art === "verworfen").length;

/** Der Weg als Linie mit Stationen. Verworfenes endet als Abzweig darunter. `klein` ist nur Schmuck ohne Sprungziele. */
export function wegkarteSvg(
  stationen: readonly Station[],
  klein: boolean,
): string {
  const schritt = klein ? 38 : 72;
  const tiefe = klein ? 20 : 30;
  const linieY = 14;
  let abzweige = "";
  let knoten = "";
  stationen.forEach((s, i) => {
    const x = 14 + i * schritt;
    const y = s.art === "verworfen" ? linieY + tiefe : linieY;
    if (s.art === "verworfen") {
      const von = x - schritt * 0.62;
      abzweige += `<path d="M${von} ${linieY}Q${von + 4} ${y} ${x - 8} ${y}" class="a-verworfen" stroke="currentColor" stroke-width="2" stroke-dasharray="4 3"/>`;
    }
    const form = `<svg x="${x - 9}" y="${y - 9}" width="18" height="18" viewBox="0 0 24 24" class="a-${s.art}">${FORM[s.art]}</svg>`;
    knoten += klein
      ? form
      : `<g data-sprung="${i}" role="button" tabindex="0" aria-label="${maskiert(s.titel)}"><title>${maskiert(s.titel)}</title><rect x="${x - 20}" y="${y - 14}" width="40" height="28" fill="transparent"/>${form}</g>`;
  });
  const breite = 14 + (stationen.length - 1) * schritt + 14;
  const hoehe = linieY + tiefe + 14;
  const beginn = stationen[0].art === "verworfen" ? 0 : 14;
  return `<svg class="karte-weg" width="${breite}" height="${hoehe}" viewBox="0 0 ${breite} ${hoehe}" fill="none" role="${klein ? "img" : "group"}" aria-label="Weg mit ${stationen.length} Stationen, davon ${anzahlVerworfen(stationen)} verworfen"><path d="M${beginn} ${linieY}H${breite - 14}" stroke="currentColor" stroke-width="3"/>${abzweige}${knoten}</svg>`;
}

/** Adresse eines Bildes der Lernwege und Entwürfe. */
export const bildAdresse = (b: Bild) => `/desktop/${b.datei}`;

function bildKnopf(b: Bild): string {
  const weg = /verworfen|abgelöst/.test(b.titel) ? " weg" : "";
  const titel = maskiert(b.titel);
  return `<button type="button" class="bild${weg}" data-bild="${b.datei}" aria-label="Bild vergrößern: ${titel}"><img src="${bildAdresse(b)}" alt="${maskiert(b.alt)}" width="${b.breite}" height="${b.hoehe}" loading="lazy" draggable="false"><span>${titel}</span></button>`;
}

function stationHtml(s: Station): string {
  const n = s.bilder.length;
  const spalten = n === 1 ? " eins" : n === 2 || n > 3 ? " zweie" : "";
  const bilder = n
    ? `<div class="bilder${spalten}">${s.bilder.map(bildKnopf).join("")}</div>`
    : "";
  const gelernt = s.gelernt
    ? `<p class="gelernt">Gelernt: ${maskiert(s.gelernt)}</p>`
    : "";
  return `<li data-art="${s.art}" tabindex="-1"><div class="datum">${maskiert(s.datum)}</div><div class="punkt">${zeichen(s.art)}</div><div class="inhalt"><h4>${maskiert(s.titel)}</h4><div class="art a-${s.art}">${NAME[s.art]}</div><p>${maskiert(s.text)}</p>${gelernt}${bilder}</div></li>`;
}

/** Der ganze Lernweg eines Projekts: Wegkarte, Legende und Stationen als Zeitstrahl. */
export function lernwegHtml(id: Projekt["id"]): string {
  const { entwurf, stationen } = LERNWEGE[id];
  const hinweis = entwurf
    ? '<p class="platz">Entwurf, wird ergänzt. Diese Stationen stammen aus meinen Projektnotizen, der ausführliche Weg folgt.</p>'
    : "";
  const legende = (Object.keys(NAME) as Art[])
    .filter((art) => stationen.some((s) => s.art === art))
    .map((art) => `<span>${zeichen(art)}${NAME[art]}</span>`);
  return `${hinweis}${wegkarteSvg(stationen, false)}<div class="legende">${legende.join("")}</div><ol class="strahl">${stationen.map(stationHtml).join("")}</ol>`;
}

/** Das Fenster „Lernweg“: alle Wege im Überblick, ausgearbeitete zuerst. */
export function lernwegListe(): string {
  const zeile = (p: Projekt) => {
    const { entwurf, stationen } = LERNWEGE[p.id];
    const weg = anzahlVerworfen(stationen);
    const umfang = `${stationen.length} Stationen${weg ? `, ${weg} verworfen` : ""}`;
    return `<button type="button" data-auf="${p.id}" data-reiter="lernweg">${symbol(p.id)}<span><b>${maskiert(p.name)}</b><small>${entwurf ? "Entwurf, wird ergänzt" : umfang}</small></span><span class="mitte">${wegkarteSvg(stationen, true)}</span><i>${KNOPF.zurueck}</i></button>`;
  };
  const sortiert = [
    ...vorzeigeprojekte(projekte),
    ...weitereProjekte(projekte),
  ].sort(
    (a, b) => Number(LERNWEGE[a.id].entwurf) - Number(LERNWEGE[b.id].entwurf),
  );
  return `<h3 class="gross">Nichts war von Anfang an perfekt</h3><p class="einleitung">Hier steht zu jedem Projekt, was ich entschieden, verworfen und gelernt habe. Abzweige, die nach unten enden, sind Entwürfe, die es nicht geschafft haben.</p><div class="wegliste">${sortiert.map(zeile).join("")}</div>`;
}
