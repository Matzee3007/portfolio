---
titel: "Plan: Stadt B6 in src/"
status: abgeschlossen
erstellt: 2026-12-23
tags: [plan, grafik, stadt, abspieler]
---

# Plan: Stadt B6 in `src/`

**Ziel:** Die Seite zeigt statt der Phaser-Insel den vorgerenderten Flug B6 mit Tafeln, Fun-Fact-Banner und
Kontakt-Leinwand als Overlay. Darunter steht die Textliste, und Phaser ist entfernt.

**Vorgehen:** Die Logik des freigegebenen Mocks `docs/mocks/2026-12-21-flug-b6.html` wird in reine TypeScript-Module
zerlegt und mit Vitest abgesichert: Fahrtsteuerung als Zustandsmaschine, Tempo, Overlay-Matrix, Bildausschnitt und
HTML der Tafeln. Eine dünne Schicht `abspieler.ts` führt deren Befehle an den beiden `<video>`-Elementen aus. Die
Daten des Flugs schreibt ein Python-Skript aus den Render-Ausgaben nach `src/flug/flug.json`, Videos und Haltbilder
nach `public/flug/`.

**Technik:** TypeScript 6, Vite 8, Vitest, `requestVideoFrameCallback`, `IntersectionObserver`, CSS `matrix3d`,
ffmpeg und Python für den Export, Cloudflare Workers Static Assets.

**Anforderung:** [[projects/portfolio/docs/Projektvision|Projektvision]], Phase 3, Schritt „Grafik“ (Abschnitt
„Auftritt“ → „Grafik“, offen: Handy-Ansicht, Videogröße und Ladezeit, Umsetzung in `src/` mit Test zum Review-Fund
aus PR #27). Dazu [[projects/portfolio/docs/adr/0007-vorgerenderter-flug-durch-3d-stadt|ADR 0007]] bis
[[projects/portfolio/docs/adr/0010-werkzeuge-ordner|ADR 0010]].

**Versuch:** Trägt Cloudflare Workers Static Assets die Videos? Eine Wegwerf-Version mit `public/flug/vor.mp4`
(1600 px, etwa 22 MB) per `npx wrangler versions upload` als Vorschau hochladen, ohne die Live-Seite zu ändern.
Dann prüfen:
1. Wird der Upload angenommen? Laut Annahme in ADR 0007 gilt eine Grenze von 25 MiB je Datei, zusätzlich in der
   Cloudflare-Doku nachlesen.
2. Antwortet die Vorschau-Adresse auf `curl -sI -H 'Range: bytes=0-99'` mit `206`? Ohne Range-Anfragen kann der
   Browser nicht springen, Safari spielt dann gar nicht ab.
3. Was sagen die Nutzungsbedingungen von Cloudflare zum Ausliefern von Videos über Workers?

Ergebnis (2026-12-24): **trägt mit Blob, nicht direkt.** Die Grenze ist 25 MiB je Datei, die Videos haben 21,4 und
14,6 MiB. Range-Anfragen beantwortet Static Assets mit `200` und der ganzen Datei, Chromium springt deshalb in
`<video src>` nicht. Ganz per `fetch` geladen und als Blob abgespielt, springen Chromium und WebKit genau. Die
Bedingungen der Developer Platform erlauben das Hosten. Entscheidung des Entwicklers: Blob im Browser
([[projects/portfolio/docs/adr/0011-videos-als-blob-laden|ADR 0011]]).

## Feste Vorgaben

- Reine Logik ohne DOM in eigenen Dateien unter `src/flug/`, jeweils mit `*.test.ts` daneben (Architekturprinzip 6).
- Statische Seite: kein Worker-Code, kein Abruf von fremden Servern, kein Tracking (Prinzipien 2 und 5).
- Texte nur als HTML-Overlay, nie im Video. Fun-Fact-Banner zeigen Vereinsfarben als Streifen, keine Logos
  (ADR 0009).
- Eine Quelle für Projektangaben: `src/projekte.ts`. Tafel, Banner und Textliste lesen daraus.
- Werte aus dem Mock übernehmen: 60 Bilder pro Sekunde, Bild 1600 × 900, `VM = 8` (Videobilder je Quellbild),
  Tempo 2 als Standard, Anfahren bei 0,5, Mindesttempo 0,3, Überblendung 350 ms, Überblendung statt Fahrt ab 4 Halten
  Abstand (während einer Fahrt ab 5), 1280er-Video bei `innerWidth < 900` oder `pointer: coarse`.
- Bremsweg `BREMS = max(24, B · 20)` Bilder, Tempo beim Bremsen `max(0,3, B · √(Rest / BREMS))`. So rechnet auch
  `werkzeuge/abspieler/sim.py`.
- Gestaltung (Farben, Leiste, Tafeln, Liniennetz, Durchsage, Ladeanzeige) aus dem CSS des Mocks, ohne Mock-Kopf,
  ohne `?mess`, `?shot`, `?tempo`, `?strecke` und `?v`.
- Videos ganz per `fetch` laden und als Blob abspielen (`URL.createObjectURL`), nicht direkt als `<video src>`
  (ADR 0011).
- Videos gehören nicht ins Repo (`.gitignore`: `public/flug/*.mp4`). Sie entstehen mit
  `werkzeuge/abspieler/export_flug.sh`. `npm run deploy` läuft nur auf diesem Rechner.
- Prüfbefehl vor jedem Commit: `bash checks.sh`.

## Prüf-Schwerpunkte

1. **Weiter Sprung:** Ein Klick auf „Sport“ im Liniennetz, während das Tor zu sehen ist, blendet über das Haltbild
   des Halts davor und fährt nur den letzten Abschnitt. Am Ende steht die Tafel von Sport-Fantasy (Aufgabe 2, Test
   `weiter Sprung überblendet und fährt nur den letzten Abschnitt`).
2. **Umkehr:** Wer während der Fahrt zurückscrollt, sieht das Video rückwärts laufen und am Ende die Tafel des
   Halts, an dem es steht (Aufgabe 2, Test `Ziel hinter der Fahrt kehrt um`).
3. **Videos fehlen oder laden noch:** Die Seite ist sofort bedienbar. Bis die Videos bereit sind, wechselt jeder Halt
   per Überblendung der Haltbilder. Schlägt das Laden fehl, bleibt es dabei (Aufgabe 2, Test
   `ohne bereite Videos nur Überblendung`, Aufgabe 5, Fehlerfall `error`).
4. **Weniger Bewegung:** Bei `prefers-reduced-motion: reduce` fährt nichts, jeder Halt kommt per Überblendung
   (Aufgabe 2, Test `reduzierte Bewegung blendet immer`).
5. **Handy 390 px:** Das Haus bleibt in der Bildmitte, Tafel, Fun-Fact-Banner und Kontakt-Leinwand liegen nicht
   übereinander (Aufgabe 3, Test zum Ausschnitt, Aufgabe 8, Abnahme durch den Entwickler).
- **Unsichtbar, kein Datenversand:** Die Seite lädt nichts von fremden Servern, Links nach außen sind nur `<a href>`
  (Aufgabe 5, Test `lädt nichts von fremden Servern`).
- **Fremder Dienst, Dateigrenze:** Eine Datei in `public/flug/` über der Grenze von Cloudflare lässt den Deploy
  scheitern. Ein Test meldet das vorher (Aufgabe 1, Test `keine Datei in public/flug über 25 MiB`).

## Fremde Dienste

| Dienst | Timeout | Bei Ausfall | Grenze des Tarifs | Wiederholung | Bedingungen |
|---|---|---|---|---|---|
| Cloudflare Workers Static Assets | – | Seite nicht erreichbar, bei Abbruch eines Video-Downloads bleibt die Überblendung | 25 MiB je Datei, 20.000 Dateien. Darüber scheitert der Upload. Keine Range-Anfragen (ADR 0011) | Deploy lässt sich gefahrlos wiederholen. Ein abgebrochener Download startet beim nächsten Laden neu | erlaubt: Die Developer Platform darf Inhalte hosten |

## Dateien

| Datei | Zuständig für |
|---|---|
| Neu: `werkzeuge/abspieler/export_flug.py` | liest `werkzeuge/stadt/ausgabe/flug_b6/` (`fahrt.json`, `ecken_*.json`) und schreibt `src/flug/flug.json` |
| Neu: `werkzeuge/abspieler/export_flug.sh` | ruft `export_flug.py` auf, baut die vier Videos nach `public/flug/` (Aufruf wie `videos.sh`) und kopiert die Haltbilder nach `public/flug/halt/` |
| Neu: `src/flug/flug.json` | Daten des Flugs: Halte, Bildausschnitt je Quellbild, Ecken der Overlay-Flächen |
| Neu: `src/flug/daten.ts` | Typen und typisierter Zugriff auf `flug.json` |
| Neu: `src/flug/steuerung.ts` | Zustandsmaschine der Fahrt: Ziel, Fahrt, Bremsen, Halt, Überblendung, Umkehr |
| Neu: `src/flug/tempo.ts` | Tempo je Videobild: Anfahren, Bremsen, schneller bei mehreren Halten |
| Neu: `src/flug/overlay.ts` | `matrix3d` aus vier Ecken, Deckkraft rund um den Halt |
| Neu: `src/flug/ausschnitt.ts` | `object-position` auf schmalen Schirmen, damit das Haus in der Mitte bleibt |
| Neu: `src/flug/stadt-html.ts` | HTML von Tafeln, Fun-Fact-Bannern, Kontakt-Leinwand, Liniennetz und Leiste |
| Neu: `src/flug/abspieler.ts` | DOM und Videos: führt die Befehle der Steuerung aus, meldet Videobilder zurück |
| Neu: `src/stadt.css` | Gestaltung aus dem Mock B6 |
| Ändern: `src/main.ts`, `index.html` | Stadt statt Phaser, Textliste unter dem Flug |
| Ändern: `src/projekte.ts` | Feld `insel` wird `viertel`, neues Feld `funFact` |
| Ändern: `src/textliste.ts` | Namensnennung des Grafikpakets entfällt |
| Entfernen | `src/szenen/`, `ansicht.ts`, `begruessung.ts`, `bewegung.ts`, `buch.ts`, `massstab.ts`, `naehe.ts`, `welt.ts` mit Tests, `karten.test.ts`, `public/insel/`, `public/haus/` außer `bilder/`, `public/schriften/jersey-10.woff`, Abhängigkeit `phaser` |

### Aufgabe 1: Daten des Flugs exportieren

**Dateien:**
- Neu: `werkzeuge/abspieler/export_flug.py`, `werkzeuge/abspieler/export_flug.sh`, `src/flug/flug.json`,
  `src/flug/daten.ts`
- Test: `src/flug/daten.test.ts`
- Ändern: `.gitignore` (`public/flug/*.mp4`)

**Schnittstellen:**
- Liefert:
  - `type HaltId = Projekt["id"] | "intro" | "kontakt" | "totale"`
  - `type Halt = { id: HaltId; k: number }` (`k` = Videobild ab 0)
  - `type Flaeche = { k0: number; halt: number; w: number; e: (number[] | 0)[] }` (wie `UE` im Mock)
  - `const FLUG: { n: number; vm: number; halte: Halt[]; fokus: number[]; flaechen: Record<string, Flaeche> }`
  - Videos `public/flug/{vor,rueck,vor-1280,rueck-1280}.mp4`, Haltbilder `public/flug/halt/<id>.webp`

- [x] **Schritt 1: Fehlschlagende Tests schreiben**

```ts
it("hält am Tor, an allen Projekten in Flugreihenfolge, am Kontakt und an der Totale", () => {
  expect(FLUG.halte.map((h) => h.id)).toEqual([
    "intro", "quiz-poker", "musik-app", "karten-app", "launcher",
    "tages-dashboard", "claude-ecosystem", "sport-fantasy", "football-sim-27", "kontakt", "totale",
  ]);
});
it("hat für jedes Projekt ein Projekt in projekte.ts", () => {
  for (const h of FLUG.halte.filter((h) => !["intro", "kontakt", "totale"].includes(h.id)))
    expect(projekte.map((p) => p.id)).toContain(h.id);
});
it("Halte liegen aufsteigend im Video", () => {
  const k = FLUG.halte.map((h) => h.k);
  expect(k).toEqual([...k].sort((a, b) => a - b));
  expect(k.at(-1)).toBe(FLUG.n - 1);
});
it("hat eine Fläche je Projekt und die Kontakt-Leinwand", () => {
  expect(Object.keys(FLUG.flaechen).sort()).toEqual(
    ["kontakt", ...projekte.map((p) => `banner_${p.id}`)].sort(),
  );
});
it("keine Datei in public/flug über 25 MiB", () => { /* fs.statSync je Datei, Ordner darf fehlen */ });
```

- [x] **Schritt 2: Tests laufen lassen, sie müssen fehlschlagen**

`npx vitest run src/flug/daten.test.ts`, erwartet: FAIL, weil `./daten` fehlt.

- [x] **Schritt 3: `export_flug.py`, `export_flug.sh` und `daten.ts`**

`export_flug.py` übernimmt die Berechnung von `halte` (`k = (frame - 1) · vm`), `fokus` und `flaechen`
(Fenster 200 Bilder, Kontakt 260) aus `build_b6.py`. Die Grenze des Versuchs geht in den Test ein.
`export_flug.sh` ruft `python3 -I export_flug.py` auf, baut die Videos mit den ffmpeg-Optionen aus `videos.sh` und
kopiert die Haltbilder aus `docs/mocks/2026-12-21-flug-b6/` unter dem Namen des Halts (`f_0029.webp` →
`halt/quiz-poker.webp`, Zuordnung über `frame` in `fahrt.json`).

- [x] **Schritt 4: Export laufen lassen, Tests müssen bestehen**

`zsh werkzeuge/abspieler/export_flug.sh && npx vitest run src/flug/daten.test.ts`, erwartet: PASS, vier Videos und
11 Haltbilder in `public/flug/`.

- [x] **Schritt 5: Prüfen und committen**

```bash
bash checks.sh
git add .gitignore werkzeuge/abspieler/export_flug.* src/flug/flug.json src/flug/daten.ts src/flug/daten.test.ts public/flug/halt
git commit -m "Export flight data for the city"
```

Erledigt am 2026-12-24. `flug.json` hat 88 KB (gzip 34 KB). Nachtrag aus Aufgabe 2: Die Rückwärts-Videos
hatten 1995 statt 1993 Bilder (zwei doppelte am Anfang, wie im Mock, ffmpeg `concat` mit gerundeten Dauern) und lagen
dadurch 2 Bilder neben der Rechnung. `export_flug.sh` baut sie jetzt aus einer umgekehrt nummerierten Bildfolge
(Symlinks) und bricht ab, wenn ein Video nicht genau `n` Bilder hat.

### Aufgabe 2: Fahrtsteuerung mit Tempo

**Dateien:**
- Neu: `src/flug/steuerung.ts`, `src/flug/tempo.ts`
- Test: `src/flug/steuerung.test.ts`, `src/flug/tempo.test.ts`

**Schnittstellen:**
- Nutzt: `Halt` aus Aufgabe 1
- Liefert:
  - `type Befehl =`
    `| { art: "fahren"; richtung: 1 | -1; ab: number; tempo: number }` (Video stellen, abspielen)
    `| { art: "tempo"; tempo: number }`
    `| { art: "anhalten"; k: number }` (pausieren und genau auf Bild `k` stellen)
    `| { art: "blenden"; halt: number }` (Haltbild des Halts `halt` überblenden)
    `| { art: "tafel"; halt: number | null }`
    `| { art: "durchsage"; halt: number }`
  - `class Steuerung { constructor(halte: Halt[], o: { tempo: number; reduziert: boolean }) }` mit
    `videosBereit(): void`, `ziel(i: number): Befehl[]`, `bild(k: number): Befehl[]` (je angezeigtem Videobild),
    `angehalten(k: number): Befehl[]` (nach `anhalten`), `geblendet(): Befehl[]` (Überblendung fertig),
    Getter `hier: number | null` (Halt, an dem die Fahrt steht, sonst `null`)
  - `function naechstesTempo(z: { rate: number; schnell: boolean }, a: { k: number; richtung: 1 | -1; zielK: number; vorZielK: number; halteVoraus: number; grund: number }): { rate: number; tempo: number; schnell: boolean }`

- [x] **Schritt 1: Fehlschlagender Test zum Review-Fund aus PR #27 (zuerst)**

```ts
it("neues Ziel im letzten Bild vor einem Halt: fährt weiter, keine Tafel des falschen Hauses", () => {
  const s = bereit();                       // Steuerung mit Videos bereit, steht am Tor
  s.ziel(1);                                // fährt zu Quiz-Poker
  fahreBis(s, H[1].k - 1);                  // bild() bis ein Bild vor dem Halt, liefert { art: "anhalten", k: H[1].k }
  s.ziel(2);                                // Musik-Bingo, genau jetzt
  const b = s.angehalten(H[1].k);
  expect(b).not.toContainEqual({ art: "tafel", halt: 2 });
  expect(b).toContainEqual(expect.objectContaining({ art: "fahren", richtung: 1, ab: H[1].k }));
  fahreBis(s, H[2].k - 1);
  expect(s.angehalten(H[2].k)).toContainEqual({ art: "tafel", halt: 2 });
});
```

- [x] **Schritt 2: Test laufen lassen, er muss fehlschlagen**

`npx vitest run src/flug/steuerung.test.ts`, erwartet: FAIL, weil `./steuerung` fehlt.

- [x] **Schritt 3: `Steuerung` in `src/flug/steuerung.ts`**

Zustände `steht`, `faehrt`, `haelt` (Anhalten bestellt), `blendet`. Ein neues Ziel in `haelt` oder `blendet` wird
nur gemerkt. Danach entscheidet `angehalten`/`geblendet`: Ist das Ziel erreicht, kommt die
Tafel genau des Halts, an dem das Bild steht, sonst geht es weiter.

- [x] **Schritt 4: Weitere Tests, je erst rot, dann grün**

- `Ziel am aktuellen Halt zeigt nur die Tafel`
- `Nachbarhalt fährt mit Tempo 0,5 an und meldet die Durchsage gut 1 s vor Ankunft`
- `weiter Sprung überblendet und fährt nur den letzten Abschnitt` (Tor → Sport-Fantasy: `blenden` Halt 6, dann `fahren` ab `H[6].k`)
- `Ziel hinter der Fahrt kehrt um` (während `faehrt` vorwärts: `anhalten`, danach `fahren` mit `richtung: -1`, Tafel des Halts am Ende)
- `ohne bereite Videos nur Überblendung` (ohne `videosBereit()`: nie `fahren`)
- `reduzierte Bewegung blendet immer` (`reduziert: true`, auch nach `videosBereit()`: nie `fahren`)
- `Tafel verschwindet beim Losfahren` (`{ art: "tafel", halt: null }` vor `fahren`)
- `tempo.test.ts`: `bremst vor dem Ziel auf mindestens 0,3`, `wird nie schneller als 4`, `fährt bei 3 und mehr Halten voraus schneller als das Grundtempo`

- [x] **Schritt 5: Tests laufen lassen, sie müssen bestehen**

`npx vitest run src/flug/`, erwartet: PASS.

- [x] **Schritt 6: Prüfen und committen**

```bash
bash checks.sh
git add src/flug/steuerung.* src/flug/tempo.*
git commit -m "Add flight control state machine with tests"
```

Erledigt am 2026-12-24. Abweichungen: Ein Zustand `startet` ist nicht nötig, weil `fahren` das Stellen des Videos
mit enthält und ein Ziel währenddessen wie in `faehrt` behandelt wird. Neu sind `zeitImVideo` und `bildBeiZeit` in
`steuerung.ts` (Umrechnung Bild ↔ Sekunde je Richtung) und der Test `fährt bis 3 Halte weit, ab 4 Halten wird
übergeblendet`, weil die Gegenprobe zeigte, dass der Test zum weiten Sprung die Schwelle nicht prüft.

### Aufgabe 3: Overlay und Bildausschnitt

**Dateien:**
- Neu: `src/flug/overlay.ts`, `src/flug/ausschnitt.ts`
- Test: `src/flug/overlay.test.ts`, `src/flug/ausschnitt.test.ts`

**Schnittstellen:**
- Nutzt: `Flaeche`, `FLUG.fokus` aus Aufgabe 1
- Liefert:
  - `function quadMatrix(w: number, h: number, q: [Punkt, Punkt, Punkt, Punkt]): string` mit `type Punkt = [number, number]`, Ecken in der Reihenfolge lo, ro, ru, lu
  - `function flaecheZeigen(f: Flaeche, k: number, bild: Bildlage): { transform: string; deckkraft: number } | null`, wobei `null` heißt, dass die Fläche fehlt oder unsichtbar ist
  - `type Bildlage = { versatzX: number; versatzY: number; massstab: number }`
  - `function bildlage(schirmB: number, schirmH: number, fokus: readonly number[], vm: number, k: number): { objectPosition: string; lage: Bildlage }`

- [x] **Schritt 1: Fehlschlagende Tests schreiben**

```ts
it("Rechteck auf sich selbst ergibt die Einheitsmatrix", () => {
  expect(quadMatrix(200, 400, [[0, 0], [200, 0], [200, 400], [0, 400]]))
    .toBe("matrix3d(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1)");
});
it("spiegelverkehrte Fläche wird links und rechts getauscht", () => { /* e mit ru links von lu: transform wie ungespiegelt */ });
it("Deckkraft 1 am Halt, 0 außerhalb des Fensters, 0 ohne Ecken", () => { /* k = halt, k = halt ± w, e[j] = 0 */ });
it("breiter Schirm: Bild mittig", () => {
  expect(bildlage(1600, 900, FLUG.fokus, 8, 0).objectPosition).toBe("50% 50%");
});
it("Handy 390 × 844: Fokus des Halts liegt in der Bildschirmmitte", () => {
  /* für jeden Halt: versatzX + fokus · 1600 · massstab ≈ 195 (± 1 px), außer am Bildrand begrenzt */
});
```

- [x] **Schritt 2: Tests laufen lassen, sie müssen fehlschlagen**

`npx vitest run src/flug/overlay.test.ts src/flug/ausschnitt.test.ts`, erwartet: FAIL, weil die Module fehlen.

- [x] **Schritt 3: `quadMatrix`, `flaecheZeigen`, `bildlage`**

Rechnung wie `quadMatrix`, `ueberZeige` und `setzePos` im Mock. Deckkraft `clamp(1 - (|k - halt| - 0,35·w) / (0,6·w), 0, 1)`.

- [x] **Schritt 4: Tests laufen lassen, sie müssen bestehen**

`npx vitest run src/flug/`, erwartet: PASS.

- [x] **Schritt 5: Prüfen und committen**

```bash
bash checks.sh
git add src/flug/overlay.* src/flug/ausschnitt.*
git commit -m "Add overlay matrix and narrow-screen framing"
```

Erledigt am 2026-12-24. Abweichungen: `flaecheZeigen(f, k, groesse, bild)` braucht zusätzlich die Größe des
HTML-Elements (`{ w, h }`) für die Matrix. `Bildlage` steht in `overlay.ts`, `ausschnitt.ts` nutzt sie. `quadMatrix`
rundet auf 9 statt 6 Stellen (wie im Mock), weil die Perspektivwerte sonst eine Ecke 0,08 px verschieben. Der
Prozentwert des Ausschnitts hat 2 statt 1 Nachkommastelle, damit das Haus am Handy auf 0,5 px genau in der Mitte
steht. Neu: Test `geht nicht über den Bildrand hinaus`, weil kein Halt des Flugs am Rand liegt.

### Aufgabe 4: Projektdaten und HTML der Stadt

**Dateien:**
- Ändern: `src/projekte.ts` (Feld `insel: ThemenInsel` → `viertel: Viertel`, neues Feld `funFact`), `src/projekte.test.ts`
- Neu: `src/flug/stadt-html.ts`
- Test: `src/flug/stadt-html.test.ts`

**Schnittstellen:**
- Nutzt: `FLUG.halte` aus Aufgabe 1, `PROFIL`, `KONTAKT`, `maskiert`, `link`, `repoLink`
- Liefert:
  - in `projekte.ts`: `type Viertel = "spieleabend" | "ki-news" | "sport"`, `const VIERTEL_NAME: Record<Viertel, string>` („Spieleabend“, „KI & News“, „Sport“), `funFact: { text: string; farben: string[] } | null`
  - `function tafelHtml(p: Projekt, nr: number, anzahl: number): string` (Kopf „01 / 08 · Spieleabend · Fertig/In Arbeit“, Name, `kurzinfo`, `problemUndLoesung`, Stack, Links, Link „Mehr in der Liste“ auf `#liste-<id>`)
  - `function introHtml(profil: Profil, anzahl: number): string`, `function kontaktTafelHtml(): string`, `function totaleHtml(anzahl: number): string`
  - `function bannerHtml(p: Projekt): string` und `function leinwandHtml(): string` (Kontakt-Leinwand mit echten Angaben aus `KONTAKT`)
  - `function leisteHtml(halte: readonly Halt[], projekte: readonly Projekt[]): string` (Name, Kapitel je Viertel, Link „Projektliste“, Liniennetz)

- [x] **Schritt 0: Entscheidung festhalten**

Entschieden am 2026-12-24: `claude-ecosystem` bekommt keine Marke „in Arbeit“ (`inArbeit: false` bleibt). Es ist
das erste Vorzeigeprojekt und täglich im Einsatz. In der Projektvision (Abschnitt „Auftritt“, Vorzeigeprojekte)
festhalten.

- [x] **Schritt 1: Fehlschlagende Tests schreiben**

```ts
it("Tafel zeigt Nummer, Viertel und Marke", () => {
  const html = tafelHtml(projekt("karten-app"), 3, 8);
  expect(html).toContain("03");
  expect(html).toContain("Spieleabend");
  expect(html).toContain("In Arbeit");
  expect(html).toContain('href="#liste-karten-app"');
});
it("maskiert Text", () => { /* Projekt mit name "<b>" → "&lt;b&gt;" */ });
it("Banner ohne Fun Fact zeigt den Platzhalter", () => { /* funFact null → class="platzhalter" */ });
it("Banner mit Vereinsfarben zeigt Streifen, kein Bild", () => { /* sport-fantasy: 5 × <i style="background:…">, kein <img */ });
it("Kontakt-Leinwand und Tafel haben die echte Adresse", () => {
  expect(leinwandHtml()).toContain(`mailto:${KONTAKT.email}`);
  expect(kontaktTafelHtml()).toContain(KONTAKT.github);
});
it("Liniennetz hat einen Punkt je Halt, Kapitel springen zum ersten Haus des Viertels", () => { /* 11 <li>, data-ziel quiz-poker, tages-dashboard, sport-fantasy */ });
```

- [x] **Schritt 2: Tests laufen lassen, sie müssen fehlschlagen**

`npx vitest run src/flug/stadt-html.test.ts`, erwartet: FAIL, weil `./stadt-html` fehlt.

- [x] **Schritt 3: `projekte.ts` umstellen, `stadt-html.ts` schreiben**

Fun Facts aus `build_b6.py` (`FUNFACT`) übernehmen, die übrigen vier bleiben `null`, bis der Entwickler sie
liefert. Aufbau und Klassen der Tafeln wie im Mock.

- [x] **Schritt 4: Tests laufen lassen, sie müssen bestehen**

`npm test`, erwartet: PASS. Tests, die noch `insel` nutzen, kommen mit Aufgabe 6 weg, bis dahin auf `viertel`
umstellen.

- [x] **Schritt 5: Prüfen und committen**

```bash
bash checks.sh
git add src/projekte.* src/flug/stadt-html.* src/welt.ts src/*.test.ts
git commit -m "Add city boards, banners and fun facts"
```

Erledigt am 2026-12-24. Abweichungen: Neu ist `haltText(id, projekte): { name, unter }` für Liniennetz, „Nächster
Halt“ und Durchsage (im Mock die Tabelle `UXN`). Die Tafeln haben Daten-Attribute `data-stop`, das Liniennetz
`data-halt`, die Kapitel `data-ziel` mit der Halt-ID statt der Kapitelmarken `ch-*`. Gegenüber dem Mock: Kopf der
Kontakt-Tafel „Letzter Halt“ statt „Ende der Wasserachse“, Platzhalter „Hier steht bald ein Fun Fact.“, die Zahl der
Projekte in Ziffern („8 Projekte“). Die Tafeln zeigen die vollen Texte aus `projekte.ts`, nicht die gekürzten des Mocks.

### Aufgabe 5: Abspieler und Seite

**Dateien:**
- Neu: `src/flug/abspieler.ts`, `src/stadt.css`
- Ändern: `src/main.ts`, `index.html`, `src/seite.test.ts`

**Schnittstellen:**
- Nutzt: alles aus den Aufgaben 1 bis 4
- Liefert: `function stadtStarten(wurzel: HTMLElement): void`

- [x] **Schritt 1: Fehlschlagende Tests schreiben (`seite.test.ts`)**

```ts
it("lädt nichts von fremden Servern", () => {
  expect(html).not.toMatch(/<(script|link|img|video|source)[^>]+(src|href)="https?:/);
  expect(css).not.toMatch(/url\(["']?https?:/);
});
it("hat zwei stumme Videos und die Textliste als Ausweg", () => {
  expect(html).toMatch(/<video[^>]*muted[^>]*playsinline/);
  expect(html).toContain('id="liste"');
});
```

- [x] **Schritt 2: Tests laufen lassen, sie müssen fehlschlagen**

`npx vitest run src/seite.test.ts`, erwartet: FAIL (noch kein `<video>`).

- [x] **Schritt 3: `abspieler.ts`, `stadt.css`, `main.ts`, `index.html`**

`abspieler.ts` lädt beide Videos per `fetch` mit Fortschritt und spielt sie als Blob ab (ADR 0011). Es übersetzt die Befehle: `fahren` → `stelle` + `play()` + `requestVideoFrameCallback` → `bild(k)`,
`anhalten` → `pause()` + genaues Stellen → `angehalten(k)`, `blenden` → Haltbild laden, 350 ms überblenden →
`geblendet()`. Wie im Mock: ein `IntersectionObserver` auf den Abschnitten `.halt` ruft `ziel(i)` auf, Klicks im
Liniennetz scrollen zum Abschnitt, `resize` stellt Ausschnitt und Overlay neu. Ladeanzeige, bis beide Videos
`readyState 4` haben, dann `videosBereit()`. Schlägt `fetch` fehl oder meldet ein Video `error`, bleibt die Überblendung, und die Ladeanzeige
sagt „Flug nur als Bilder“. `main.ts` rendert Leiste, Tafeln und Banner, startet `stadtStarten` und hängt die
Textliste als `<section id="liste">` unter den Flug. Ohne JavaScript (`html:not(.js)`) bleibt nur die Liste sichtbar.
`index.html` enthält nur noch Grundgerüst und Schriften, das Insel-CSS geht.

- [x] **Schritt 4: Tests und Sichtprüfung**

`bash checks.sh` grün, dann `npm run dev` und im Browser bei 1440 px und 390 px: Scrollen fährt von Halt zu Halt,
Klick auf „Sport“ springt, zurückscrollen fährt rückwärts, Fun-Fact-Banner folgen der Perspektive, „Projektliste“
springt zur Liste. In der Konsole stehen keine Fehler. Bildschirmfotos dem Entwickler zeigen.

- [x] **Schritt 5: Committen**

```bash
git add src/flug/abspieler.ts src/stadt.css src/main.ts index.html src/seite.test.ts
git commit -m "Play the city flight instead of the island"
```

Erledigt am 2026-12-24. Abweichungen: Die Textliste setzt `src/liste-vorab.ts` schon beim Bauen in `index.html` ein
(neue `vite.config.ts` mit `transformIndexHtml`), sonst wäre sie ohne JavaScript leer. Ohne JavaScript ist die Bühne
ganz ausgeblendet. `stadt.css` wird per `<link>` in `index.html` geladen, nicht aus `main.ts`, damit die Liste auch
ohne Skript gestaltet ist. `seite.test.ts` liest `stadt.css` direkt von der Festplatte, weil Vitest CSS-Importe als
leeren Text liefert (auch mit `?raw`), und prüft dazu die eigenen Schriften und die vorab eingesetzte Liste. Die
Schriften Geist und Geist Mono liegen als `public/schriften/*.woff2` vor (OFL, Hinweis in `OFL.txt`). `Steuerung` hat
den Getter `zielHalt` für „Nächster Halt“. `#liste` rastet ein (`scroll-snap-align`), sonst zieht das Einrasten zum
letzten Halt zurück. Sichtprüfung per Playwright (Chromium) bei 1440 und 390 px, keine Konsolenfehler. Vite 8 warnt,
dass die Konfiguration Dateien ohne Endung importiert (künftiger Standard `configLoader: 'native'`), der Build läuft.

### Aufgabe 6: Phaser und Insel entfernen

**Dateien:**
- Entfernen: siehe Tabelle „Dateien“
- Ändern: `package.json`, `package-lock.json` (`npm uninstall phaser`), `src/textliste.ts` und Test
  (Namensnennung des Grafikpakets weg), `CLAUDE.md` (Stack, Repo-Struktur), `docs/Projektvision.md` (Phaser gilt
  nicht mehr „bis zur Umsetzung“), `docs/adr/0004-grafikpaket-ninja-adventure.md` (Nachtrag: nicht mehr im Einsatz). In der Projektvision die
  Parkplatz-Einträge „Laternen, gestreifter Rasen …“, „Am Handy mit der Spielfigur laufen“ und „Gegenstände im
  Hausinneren“ mit „entfällt mit ADR 0007“ streichen (entschieden am 2026-12-24)

- [x] **Schritt 1: Fehlschlagender Test**

```ts
it("Textliste nennt kein Grafikpaket mehr", () => {
  expect(textlisteHtml(projekte, PROFIL)).not.toContain("Ninja Adventure");
});
```

- [x] **Schritt 2: Test laufen lassen, er muss fehlschlagen**

`npx vitest run src/textliste.test.ts`, erwartet: FAIL.

- [x] **Schritt 3: Entfernen und Namensnennung streichen**

`git rm` der Dateien aus der Tabelle, `npm uninstall phaser`.

- [x] **Schritt 4: Prüfen**

`bash checks.sh` grün. `grep -rn 'phaser\|Phaser' src index.html package.json` findet nichts.

- [x] **Schritt 5: Committen**

```bash
git add -A src public package.json package-lock.json CLAUDE.md docs/Projektvision.md docs/adr/0004-grafikpaket-ninja-adventure.md
git commit -m "Remove Phaser island and tile assets"
```

Erledigt am 2026-12-24. Abweichungen: Der alte Test „nennt das Grafikpaket mit Link“ ist durch den neuen ersetzt, der
Reihenfolge-Test prüft nur noch den Kontakt am Ende. Die unbenutzte Regel `#textliste footer` ist mit entfernt.
Zusätzlich angepasst, weil sie Insel, Phaser oder Jersey als aktuell führten: `README.md`, `docs/Grafiken und
Lizenzen.md` (Geist und Geist Mono ergänzt), `docs/tools/Tools Übersicht.md` (Phaser und Tiled unter „Nicht mehr im
Einsatz“), `docs/tools/Tiled.md` (`status: veraltet`), `public/schriften/OFL.txt` (Abschnitt Jersey 10 weg). Schon
vorher unbenutzt und deshalb nur erwähnt: das Feld `hausthema` in `src/projekte.ts`.

### Aufgabe 7: Ladezeit messen

**Dateien:**
- Ändern: `docs/tools/Cloudflare Workers.md` (Grenze je Datei, Range-Anfragen, Ergebnis der Messung)

**Schnittstellen:**
- Nutzt: Build aus Aufgabe 6

- [x] **Schritt 1: Vorschau hochladen**

`npm run build && npx wrangler versions upload`, erwartet: eine Vorschau-Adresse, die Live-Seite bleibt
unverändert.

- [x] **Schritt 2: Messen**

In Chrome mit Netzwerk-Drosselung „Fast 4G“, Breite 390 und 1440: Zeit bis zum ersten Haltbild, Zeit bis „Flug
bereit“, übertragene MB. Erwartet: Das erste Haltbild steht in unter 2 s, die Seite ist sofort per Überblendung
bedienbar.

- [x] **Schritt 3: Festhalten und committen**

Messwerte in die Tool-Notiz. Dauert „Flug bereit“ am Handy länger als 20 s, dem Entwickler vorschlagen, das
1280er-Video mit höherem `-crf` zu verkleinern, und nichts ohne seine Wahl ändern.

```bash
git add "docs/tools/Cloudflare Workers.md"
git commit -m "Document video limits and load time"
```

Erledigt am 2026-12-24. Gemessen mit Playwright und Drosselung per CDP statt in Chrome von Hand, Werte in
`docs/tools/Cloudflare Workers.md`. Das Haltbild stand in 1,1 bis 1,7 s. „Flug bereit“ dauerte am Handy 29 s, deshalb
hat der Entwickler `-crf 24` für die 1280er-Videos gewählt (Ausschnitt mit 20, 23, 24 und 26 verglichen). Danach am
Handy 18,6 s. Am Laptop bleiben es 41 s mit `-crf 20`, bedienbar per Überblendung ab 1,1 s.

### Aufgabe 8: Abnahme und Livegang

- [x] **Schritt 1: Abnahme durch den Entwickler auf der Vorschau-Adresse**

Laptop und Handy (oder Chrome-Entwicklertools mit 390 px). Prüfpunkte: Flug vor und zurück, Sprung über das
Liniennetz, Tafeltexte, Fun-Fact-Banner und Kontakt-Leinwand liegen nicht hinter der Tafel, die Projektliste ist
erreichbar.

- [x] **Schritt 2: Nach seinem Ja live schalten**

`npm run deploy`, danach `/usr/bin/curl -sI 'https://portfolio.matzee3007.workers.dev/flug/vor.mp4'`, erwartet:
`200`, `content-type: video/mp4`.

- [x] **Schritt 3: Doku**

Projektvision: Offen-Liste unter „Grafik“ abhaken (Handy-Ansicht, Videogröße und Ladezeit, Umsetzung in `src/`,
Review-Fund). Plan auf `status: abgeschlossen`.

```bash
git add docs/Projektvision.md docs/plaene/2026-12-23-stadt-in-src.md
git commit -m "Mark city implementation done"
```

Erledigt am 2026-12-24. Abweichung: Bei der Abnahme lag das Fun-Fact-Banner am Handy hinter der Tafel. Der Entwickler
hat entschieden, die Banner am Handy auszublenden (`visibility: hidden` unter 860 px, Test in `seite.test.ts`). Live
seit 2026-12-24, Version `a9363b8c`: `vor.mp4` antwortet mit `200` und `video/mp4`, die Fahrt läuft auf der Live-Seite.
Safari auf einem echten iPhone ist nicht geprüft.

Nachtrag nach dem `plan-pruefer` (2026-12-24):
- Aufgabe 4: Die Kontakt-Leinwand zeigt die E-Mail nur als Text, ohne `mailto:`. Das Overlay nimmt keine Klicks an
  (ADR 0009), die Links stehen auf der Kontakt-Tafel. Der Test prüft deshalb den Text statt `mailto:`.
- Aufgabe 1: Der Test der 25-MiB-Grenze steht in `src/flug/dateien.test.ts`, nicht in `daten.test.ts`, weil er
  Dateien in `public/` liest und nicht `flug.json`.
- Aufgabe 2: „fährt mit Tempo 0,5 an“ prüft nur „kleiner als 1“. Der erste Befehl liegt bei etwa 0,59, weil wie in
  `sim.py` sofort ein Regelschritt läuft.
- Prüf-Schwerpunkt 3 (Laden schlägt fehl): Sichtprüfung statt Test, weil Vitest ohne DOM läuft. Playwright mit
  404 für alle `*.mp4`: Text „Flug nur als Bilder“, Tafeln von Quiz-Poker, Kontakt und Musik-Bingo erscheinen per
  Überblendung, keine Fehler auf der Seite.

Nachtrag nach `/code-review low 32` (2026-12-24), alle fünf Funde behoben:
- `play()` abgelehnt (iPhone im Stromsparmodus): `Steuerung.videosAus()` schaltet auf Überblendung (Test), der
  Abspieler fängt `NotAllowedError` ab.
- Ohne `requestVideoFrameCallback` (ältere Firefox, Safari): Videos werden nicht geladen, nur Überblendung.
- Gleichzeitigkeit beim Laden: Die Steuerung fährt erst, wenn das Video am aktuellen Bild steht, und `fahren` macht
  das Video selbst sichtbar.
- Handy quer: `min-height: 520px` der Bühne entfernt, unter 500 px Höhe ist der Stack der Tafeln ausgeblendet, damit
  die Links sichtbar bleiben.
- Neues Ziel weiter vorn während der Fahrt: Befehl `ziel` stellt „Nächster Halt“ um, die Durchsage kommt für den neuen
  Halt (Test).
Dabei gefunden: Die Seite sprang beim Laden am Laptop zur Liste (auch live), weil `#liste` beim ersten Aufbau der
einzige Einrastpunkt war. Das Einrasten gilt jetzt erst mit der Klasse `rastet`, die der Abspieler nach dem Einsetzen
der Halte setzt (Test). Die Funde 1, 2, 3 und 5 sind per Playwright nachgestellt (abgelehntes `play()`, fehlende
Funktion, Scrollen genau bei „Flug bereit“, 844 × 390 und 667 × 375).
