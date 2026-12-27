import { maskiert } from "../html";
import { KONTAKT } from "../kontakt";
import { projekte } from "../projekte";
import type { AppId } from "./apps";
import { programmVon } from "./programme";
import { HAKEN } from "./symbole";

export type Hintergrund = "berg" | "hell" | "stadt";
export const HINTERGRUENDE: readonly [Hintergrund, string][] = [
  ["berg", "Bergkette"],
  ["hell", "Hell"],
  ["stadt", "3D-Stadt"],
];

export type Eintrag = {
  text: string;
  // Was der Eintrag tut, immer genau eines davon
  auf?: AppId;
  tu?: "mini" | "maxi" | "zu" | "alleweg" | "ordnen" | "oeffnen" | "abmelden";
  link?: string;
  reiter?: "ueberblick" | "lernweg";
  hintergrund?: Hintergrund;
  kuerzel?: string;
  /** Gesetzt bei Einträgen, von denen genau einer gilt. */
  gewaehlt?: boolean;
  /** Ausgegraut. */
  aus?: boolean;
  /** Beginnt nach einer Trennlinie eine neue Gruppe, auf Wunsch mit Überschrift. */
  gruppe?: string;
};

/** Die Menüs oben, dazu „symbol“ und „desktop“ für den Rechtsklick. */
export type MenueName =
  "sys" | "app" | "ablage" | "ansicht" | "hilfe" | "symbol" | "desktop";

/** Alles, was die Menüs über den Desktop wissen müssen. */
export type Lagebild = {
  vorn: AppId | null;
  titel: string;
  reiter: "ueberblick" | "lernweg";
  maximiert: boolean;
  /** Fenster, die sich minimieren lassen. */
  sichtbar: number;
  /** Ausgewählte Symbole. */
  auswahl: number;
  hintergrund: Hintergrund;
};

const UEBER: Eintrag = { text: "Über diesen Desktop", auf: "ueber" };
const WILLKOMMEN: Eintrag = { text: "Willkommen zeigen", auf: "willkommen" };

const hintergruende = (l: Lagebild, gruppe: string): Eintrag[] =>
  HINTERGRUENDE.map(([hintergrund, text], i) => ({
    text,
    hintergrund,
    gewaehlt: hintergrund === l.hintergrund,
    ...(i === 0 && { gruppe }),
  }));

/** Startknopf und Links des Projekts im vorderen Fenster. */
function projektLinks(vorn: AppId | null): Eintrag[] {
  const p = projekte.find((x) => x.id === vorn);
  const liste: Eintrag[] = [];
  const g = programmVon(vorn);
  if (g) liste.push({ text: g.knopf, auf: g.id });
  if (p?.live)
    liste.push({
      text: g ? "In neuem Tab öffnen" : "Live ausprobieren",
      link: p.live,
    });
  if (p?.repo) liste.push({ text: "Code auf GitHub", link: p.repo });
  return liste;
}

const MENUES: Record<MenueName, (l: Lagebild) => Eintrag[]> = {
  sys: (l) => [
    UEBER,
    ...hintergruende(l, "Hintergrund wechseln"),
    { text: "Abmelden", tu: "abmelden", gruppe: "" },
  ],
  app: (l) =>
    l.vorn
      ? [
          {
            text: `${l.titel} minimieren`,
            tu: "mini",
            aus: l.vorn === "willkommen",
          },
          { text: `${l.titel} schließen`, tu: "zu", kuerzel: "Esc" },
        ]
      : [WILLKOMMEN, UEBER],
  ablage: (l) => {
    const links = projektLinks(l.vorn);
    return [
      ...links,
      {
        text: "Auswahl öffnen",
        tu: "oeffnen",
        aus: l.auswahl === 0,
        ...(links.length && { gruppe: "" }),
      },
      { text: "Projekte öffnen", auf: "projekte" },
      { text: "Lernweg öffnen", auf: "lernweg" },
      {
        text: "Fenster schließen",
        tu: "zu",
        kuerzel: "Esc",
        aus: !l.vorn,
        gruppe: "",
      },
    ];
  },
  ansicht: (l) => {
    const istProjekt = projekte.some((p) => p.id === l.vorn);
    const reiter = (r: Lagebild["reiter"], text: string): Eintrag => ({
      text,
      reiter: r,
      gewaehlt: l.reiter === r,
    });
    return [
      ...(istProjekt
        ? [reiter("ueberblick", "Überblick"), reiter("lernweg", "Lernweg")]
        : []),
      {
        text: l.maximiert ? "Fenster verkleinern" : "Fenster maximieren",
        tu: "maxi",
        aus: !l.vorn || l.vorn === "willkommen",
        ...(istProjekt && { gruppe: "" }),
      },
      {
        text: "Alle Fenster minimieren",
        tu: "alleweg",
        aus: l.sichtbar === 0,
      },
      { text: "Symbole ordnen", tu: "ordnen" },
    ];
  },
  hilfe: () => [
    { text: "Bedienung und Mauszeiger", auf: "ueber" },
    WILLKOMMEN,
    {
      text: "E-Mail schreiben",
      link: `mailto:${KONTAKT.email}`,
      gruppe: "",
    },
  ],
  symbol: () => [{ text: "Öffnen", tu: "oeffnen" }],
  desktop: (l) => [
    { text: "Symbole ordnen", tu: "ordnen" },
    ...hintergruende(l, "Hintergrund"),
    { ...UEBER, gruppe: "" },
  ],
};

export const eintraege = (menue: MenueName, l: Lagebild): Eintrag[] =>
  MENUES[menue](l);

/** HTML eines Menüs. `data-nr` ist die Stelle des Eintrags in der Liste. */
export function menueHtml(liste: readonly Eintrag[]): string {
  return liste
    .map((e, nr) => {
      const titel = e.gruppe
        ? `<p role="presentation">${maskiert(e.gruppe)}</p>`
        : "";
      const vorher = e.gruppe === undefined ? "" : `<hr>${titel}`;
      const kuerzel = e.kuerzel ? `<kbd>${e.kuerzel}</kbd>` : "";
      const innen = `<i>${e.gewaehlt ? HAKEN : ""}</i>${maskiert(e.text)}${kuerzel}`;
      if (e.link) {
        const neu = e.link.startsWith("http")
          ? ' target="_blank" rel="noopener"'
          : "";
        return `${vorher}<a role="menuitem" href="${maskiert(e.link)}"${neu}>${innen}</a>`;
      }
      const rolle =
        e.gewaehlt === undefined
          ? 'role="menuitem"'
          : `role="menuitemradio" aria-checked="${e.gewaehlt}"`;
      return `${vorher}<button type="button" ${rolle} data-nr="${nr}"${e.aus ? " disabled" : ""}>${innen}</button>`;
    })
    .join("");
}
