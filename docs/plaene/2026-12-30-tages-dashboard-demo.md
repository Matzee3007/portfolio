---
titel: "Plan: Demo des Tages-Dashboards"
status: abgeschlossen
erstellt: 2026-12-30
tags: [plan, desktop, demo]
---

# Plan: Demo des Tages-Dashboards

**Ziel:** Besucher starten mit „Demo starten“ eine bedienbare Nachbildung des Tages-Dashboards in einem Fenster, am Handy
bildschirmfüllend, immer sichtbar als Demo mit erfundenen Beispieldaten gekennzeichnet.

**Vorgehen:** Die Demo ist ein zweites Programm (`start-tages-dashboard`) neben Quiz-Poker, aber ohne iframe: Sie ist Teil der
Seite. Beispieldaten und reine Logik (Zustand, Klicks, HTML) liegen in eigenen Dateien ohne DOM. Eine kleine Datei verbindet
sie mit dem Fenster. Startknöpfe, Menü und Terminal zeigen neue Programme schon von selbst, weil sie `PROGRAMME` lesen.

**Technik:** TypeScript, CSS mit Container-Abfragen (Regeln, die sich nach der Breite des Fensters richten), Vitest, Playwright.
Keine neue Abhängigkeit.

**Anforderung:** [[projects/portfolio/docs/adr/0012-desktop-statt-stadt|ADR 0012]] („Private Projekte gibt es nur als Demo“),
Mock `docs/mocks/2026-12-27-desktop-programme.html` (im Folgenden „der Mock“, Suchworte `dashboardDemo`, `LIGEN`, `.tagdemo`).

**Nicht in diesem Plan:** Was das echte Dashboard nach dem Mock bekommen hat: Gelesen-Markierung (dessen ADR 0017) und Pokal-Kacheln
mit Turnierbaum (dessen ADR 0018). Am echten Dashboard ändert sich nichts.

## Feste Vorgaben

- Texte, Beispieldaten, Farben und Maße kommen aus dem Mock. Abweichungen stehen in den Aufgaben.
- Der Hinweis lautet genau: „Demo mit Beispieldaten. Vereine, Ergebnisse und Meldungen sind erfunden.“ Er steht in `.progleiste`,
  also außerhalb des scrollenden Bereichs.
- Kein echter Verein, kein echtes Medium, keine Adresse des echten Dashboards. Die Demo stellt keine Netzanfrage.
- `live` bleibt beim Tages-Dashboard `null`.
- Knöpfe der Demo tragen `data-demo`. `data-reiter`, `data-auf` und `data-station` wertet schon `desktop.ts` aus.
- Alle neuen CSS-Regeln stehen in `dashboard.css` und beginnen mit `.tagdemo` (Ausnahme: `.progleiste .demo` in `desktop.css`).
- Handy: Schaltflächen mindestens 44 px hoch.
- Vor jedem Commit: `bash checks.sh`.

## Prüf-Schwerpunkte

1. **Das Tor in Minute 72 fällt, während jemand unten liest oder einen Knopf angewählt hat:** Scrollstand, Fokus und aufgeklappte
   Texte bleiben (Aufgabe 2).
2. **Wechsel in eine andere Ansicht mit der Tastatur:** Der Fokus bleibt in der Demo und fällt nicht auf die Seite zurück
   (Aufgabe 2).
3. **Schmales Fenster und Handy, Reiter „Sport“:** Zuerst die Liste der Wettbewerbe, nach dem Antippen die Einzelansicht, „‹ Sport“
   führt zurück. Nichts ragt seitlich heraus (Aufgabe 3).
4. **„Zurück“ am Handy, nachdem in der Demo mehrere Ansichten offen waren:** Ein Schritt schließt die Demo, das Projektfenster ist
   wieder da (Aufgabe 3).
5. **Fenster schließen und neu starten:** Die Demo beginnt von vorn, der alte Zeitgeber läuft nicht weiter (Aufgabe 2).

Unsichtbare Anforderungen:

- **Keine Verbindung zum echten Dashboard:** Der Test zählt alle Anfragen beim Durchklicken, keine geht an einen fremden Host
  (Aufgabe 2).
- **Die Kennzeichnung bleibt sichtbar**, auch ganz nach unten gescrollt und bei 390 px Breite (Aufgabe 2, 3).

## Fremde Dienste

Keine. Die Demo läuft ganz im Browser.

## Dateien

| Datei | Änderung |
|---|---|
| `src/desktop/dashboard-daten.ts` (neu) | erfundene Vereine, Wettbewerbe und Meldungen aus dem Mock |
| `src/desktop/dashboard.ts` (neu, mit Test) | reine Logik: Stand der Demo, Klicks, Spielminute, HTML |
| `src/desktop/dashboard-fenster.ts` (neu) | verbindet die Demo mit ihrem Fenster: Klicks, Takt, Fokus, Scrollstand |
| `src/desktop/dashboard.css` (neu), `index.html` | Gestaltung der Demo, eingebunden wie `matbot.css` |
| `src/desktop/programme.ts` (mit Test) | zweite Art von Programm ohne iframe |
| `src/desktop/desktop.ts`, `desktop.css` | Demo starten, Hinweis in der Leiste |
| `src/desktop/{inhalte,menues,terminal,apps,symbole}.test.ts`, `src/seite.test.ts` | Erwartungen um die Demo ergänzen |
| `browser/demo.browser.ts` (neu), `browser/handy.browser.ts` | Prüfungen im echten Browser |

## Aufgaben

### Aufgabe 1: Stand, Klicks und HTML der Demo

**Dateien:** Neu `src/desktop/dashboard-daten.ts`, `src/desktop/dashboard.ts`, `src/desktop/dashboard.test.ts`.

**Liefert:**

```ts
export type Bereich = "heute" | "sport" | "ki-news";
// LigaId ("muster" | "pokal" | "rennen") kommt aus dashboard-daten.ts
export type Stand = {
  bereich: Bereich;
  liga: LigaId;
  /** Schmales Fenster: Einzelansicht statt Liste der Wettbewerbe. */
  detail: boolean;
  /** Aufgeklappte Berichte, Torschützen und Zusammenfassungen. */
  offen: ReadonlySet<string>;
  minute: number;
};
export const ANFANG: Stand; // heute, muster, false, leer, 61
export function klick(s: Stand, demo: string): Stand; // Wert von data-demo
export function naechsteMinute(s: Stand): Stand;      // bleibt bei 90 stehen
export function brauchtNeuesBild(minute: number): boolean; // nur 72 und 90
export function dashboardHtml(s: Stand): string;      // Inhalt von .tagdemo
```

Werte von `data-demo`: `bereich:<Bereich>`, `liga:<LigaId>` (öffnet „Sport“ mit Einzelansicht), `liste` (zurück zur Liste),
`meldung:<Absender>-<Nr>` (öffnet „KI-News“ mit aufgeklappter Meldung), `falte:<Schlüssel>` (auf- und zuklappen).

- [x] **Schritt 1: Fehlschlagende Tests schreiben**

```ts
const nach = (minute: number, s = ANFANG): Stand => ({ ...s, minute });
const sport = klick(ANFANG, "liga:muster");

it("öffnet einen Wettbewerb und führt zurück zur Liste", () => {
  const s = klick(ANFANG, "liga:pokal");
  expect(s).toMatchObject({ bereich: "sport", liga: "pokal", detail: true });
  expect(klick(s, "liste").detail).toBe(false);
});

it("klappt auf und wieder zu, ohne den alten Stand zu ändern", () => {
  const auf = klick(sport, "falte:muster-1-bericht");
  expect(dashboardHtml(auf)).toContain("Beispielbericht: Probe 04 ging früh in Führung");
  expect(klick(auf, "falte:muster-1-bericht").offen.size).toBe(0);
  expect(sport.offen.size).toBe(0);
});

it("öffnet eine Meldung aus „Heute“ aufgeklappt", () => {
  const s = klick(ANFANG, "meldung:0-0");
  expect(s.bereich).toBe("ki-news");
  expect(dashboardHtml(s)).toContain("Beispieltext: Hier stehen in der echten App");
});

it("lässt in Minute 72 das 2:1 fallen und pfeift bei 90 ab", () => {
  expect(dashboardHtml(nach(71))).toContain("1:1");
  expect(dashboardHtml(nach(72))).toContain("2:1");
  expect(dashboardHtml(nach(89))).toContain("live");
  expect(dashboardHtml(nach(90))).not.toContain("live");
  expect(naechsteMinute(nach(90)).minute).toBe(90);
  expect([61, 71, 72, 73, 89, 90].filter(brauchtNeuesBild)).toEqual([72, 90]);
});

it("nennt weder echte Adressen noch Knöpfe, die der Desktop auswertet", () => {
  for (const b of ["heute", "sport", "ki-news"]) {
    const html = dashboardHtml(klick(ANFANG, `bereich:${b}`));
    expect(html).not.toMatch(/https?:|data-(auf|reiter|station|tu)=/);
    expect(html).not.toMatch(/<button(?! type="button")/);
  }
});
```

  Dazu „zählt die neuen Meldungen“: Die Zahl am Reiter und in „Heute“ ist die Anzahl der Meldungen mit `neu` in den Daten (4),
  nicht fest eingetragen.

- [x] **Schritt 2:** `npx vitest run src/desktop/dashboard.test.ts` → FAIL, Datei `dashboard.ts` fehlt
- [x] **Schritt 3:** `dashboard-daten.ts` mit `VEREINE`, `LIGEN` und `NEWS` aus dem Mock, Partien und Meldungen als Objekte mit benannten
  Feldern statt Listen
- [x] **Schritt 4:** `dashboard.ts` umsetzen. Das Ergebnis der laufenden Partie folgt allein aus `minute`. Abweichung vom Mock: In
  Knöpfen stehen `<span>` statt `<h3>` (Überschriften in Knöpfen sind ungültiges HTML), und der Knopf der laufenden Partie hat kein
  `aria-label`, damit Screenreader auch Spielstand und Minute vorlesen
- [x] **Schritt 5:** `npm test` → PASS
- [x] **Schritt 6:** `bash checks.sh`, dann Commit „Add logic for dashboard demo“

### Aufgabe 2: Demo im Fenster starten

**Dateien:** Neu `src/desktop/dashboard-fenster.ts`, `src/desktop/dashboard.css`, `browser/demo.browser.ts`. Ändern `programme.ts`,
`desktop.ts` (`zeichne`), `desktop.css`, `index.html` und die Tests aus der Tabelle „Dateien“.

**Nutzt:** alles aus Aufgabe 1. **Liefert:**

```ts
// programme.ts
export type ProgrammId = "start-quiz-poker" | "start-tages-dashboard";
type Basis = { id: ProgrammId; projekt: Projekt["id"]; name: string; knopf: string; w: number; h: number };
/** Eine fremde Seite im iframe. */
export type WebProgramm = Basis & { art: "web"; ab: number; breite: number };
/** Eine Nachbildung mit Beispieldaten, Teil dieser Seite. */
export type DemoProgramm = Basis & { art: "demo" };
export type Programm = WebProgramm | DemoProgramm;

// dashboard-fenster.ts
export function dashboardStarten(fenster: HTMLElement): void;
```

`skalierung` und `programmStarten` nehmen nur noch `WebProgramm`. Werte der Demo: Name „Dashboard-Demo“, Knopf „Demo starten“,
`w` 1040, `h` 660. In `PROGRAMME` steht sie nach Quiz-Poker.

- [x] **Schritt 1: Fehlschlagende Tests in Vitest schreiben**

  - `programme.test.ts`: „gibt es nur für Projekte mit Live-Adresse“ gilt nur noch für `art: "web"`. Neu: `programmHtml` der Demo
    enthält den genauen Hinweis aus „Feste Vorgaben“, aber kein `<iframe` und kein `http`.
  - `inhalte.test.ts`: `start-tages-dashboard` steht in beiden Listen von `geoeffnet` direkt nach `tages-dashboard`. Genau zwei
    Startknöpfe, der neue mit `aria-label="Tages-Dashboard: Demo starten"`. „verspricht nichts“ prüft nur noch `/Mat-Bot/`.
  - `menues.test.ts`: „Ablage“ beginnt beim Tages-Dashboard mit „Demo starten“, danach „Code auf GitHub“.
  - `terminal.test.ts`: `start` → „Starten lässt sich: quiz-poker, tages-dashboard“, `start tages` öffnet `start-tages-dashboard`.
  - `apps.test.ts`, `symbole.test.ts`: Name, Größe und Symbol der Demo.
  - `seite.test.ts`: „lädt nichts von fremden Servern“ prüft auch `dashboard.css`.

- [x] **Schritt 2: Fehlschlagende Browser-Tests schreiben** (`demo.browser.ts`, nur PC, Zeit über `page.clock`)

  - „startet vom Projektfenster und von der Karte“: Dialog „Dashboard-Demo“ mit Hinweis und Partie „FC Musterstadt“.
  - „fragt keinen fremden Server“: alle drei Bereiche, eine Partie und eine Meldung öffnen → jede Anfrage geht an den Host der
    Seite.
  - „behält beim Tor Scrollstand, Fokus und Aufgeklapptes“: In „Sport“ Bericht aufklappen, nach unten scrollen, 33 s vorstellen
    → „2 – 1“, `scrollTop` unverändert, Fokus auf demselben Knopf, Bericht offen.
  - „hält den Fokus beim Wechsel der Ansicht“: Mit Tab und Enter „Alles im Reiter Sport“ und eine Meldung öffnen → `activeElement`
    liegt in `.tagdemo`.
  - „zeigt den Hinweis auch nach dem Scrollen“: `.tagdemo` ans Ende scrollen → Hinweis im sichtbaren Bereich des Fensters.
  - „beginnt nach dem Schließen von vorn“: 33 s vorstellen, schließen, neu starten → „1:1“ und Minute 61.

- [x] **Schritt 3:** `npm test` und `npx playwright test demo --project=pc` → FAIL, der Knopf „Demo starten“ fehlt
- [x] **Schritt 4:** `programme.ts` und `desktop.ts` umsetzen: `zeichne` ruft je nach `art` `programmStarten` oder `dashboardStarten` auf
- [x] **Schritt 5:** `dashboardStarten`: Ein Klick auf `[data-demo]` zeichnet neu. Alle 3 Sekunden vergeht eine Spielminute, auch
  minimiert. Neu gezeichnet wird nur, wenn `brauchtNeuesBild` gilt, sonst nur der Text in `[data-minute]`. Bei 90 oder
  geschlossenem Fenster endet der Takt. Fokus: derselbe Knopf über seinen Wert von `data-demo`. Gibt es ihn nicht mehr, der
  Inhaltsbereich (`tabindex="-1"`). Beim Wechsel der Ansicht beginnt sie oben
- [x] **Schritt 6:** `dashboard.css` aus dem Mock übertragen, Schrift „Geist“ wie im Desktop, `.progleiste .demo` in `desktop.css`
- [x] **Schritt 7:** `npm test` und `npx playwright test demo --project=pc --project=pc-safari` → PASS
- [x] **Schritt 8:** Screenshots bei 1280 px von „Heute“, „Sport“ und „KI-News“ mit dem Mock vergleichen
- [x] **Schritt 9:** `bash checks.sh`, dann Commit „Run dashboard demo in a window“

### Aufgabe 3: Handy

**Dateien:** Ändern `browser/handy.browser.ts`, `dashboard.css`, bei Bedarf `desktop.ts` (`zu`).

- [x] **Schritt 1: Tests schreiben**

  - „die Demo passt aufs Handy“: Demo starten, in „Heute“, „Sport“, einem Wettbewerb und „KI-News“ → `ragtHeraus` ist leer, alle
    Knöpfe sind mindestens 44 px hoch, der Hinweis ist ganz lesbar (`scrollWidth` ist nicht größer als `clientWidth`).
  - „Sport zeigt erst die Liste, dann den Wettbewerb“: Reiter „Sport“ → drei Wettbewerbe, keine Tabelle. „Musterliga“ → Tabelle,
    keine Liste. „‹ Sport“ → wieder die Liste.
  - „Zurück schließt die Demo in einem Schritt“: Drei Ansichten öffnen, „Zurück“ → Projektfenster „Tages-Dashboard“ sichtbar, Adresse
    unverändert. Dasselbe mit `page.goBack()`.

- [x] **Schritt 2:** `npx playwright test handy --project=handy` → mindestens die Prüfung auf 44 px FAIL: Im Mock sind mehrere Knöpfe
  niedriger (Reiter 42 px)
- [x] **Schritt 3:** Höhen in `dashboard.css` am Handy (`.handy .tagdemo`) auf mindestens 44 px setzen.
  Abweichung vom Mock: Lange Vereinsnamen werden getrennt, bei 360 px sprengten sie die Spalte
- [x] **Schritt 4:** `npx playwright test handy --project=handy` → PASS. Screenshots bei 390 px ansehen
- [x] **Schritt 5:** `bash checks.sh`, dann Commit „Fit dashboard demo to phones“

### Aufgabe 4: Abnahme, Doku und Livegang

- [x] **Schritt 1:** `CLAUDE.md`: neue Dateien in die Repo-Struktur, „bisher Quiz-Poker“ anpassen. ADR 0012, „Konsequenzen“: festhalten, auf
  welchem Stand des echten Dashboards die Demo beruht und was ihr fehlt (dessen ADR 0017 und 0018)
- [x] **Schritt 2:** Agent `plan-pruefer`, PR, `/code-review low`, Funde mit dem Entwickler durchgehen
- [x] **Schritt 3 (Entwickler):** Demo lokal ansehen und freigeben
- [x] **Schritt 4:** Merge, `npm run deploy`, `npm run matbot:index` (ADR 0012 ist Teil des Suchindex), Demo auf der Live-Seite starten
