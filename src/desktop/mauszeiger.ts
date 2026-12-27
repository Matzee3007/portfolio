import { ruhig } from "./bewegung";

/* Eigens gezeichnete Mauszeiger: weiß, dunkler Rand, weicher Schatten. Fehlt die Unterstützung für SVG, gilt der Zeiger
   des Systems (desktop.css). */

/** Zeichnung auf einem 32er-Feld und der Klickpunkt darin. */
type Zeiger = [zeichnung: string, x: number, y: number];

const strich =
  'fill="#fff" stroke="#11181c" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round"';
const pfeil = `<path d="M5 3.200v18.600q0 1.2 1 .5l4.6-3.7 3 6.700q.4.9 1.3.5l1.9-.8q.9-.4.5-1.300l-2.9-6.6 5.8-.5q1.3-.2.4-1.100L6.2 2.700Q5 1.7 5 3.200z" ${strich}/>`;
const falten = (d: string) =>
  `<path d="${d}" fill="none" stroke="#11181c" stroke-width="1.3" stroke-linecap="round"/>`;
const doppelpfeil = (w: number) =>
  `<g transform="rotate(${w} 16 16)"><path d="M3.5 16l6-5.500v3.700h13v-3.700l6 5.5-6 5.500v-3.700h-13v3.700z" ${strich}/></g>`;
/** Pfeil mit Kreisel aus acht Punkten. Der `n`-te ist der hellste. */
function warten(n: number): Zeiger {
  const punkte = Array.from({ length: 8 }, (_, i) => {
    const winkel = ((i * 45 - 90) * Math.PI) / 180;
    const x = (23.5 + 5.2 * Math.cos(winkel)).toFixed(1);
    const y = (22.5 + 5.2 * Math.sin(winkel)).toFixed(1);
    return `<circle cx="${x}" cy="${y}" r="1.5" fill="#7fd6e2" opacity="${0.18 + ((i - n + 8) % 8) * 0.117}"/>`;
  });
  return [
    `${pfeil}<circle cx="23.5" cy="22.5" r="8" fill="#11181c"/>${punkte.join("")}`,
    5,
    3,
  ];
}

const ZEIGER = {
  zeiger: [pfeil, 5, 3],
  hand: [
    `<path d="M11.5 17V5.600a1.9 1.9 0 0 1 3.8 0v7.200a1.8 1.8 0 0 1 3.5.3 1.8 1.8 0 0 1 3.4.6 1.7 1.7 0 0 1 3.2 1v5.600q0 3-2 5.600V29H13.200v-2.300L7.4 19.600q-1.1-1.7.3-2.7 1.3-.8 2.5.3z" ${strich}/>` +
      falten("M15.3 13v4M18.8 13.500v3.500M22.2 14.200v3"),
    13,
    4,
  ],
  greifen: [
    `<path d="M9 18V9.200a1.7 1.7 0 0 1 3.4 0V6.600a1.7 1.7 0 0 1 3.5 0v-.4a1.7 1.7 0 0 1 3.5 0v2.300a1.7 1.7 0 0 1 3.4 0V20q0 4-2.8 7.500h-8.500L5.8 20.400q-1-1.7.4-2.6 1.3-.7 2.8.2z" ${strich}/>` +
      falten("M12.4 9v6M15.9 6.800V15M19.4 8.500V15"),
    15,
    15,
  ],
  gegriffen: [
    `<path d="M9 19v-4.500a1.7 1.7 0 0 1 3.4-.9 1.7 1.7 0 0 1 3.5-.5 1.7 1.7 0 0 1 3.5.5 1.7 1.7 0 0 1 3.4 1.200V20.500q0 4-2.8 7h-8.500l-4-5.200q-1.2-2.3 1.5-3.300z" ${strich}/>` +
      falten("M12.4 14v3M15.9 13.500v3.300M19.4 14v3"),
    15,
    16,
  ],
  warten: warten(0),
  text: [
    '<path d="M12 5.500q4 0 4 2.5 0-2.5 4-2.500M12 26.500q4 0 4-2.5 0 2.5 4 2.500M16 8v16" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/><path d="M12 5.500q4 0 4 2.5 0-2.5 4-2.500M12 26.500q4 0 4-2.5 0 2.5 4 2.500M16 8v16" fill="none" stroke="#11181c" stroke-width="1.6" stroke-linecap="round"/>',
    16,
    16,
  ],
  ow: [doppelpfeil(0), 16, 16],
  ns: [doppelpfeil(90), 16, 16],
  nwso: [doppelpfeil(45), 16, 16],
  nosw: [doppelpfeil(-45), 16, 16],
} satisfies Record<string, Zeiger>;

const zeichnung = (z: Zeiger, groesse = 32) =>
  "data:image/svg+xml," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${groesse}" height="${groesse}" viewBox="0 0 32 32"><filter id="s" x="-20%" y="-20%" width="150%" height="150%"><feDropShadow dx=".6" dy="1.4" stdDeviation="1" flood-opacity=".45"/></filter><g filter="url(#s)">${z[0]}</g></svg>`,
  );

const alsCss = (z: Zeiger) => `url("${zeichnung(z)}") ${z[1]} ${z[2]}`;

const WARTEBILDER = Array.from({ length: 8 }, (_, n) => alsCss(warten(n)));

/** Alle Zeiger mit Namen, für „Über diesen Desktop“. */
export function zeigerHtml(): string {
  const namen: Record<keyof typeof ZEIGER, string> = {
    zeiger: "Zeigen",
    hand: "Klicken",
    greifen: "Greifen",
    gegriffen: "Ziehen",
    warten: "Öffnet",
    text: "Text",
    ow: "Breite",
    ns: "Höhe",
    nwso: "Ecke",
    nosw: "Ecke",
  };
  const zeile = Object.entries(namen).map(
    ([k, name]) =>
      `<div><img src="${zeichnung(ZEIGER[k as keyof typeof ZEIGER], 56)}" alt="">${name}</div>`,
  );
  return `<div class="zeigerreihe">${zeile.join("")}</div>`;
}

/** Gibt die Zeiger als Variablen `--z-…` an die Gestaltung weiter. */
export function zeigerSetzen(wurzel: HTMLElement): void {
  for (const [name, z] of Object.entries(ZEIGER))
    wurzel.style.setProperty(`--z-${name}`, alsCss(z as Zeiger));
}

let kreisel = 0;
/** Zeigt kurz den Kreisel, während eine App aufgeht. */
export function zeigeWarten(wurzel: HTMLElement): void {
  clearInterval(kreisel);
  wurzel.classList.add("beschaeftigt");
  const beginn = performance.now();
  kreisel = window.setInterval(() => {
    const n = Math.floor((performance.now() - beginn) / 70);
    if (!ruhig()) wurzel.style.setProperty("--z-warten", WARTEBILDER[n % 8]);
    if (n < 6) return;
    clearInterval(kreisel);
    wurzel.classList.remove("beschaeftigt");
  }, 70);
}
