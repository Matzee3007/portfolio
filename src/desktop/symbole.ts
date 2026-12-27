import type { AppId } from "./apps";
import type { ProgrammId } from "./programme";

/** Alles mit eigener Zeichnung. Programme zeigen die ihres Projekts. */
type Gezeichnet = Exclude<AppId, ProgrammId>;

/* Alle Symbole sind eigens gezeichnet (docs/Grafiken und Lizenzen.md): ein 64er-Feld mit farbiger Kachel, das Motiv in
   der Mitte in Weiß und durchscheinendem Weiß. Die Projekte haben neun verschiedene Farben. */

/** Verlauf je Farbe, von oben nach unten. */
const FARBE = {
  petrol: ["#069eaa", "#018994"],
  blau: ["#348ee0", "#1a7acb"],
  indigo: ["#707ae5", "#5f66d0"],
  violett: ["#a36ad1", "#9057bd"],
  pink: ["#d65997", "#c14685"],
  rot: ["#de5753", "#c84341"],
  orange: ["#de7024", "#c85d02"],
  gelb: ["#c38f03", "#ac7d00"],
  limette: ["#7b9f24", "#698b01"],
  gruen: ["#2ea364", "#099052"],
  grau: ["#7f8c93", "#69767d"],
  dunkelgrau: ["#4d5960", "#3a454b"],
} as const;

/** Zeichnet das Motiv: `a` Weiß, `b` durchscheinendes Weiß, `f` die Farbe der Kachel. */
type Motiv = (a: string, b: string, f: string) => string;

const strich = (d: string, farbe: string, breite = 3.6) =>
  `<path d="${d}" fill="none" stroke="${farbe}" stroke-width="${breite}" stroke-linecap="round" stroke-linejoin="round"/>`;
const MD = (a: string) =>
  strich("M15 42V22l8.5 10.5L32 22v20M32 22h3q14 0 14 10T35 42h-3", a, 4.4);

const KACHELN: Record<Gezeichnet, [keyof typeof FARBE, Motiv]> = {
  ich: [
    "indigo",
    (a, b) =>
      `<path d="M17 47q0-12 15-12t15 12q0 1.5-1.5 1.5h-27q-1.5 0-1.5-1.5z" fill="${b}"/><circle cx="32" cy="24" r="8" fill="${a}"/>`,
  ],
  projekte: [
    "orange",
    (a, b) =>
      `<path d="M15 21.5q0-3.5 3.5-3.5h8l4 4h15q3.5 0 3.5 3.5V34H15z" fill="${b}"/><rect x="15" y="27" width="34" height="20" rx="3.5" fill="${a}"/>`,
  ],
  lernweg: [
    "pink",
    (a, b) =>
      strich("M20 45.5h17a6.7 6.7 0 0 0 0-13.5H27a6.7 6.7 0 0 1 0-13.5h17", b) +
      `<circle cx="20" cy="45.5" r="5" fill="${a}"/><circle cx="44" cy="18.5" r="5" fill="${a}"/>`,
  ],
  terminal: [
    "dunkelgrau",
    (a, b) => strich("M19 23l9 9-9 9", a) + strich("M33 42h12", b),
  ],
  kontakt: [
    "gruen",
    (a, b) =>
      `<rect x="14" y="19" width="36" height="26" rx="4" fill="${b}"/>` +
      strich("M16 22.5L32 35l16-12.5", a, 3.4),
  ],
  ueber: ["petrol", (a) => MD(a)],
  willkommen: ["petrol", (a) => MD(a)],
  bild: [
    "blau",
    (a, b) =>
      `<rect x="14" y="17" width="36" height="30" rx="4" fill="${b}"/><circle cx="24" cy="26" r="3.5" fill="${a}"/><path d="M17 44l9-9 6 5.5 7-8.5 8 9v1.5q0 1.5-1.5 1.5z" fill="${a}"/>`,
  ],
  papierkorb: [
    "grau",
    (a, b) =>
      `<path d="M19 25h26l-1.8 19.5q-.3 3.5-3.7 3.5h-15q-3.4 0-3.7-3.5z" fill="${b}"/>` +
      strich(
        "M16 21.5h32M27 21v-2.5q0-1.5 1.5-1.5h7q1.5 0 1.5 1.5V21",
        a,
        3.2,
      ) +
      strich("M28 31v10M36 31v10", a, 2.8),
  ],
  portfolio: [
    "petrol",
    (a, b) =>
      `<rect x="14" y="17" width="36" height="24" rx="4" fill="${b}"/><rect x="20" y="22" width="17" height="12" rx="2" fill="${a}"/>` +
      strich("M25 47.5h14", a),
  ],
  "claude-ecosystem": [
    "blau",
    (a) =>
      `<path transform="rotate(45 32 32)" d="M28.5 10.2A9.5 9.5 0 0 0 28.5 27.8V48.5a3.5 3.5 0 0 0 7 0V27.8A9.5 9.5 0 0 0 35.5 10.2V19h-7z" fill="${a}"/>`,
  ],
  "tages-dashboard": [
    "orange",
    (a, b) =>
      `<rect x="15" y="16" width="20" height="14" rx="3" fill="${a}"/><rect x="38" y="16" width="11" height="14" rx="3" fill="${b}"/><rect x="15" y="33" width="11" height="15" rx="3" fill="${b}"/><rect x="29" y="33" width="20" height="15" rx="3" fill="${a}"/>`,
  ],
  "quiz-poker": [
    "gruen",
    (a, b) =>
      `<circle cx="32" cy="32" r="15.5" fill="none" stroke="${b}" stroke-width="5.5"/><circle cx="32" cy="32" r="15.5" fill="none" stroke="${a}" stroke-width="5.5" pathLength="60" stroke-dasharray="4 6" stroke-dashoffset="2"/>` +
      strich("M28.3 29a3.8 3.8 0 1 1 5.6 3.3q-1.9 1-1.9 2.4", a, 2.8) +
      `<circle cx="32" cy="38.6" r="1.7" fill="${a}"/>`,
  ],
  "musik-app": [
    "violett",
    (a, b) =>
      strich("M26 42V21.5l18-4V38", b) +
      `<ellipse cx="21.8" cy="42.5" rx="5.8" ry="4.8" fill="${a}"/><ellipse cx="39.8" cy="38.5" rx="5.8" ry="4.8" fill="${a}"/>`,
  ],
  "karten-app": [
    "rot",
    (a, b, f) =>
      `<rect x="18" y="16" width="20" height="29" rx="3" fill="${b}" transform="rotate(-12 28 31)"/><g transform="rotate(8 37 33)"><rect x="27" y="18" width="21" height="30" rx="3" fill="${a}"/><path d="M37.5 26l5 7-5 7-5-7z" fill="${f}"/></g>`,
  ],
  launcher: [
    "pink",
    (a, b, f) =>
      `<g transform="rotate(42 32 32)"><path d="M24.5 31l-7 8.5V46l7-3zM39.5 31l7 8.5V46l-7-3zM28 45h8l-4 8z" fill="${b}"/><path d="M32 11q8 8 8 20v11H24V31q0-12 8-20z" fill="${a}"/><circle cx="32" cy="27" r="3.5" fill="${f}"/></g>`,
  ],
  "sport-fantasy": [
    "gelb",
    (a, b) =>
      strich("M22 20h-6q0 10 8 11M42 20h6q0 10-8 11", b, 3.2) +
      `<path d="M22 16h20v10a10 10 0 0 1-20 0zM30 35h4v8h-4z" fill="${a}"/><rect x="23" y="43" width="18" height="4.5" rx="2" fill="${a}"/>`,
  ],
  "football-sim-27": [
    "limette",
    (a, _b, f) => {
      const e = (r: number, i: number, d = 0) => {
          const w = ((i * 72 - 90 + d) * Math.PI) / 180;
          return `${(32 + r * Math.cos(w)).toFixed(1)} ${(32 + r * Math.sin(w)).toFixed(1)}`;
        },
        n = [0, 1, 2, 3, 4];
      return `<circle cx="32" cy="32" r="17" fill="${a}"/><path d="M${n.map((i) => e(6.5, i)).join("L")}z" fill="${f}"/><path d="${n.map((i) => `M${e(6.5, i)}L${e(12, i)}M${e(17, i, -22)}L${e(12, i)}L${e(17, i, 22)}`).join("")}" fill="none" stroke="${f}" stroke-width="2" stroke-linejoin="round"/>`;
    },
  ],
};

const verlauf = (id: string, oben: string, unten: string) =>
  `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${oben}"/><stop offset="1" stop-color="${unten}"/></linearGradient>`;

/** Alle Zeichnungen einmal für die Seite. `symbol()` verweist nur darauf. */
export function symbolVorrat(): string {
  const kacheln = Object.entries(KACHELN).map(([id, [farbe, motiv]]) => {
    const [oben, unten] = FARBE[farbe];
    return (
      verlauf(`k-${id}`, oben, unten) +
      `<symbol id="i-${id}" viewBox="0 0 64 64"><rect x="3" y="3" width="58" height="58" rx="14" fill="url(#k-${id})"/><rect x="3.5" y="3.5" width="57" height="57" rx="13.5" fill="none" stroke="url(#g-rand)"/>${motiv("#fff", "rgba(255,255,255,.62)", unten)}</symbol>`
    );
  });
  const rand = verlauf(
    "g-rand",
    "rgba(255,255,255,.26)",
    "rgba(255,255,255,.08)",
  );
  return `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${rand}${kacheln.join("")}</defs></svg>`;
}

/** Symbol einer App, passt sich der Größe des Rahmens an. Programme zeigen das ihres Projekts mit Startzeichen. */
export function symbol(id: AppId): string {
  const start = id.startsWith("start-")
    ? '<circle cx="50" cy="50" r="13" fill="#f4f8f9" stroke="#1b2428" stroke-width="2.5"/><path d="M46.5 43.5v13l10-6.5z" fill="#1b2428"/>'
    : "";
  return `<svg viewBox="0 0 64 64" aria-hidden="true"><use href="#i-${id.replace("start-", "")}"/>${start}</svg>`;
}

/** Farbe der Kachel, als Fläche hinter Projekten ohne Bildschirmfoto. */
export function farbton(id: Gezeichnet): string {
  return FARBE[KACHELN[id][0]][1];
}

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
