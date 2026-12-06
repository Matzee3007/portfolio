---
titel: "Plan: Begrüßung und Textliste"
status: abgeschlossen
erstellt: 2026-12-06
tags: [plan, auftritt, begruessung, textliste]
---

# Plan: Begrüßung und Textliste

**Ziel:** Beim Start erscheint über der Insel ein Holzschild mit Profil und Vorzeigeprojekten, und die Textliste wird
eine Portfolio-Seite mit Fallstudien.

**Vorgehen:** Profil und Reihenfolge der Vorzeigeprojekte kommen als Daten in reine TypeScript-Dateien, Begrüßung und
Textliste entstehen als HTML-Funktionen daneben (testbar ohne Browser, Architekturprinzip 6). `main.ts` hängt die
Begrüßung ein und schaltet die Tastatur der Insel ab, solange sie offen ist. Schriften und Bilder liegen
im Projekt, nichts wird von fremden Servern geladen.

**Technik:** TypeScript, Vitest, HTML und CSS in `index.html`, Phaser nur zum Abschalten der Tastatur. Schriften Jersey 10
und Fraunces als `woff` (SIL Open Font License; `woff2` bräuchte Brotli, das fehlt, geändert am 2026-12-06). Bilder per Playwright aus `../quiz-poker/node_modules` (nur einmal,
kein neues Paket im Projekt) und `sips` von macOS.

**Anforderung:** [[projects/portfolio/docs/Projektvision|Projektvision]], Abschnitt „Auftritt“ und Phase 3, Schritt
„Inhalte“. Gestaltung: Begrüßung Variante C, Textliste Variante B aus `docs/mocks/2026-12-06-begruessung-textliste.html`.

## Feste Vorgaben

- Reihenfolge der Vorzeigeprojekte: `claude-ecosystem`, `tages-dashboard`, `quiz-poker`, `musik-app`.
- Profil: Name „Matthias Dornheim“, Rolle „AI Engineer · Project Manager“, Leitsatz „Ich baue KI-gestützte Software
  und führe Projekte strukturiert von der Idee bis zum Livegang.“
- „Über mich“-Sätze fehlen noch: `ueberMich` ist `null`, dann entfällt der Absatz. Kein Platzhaltertext auf der Seite.
- Überschriften der Begrüßung in Jersey 10, Überschriften der Textliste in Fraunces, Fließtext bleibt `system-ui`.
- Keine Anfrage an fremde Server (Architekturprinzip 5): Schriften liegen in `public/schriften/`.
- Am Handy (`pointer: coarse`) keine Begrüßung, nur die Textliste.
- „In Arbeit“ in der Textliste nur dezent an der Überschrift „Weitere Projekte“, nicht Orange.
- Anker `liste-<id>` je Projekt bleiben, Links wie `#liste-quiz-poker` funktionieren weiter.
- Prüfbefehl: `bash checks.sh` (Exit-Code 0).

## Prüf-Schwerpunkte

1. Begrüßung offen, Besucher drückt Pfeiltasten oder Leertaste → die Figur bewegt sich nicht, kein Schild geht auf
   (Aufgabe 6, Browser-Prüfung).
2. Begrüßung mit `Esc`, ✕ oder „Insel erkunden“ geschlossen → die Insel reagiert sofort wieder auf Tasten, die
   Leertaste löst keinen Knopf erneut aus (Aufgabe 6, Browser-Prüfung).
3. Besucher öffnet `…/#liste-quiz-poker` direkt → die Textliste springt zu Quiz-Poker (Aufgabe 5, Test
   `behält den Anker je Projekt`).
4. Handy → keine Begrüßung, die Textliste beginnt mit dem Profil (Aufgabe 4, Test `zeigt die Begrüßung nicht am
   Handy`; Aufgabe 5, Test `beginnt mit dem Profil`).
5. Projekt ohne Bild (KI-Werkstatt) → sauberer Platzhalter statt kaputtem Bild (Aufgabe 4, Test `zeigt für ein
   Projekt ohne Bild einen Platzhalter`; Aufgabe 5, gleicher Test).
- Unsichtbar: Die Seite lädt nichts von Google Fonts oder anderen fremden Servern (Aufgabe 2, Test `lädt keine
  Schrift von fremden Servern`).

## Fremde Dienste

keine (die Live-Seiten von Quiz-Poker und Musik-Bingo werden in Aufgabe 3 nur einmal fotografiert, die App ruft sie
nicht auf)

## Dateien

| Datei | Zuständig für |
|---|---|
| `src/profil.ts` (neu) | `Profil`-Typ und `PROFIL` |
| `src/projekte.ts` | `VORZEIGE`, `vorzeigeprojekte()`, `weitereProjekte()`, `bildPfad()` |
| `src/begruessung.ts` (neu) | HTML des Holzschilds |
| `src/ansicht.ts` | `begruessungBeimStart()` |
| `src/textliste.ts` | HTML der Portfolio-Seite |
| `src/buch.ts` | nutzt `bildPfad()` |
| `src/main.ts` | Begrüßung einhängen, öffnen, schließen, Tastatur der Insel aus und an |
| `src/seite.test.ts` (neu) | prüft `index.html` auf fremde Server |
| `index.html` | `@font-face`, Stile für Holzschild und Fallstudien, Knopf „Über mich“ |
| `public/schriften/` (neu) | `jersey-10.woff`, `fraunces.woff`, `OFL.txt` |
| `public/haus/bilder/` | `*.jpg` statt `*.png` |
| `docs/Grafiken und Lizenzen.md` | Schriften und neue Bilder |

## Aufgaben

### Aufgabe 1: Profil und Vorzeigeprojekte

**Dateien:**
- Neu: `src/profil.ts`, Test `src/profil.test.ts`
- Ändern: `src/projekte.ts`, Test `src/projekte.test.ts`

**Schnittstellen:**
- Liefert: `type Profil = { name: string; rolle: string; leitsatz: string; ueberMich: string | null }`,
  `PROFIL: Profil`; `VORZEIGE: readonly Projekt["id"][]`, `vorzeigeprojekte(alle: readonly Projekt[]): Projekt[]`
  (Reihenfolge von `VORZEIGE`), `weitereProjekte(alle: readonly Projekt[]): Projekt[]` (alle übrigen, Reihenfolge von
  `alle`)

- [x] **Schritt 1: Fehlschlagende Tests schreiben**

```ts
it("ordnet die Vorzeigeprojekte fest", () => {
  expect(vorzeigeprojekte(projekte).map((p) => p.id)).toEqual([
    "claude-ecosystem", "tages-dashboard", "quiz-poker", "musik-app",
  ]);
});
it("Vorzeigeprojekte sind fertig, die weiteren sind der Rest", () => {
  expect(vorzeigeprojekte(projekte).every((p) => !p.inArbeit)).toBe(true);
  expect(weitereProjekte(projekte).map((p) => p.id)).toEqual([
    "karten-app", "launcher", "sport-fantasy", "football-sim-27",
  ]);
});
// profil.test.ts
it("hat Name, Rolle und Leitsatz", () => {
  expect(PROFIL.name).toBe("Matthias Dornheim");
  expect(PROFIL.rolle).toBe("AI Engineer · Project Manager");
  expect(PROFIL.leitsatz.trim()).not.toBe("");
});
```

- [x] **Schritt 2: `npx vitest run src/projekte.test.ts src/profil.test.ts`**, erwartet: FAIL (Import fehlt)
- [x] **Schritt 3: `PROFIL` mit `ueberMich: null`, `VORZEIGE`, `vorzeigeprojekte`, `weitereProjekte` schreiben**
- [x] **Schritt 4: Tests laufen lassen**, erwartet: PASS
- [x] **Schritt 5: `bash checks.sh`, committen** („Add profile and showcase order“)

### Aufgabe 2: Schriften selbst ausliefern

**Dateien:**
- Neu: `public/schriften/jersey-10.woff`, `public/schriften/fraunces.woff`, `public/schriften/OFL.txt`,
  Test `src/seite.test.ts`
- Ändern: `index.html` (`@font-face`), `docs/Grafiken und Lizenzen.md` (Abschnitt „Schriften“ mit Quelle und Lizenz)

**Schnittstellen:**
- Liefert: die Schriftnamen `"Jersey 10"` und `"Fraunces"` für CSS

- [x] **Schritt 1: Fehlschlagender Test**

```ts
it("lädt keine Schrift von fremden Servern", () => {
  const html = readFileSync("index.html", "utf8");
  expect(html).not.toMatch(/googleapis|gstatic/);
  expect(html).toContain("/schriften/jersey-10.woff");
  expect(html).toContain("/schriften/fraunces.woff");
});
```

- [x] **Schritt 2: Test laufen lassen**, erwartet: FAIL (Pfade fehlen)
- [x] **Schritt 3: Schriften aus dem Repo `google/fonts` (Ordner `ofl/jersey10`, `ofl/fraunces`) mit `/usr/bin/curl`
  holen, nach `woff2` wandeln (geliefert: `woff`, siehe „Technik“; nur lateinische Zeichen), `OFL.txt` dazulegen, `@font-face` in `index.html`**.
  Lässt sich `woff2` ohne neues Werkzeug nicht erzeugen: `ttf` ausliefern und das in „Aufgetaucht“ der PR nennen.
- [x] **Schritt 4: Test laufen lassen**, erwartet: PASS
- [x] **Schritt 5: `bash checks.sh`, committen** („Self-host heading fonts“)

### Aufgabe 3: Schärfere Bilder

**Dateien:**
- Ändern: `public/haus/bilder/` (`quiz-poker.jpg`, `musik-app.jpg` neu fotografiert, `tages-dashboard.jpg`
  umgewandelt, die `.png` entfallen), `src/projekte.ts`, `src/buch.ts`, Tests `src/projekte.test.ts`,
  `src/buch.test.ts`, `docs/Grafiken und Lizenzen.md`

**Schnittstellen:**
- Liefert: `bildPfad(p: Pick<Projekt, "id">): string` → `/haus/bilder/<id>.jpg`

- [x] **Schritt 1: Fehlschlagende Tests**

```ts
it("legt für jedes Projekt mit Bild eine JPG-Datei ab", () => {
  for (const p of projekte.filter((x) => x.bild)) {
    expect(bildPfad(p)).toBe(`/haus/bilder/${p.id}.jpg`);
    expect(existsSync(`public${bildPfad(p)}`)).toBe(true);
  }
});
// buch.test.ts: Titelseite von Quiz-Poker enthält src="/haus/bilder/quiz-poker.jpg"
```

- [x] **Schritt 2: Tests laufen lassen**, erwartet: FAIL
- [x] **Schritt 3: Startseiten von <https://quiz-poker.matzee3007.workers.dev> und <https://musik-bingo.vercel.app> bei
  1280 × 800 mit `deviceScaleFactor` 1.25 fotografieren (1600 × 1000), mit `sips -s format jpeg -s formatOptions 80`
  als JPG speichern; `tages-dashboard.png` ebenso umwandeln (Größe bleibt); `bildPfad` schreiben und in `buch.ts`
  benutzen; Tabelle in `docs/Grafiken und Lizenzen.md` anpassen (Datum 2026-12-06, Größe)**
- [x] **Schritt 4: Tests laufen lassen**, erwartet: PASS. Jedes Bild unter 300 KB (`ls -l`).
- [x] **Schritt 5: `bash checks.sh`, committen** („Sharpen project screenshots“)

### Aufgabe 4: Begrüßung als Holzschild

**Dateien:**
- Neu: `src/begruessung.ts`, Test `src/begruessung.test.ts`
- Ändern: `src/ansicht.ts`, Test `src/ansicht.test.ts`, `src/main.ts`, `index.html`

**Schnittstellen:**
- Nutzt: `Profil`, `PROFIL`, `vorzeigeprojekte()` (Aufgabe 1), `bildPfad()` (Aufgabe 3), Schrift `"Jersey 10"`
  (Aufgabe 2)
- Liefert: `begruessungHtml(profil: Profil, vorzeige: readonly Projekt[]): string` mit den Knöpfen
  `#begruessung-zu` (✕), `#begruessung-insel` („Insel erkunden“), dem Link `#begruessung-liste` („Projekte als
  Liste“, `href="#liste"`) und je Vorzeigeprojekt einem Link auf `#liste-<id>`;
  `begruessungBeimStart(grobZeiger: boolean, hash: string): boolean`

- [x] **Schritt 1: Fehlschlagende Tests**

```ts
it("zeigt Name, Rolle, Leitsatz und die Vorzeigeprojekte in fester Reihenfolge", () => { … Reihenfolge der Anzeigenamen per indexOf … });
it("lässt den Absatz Über mich weg, solange er fehlt", () => { … ueberMich: null → kein <p class="ueber-mich"> … });
it("zeigt Über mich, sobald er da ist, maskiert", () => { … ueberMich: "<b>" → "&lt;b&gt;" … });
it("zeigt für ein Projekt ohne Bild einen Platzhalter", () => { … KI-Werkstatt: kein <img, aber class="bild-folgt" … });
it("hat Schließen, Insel erkunden und Projekte als Liste", () => { … die drei ids, href="#liste" … });
// ansicht.test.ts
it("zeigt die Begrüßung nicht am Handy", () => { expect(begruessungBeimStart(true, "")).toBe(false); });
it("zeigt die Begrüßung nicht, wenn die Adresse auf die Liste zeigt", () => { expect(begruessungBeimStart(false, "#liste-quiz-poker")).toBe(false); });
it("zeigt die Begrüßung beim Start auf der Insel", () => { expect(begruessungBeimStart(false, "")).toBe(true); });
```

- [x] **Schritt 2: Tests laufen lassen**, erwartet: FAIL
- [x] **Schritt 3: `begruessungHtml` und `begruessungBeimStart` schreiben; in `index.html` ein Element
  `<div id="begruessung" hidden>` und in `#insel-leiste` einen Knopf `#ueber-mich` („Über mich“); Holzschild-Stile
  nach Mock C (Rahmen, Nägel, Pfosten, Jersey 10 nur in Überschriften und Knöpfen). In `main.ts`: beim Start öffnen,
  wenn `begruessungBeimStart(...)`; öffnen und schließen schalten die Tastatur der Spielwelt aus bzw. an (`spiel.input.keyboard.enabled`,
  nach dem Start von Phaser; statt Pausieren, weil die Szene beim Laden noch nicht läuft, geändert am 2026-12-06); `Esc`, ✕ und „Insel erkunden“ schließen und geben den Fokus ab (`blur()`); „Projekte als Liste“
  schließt und wechselt zu `#liste`; `#ueber-mich` öffnet wieder.**
- [x] **Schritt 4: Tests laufen lassen**, erwartet: PASS
- [x] **Schritt 5: `bash checks.sh`, committen** („Add welcome sign“)

### Aufgabe 5: Textliste als Portfolio-Seite

**Dateien:**
- Ändern: `src/textliste.ts`, Test `src/textliste.test.ts`, `src/main.ts` (Aufruf), `index.html` (Stile nach Mock B),
  `docs/Projektvision.md` (Abschnitt „Aufbau der Insel“, Punkt „Textliste“: nicht mehr nach Inseln gegliedert)

**Schnittstellen:**
- Nutzt: `PROFIL`, `vorzeigeprojekte()`, `weitereProjekte()`, `bildPfad()`, `kontaktHtml()`, `repoLink()`, Schrift
  `"Fraunces"`
- Liefert: `textlisteHtml(projekte: readonly Projekt[], profil: Profil): string`

- [x] **Schritt 1: Tests anpassen und ergänzen**

```ts
it("beginnt mit dem Profil", () => { … Name vor erstem `id="liste-` … });
it("zeigt die Vorzeigeprojekte als Fallstudien in fester Reihenfolge vor den weiteren Projekten", () => { … indexOf von liste-claude-ecosystem < liste-tages-dashboard < liste-quiz-poker < liste-musik-app < id="liste-weitere" < liste-karten-app … });
it("markiert nur die Überschrift der weiteren Projekte mit „in Arbeit“", () => { … genau 1 × class="marke" … });
it("zeigt für ein Projekt ohne Bild einen Platzhalter", () => { … KI-Werkstatt: class="bild-folgt" … });
it("behält den Anker je Projekt", () => { … für jedes Projekt id="liste-<id>" … });
```
  Der Test „gliedert nach Inseln“ wird ersetzt durch „Kontakt und Namensnennung stehen am Ende“. Die übrigen
  bestehenden Tests (Links in neuem Tab, Hinweis statt Live-Link, Maskieren, privates Repo, Namensnennung, Abschnitte
  und Repo-Name) bleiben.

- [x] **Schritt 2: Tests laufen lassen**, erwartet: FAIL
- [x] **Schritt 3: `textlisteHtml` neu aufbauen: Kopf mit Profil und Kontakt; „Vorzeigeprojekte“ mit großem Bild
  (`bildPfad`) und zwei Textspalten je Fallstudie; „Weitere Projekte“ (`id="liste-weitere"`) kompakt ohne Bild;
  Kontakt; Namensnennung. Stile nach Mock B, am Handy einspaltig. Projektvision anpassen.**
- [x] **Schritt 4: Tests laufen lassen**, erwartet: PASS
- [x] **Schritt 5: `bash checks.sh`, committen** („Turn text list into portfolio page“)

### Aufgabe 6: Im Browser prüfen und abschließen

- [x] **Schritt 1:** Lokal mit `npm run dev` und Playwright bei 1280 × 800 und 390 × 844 Bildschirmfotos von
  Begrüßung, Insel nach dem Schließen und Textliste machen und mit Mock C und B vergleichen.
- [x] **Schritt 2:** Prüf-Schwerpunkte 1 und 2 im Browser: Pfeiltasten bei offener Begrüßung (Figur steht), `Esc`,
  dann Pfeiltaste (Figur läuft), Leertaste nach Klick auf „Insel erkunden“ (kein erneutes Auslösen). Netzwerk-Log:
  keine Anfrage außer an die eigene Adresse.
- [x] **Schritt 3:** `bash checks.sh`, Agent `plan-pruefer` gegen diesen Plan, PR, `/code-review medium`.
