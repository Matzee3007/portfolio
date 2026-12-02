---
titel: "Plan: Hausinneres (Phase 1, Teil 2)"
status: abgeschlossen
erstellt: 2026-12-02
tags: [plan, phase-1, hausinneres, phaser, tiled]
---

# Plan: Hausinneres (Phase 1, Teil 2)

**Ziel:** Die Spielfigur geht durch die Tür eines Hauses in einen Raum mit fünf Stationen, rechts daneben liegt ein
Buch mit allen Angaben zum Projekt. Mit `Esc` oder durch die Tür geht es zurück auf die Insel.

**Vorgehen:** Das Hausinnere ist eine zweite Phaser-Szene `HausSzene` mit eigener Tiled-Karte, gleich für alle
Häuser. Das Buch ist HTML neben dem Spielfeld, wie die Schilder auf der Insel. Reine Logik (Seiten blättern, Buch-HTML,
Zoom für eine beliebige Weltgröße) liegt ohne Phaser in eigenen Dateien und wird mit Vitest getestet. Szenenwechsel,
Stationen und Layout prüft Claude per DevTools-Protokoll im Browser, der Entwickler am Laptop.

**Technik:** Phaser 4 (zweite Szene, `scene.switch` mit Schlafen und Aufwecken, Arcade-Physik), Tiled, Vite 8, Vitest.

**Anforderung:** [[projects/portfolio/docs/Projektvision|Projektvision]], Roadmap Phase 1 („mit Schild und
Hausinnerem“) und Abschnitt „Aufbau der Insel“ (Hausinneres). Dazu [[projects/portfolio/docs/Glossar|Glossar]] (Buch,
Station, Hausinneres) und Mock `docs/mocks/2026-12-01-hausinneres.html`, Variante 1. Baut auf
[[projects/portfolio/docs/plaene/2026-12-02-insel-begehbar|Plan Insel begehbar]] auf.

**Versuch:** Trägt `scene.switch("haus", daten)` und zurück `scene.switch("insel")`, ohne dass die Insel ihren Stand
verliert? Wegwerf-Code: eine leere `HausSzene`, die Insel wechselt beim Betreten einer Tür hinein, `Esc` wechselt
zurück. Prüfen per DevTools-Protokoll: Figur steht danach dort, wo sie vor dem Wechsel stand, Tasten, die beim Wechsel
gedrückt waren, laufen nicht weiter, kein Fehler in der Konsole. Ergebnis (2026-12-02): **trägt.** Die Insel
schläft im Haus und steht danach unverändert da (Figur bei 100, 150 vor und nach dem Wechsel), eine beim Wechsel
gedrückte Pfeiltaste wirkt nicht nach (`resetKeys()` beim Ereignis `wake`), keine Fehler oder Warnungen. **Aber:**
Weckt `scene.switch` eine schlafende Szene auf, ruft Phaser `init()` nicht noch einmal auf. Das zweite Haus meldete
weiter das Projekt des ersten. Die Daten kommen beim Aufwecken nur über das Ereignis `wake` an (siehe Aufgabe 6).

## Feste Vorgaben

- Alle Vorgaben aus Plan 1 gelten weiter (Glossar-Begriffe, nur Ninja Adventure, Systemschrift im HTML, kein
  Datenversand, statisch, `bash checks.sh` vor jedem Commit, Commit-Nachrichten Englisch im Imperativ).
- Ein Raum für alle Häuser. Die Karte hat 12 × 10 Kacheln zu 16 Pixeln (192 × 160 Pixel).
- Stationen und Buchseiten (Reihenfolge der Seiten): Titel (keine Station, erste Seite) · Regal = Was es kann ·
  Werkbank = Stack · Schreibtisch = Wie es mit KI entstand · Bilderrahmen = Bild · Briefkasten = Links.
- Die Titelseite zeigt Name, Kurzinfo, Bild, Inhaltsverzeichnis (5 Stationen mit Seitenzahl) und direkte Links für
  Eilige.
- Blättern: `Q` zurück, `E` vor, oder Klick auf ein Lesezeichen. Vor der ersten und nach der letzten Seite geht es
  nicht weiter (kein Umlauf).
- Steht die Spielfigur vor einer Station (Reichweite 20 Pixel), schlägt das Buch deren Seite auf und die Station
  leuchtet.
- Hinein: Läuft die Spielfigur auf eine Tür oder klickt der Besucher auf eine Tür, steht sie vor der Tür, läuft eine
  Kachel hinein, das Bild blendet aus (300 ms), der Raum blendet ein. Die Häuser haben offene Türbögen, eine
  Öffnungs-Animation entfällt.
- Hinaus: `Esc` oder Tür des Raums. Die Spielfigur steht danach eine Kachel vor der Tür des Hauses, aus dem sie kam,
  und schaut nach unten.
- Hinweisleiste im Raum: Tastenbilder ⬆⬇⬅➡ „laufen“ · Q E „blättern“ · Esc „zurück zur Insel“.
- Die Textliste bleibt der Ausweg: Der Knopf „Alle Projekte als Liste“ pausiert die aktive Szene, auch im Raum.

## Prüf-Schwerpunkte

1. Die Spielfigur kommt aus dem Haus zurück → sie steht vor der Tür, nicht darauf, und betritt das Haus nicht sofort
   wieder. Prüfung: Aufgabe 6, Schritt im Browser (DevTools-Protokoll).
2. Der Besucher hält beim Betreten die Pfeiltaste noch gedrückt oder lässt sie im Raum los → im Raum läuft die Figur
   nicht von allein weiter, zurück auf der Insel auch nicht. Prüfung: Aufgabe 6, Schritt im Browser.
3. Im Raum „Alle Projekte als Liste“, danach „Zur Insel“ → der Besucher ist wieder im Raum, die Tasten bewegen dort
   die Figur, nicht die Figur auf der Insel. Prüfung: Aufgabe 6, Schritt im Browser.
4. `Q` auf der ersten Seite oder `E` auf der letzten → das Buch bleibt stehen. Test: `buch.test.ts`.
5. Fenster kleiner oder größer im Raum → Raum ganzzahlig vergrößert links, Buch rechts, nichts überlappt. Test:
   `massstab.test.ts` (Zoom für eine andere Weltgröße), dazu Prüfung im Browser in Aufgabe 4.

## Fremde Dienste

| Dienst | Timeout | Bei Ausfall | Grenze des Tarifs | Wiederholung | Bedingungen |
|---|---|---|---|---|---|
| Cloudflare Workers (Static Assets) | – | Seite nicht erreichbar | wie Plan 1 | – | erlaubt (ADR 0001) |

## Dateien

| Datei | Aufgabe |
|---|---|
| `src/buch.ts` | Seiten des Buchs, Blättern, HTML einer Seite |
| `src/html.ts` | `maskiert` (aus `textliste.ts` herausgezogen, weil Buch und Textliste es brauchen) |
| `src/massstab.ts` | `ganzzahligerZoom` auch für andere Weltgrößen als die Insel |
| `src/szenen/HausSzene.ts` | Raum, Spielfigur, Stationen, Buch, Hinaus |
| `src/szenen/InselSzene.ts` | Tür führt ins Haus statt zur Textliste, Rückkehr vor die Tür |
| `src/szenen/spielfigur.ts` | Figur anlegen, Tasten, Laufen: aus `InselSzene` herausgezogen, weil beide Szenen es brauchen |
| `src/main.ts` | Szene `haus` registrieren, aktive Szene pausieren statt nur `insel` |
| `index.html` | Buch, Hinweis im Raum, Etiketten der Stationen |
| `public/haus/raum.tmj` | Karte des Raums aus Tiled |
| `public/haus/*.png` | Kachelsätze des Raums, Bilder der Projekte |
| `public/insel/tasten/KeyQ.png`, `KeyE.png`, `KeyEscape.png` | Tastenbilder für die Hinweisleiste |

### Aufgabe 1: Gemeinsame Spielfigur und Maskieren

Umbau ohne neues Verhalten, damit Aufgabe 4 und 5 nichts doppelt schreiben.

**Dateien:**
- Neu: `src/szenen/spielfigur.ts`, `src/html.ts`
- Ändern: `src/szenen/InselSzene.ts`, `src/textliste.ts`

**Schnittstellen:**
- Liefert: `maskiert(text: string): string` aus `src/html.ts`.
- Liefert aus `src/szenen/spielfigur.ts`: `class Spielfigur` mit
  `constructor(szene: Phaser.Scene, x: number, y: number, hindernisse: Phaser.Tilemaps.TilemapLayer | Phaser.Tilemaps.TilemapGPULayer, welt: { breite: number; hoehe: number })`,
  `steuern(): boolean` (liest Pfeiltasten und WASD, bewegt und animiert, gibt `true` zurück, wenn die Figur läuft),
  `fuesse(): { x: number; y: number }`, `setzen(x: number, y: number, blick: Blick): void`,
  `sprite: Phaser.Types.Physics.Arcade.SpriteWithDynamicBody`.

- [x] **Schritt 1: Herausziehen** (`maskiert` nach `src/html.ts`, Figur, Animationen und Lauftasten nach
  `src/szenen/spielfigur.ts`; `InselSzene` und `textliste.ts` nutzen sie)
- [x] **Schritt 2: Alle Tests bestehen unverändert** — `npm test`, erwartet: 32 Tests PASS
- [x] **Schritt 3: Im Browser prüfen** — Prüfskript aus Plan 1 (Laufen, Schild, Tür) läuft wie vorher
- [x] **Schritt 4: Prüfen und committen**

```bash
bash checks.sh
git add src/html.ts src/textliste.ts src/szenen/spielfigur.ts src/szenen/InselSzene.ts
git commit -m "Extract player character and HTML escaping for reuse"
```

### Aufgabe 2: Zoom für andere Weltgrößen

**Dateien:**
- Ändern: `src/massstab.ts`
- Test: `src/massstab.test.ts`

**Schnittstellen:**
- Liefert: `ganzzahligerZoom(fensterBreite: number, fensterHoehe: number, weltBreite = INSEL_BREITE, weltHoehe = INSEL_HOEHE): number`
  (bisherige Aufrufe bleiben gültig).

- [x] **Schritt 1: Fehlschlagenden Test schreiben**

```ts
it("passt auch einen Raum von 192 × 160 ein", () => {
  expect(ganzzahligerZoom(700, 760, 192, 160)).toBe(3);
  expect(ganzzahligerZoom(500, 400, 192, 160)).toBe(2);
});
```

- [x] **Schritt 2: Test laufen lassen, er muss fehlschlagen** — `npx vitest run src/massstab.test.ts`, erwartet:
  FAIL (liefert die Werte für die Insel)
- [x] **Schritt 3: Parameter `weltBreite`, `weltHoehe` mit Standardwerten ergänzen**
- [x] **Schritt 4: Tests laufen lassen, sie müssen bestehen** — erwartet: PASS, auch die alten Zoom-Tests
- [x] **Schritt 5: Prüfen und committen**

```bash
bash checks.sh
git add src/massstab.ts src/massstab.test.ts
git commit -m "Allow integer zoom for other world sizes"
```

### Aufgabe 3: Buch

**Dateien:**
- Neu: `src/buch.ts`
- Test: `src/buch.test.ts`

**Schnittstellen:**
- Nutzt: `Projekt` (Plan 1, `src/projekte.ts`), `maskiert` (Aufgabe 1)
- Liefert: `type Seite = "titel" | "kann" | "stack" | "ki" | "bild" | "links"`,
  `SEITEN: readonly Seite[]` (in dieser Reihenfolge), `blaettern(seite: Seite, richtung: -1 | 1): Seite`,
  `buchHtml(projekt: Projekt, seite: Seite): string`. Lesezeichen im HTML tragen `data-seite="<seite>"`, Aufgabe 5
  hängt den Klick daran.

- [x] **Schritt 1: Fehlschlagende Tests schreiben**

```ts
it("blättert vor und zurück", () => {
  expect(blaettern("titel", 1)).toBe("kann");
  expect(blaettern("stack", -1)).toBe("kann");
});
it("bleibt am Anfang und am Ende stehen", () => {
  expect(blaettern("titel", -1)).toBe("titel");
  expect(blaettern("links", 1)).toBe("links");
});
it("zeigt auf der Titelseite das Inhaltsverzeichnis mit fünf Stationen", () => {
  const html = buchHtml(projekte[0], "titel");
  for (const station of ["Regal", "Werkbank", "Schreibtisch", "Bilderrahmen", "Briefkasten"]) {
    expect(html).toContain(station);
  }
  expect(html).toContain('href="https://github.com/Matzee3007/quiz-poker" target="_blank" rel="noopener"');
});
it("zeigt auf der Stack-Seite jeden Eintrag des Stacks", () => {
  const html = buchHtml(projekte[1], "stack");
  for (const s of projekte[1].stack) expect(html).toContain(s);
});
it("nennt die Seitenzahl", () => {
  expect(buchHtml(projekte[0], "stack")).toContain("Seite 3 von 6");
});
it("hat ein Lesezeichen je Seite", () => {
  const html = buchHtml(projekte[0], "titel");
  for (const s of SEITEN) expect(html).toContain(`data-seite="${s}"`);
});
it("maskiert Texte", () => {
  expect(buchHtml({ ...projekte[0], wasEsKann: "<b>&</b>" }, "kann")).toContain("&lt;b&gt;&amp;&lt;/b&gt;");
});
```

- [x] **Schritt 2: Tests laufen lassen, sie müssen fehlschlagen** — `npx vitest run src/buch.test.ts`, erwartet: FAIL,
  Modul nicht gefunden
- [x] **Schritt 3: `SEITEN`, `blaettern`, `buchHtml` in `src/buch.ts`**

Jede Seite: Lesezeichen-Leiste, Überschrift mit Station („Station 2 von 5 · Werkbank“), Inhalt, Fuß
„Seite n von 6“. Die Seite „bild“ zeigt `<img src="/haus/bilder/<id>.png" alt="Bild von <name>">`.

- [x] **Schritt 4: Tests laufen lassen, sie müssen bestehen** — erwartet: PASS
- [x] **Schritt 5: Prüfen und committen**

```bash
bash checks.sh
git add src/buch.ts src/buch.test.ts
git commit -m "Add the book with its pages"
```

### Aufgabe 4: Raum in Tiled und Szene

**Dateien:**
- Neu: `public/haus/raum.tmj`, `public/haus/*.png`, `src/szenen/HausSzene.ts`
- Ändern: `src/main.ts`, `index.html`, `docs/Grafiken und Lizenzen.md`, `docs/tools/Tiled.md`

**Schnittstellen:**
- Nutzt: `Spielfigur` (Aufgabe 1), `ganzzahligerZoom` (Aufgabe 2)
- Liefert: Szene mit Schlüssel `"haus"`, `init(daten: { projekt: Projekt["id"] })`. Karte `raum.tmj` mit
  Kachelebenen `boden`, `deko`, `hindernisse`, `oben` und Objektebene `orte`: `start` (vor der Tür innen), `tuer`,
  `station` je mit Eigenschaft `seite` (`kann`, `stack`, `ki`, `bild`, `links`).

- [x] **Schritt 1: Raum zeichnen** — Claude erzeugt `raum.tmj` per Skript nach dem Mock Variante 1 (Boden
  `TilesetInteriorFloor`, Wände `TilesetWallSimple`, Möbel `TilesetElement` wie im Mock, Tür unten Mitte), Tiled
  liest die Karte (`tiled --export-map`)
- [x] **Schritt 2: `HausSzene`** — Karte, Spielfigur am Punkt `start`, Kamera ganzzahlig vergrößert im Bereich links
  neben dem Buch (Buchbreite `min(34rem, 46vw)`), bei `resize` neu
- [x] **Schritt 3: Im Browser prüfen** — Szene direkt starten (Wegwerf-Aufruf), Figur läuft, stößt an Wände und Möbel,
  Raum scharf bei 1280 × 800 und 1100 × 700
- [x] **Schritt 4: Prüfen und committen**

```bash
bash checks.sh
git add public/haus src/szenen/HausSzene.ts src/main.ts index.html "docs/Grafiken und Lizenzen.md" docs/tools/Tiled.md
git commit -m "Add the house interior room"
```

### Aufgabe 5: Stationen und Buch im Raum

**Dateien:**
- Neu: `public/insel/tasten/KeyQ.png`, `KeyE.png`, `KeyEscape.png` (aus `Ui/Input/Keyboard/`)
- Ändern: `src/szenen/HausSzene.ts`, `index.html`, `docs/Grafiken und Lizenzen.md`

**Schnittstellen:**
- Nutzt: `naechsterOrt`, `Ort` (Plan 1), `buchHtml`, `blaettern`, `Seite` (Aufgabe 3), `weltZuBildschirm` (Plan 1)
- Liefert: `REICHWEITE_STATION = 20` in `HausSzene.ts`

- [x] **Schritt 1: Buch** — `#buch` rechts zeigt `buchHtml(projekt, seite)`, beim Betreten die Titelseite. `Q`/`E`
  blättern über `blaettern`, Klick auf ein Lesezeichen springt zur Seite. Tasten nur ohne Fokus auf Knopf oder Link
  (`inselHoertTasten`).
- [x] **Schritt 2: Stationen** — Etikett mit dem Abschnittsnamen über jeder Station (HTML, wie die Schilder).
  `naechsterOrt(figur, stationen, REICHWEITE_STATION)` ergibt eine neue Station → Buch auf deren Seite, Etikett
  gelb, ein leuchtender Rahmen um die Station.
- [x] **Schritt 3: Hinweisleiste im Raum** — `#hinweis` zeigt im Raum die Fassung aus „Feste Vorgaben“, auf der Insel
  die bisherige
- [x] **Schritt 4: Im Browser prüfen** — zu jeder Station laufen: richtige Seite, Leuchten; Q/E und Lesezeichen
- [x] **Schritt 5: Prüfen und committen**

```bash
bash checks.sh
git add src/szenen/HausSzene.ts index.html public/insel/tasten "docs/Grafiken und Lizenzen.md"
git commit -m "Connect stations to the book"
```

### Aufgabe 6: Hinein und hinaus

**Dateien:**
- Ändern: `src/szenen/InselSzene.ts`, `src/szenen/HausSzene.ts`, `src/main.ts`

**Schnittstellen:**
- Nutzt: Szene `"haus"` mit `init({ projekt })` (Aufgabe 4)

- [x] **Schritt 1: Hinein** — Tür auf der Insel (Laufen oder Klick): Figur vor die Tür, eine Kachel hinein,
  Ausblenden 300 ms, `scene.switch("haus", { projekt })`. `HausSzene` übernimmt das Projekt in `init()` (erstes Mal) **und** im Ereignis
  `wake` (jedes weitere Mal, siehe Versuch)
- [x] **Schritt 2: Hinaus** — `Esc` oder Tür im Raum: Ausblenden, `scene.switch("insel")`. Die Insel setzt beim
  Aufwecken die Figur eine Kachel vor die Tür des Hauses (Blick nach unten) und vergisst alte Tastenzustände.
- [x] **Schritt 3: Textliste in beiden Szenen** — `main.ts` pausiert die gerade aktive Szene und setzt genau diese
  fort, die Szenen prüfen in `create()` wie bisher, ob die Textliste schon offen ist
- [x] **Schritt 4: Im Browser prüfen** — Prüf-Schwerpunkte 1 bis 3 per DevTools-Protokoll, dazu alle drei Häuser
- [x] **Schritt 5: Prüfen und committen**

```bash
bash checks.sh
git add src/szenen/InselSzene.ts src/szenen/HausSzene.ts src/main.ts
git commit -m "Walk into houses and back out"
```

### Aufgabe 7: Bilder der Projekte

**Dateien:**
- Neu: `public/haus/bilder/quiz-poker.png`, `musik-app.png`, `tages-dashboard.png`
- Ändern: `docs/Grafiken und Lizenzen.md`

- [x] **Schritt 1: Bilder** — Claude macht Bildschirmfotos der öffentlichen Live-Seiten von `quiz-poker` und
  `musik-app` (Chrome ohne Fenster, 1280 × 800, verkleinert auf 640 Pixel Breite). `tages-dashboard` ist nur mit
  Anmeldung erreichbar: vorerst ohne Bild, das Buch zeigt „Bild folgt“ (Entscheidung des Entwicklers am
  2026-12-02). Dafür bekommt `Projekt` die Angabe `bild: boolean`.
- [x] **Schritt 2: Entwickler gibt die Bilder frei**
- [x] **Schritt 3: Prüfen und committen**

```bash
bash checks.sh
git add public/haus/bilder "docs/Grafiken und Lizenzen.md"
git commit -m "Add project images for the book"
```

### Aufgabe 8: Online und Abnahme

- [x] **Schritt 1: Deployen und alle Dateien einmal abrufen** (Zwischenspeicher von Cloudflare füllen)

```bash
npm run deploy
```

- [x] **Schritt 2: Abnahme durch den Entwickler** — am Laptop online: in jedes Haus, zu jeder Station, blättern,
  hinaus, Textliste aus dem Raum. „Fertig, wenn“ von Phase 1 (online und am Laptop bedienbar) ist damit erreicht.
- [x] **Schritt 3: Plan abschließen** — `plan-pruefer` prüft den Branch gegen diesen Plan, dann
  `status: abgeschlossen`
