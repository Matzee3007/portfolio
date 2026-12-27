---
titel: "Plan: Quiz-Poker als Programm im Fenster"
status: aktiv
erstellt: 2026-12-27
tags: [plan, desktop, iframe]
---

# Plan: Quiz-Poker als Programm im Fenster

**Ziel:** Besucher starten Quiz-Poker mit einem Klick auf „Starten“ direkt in einem Fenster des Desktops, am Handy
bildschirmfüllend.

**Vorgehen:** Ein Programm ist eine weitere App mit eigener Kennung (`start-quiz-poker`) und nutzt die vorhandene
Fensterlogik. Reine Logik (Angaben, HTML, Verkleinerung) liegt in `programme.ts`, `desktop.ts` verbindet sie mit dem DOM.
Alle Startknöpfe nutzen das vorhandene `data-auf`.

**Technik:** iframe mit `sandbox`, `ResizeObserver`, Vitest, Playwright. Keine neue Abhängigkeit.

**Anforderung:** [[projects/portfolio/docs/adr/0012-desktop-statt-stadt|ADR 0012]] („Projekte laufen als Programme im
Fenster“), Mock `docs/mocks/2026-12-27-desktop-programme.html` (im Folgenden „der Mock“, Suchwort `PROG`).

**Versuch (2026-12-27, Playwright mit Chromium und WebKit als iPhone 13):** trägt, mit zwei Folgen.

- Laden, `localStorage`, `confirm()` und das Öffnen im iframe gehen, unter `workers.dev` und unter fremder Domain.
- Cookies mit `SameSite=Lax` gehen nur, solange beide Seiten unter `matzee3007.workers.dev` liegen. Mit eigener Domain
  klappt die Anmeldung im Fenster also nicht mehr. Spielen ohne Konto ist davon nicht betroffen.
- Quiz-Poker legt Schritte in den Browser-Verlauf, die nach dem Schließen bleiben. Der Weg aus dem Mock (iframe entfernen,
  dann zurück) verließ in WebKit die ganze Seite. Bleibt der iframe bis zum `popstate` stehen, klappt es in beiden.
- Eine ganze Frage im Fenster gespielt am 2026-12-27 (Aufgabe 5): Einsatz, Antwort und Auflösung gehen, auch in WebKit als
  iPhone 13. Ein echtes iPhone fehlt noch.

**Nicht in diesem Plan:** Die Demo des Tages-Dashboards kommt danach als eigener Plan. Musik-Bingo wird nicht eingebettet
(ADR 0012, „Offen“). An Quiz-Poker selbst ändert sich nichts.

## Entschieden am 2026-12-27

- **Anmeldung:** Klappt sie mit eigener Domain im Fenster nicht mehr, bleibt das so. Ausweg ist „In neuem Tab öffnen“.
- **Neuladen am Handy:** Ein offenes Programm lädt danach ohne neuen Klick, denn der Besucher hat es selbst gestartet.
- **Zurück am Handy:** Die Geste geht erst im Spiel zurück und schließt es danach, der Knopf „Zurück“ schließt sofort.

## Feste Vorgaben

- Aussehen, Texte und Maße kommen aus dem Mock, ohne `demo`, `tagdemo` und Mat-Bot.
- Der iframe entsteht erst nach dem Klick auf „Starten“ (Prinzip 5).
- iframe genau mit `sandbox="allow-scripts allow-same-origin allow-forms allow-modals allow-popups"`,
  `allow="clipboard-write"`, `referrerpolicy="no-referrer"`.
- Die Adresse kommt aus `live` in `src/projekte.ts`, nirgends ein zweites Mal.
- Automatische Tests rufen nie das echte Quiz-Poker auf, sondern eine Ersatzseite über `page.route`.
- Handy: Schaltflächen mindestens 44 px hoch.
- Vor jedem Commit: `bash checks.sh`.

## Prüf-Schwerpunkte

1. **Zurück am Handy, nachdem im Spiel mehrere Seiten geöffnet wurden:** Der Zurück-Knopf der App schließt das Programm,
   der Besucher bleibt auf der Seite (Aufgabe 3).
2. **Fenster ziehen oder in der Größe ändern, während die Maus über das Spiel gerät:** Das Fenster folgt weiter
   (Aufgabe 2).
3. **Minimieren, zurückholen, anderes Fenster nach vorn:** Das Spiel läuft weiter und lädt nicht neu (Aufgabe 2).
4. **Fenster zwischen 701 und 1099 px breit:** Quiz-Poker ist verkleinert ganz zu sehen, nicht abgeschnitten (Aufgabe 1, 2).
5. **Quiz-Poker lädt langsam oder gar nicht:** Nach 12 Sekunden steht dort der Hinweis auf „In neuem Tab öffnen“
   (Aufgabe 2).

Unsichtbare Anforderung:

- **Vor dem Klick geht keine Anfrage an Quiz-Poker**, auch nicht beim Öffnen des Projektfensters. Der Test zählt alle
  Netzanfragen (Aufgabe 2).

## Fremde Dienste

| Dienst | Timeout | Bei Ausfall | Grenze des Tarifs | Wiederholung | Bedingungen |
|---|---|---|---|---|---|
| Quiz-Poker (eigene App auf Cloudflare Workers) | 12 s bis zum Hinweis | Hinweis und „In neuem Tab öffnen“, der übrige Desktop läuft weiter | Tageslimit des Cloudflare-Kontos, dann zeigt der iframe eine Fehlerseite | Fenster schließen und neu starten ist sicher | eigene App, sendet weder `X-Frame-Options` noch `frame-ancestors` (geprüft am 2026-12-27) |

## Dateien

| Datei | Änderung |
|---|---|
| `src/desktop/programme.ts` (neu, mit Test) | Angaben zu Programmen, HTML des Fensters, Verkleinerung |
| `src/desktop/programm-fenster.ts` (neu) | verbindet ein geöffnetes Programmfenster: Laden, Hinweis, Größe |
| `src/desktop/apps.ts`, `symbole.ts` | Kennung, Name, Größe und Symbol der Programme |
| `src/desktop/inhalte.ts`, `menues.ts`, `terminal.ts` | Startknöpfe, Menüeintrag, Befehl `start` |
| `src/desktop/desktop.ts`, `desktop.css` | Einbinden, Ziehen, Zurück am Handy, Gestaltung |
| `browser/programme.browser.ts` (neu), `browser/handy.browser.ts` | Prüfungen im echten Browser |

## Aufgaben

### Aufgabe 1: Angaben, HTML und Verkleinerung

**Dateien:** Neu `src/desktop/programme.ts`, `src/desktop/programme.test.ts`. Ändern `apps.ts`, `symbole.ts`, `inhalte.ts`.

**Liefert:**

```ts
export type ProgrammId = "start-quiz-poker";
export type Programm = { id: ProgrammId; projekt: Projekt["id"]; name: string; knopf: string; w: number; h: number; ab: number; breite: number };
export const PROGRAMME: readonly Programm[];
export function programmVon(projekt: string | null): Programm | undefined; // über die Projekt-Kennung
export function programm(id: string): Programm | undefined;               // über die Kennung des Programms
export function programmHtml(g: Programm): string;
export function skalierung(g: Programm, buehne: Mass): { w: number; h: number; k: number };
```

`AppId` umfasst zusätzlich `ProgrammId`. Werte: Name „Quiz-Poker läuft“, Knopf „Starten“, `w` 1040, `h` 660, `ab` 701,
`breite` 1100.

- [x] **Schritt 1: Fehlschlagende Tests schreiben**

```ts
const g = programm("start-quiz-poker")!;

it("verkleinert nur zwischen 701 und 1099 px", () => {
  expect(skalierung(g, { w: 390, h: 600 })).toEqual({ w: 390, h: 600, k: 1 });
  expect(skalierung(g, { w: 700, h: 600 }).k).toBe(1);
  expect(skalierung(g, { w: 880, h: 600 })).toEqual({ w: 1100, h: 750, k: 0.8 });
  expect(skalierung(g, { w: 1100, h: 600 }).k).toBe(1);
});

it("bettet die Live-Adresse mit engen Rechten ein", () => {
  const html = programmHtml(g);
  const { live } = projekte.find((p) => p.id === "quiz-poker")!;
  expect(html).toContain(`<iframe title="Quiz-Poker" src="${live}"`);
  expect(html).toContain('sandbox="allow-scripts allow-same-origin allow-forms allow-modals allow-popups"');
  expect(html).toContain('referrerpolicy="no-referrer"');
  expect(html).toMatch(/target="_blank" rel="noopener">In neuem Tab öffnen/);
});

it("gibt es nur für Projekte mit Live-Adresse, nicht für Musik-Bingo", () => {
  for (const p of PROGRAMME) expect(projekte.find((x) => x.id === p.projekt)!.live).not.toBeNull();
  expect(programmVon("musik-app")).toBeUndefined();
});
```

Dazu in `apps.test.ts`: `app("start-quiz-poker")` liefert Name und Größe von oben.

- [x] **Schritt 2:** `npx vitest run src/desktop/programme.test.ts` → FAIL, Datei `programme.ts` fehlt
- [x] **Schritt 3:** `programme.ts` umsetzen. HTML aus `webProgramm` im Mock: Leiste mit Host und Link, Bühne mit iframe, darüber
  `.laden` mit `role="status"` und „Quiz-Poker wird geladen …“
- [x] **Schritt 4:** `symbole.ts`: `symbol("start-quiz-poker")` zeigt das Projektsymbol mit dem kleinen Startzeichen des Mocks,
  neues `STARTZEICHEN` für Knöpfe (im Mock `SPIEL`). `inhaltHtml` gibt für Programme `programmHtml` zurück
- [x] **Schritt 5:** `npm test` → PASS
- [x] **Schritt 6:** `bash checks.sh`, dann Commit „Add program data for embedded apps“

### Aufgabe 2: Programmfenster am PC

**Dateien:** Neu `src/desktop/programm-fenster.ts`, `browser/programme.browser.ts`. Ändern `desktop.ts` (`ziehe`, `zeichne`),
`desktop.css`, `inhalte.ts` (`ueberblick`).

**Nutzt:** alles aus Aufgabe 1. **Liefert:** `programmStarten(el: HTMLElement, g: Programm): void`, aufgerufen in `zeichne`,
nachdem das neue Fenster in der Fläche liegt.

- [x] **Schritt 1: Fehlschlagende Browser-Tests schreiben.** `beforeEach` beantwortet `https://quiz-poker.matzee3007.workers.dev/**`
  mit einer Ersatzseite, die ein Eingabefeld enthält, und zählt die Anfragen.

  - „lädt erst nach dem Klick auf Starten“: Projektfenster öffnen → 0 Anfragen. „Starten“ → Dialog „Quiz-Poker läuft“,
    Ersatzseite sichtbar, `.laden` verborgen.
  - „läuft nach Minimieren und Fensterwechsel weiter“: Text ins Feld tippen, minimieren, zurückholen, anderes Fenster nach
    vorn und zurück → Text steht noch da, genau 1 Anfrage.
  - „lässt sich über dem Spiel ziehen“: Titelleiste mit einem einzigen Mausschritt 200 px nach unten → das Fenster ist um
    200 px verschoben (± 1 px).
  - „zeigt Quiz-Poker verkleinert ganz“: Bühne unter 1100 px → im iframe ist `innerWidth` 1100, und seine
    `getBoundingClientRect().width` ist gleich der Breite der Bühne (± 1 px).
  - „hilft weiter, wenn nichts lädt“: Route ohne Antwort, `page.clock` um 12 s vorstellen → „Das dauert länger als sonst. Über
    „In neuem Tab öffnen“ geht es auch ohne Fenster.“

- [x] **Schritt 2:** `npx playwright test programme --project=pc` → FAIL, der Knopf „Starten“ fehlt
- [x] **Schritt 3:** `ueberblick`: Projekte mit Programm bekommen `<button class="haupt" data-auf="start-…">` mit Startzeichen und
  „Starten“. Der Live-Link heißt dort „In neuem Tab öffnen“ mit Klasse `zweit`
- [x] **Schritt 4:** `programmStarten`: Bei `load` Klasse `da` auf `.buehne`, Hinweis nach 12 000 ms, `ResizeObserver` wendet
  `skalierung` an. Wird das Fenster entfernt, enden Zeitgeber und Beobachter
- [x] **Schritt 5:** `ziehe` setzt schon beim Drücken der Taste die Klasse `haelt` auf `body` und entfernt sie beim Loslassen. CSS aus dem
  Mock: `.haelt iframe` und `iframe` in hinteren Fenstern mit `pointer-events: none`
- [x] **Schritt 6:** `npx playwright test programme --project=pc --project=pc-safari` → PASS
- [x] **Schritt 7:** `bash checks.sh`, dann Commit „Run Quiz-Poker in a window“

### Aufgabe 3: Zurück am Handy

**Dateien:** Ändern `desktop.ts` (`zu`), `browser/handy.browser.ts`.

- [x] **Schritt 1: Fehlschlagende Tests schreiben.** Die Ersatzseite ruft beim Laden zweimal `history.pushState` auf.
  Vor dem Desktop wird eine andere Seite besucht, damit ein Schritt zu viel auffällt.

  - „der Zurück-Knopf schließt ein Programm mit eigenen Schritten im Verlauf“: Projekt öffnen, „Starten“, „Zurück“ → Programm zu,
    Projektfenster sichtbar, Adresse unverändert. Noch einmal „Zurück“ → Startbildschirm.
  - „die Zurück-Geste geht erst im Spiel zurück, dann schließt sie es“: dreimal `page.goBack()` → Projektfenster
    sichtbar, Adresse unverändert.

- [x] **Schritt 2:** `npx playwright test handy` → erster Test FAIL, das Programm bleibt offen
- [x] **Schritt 3:** `zu(id)` geht bei Programmen am Handy schrittweise zurück: `history.back()`, bis zu 400 ms auf `popstate` warten,
  wiederholen, solange das Fenster offen ist, höchstens 30-mal. Der iframe bleibt bis dahin im DOM (siehe „Versuch“).
  Weitere Aufrufe während des Rückwegs bewirken nichts
- [x] **Schritt 4:** `npx playwright test handy` → PASS, auch „Schaltflächen sind mindestens 44 px hoch“
- [x] **Schritt 5:** `bash checks.sh`, dann Commit „Close embedded apps with the back button“

**Nachtrag (2026-12-27, nach `plan-pruefer`):** `zu(id)` nutzt zuerst `navigation.back()`. Es überspringt die Schritte des iframes in
einem Sprung (Versuch: höchstens 4 ms, keine Rückfrage aus dem Quiz-Editor). Der Weg aus Schritt 3 gilt nur noch in Browsern
ohne Navigation API.

### Aufgabe 4: Überall startbar

**Dateien:** Ändern `inhalte.ts` (`karte`), `menues.ts` (`projektLinks`), `terminal.ts`, `desktop.css` und ihre Tests.

- [x] **Schritt 1: Fehlschlagende Tests schreiben**

  - `inhalte.test.ts`: Die Karte von Quiz-Poker enthält einen zweiten Knopf `data-auf="start-quiz-poker"` mit
    `aria-label="Quiz-Poker: Starten"`, die Karte von Musik-Bingo keinen. „verspricht nichts, was es noch nicht gibt“
    prüft nur noch `/Mat-Bot|Demo/`, die erwarteten Listen von `geoeffnet` bekommen den neuen Knopf dazu.
  - `menues.test.ts`: „Ablage“ beginnt bei Quiz-Poker mit „Starten“, danach „In neuem Tab öffnen“ und „Code auf GitHub“.
    Bei Musik-Bingo bleibt „Live ausprobieren“.
  - `terminal.test.ts`:

```ts
expect(fuehreAus("start quiz").aktion).toEqual({ art: "oeffne", app: "start-quiz-poker" });
expect(fuehreAus("start musik-bingo").text).toBe("Musik-Bingo läuft nicht im Desktop.");
expect(fuehreAus("start").text).toBe("Starten lässt sich: quiz-poker");
```

  `help` nennt `start <projekt>` nach `lernweg <projekt>`, und `start` fällt aus der Liste unbekannter Befehle.

- [x] **Schritt 2:** `npm test` → FAIL in diesen drei Dateien
- [x] **Schritt 3:** Umsetzen. Karte und Startknopf liegen nebeneinander in `.karte` (kein Knopf im Knopf), Gestaltung `.karte`, `.startplatz`,
  `.startknopf` aus dem Mock. Regeln wie `.gross-klein .projekt:nth-child(…)` auf `.karte` umstellen
- [x] **Schritt 4:** `npm test` → PASS. Screenshots von „Willkommen“, „Projekte“ und Handy-Start (1280 und 390 px) mit dem Mock vergleichen
- [x] **Schritt 5:** `bash checks.sh`, dann Commit „Add start buttons for Quiz-Poker“

### Aufgabe 5: Abnahme, Doku und Livegang

- [x] **Schritt 1:** Lokal gegen das echte Quiz-Poker: Beispiel-Quiz im Fenster starten und eine Frage spielen
- [x] **Schritt 2:** ADR 0012, „Konsequenzen“: „vermutlich nicht (noch nicht geprüft)“ durch das Ergebnis des Versuchs ersetzen.
  `CLAUDE.md`: neue Dateien in die Repo-Struktur
- [x] **Schritt 3:** Agent `plan-pruefer`, PR, `/code-review low`, Funde mit dem Entwickler durchgehen
- [x] **Schritt 4 (Entwickler):** Ansehen und freigeben, dann Merge und `npm run deploy`
- [ ] **Schritt 5 (Entwickler):** Am echten iPhone in Safari: Quiz-Poker starten, im Spiel weitertippen, mit „Zurück“ schließen → der
  Desktop ist noch da
