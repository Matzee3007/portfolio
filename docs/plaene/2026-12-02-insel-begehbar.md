---
titel: "Plan: Insel begehbar (Phase 1, Teil 1)"
status: abgeschlossen
erstellt: 2026-12-02
tags: [plan, phase-1, insel, phaser, tiled]
---

# Plan: Insel begehbar (Phase 1, Teil 1)

**Ziel:** Besucher laufen mit der Spielfigur über die Insel, lesen die Schilder der drei Projekthäuser und finden alle
Angaben in der Textliste. Das Ganze ist online.

**Vorgehen:** Zuerst kommen die Projektdaten und die Textliste. Sie sind der Ausweg für alle, laufen auch am Handy und
gehen sofort online. Danach entsteht die Insel in Tiled, darauf die Spielfigur, die Hinweisleiste und die Schilder.
Reine Logik (Maßstab, Bewegung, Nähe, Ansicht) liegt ohne Phaser in eigenen Dateien und wird mit Vitest getestet,
Phaser-Szene und HTML prüft der Entwickler im Browser. Das Hausinnere ist Teil 2 (eigener Plan). Bis dahin führt eine
Tür zum Abschnitt des Projekts in der Textliste.

**Technik:** Phaser 4 (Tilemap aus Tiled-JSON, Arcade-Physik für Kollisionen), Tiled (Karteneditor), Vite 8, Vitest,
Cloudflare Workers mit Static Assets.

**Anforderung:** [[projects/portfolio/docs/Projektvision|Projektvision]], Roadmap Phase 1 und Abschnitt „Aufbau der
Insel“. Dazu [[projects/portfolio/docs/Glossar|Glossar]], ADR 0002 und 0004, Mocks
`docs/mocks/2026-12-01-insel-schild-hausinneres.html` (Insel Variante A, Schild) und
`docs/mocks/2026-12-01-hausinneres.html` (nur für die Projekttexte).

**Versuch:** Trägt der Weg „Tiled-Karte mit Ninja-Adventure-Kacheln in Phaser 4“? Wegwerf-Code: In Tiled eine Karte mit
5 × 5 Kacheln anlegen, mit `TilesetWater.png` und `TilesetFloor.png` (ist 417 Pixel hoch, kein Vielfaches von 16),
Kachelsätze eingebettet, eine Ebene `hindernisse`, als JSON exportieren. In Phaser mit `pixelArt: true` und dreifachem
Zoom laden, eine Ebene mit Kollision anlegen. Prüfen: Kacheln scharf und an der richtigen Stelle, keine Warnung in der
Konsole, die Kollision greift. Ergebnis (2026-12-02): **trägt.** Karte mit eingebetteten Kachelsätzen lädt, Kacheln
scharf, die Kollision hält die Figur genau an der Wasserkante (x = 20 bei Wasser bis 16 und halber Körperbreite 4).
`TilesetFloor.png` löst die Warnung „Image tile area not tile size multiple“ aus. Die unterste Pixelzeile ist leer,
zugeschnitten auf 352 × 416 ist die Warnung weg. Geprüft mit Chrome ohne Fenster, dort läuft Phaser nur mit
`fps: { forceSetTimeOut: true }`.

## Feste Vorgaben

- Begriffe aus dem Glossar in Code und Texten: Insel, Spielfigur, Haus, Schild, Hausinneres, Textliste, Steg, Park,
  Baustelle, Besucher. Code-Namen auf Deutsch wie bisher (`StartSzene`, `begruessung`).
- Die Insel hat 30 × 17 Kacheln zu 16 Pixeln (480 × 272 Pixel). Vergrößert wird nur ganzzahlig.
- Nur Grafiken aus Ninja Adventure (CC0, ADR 0004). Nur benutzte Dateien kommen nach `public/`, nicht das ganze Paket.
  Jede neue Datei steht in `docs/Grafiken und Lizenzen.md`.
- `TilesetFloor.png` kommt auf 352 × 416 zugeschnitten nach `public/insel/` (leere unterste Pixelzeile, siehe Versuch).
- Spielfigur „Boy“ (`Actor/Character/Boy/SpriteSheet.png`, 64 × 112, 16 × 16 je Bild, Spalten = unten, oben, links,
  rechts, Zeilen 0–3 = Laufbilder).
- Häuser: oben links `musik-app`, oben rechts `tages-dashboard`, unten links `quiz-poker`, unten rechts Baustelle.
- Steuerung: Pfeiltasten und WASD laufen. Leertaste oder Enter klappt das nahe Schild aus und ein, `Esc` schließt es.
- Text im HTML in normaler Schrift (Systemschrift). Die zweite Pixelschrift des Pakets (`font8x8.png`) ist ein Bild
  ohne Schriftdatei und lässt sich im HTML nicht als Schrift nutzen.
- Kein Datenversand an Dritte: Die Seite lädt nichts von fremden Adressen. Links nach außen öffnen in einem neuen Tab
  mit `rel="noopener"`.
- Statische Seite, kein Worker-Code (ADR 0001).
- Prüfbefehl vor jedem Commit: `bash checks.sh` (Exit-Code 0). Commit-Nachrichten Englisch im Imperativ.
- Der Deploy veröffentlicht die Seite. Claude deployt erst, wenn der Entwickler die Projekttexte freigegeben hat.

## Prüf-Schwerpunkte

1. Der Besucher ändert die Fenstergröße → die Insel wird mit dem neuen ganzzahligen Faktor neu vergrößert und bleibt
   in der Mitte, ein offenes Schild bleibt an seinem Schild. Test: `massstab.test.ts` (Zoom und `weltZuBildschirm`).
2. Der Besucher hat zuerst den Knopf „Alle Projekte als Liste“ angeklickt und ist zurückgekehrt, dann drückt er
   Leertaste → das Schild klappt aus, der Knopf wird nicht noch einmal ausgelöst. Prüfung: Aufgabe 6, Schritt im
   Browser (Knopf verliert danach den Fokus).
3. Zwei Pfeiltasten gleichzeitig (schräg laufen) → die Spielfigur ist nicht schneller als geradeaus. Test:
   `bewegung.test.ts`.
4. Die Spielfigur steht zwischen zwei Schildern → nur das nächste reagiert auf die Leertaste. Test: `naehe.test.ts`.
5. Ein Gerät mit Touch öffnet die Seite direkt mit der Adresse `…/#liste` oder ohne → es sieht in beiden Fällen die
   Textliste, nie die Insel. Test: `ansicht.test.ts`.

## Fremde Dienste

| Dienst | Timeout | Bei Ausfall | Grenze des Tarifs | Wiederholung | Bedingungen |
|---|---|---|---|---|---|
| Cloudflare Workers (Static Assets) | – | Seite nicht erreichbar, nichts zu tun außer warten | Aufrufe statischer Dateien laut Cloudflare kostenlos und ohne Limit (angenommen, nicht in dieser Session nachgelesen) | – | erlaubt (Phase 0, ADR 0001) |

## Dateien

| Datei | Aufgabe |
|---|---|
| `src/projekte.ts` | Angaben aller Projekte (eine Quelle für Insel und Textliste) |
| `src/ansicht.ts` | entscheidet zwischen Insel und Textliste |
| `src/textliste.ts` | baut das HTML der Textliste aus den Projekten |
| `src/massstab.ts` | ganzzahliger Zoom und Umrechnung Welt → Bildschirm |
| `src/bewegung.ts` | Richtung und Tempo aus den gedrückten Tasten, Laufanimation |
| `src/naehe.ts` | welches Schild nah genug an der Spielfigur ist |
| `src/szenen/InselSzene.ts` | Phaser-Szene: Karte, Spielfigur, Schilder, Türen |
| `src/main.ts` | wählt die Ansicht, startet das Spiel oder zeigt die Textliste |
| `index.html` | Hinweisleiste, Knopf, Schild-Box, Textliste als HTML |
| `public/insel/insel.tmj` | Karte aus Tiled (JSON) |
| `public/insel/*.png` | benutzte Kachelsätze, Spielfigur, Tastenbilder |
| `docs/tools/Tiled.md` | Tool-Notiz Tiled |
| entfällt: `src/szenen/StartSzene.ts`, `src/begruessung.ts`, `src/begruessung.test.ts` | Platzhalter aus Phase 0, ersetzt durch die Insel |

### Aufgabe 1: Projektdaten

**Dateien:**
- Neu: `src/projekte.ts`
- Test: `src/projekte.test.ts`

**Schnittstellen:**
- Liefert: `type Projekt = { id: "quiz-poker" | "musik-app" | "tages-dashboard"; name: string; hausthema: string;
  kurzinfo: string; wasEsKann: string; stack: string[]; wieMitKi: string; repo: string; live: string | null;
  liveHinweis: string }` und `const projekte: readonly Projekt[]` (Reihenfolge: quiz-poker, musik-app,
  tages-dashboard).

- [x] **Schritt 1: Fehlschlagende Tests schreiben**

```ts
it("enthält die drei öffentlichen Projekte", () => {
  expect(projekte.map((p) => p.id)).toEqual(["quiz-poker", "musik-app", "tages-dashboard"]);
});
it("hat für jedes Projekt alle Texte", () => {
  for (const p of projekte) {
    for (const text of [p.name, p.hausthema, p.kurzinfo, p.wasEsKann, p.wieMitKi, p.liveHinweis]) {
      expect(text.trim()).not.toBe("");
    }
    expect(p.stack.length).toBeGreaterThan(0);
    expect(p.repo).toBe(`https://github.com/Matzee3007/${p.id}`);
  }
});
it("zeigt beim tages-dashboard keine Live-Seite", () => {
  const dashboard = projekte.find((p) => p.id === "tages-dashboard");
  expect(dashboard?.live).toBeNull();
  expect(dashboard?.liveHinweis).toBe("Live-Seite privat (mit Anmeldung)");
});
```

- [x] **Schritt 2: Tests laufen lassen, sie müssen fehlschlagen**

`npx vitest run src/projekte.test.ts`
Erwartet: FAIL, `./projekte` nicht gefunden.

- [x] **Schritt 3: `projekte` in `src/projekte.ts`**

Texte aus dem Mock `docs/mocks/2026-12-01-insel-schild-hausinneres.html` übernehmen (Entwürfe aus den READMEs).
Hausthemen: Spielsalon, Musikhaus, Nachrichtenzentrum. Live-Adressen: `quiz-poker` die aktuelle Adresse, vorher mit
`/usr/bin/curl -sI` prüfen (`quiz-poker.matzee3007.workers.dev` oder `quiz-poker.quiz-poker.workers.dev`),
`musik-app` `https://musik-bingo.vercel.app`.

- [x] **Schritt 4: Tests laufen lassen, sie müssen bestehen**

`npx vitest run src/projekte.test.ts`
Erwartet: PASS

- [x] **Schritt 5: Entwickler gibt die Texte frei**

Claude zeigt alle Texte aus `src/projekte.ts` im Chat. Der Entwickler korrigiert oder gibt frei. Ohne Freigabe kein
Deploy (Aufgabe 3).

- [x] **Schritt 6: Prüfen und committen**

```bash
bash checks.sh
git add src/projekte.ts src/projekte.test.ts
git commit -m "Add project data for the first three houses"
```

### Aufgabe 2: Textliste und Wahl der Ansicht

**Dateien:**
- Neu: `src/ansicht.ts`, `src/textliste.ts`
- Ändern: `src/main.ts`, `index.html`
- Test: `src/ansicht.test.ts`, `src/textliste.test.ts`

**Schnittstellen:**
- Nutzt: `projekte`, `Projekt` aus Aufgabe 1
- Liefert: `ansichtWaehlen(grobZeiger: boolean, hash: string): "insel" | "liste"`,
  `textlisteHtml(projekte: readonly Projekt[]): string`. Jeder Projektabschnitt hat die Anker-ID `liste-<id>`
  (z. B. `#liste-quiz-poker`), Aufgabe 7 springt dorthin.

- [x] **Schritt 1: Fehlschlagende Tests schreiben**

```ts
// ansicht.test.ts
it("zeigt am Laptop die Insel", () => expect(ansichtWaehlen(false, "")).toBe("insel"));
it("zeigt mit #liste die Textliste", () => expect(ansichtWaehlen(false, "#liste")).toBe("liste"));
it("zeigt mit Anker eines Projekts die Textliste", () =>
  expect(ansichtWaehlen(false, "#liste-musik-app")).toBe("liste"));
it("zeigt bei Touch immer die Textliste", () => {
  expect(ansichtWaehlen(true, "")).toBe("liste");
  expect(ansichtWaehlen(true, "#liste")).toBe("liste");
});

// textliste.test.ts
it("hat für jedes Projekt einen Abschnitt mit Anker", () => {
  const html = textlisteHtml(projekte);
  for (const p of projekte) expect(html).toContain(`id="liste-${p.id}"`);
});
it("öffnet Links nach außen in neuem Tab", () => {
  expect(textlisteHtml(projekte)).toContain(
    'href="https://github.com/Matzee3007/quiz-poker" target="_blank" rel="noopener"',
  );
});
it("zeigt den Hinweis statt eines fehlenden Live-Links", () => {
  expect(textlisteHtml(projekte)).toContain("Live-Seite privat (mit Anmeldung)");
});
it("maskiert HTML-Zeichen in Texten", () => {
  const p = { ...projekte[0], kurzinfo: "<b>Tom & Jerry</b>" };
  expect(textlisteHtml([p])).toContain("&lt;b&gt;Tom &amp; Jerry&lt;/b&gt;");
});
it("nennt das Grafikpaket mit Link", () => {
  expect(textlisteHtml(projekte)).toContain("Grafiken: Ninja Adventure von Pixel-Boy und AAA (CC0)");
  expect(textlisteHtml(projekte)).toContain("https://pixel-boy.itch.io/ninja-adventure-asset-pack");
});
```

- [x] **Schritt 2: Tests laufen lassen, sie müssen fehlschlagen**

`npx vitest run src/ansicht.test.ts src/textliste.test.ts`
Erwartet: FAIL, Module nicht gefunden.

- [x] **Schritt 3: `ansichtWaehlen` und `textlisteHtml`**

`ansichtWaehlen`: „liste“, wenn `grobZeiger` oder der Hash mit `#liste` beginnt. `textlisteHtml`: Überschrift
„Alle Projekte“, je Projekt `<section id="liste-<id>">` mit Name, Kurzinfo, Was es kann, Stack, Wie es mit KI
entstand, Links, darunter die Namensnennung. Alle Texte werden maskiert.

- [x] **Schritt 4: Tests laufen lassen, sie müssen bestehen**

`npx vitest run src/ansicht.test.ts src/textliste.test.ts`
Erwartet: PASS

- [x] **Schritt 5: `main.ts` und `index.html`**

`index.html` bekommt `<main id="textliste" hidden>`. `main.ts` ruft
`ansichtWaehlen(matchMedia("(pointer: coarse)").matches, location.hash)` auf. Bei „liste“ füllt es `#textliste`,
blendet `#app` aus und startet Phaser nicht. Ein Link „Zur Insel“ oben in der Liste (nur ohne Touch sichtbar) setzt
den Hash zurück. `hashchange` schaltet um, ohne die Seite neu zu laden.

- [x] **Schritt 6: Im Browser prüfen**

`npm run dev`, dann `/#liste` öffnen: drei Abschnitte, Links gehen in neuem Tab auf. In den Entwicklerwerkzeugen
Touch einschalten (Gerätemodus) und neu laden: Textliste statt Insel.

- [x] **Schritt 7: Prüfen und committen**

```bash
bash checks.sh
git add src/ansicht.ts src/ansicht.test.ts src/textliste.ts src/textliste.test.ts src/main.ts index.html
git commit -m "Add text list as fallback view"
```

### Aufgabe 3: Textliste online

**Dateien:** keine neuen.

- [x] **Schritt 1: Deployen** (erst nach Freigabe der Texte in Aufgabe 1)

```bash
npm run deploy
```

- [x] **Schritt 2: Von außen prüfen**

`/usr/bin/curl -s https://portfolio.matzee3007.workers.dev/ | grep -c 'id="textliste"'` ergibt `1`. Der Entwickler
öffnet die Seite am Handy: Er sieht die Textliste mit drei Projekten.

### Aufgabe 4: Insel in Tiled und Maßstab

**Dateien:**
- Neu: `src/massstab.ts`, `src/szenen/InselSzene.ts`, `public/insel/insel.tmj`, `public/insel/*.png`,
  `docs/tools/Tiled.md`
- Ändern: `src/main.ts`, `docs/tools/Tools Übersicht.md`, `docs/Grafiken und Lizenzen.md`
- Löschen: `src/szenen/StartSzene.ts`, `src/begruessung.ts`, `src/begruessung.test.ts`
- Test: `src/massstab.test.ts`

**Schnittstellen:**
- Liefert: `INSEL_BREITE = 480`, `INSEL_HOEHE = 272`,
  `ganzzahligerZoom(fensterBreite: number, fensterHoehe: number): number`,
  `weltZuBildschirm(welt: { x: number; y: number }, kamera: { scrollX: number; scrollY: number; zoom: number }): { x: number; y: number }`.
- Karte `insel.tmj`: Kachelsätze eingebettet. Kachelebenen `boden`, `weg` (Wege und Bodendetails), `deko`, `hindernisse` (jede Kachel dort blockiert),
  `oben` (über der Spielfigur, z. B. Dächer und Baumkronen). Objektebene `orte` mit Punkten: `steg` (Start der
  Spielfigur), `schild` und `tuer` je mit Eigenschaft `projekt` (Projekt-ID), `schild` mit `projekt = "baustelle"`
  für die Baustelle.

- [x] **Schritt 1: Fehlschlagende Tests schreiben**

```ts
it.each([
  [1440, 900, 3],
  [1280, 720, 2],
  [1920, 1080, 3],
  [800, 400, 1],
  [300, 200, 1],
])("Fenster %i × %i ergibt Zoom %i", (b, h, zoom) => {
  expect(ganzzahligerZoom(b, h)).toBe(zoom);
});
it("rechnet Weltpunkte in Bildschirmpunkte um", () => {
  expect(weltZuBildschirm({ x: 100, y: 50 }, { scrollX: 20, scrollY: 10, zoom: 3 })).toEqual({ x: 240, y: 120 });
});
```

- [x] **Schritt 2: Tests laufen lassen, sie müssen fehlschlagen**

`npx vitest run src/massstab.test.ts`
Erwartet: FAIL, Modul nicht gefunden.

- [x] **Schritt 3: `ganzzahligerZoom` und `weltZuBildschirm` in `src/massstab.ts`**

Zoom = größte ganze Zahl, bei der 480 × 272 ins Fenster passt, mindestens 1.

- [x] **Schritt 4: Tests laufen lassen, sie müssen bestehen**

`npx vitest run src/massstab.test.ts`
Erwartet: PASS

- [x] **Schritt 5: Tiled einrichten** (Entwickler im eigenen Terminal)

```bash
brew install --cask tiled
```

Claude schreibt `docs/tools/Tiled.md` (Zweck, Einrichtung, Export als JSON mit eingebetteten Kachelsätzen) und trägt
Tiled in `docs/tools/Tools Übersicht.md` ein.

- [x] **Schritt 6: Insel zeichnen**

Claude kopiert die benutzten Kachelsätze aus dem Paket nach `public/insel/` und legt `insel.tmj` mit den Ebenen aus
„Schnittstellen“ an. Grundriss nach Mock Variante A: Wasser am Rand, Steg oben Mitte, Weg zum runden Park mit Teich,
Rundweg, drei Häuser mit Dingen zum Hausthema, Baustelle. Der Entwickler öffnet die Karte in Tiled und ändert, was
ihm nicht gefällt. Jede Grafik kommt in `docs/Grafiken und Lizenzen.md`.

- [x] **Schritt 7: `InselSzene` statt `StartSzene`**

`InselSzene` (Schlüssel `"insel"`) lädt Karte und Kachelsätze und legt die Ebenen an. Die Kamera zeigt die ganze Insel
mit `ganzzahligerZoom(...)` und ist zentriert, bei `resize` neu berechnet. `StartSzene`, `begruessung.ts` und ihr Test
werden gelöscht, `main.ts` startet `InselSzene`, die Hintergrundfarbe ist die Wasserfarbe des Kachelsatzes.

- [x] **Schritt 8: Im Browser prüfen**

`npm run dev`: Insel scharf und mittig. Fenster kleiner und größer ziehen: Der Zoom springt in ganzen Stufen, keine
unscharfen Pixel, keine Warnung in der Konsole.

- [x] **Schritt 9: Prüfen und committen**

```bash
bash checks.sh
git add -A src public/insel docs/tools "docs/Grafiken und Lizenzen.md"
git commit -m "Draw the island in Tiled and show it in Phaser"
```

### Aufgabe 5: Spielfigur läuft

**Dateien:**
- Neu: `src/bewegung.ts`, `public/insel/boy.png`
- Ändern: `src/szenen/InselSzene.ts`
- Test: `src/bewegung.test.ts`

**Schnittstellen:**
- Nutzt: Objekt `steg` und Ebene `hindernisse` aus Aufgabe 4
- Liefert: `type Tasten = { hoch: boolean; runter: boolean; links: boolean; rechts: boolean }`,
  `type Blick = "unten" | "oben" | "links" | "rechts"`,
  `geschwindigkeit(tasten: Tasten, tempo: number): { x: number; y: number }`,
  `blickrichtung(tasten: Tasten, bisher: Blick): Blick`, `TEMPO = 64` (Pixel pro Sekunde).

- [x] **Schritt 1: Fehlschlagende Tests schreiben**

```ts
const keine = { hoch: false, runter: false, links: false, rechts: false };
it("steht ohne Taste still", () => expect(geschwindigkeit(keine, 64)).toEqual({ x: 0, y: 0 }));
it("läuft nach rechts", () => expect(geschwindigkeit({ ...keine, rechts: true }, 64)).toEqual({ x: 64, y: 0 }));
it("ist schräg nicht schneller als gerade", () => {
  const v = geschwindigkeit({ ...keine, hoch: true, rechts: true }, 64);
  expect(Math.hypot(v.x, v.y)).toBeCloseTo(64);
});
it("hebt Gegenrichtungen auf", () =>
  expect(geschwindigkeit({ ...keine, links: true, rechts: true }, 64)).toEqual({ x: 0, y: 0 }));
it("behält ohne Taste die bisherige Blickrichtung", () => expect(blickrichtung(keine, "links")).toBe("links"));
it("schaut schräg in die waagerechte Richtung", () =>
  expect(blickrichtung({ ...keine, hoch: true, rechts: true }, "unten")).toBe("rechts"));
```

- [x] **Schritt 2: Tests laufen lassen, sie müssen fehlschlagen**

`npx vitest run src/bewegung.test.ts`
Erwartet: FAIL, Modul nicht gefunden.

- [x] **Schritt 3: `geschwindigkeit` und `blickrichtung` in `src/bewegung.ts`**

- [x] **Schritt 4: Tests laufen lassen, sie müssen bestehen**

`npx vitest run src/bewegung.test.ts`
Erwartet: PASS

- [x] **Schritt 5: Spielfigur in `InselSzene`**

Spritesheet `boy.png` (16 × 16), vier Laufanimationen `lauf-<blick>` aus den Spalten, Stand = Zeile 0 der Spalte.
Start am Punkt `steg`. Arcade-Physik: Kollision mit `hindernisse` und dem Inselrand, Körper nur die unteren 8 Pixel
der Figur, damit sie vor Häusern und Bäumen stehen kann. Tasten: Pfeiltasten und WASD.

- [x] **Schritt 6: Im Browser prüfen**

Spielfigur läuft in alle vier Richtungen mit Animation, bleibt an Wasser, Häusern und Bäumen stehen, verschwindet
hinter Dächern und Baumkronen (Ebene `oben`).

- [x] **Schritt 7: Prüfen und committen**

```bash
bash checks.sh
git add src/bewegung.ts src/bewegung.test.ts src/szenen/InselSzene.ts public/insel/boy.png "docs/Grafiken und Lizenzen.md"
git commit -m "Let the player character walk on the island"
```

### Aufgabe 6: Hinweisleiste und Knopf zur Textliste

**Dateien:**
- Neu: `public/insel/tasten/*.png` (KeyUp, KeyDown, KeyLeft, KeyRight, KeySpace aus `Ui/Input/Keyboard`)
- Ändern: `index.html`, `src/main.ts`, `docs/Grafiken und Lizenzen.md`

- [x] **Schritt 1: Hinweisleiste und Knopf in `index.html`**

Oben links über der Insel: Tastenbilder ⬆⬇⬅➡ „laufen“ · Leertaste „Schild lesen“. Oben rechts ein `<a href="#liste">`
„Alle Projekte als Liste“. Beides nur in der Ansicht „insel“. Nach dem Klick verliert der Knopf den Fokus.

- [x] **Schritt 2: Im Browser prüfen**

Knopf führt zur Textliste, „Zur Insel“ zurück, danach reagiert die Leertaste nicht auf den Knopf (Prüf-Schwerpunkt 2,
prüfbar, sobald Aufgabe 7 steht, dort erneut abhaken). Tastenbilder sind scharf (`image-rendering: pixelated`).

- [x] **Schritt 3: Prüfen und committen**

```bash
bash checks.sh
git add index.html src/main.ts public/insel/tasten "docs/Grafiken und Lizenzen.md"
git commit -m "Add hint bar and link to the text list"
```

### Aufgabe 7: Schilder und Türen

**Dateien:**
- Neu: `src/naehe.ts`
- Ändern: `src/szenen/InselSzene.ts`, `index.html`
- Test: `src/naehe.test.ts`

**Schnittstellen:**
- Nutzt: `projekte` (Aufgabe 1), `weltZuBildschirm` (Aufgabe 4), Objekte `schild` und `tuer` (Aufgabe 4), Anker
  `#liste-<id>` (Aufgabe 2)
- Liefert: `type Ort = { id: string; x: number; y: number }`,
  `naechsterOrt(figur: { x: number; y: number }, orte: readonly Ort[], reichweite: number): string | null`,
  `REICHWEITE_SCHILD = 20` (Pixel).

- [x] **Schritt 1: Fehlschlagende Tests schreiben**

```ts
const orte = [
  { id: "quiz-poker", x: 100, y: 100 },
  { id: "musik-app", x: 130, y: 100 },
];
it("findet das Schild in Reichweite", () =>
  expect(naechsterOrt({ x: 105, y: 110 }, orte, 20)).toBe("quiz-poker"));
it("nimmt bei zwei Schildern das nähere", () =>
  expect(naechsterOrt({ x: 120, y: 100 }, orte, 20)).toBe("musik-app"));
it("findet außer Reichweite nichts", () => expect(naechsterOrt({ x: 300, y: 300 }, orte, 20)).toBeNull());
it("zählt genau die Reichweite noch mit", () => expect(naechsterOrt({ x: 100, y: 120 }, orte, 20)).toBe("quiz-poker"));
```

- [x] **Schritt 2: Tests laufen lassen, sie müssen fehlschlagen**

`npx vitest run src/naehe.test.ts`
Erwartet: FAIL, Modul nicht gefunden.

- [x] **Schritt 3: `naechsterOrt` in `src/naehe.ts`**

- [x] **Schritt 4: Tests laufen lassen, sie müssen bestehen**

`npx vitest run src/naehe.test.ts`
Erwartet: PASS

- [x] **Schritt 5: Schilder in `InselSzene` und `index.html`**

Über jedem Schild steht eingeklappt der Projektname (bei der Baustelle „Baustelle“). Ausgeklappt zeigt eine Box im
HTML über dem Schild, mit `weltZuBildschirm` platziert: Name, `kurzinfo`, „Leertaste: schließen · Tür: hineingehen“
und ein X. Die Baustelle zeigt „Hier entsteht bald ein weiteres Projekt“. Öffnen: Leertaste oder Enter, wenn
`naechsterOrt(...)` ein Schild findet, oder Mausklick auf das Schild von überall. Schließen: Leertaste, Enter, `Esc`
oder X. Läuft die Spielfigur außer Reichweite, klappt das Schild zu. Es ist immer nur ein Schild offen.

- [x] **Schritt 6: Türen in `InselSzene`**

Läuft die Spielfigur auf einen Punkt `tuer` oder klickt der Besucher auf eine Tür, öffnet sich die Textliste am Anker
`#liste-<projekt>`. Das ersetzt Plan 2 durch das Hausinnere.

- [x] **Schritt 7: Im Browser prüfen**

Alle drei Schilder und die Baustelle mit Taste und Klick, Prüf-Schwerpunkte 1 und 2 (Fenstergröße ändern bei offenem
Schild, Leertaste nach Rückkehr von der Textliste), jede Tür führt zum richtigen Abschnitt.

- [x] **Schritt 8: Prüfen und committen**

```bash
bash checks.sh
git add src/naehe.ts src/naehe.test.ts src/szenen/InselSzene.ts index.html
git commit -m "Add signs and doors to the houses"
```

### Aufgabe 8: Insel online

- [x] **Schritt 1: Deployen**

```bash
npm run deploy
```

- [x] **Schritt 2: Von außen prüfen**

`/usr/bin/curl -s -o /dev/null -w '%{http_code}' https://portfolio.matzee3007.workers.dev/insel/insel.tmj` ergibt
`200`. Der Entwickler öffnet die Seite am Laptop: vom Steg zu jedem Haus laufen, jedes Schild lesen, Textliste
öffnen und zurück. Am Handy erscheint die Textliste.

- [x] **Schritt 3: Plan abschließen**

`plan-pruefer` prüft den Branch gegen diesen Plan, dann `status: abgeschlossen`.
