import {
  LIGEN,
  type LigaId,
  type Meldung,
  NEWS,
  type Partie,
  type VereinId,
  VEREINE,
} from "./dashboard-daten";

/* Demo des Tages-Dashboards (ADR 0012): eine Nachbildung mit Beispieldaten. Hier liegen nur Stand und HTML,
   dashboard-fenster.ts verbindet sie mit dem Fenster. */

export type Bereich = "heute" | "sport" | "ki-news";
export type Stand = {
  bereich: Bereich;
  liga: LigaId;
  /** Schmales Fenster: Einzelansicht statt Liste der Wettbewerbe. */
  detail: boolean;
  /** Aufgeklappte Berichte, Torschützen und Zusammenfassungen. */
  offen: ReadonlySet<string>;
  /** Spielminute der laufenden Partie. */
  minute: number;
};

const TOR = 72;
const ABPFIFF = 90;
const BEREICHE: Record<Bereich, string> = {
  heute: "Heute",
  sport: "Sport",
  "ki-news": "KI-News",
};

export const ANFANG: Stand = {
  bereich: "heute",
  liga: "muster",
  detail: false,
  offen: new Set(),
  minute: 61,
};

/** Der Stand nach einem Klick auf einen Knopf mit diesem Wert in `data-demo`. */
export function klick(s: Stand, demo: string): Stand {
  const [art, wert = ""] = demo.split(":");
  switch (art) {
    case "bereich":
      return { ...s, bereich: wert as Bereich, detail: false };
    case "liga":
      return { ...s, bereich: "sport", liga: wert as LigaId, detail: true };
    case "liste":
      return { ...s, detail: false };
    case "meldung":
      return { ...s, bereich: "ki-news", offen: new Set([...s.offen, wert]) };
    default: {
      const offen = new Set(s.offen);
      if (!offen.delete(wert)) offen.add(wert);
      return { ...s, offen };
    }
  }
}

const laeuft = (s: Stand) => s.minute < ABPFIFF;

export const naechsteMinute = (s: Stand): Stand =>
  laeuft(s) ? { ...s, minute: s.minute + 1 } : s;

/** Nur bei Tor und Abpfiff ändert sich mehr als die Minute. */
export const brauchtNeuesBild = (minute: number): boolean =>
  minute === TOR || minute === ABPFIFF;

/** Partien einer Liga, die laufende mit dem Ergebnis zur Spielminute. */
function partien(s: Stand, liga: LigaId): Partie[] {
  return LIGEN[liga].partien.map((p): Partie => {
    if (p.art !== "live") return p;
    const gefallen = s.minute >= TOR;
    const [heim, gast] = p.schuetzen;
    return {
      ...p,
      art: laeuft(s) ? "live" : "ende",
      tore: gefallen ? [p.tore[0] + 1, p.tore[1]] : p.tore,
      schuetzen: gefallen ? [[...heim, "72. Muster B"], gast] : p.schuetzen,
    };
  });
}

/** Ergebnis der laufenden Partie, z. B. „1:1“. */
function zwischenstand(s: Stand): string {
  const [p] = partien(s, "muster");
  return p.art === "geplant" ? "" : p.tore.join(":");
}

const wappen = (v: VereinId, groesse = 20) =>
  `<svg class="wappen" width="${groesse}" height="${groesse}" viewBox="0 0 20 20" aria-hidden="true"><path d="M3 2.5h14V10q0 5.5-7 8-7-2.5-7-8z" fill="${VEREINE[v].links}"/><path d="M10 2.5h7V10q0 5.5-7 8z" fill="${VEREINE[v].rechts}" opacity=".85"/></svg>`;
const quadrat = (farbe: string) => `<i style="background:${farbe}"></i>`;
const kuerzel = (liga: LigaId) =>
  `<i style="background:${LIGEN[liga].farbe}">${LIGEN[liga].kuerzel}</i>`;
const knopf = (demo: string, klasse: string, inhalt: string, mehr = "") =>
  `<button type="button" data-demo="${demo}"${klasse && ` class="${klasse}"`}${mehr}>${inhalt}</button>`;
const kapitel = (titel: string, rechts = "", farbe = "") =>
  `<h3 class="kap">${farbe && quadrat(farbe)}${titel}${rechts && `<span>${rechts}</span>`}</h3>`;
const spielzeit = (s: Stand) =>
  laeuft(s) ? `<em class="live" data-minute>${s.minute}'</em>` : "Ende";

const falte = (s: Stand, schluessel: string, text: string) =>
  knopf(
    `falte:${schluessel}`,
    "falte",
    `${text}<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M3 4.5 6 7.5 9 4.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    ` aria-expanded="${s.offen.has(schluessel)}"`,
  );
const kasten = (s: Stand, schluessel: string, text: string) =>
  s.offen.has(schluessel) ? `<p class="kasten">${text}</p>` : "";

type Zeile = {
  liga: LigaId;
  titel: string;
  gross: string;
  neben: string;
  verein?: VereinId;
  mein?: boolean;
};
function zeile({ liga, titel, gross, neben, verein, mein }: Zeile): string {
  const b = mein ? '<b class="mein">' : "<b>";
  return knopf(
    `liga:${liga}`,
    "zeile2",
    `${verein ? wappen(verein) : ""}<span>${b}${titel}</b><small>${LIGEN[liga].name}</small></span><span class="re">${b}${gross}</b>${neben}</span>`,
  );
}

const neueMeldungen = NEWS.flatMap((a) => a.meldungen).filter(
  (m) => m.neu,
).length;

function heute(s: Stand): string {
  const spaeter: Zeile[] = [
    {
      liga: "pokal",
      titel: "FC Musterstadt – Testheimer SC",
      gross: "21:00",
      neben: "morgen",
      verein: "mus",
      mein: true,
    },
    {
      liga: "muster",
      titel: "Testheimer SC – VfB Phantasia",
      gross: "20:30",
      neben: "heute",
      verein: "tes",
    },
    { liga: "rennen", titel: "Qualifying", gross: "16:00", neben: "Samstag" },
  ];
  const zuletzt: Zeile[] = [
    {
      liga: "muster",
      titel: "Probe 04 2:0 TSV Fiktivdorf",
      gross: "Ende",
      neben: "heute",
      verein: "pro",
    },
    {
      liga: "pokal",
      titel: "VfB Phantasia 0:3 Probe 04",
      gross: "Ende",
      neben: "gestern",
      verein: "pha",
    },
  ];
  const held = knopf(
    "liga:muster",
    "platte held",
    `<span class="kap">${quadrat(LIGEN.muster.farbe)}Musterliga${laeuft(s) ? " · live" : ""}</span><span class="duell"><span class="mein">${wappen("mus", 40)}${VEREINE.mus.name}</span><strong>${zwischenstand(s)}</strong><span>${wappen("bei", 40)}${VEREINE.bei.name}</span></span><span class="uhrz">${spielzeit(s)}</span>`,
  );
  const kurz = NEWS.map(({ absender, farbe, meldungen: [m] }, i) =>
    knopf(
      `meldung:${i}-0`,
      "kurzmeldung",
      `<small>${quadrat(farbe)}${absender}</small><b>${m.titel}</b><small>${m.neu ? "<em>Neu</em> · " : ""}${m.wann}</small>`,
    ),
  );
  return `${held}${knopf("bereich:sport", "mehr", "Alles im Reiter Sport ›")}
<div class="spalten2"><div><section class="platte">${kapitel("Später und demnächst")}${spaeter.map(zeile).join("")}</section><section class="platte">${kapitel("Zuletzt")}${zuletzt.map(zeile).join("")}</section></div>
<section class="platte">${kapitel("KI-News", `<em>${neueMeldungen} neu</em>`)}${kurz.join("")}${knopf("bereich:ki-news", "weiter", "Alle Meldungen im Reiter KI-News<span>›</span>")}</section></div>`;
}

function partieHtml(s: Stand, p: Partie, schluessel: string): string {
  const tore = `${schluessel}-tore`;
  const bericht = `${schluessel}-bericht`;
  const offen = s.offen.has(tore);
  let feld: string;
  let unten = "";
  if (p.art === "geplant") {
    feld = `<strong class="zeit">${p.zeit}</strong><small></small>`;
  } else {
    const [a, b] = p.tore;
    const [heim, gast] = p.schuetzen;
    feld = `${knopf(`falte:${tore}`, "", `<strong>${a} – ${b}</strong>`, ` aria-expanded="${offen}" aria-label="${a} zu ${b}, Torschützen ${offen ? "ausblenden" : "zeigen"}"`)}<small>${p.art === "live" ? spielzeit(s) : "Ende"}</small>`;
    if (offen)
      unten += `<small class="tore heim">${heim.join("<br>")}</small><small class="tore gast">${gast.join("<br>")}</small>`;
    if (p.bericht)
      unten += falte(s, bericht, "Bericht") + kasten(s, bericht, p.bericht);
  }
  return `<div class="partie${p.heim === "mus" ? " meine" : ""}"><span class="heim">${VEREINE[p.heim].name}${wappen(p.heim)}</span><span class="feld">${feld}</span><span>${wappen(p.gast)}${VEREINE[p.gast].name}</span>${unten}</div>`;
}

function sport(s: Stand): string {
  const l = LIGEN[s.liga];
  const liste = (Object.keys(LIGEN) as LigaId[]).map((id) =>
    knopf(
      `liga:${id}`,
      "",
      `${kuerzel(id)}<span><b>${LIGEN[id].name}</b><small>${id === "muster" && laeuft(s) ? `<em>live, FC Musterstadt ${zwischenstand(s)}</em>` : LIGEN[id].runde}</small></span><span aria-hidden="true">›</span>`,
      id === s.liga ? ' aria-current="true"' : "",
    ),
  );
  const spiele = partien(s, s.liga).map((p, i) =>
    partieHtml(s, p, `${s.liga}-${i}`),
  );
  const termine = l.termine.map(
    (t) =>
      `<div class="session"><b>${t.name}</b><span>${t.tag}</span><strong>${t.zeit}</strong></div>`,
  );
  const plaetze = l.tabelle.map(
    (t, i) =>
      `<tr${t.verein === "mus" ? ' class="meine"' : ""}><td>${i + 1}</td><td><span>${wappen(t.verein)}${VEREINE[t.verein].name}</span></td><td>${t.spiele}</td><td>${t.differenz > 0 ? "+" : "−"}${Math.abs(t.differenz)}</td><td>${t.punkte}</td></tr>`,
  );
  const tabelle = plaetze.length
    ? `<div class="platte">${kapitel("Tabelle")}<table><thead><tr><th>Platz</th><th>Verein</th><th>Sp.</th><th>Diff.</th><th>Pkt.</th></tr></thead><tbody>${plaetze.join("")}</tbody></table></div>`
    : "";
  return `<div class="sport${s.detail ? " im-detail" : ""}"><nav aria-label="Wettbewerbe">${liste.join("")}</nav>
<section class="detail">${knopf("liste", "zurliste", "‹ Sport")}<h3 class="ligakopf">${kuerzel(s.liga)}${l.name}</h3><div class="platte">${kapitel(l.runde)}${spiele.join("")}${termine.join("")}</div>${tabelle}</section></div>`;
}

function meldungHtml(s: Stand, m: Meldung, schluessel: string, erste: boolean) {
  const mehr = m.text
    ? falte(s, schluessel, "Zusammenfassung") + kasten(s, schluessel, m.text)
    : "";
  return `<div class="meldung${erste ? " erste" : ""}"><b>${m.titel}</b><small>${m.neu ? "<em>Neu</em> · " : ""}${m.wann}</small>${mehr}</div>`;
}

function kiNews(s: Stand): string {
  const absender = NEWS.map(
    (a, i) =>
      `<section class="platte${i ? "" : " breit"}">${kapitel(a.absender, "", a.farbe)}${a.meldungen.map((m, j) => meldungHtml(s, m, `${i}-${j}`, !j)).join("")}</section>`,
  );
  return `<h3 class="titel2">KI-News</h3><div class="absender">${absender.join("")}</div>`;
}

const ANSICHT: Record<Bereich, (s: Stand) => string> = {
  heute,
  sport,
  "ki-news": kiNews,
};

/** Der Inhalt von `.tagdemo`: Kopf mit den Bereichen, darunter der offene Bereich. */
export function dashboardHtml(s: Stand): string {
  const zusatz: Record<Bereich, string> = {
    heute: "",
    sport: laeuft(s)
      ? '<i class="punkt2"></i><span class="nur-vorlesen">, live</span>'
      : "",
    "ki-news": `<i class="zahl2">${neueMeldungen}</i><span class="nur-vorlesen"> neu</span>`,
  };
  const reiter = (Object.keys(BEREICHE) as Bereich[]).map((b) =>
    knopf(
      `bereich:${b}`,
      "",
      BEREICHE[b] + zusatz[b],
      b === s.bereich ? ' aria-current="page"' : "",
    ),
  );
  return `<header><div><small>Beispieltag</small><b>Freitag</b></div><nav aria-label="Bereiche">${reiter.join("")}</nav><span class="akt">Beispieldaten</span></header><div class="inhalt2" tabindex="-1">${ANSICHT[s.bereich](s)}</div>`;
}
