---
titel: "Plan: Ganze Welt (Phase 2)"
status: abgeschlossen
erstellt: 2026-12-03
tags: [plan, phase-2, welt, inseln, phaser, tiled]
---

# Plan: Ganze Welt (Phase 2)

**Ziel:** Besucher kommen auf der Startinsel an, sehen an Wegweisern, wohin die Straßen führen, und laufen auf drei
Themeninseln zu allen acht Projekthäusern. Kontakt steht im Kontaktboot und in der Textliste. Das Ganze ist online.

**Vorgehen:** Zuerst kommen die Daten: acht Projekte mit Insel, Stand (fertig oder in Arbeit) und Code-Hinweis für
private Repos, dazu die Welt als reine Logik ohne Phaser. Ein Test gleicht jede Karte aus Tiled mit diesen Daten ab.
Dann wird `InselSzene` von einer festen Karte auf „eine Insel je Aufruf“ umgebaut: Eine Straße am Bildrand startet
die Szene mit der Zielinsel neu. Danach entstehen die vier Karten, Wegweiser, Kontaktboot und Infotafel. Deployt wird
erst, wenn der Entwickler die neuen Projekttexte freigegeben hat.

**Technik:** Phaser 4 (Tilemap aus Tiled-JSON, `scene.restart` mit Daten), Tiled, Vite 8, Vitest (liest die Karten als
JSON mit `node:fs`), Cloudflare Workers mit Static Assets.

**Anforderung:** [[projects/portfolio/docs/Projektvision|Projektvision]], Roadmap Phase 2 und Abschnitt „Aufbau der
Insel“ (Häuser ab Phase 2, Welt und Inseln, Gestaltung, Werkstatt, Kontakt, Textliste).
Dazu [[projects/portfolio/docs/Glossar|Glossar]],
[[projects/portfolio/docs/adr/0005-werkstatt-mit-oeffentlichem-auszug|ADR 0005]],
[[projects/portfolio/docs/adr/0006-mehrere-inseln-nach-thema|ADR 0006]] und der Mock
`docs/mocks/2026-12-03-startinsel.html`: Variante D1 (Startinsel), Teil 2 (Themeninsel), Teil 3 (Textliste).

**Versuch:** Trägt der Weg „eine `InselSzene`, die sich mit `this.scene.restart({ insel, von })` auf eine andere
Karte umstellt“? Wegwerf-Code: zwei Karten mit 5 × 5 Kacheln, je ein Schild mit HTML-Etikett und ein Punkt `strasse`.
Fünfmal hin und her wechseln, dann einmal ins Haus und zurück. Prüfen: Nur die Etiketten der aktuellen Karte stehen
in `#schilder`. Die Leertaste öffnet das Schild genau einmal (keine doppelten Listener für `resize` und
`#schild-zu`). Nach dem Haus steht die Figur auf derselben Insel vor der Tür. Keine Warnung in der Konsole.
Ergebnis (2026-12-03): **trägt.** Durchgeführt mit dem echten Umbau und groben Karten statt Wegwerf-Code (prüft
denselben Weg). In Chrome ohne Fenster: 6 Inselwechsel, danach jeweils nur die Etiketten der aktuellen Insel, Leertaste
öffnet und schließt das Schild genau einmal, nach der Textliste dieselbe Insel, nach dem Haus (Klick auf die Tür von
`launcher`, dann `Esc`) vor der Tür auf Spieleabend, keine Meldung in der Konsole. Gefunden und behoben: Zwei
Baustellen mit derselben ID teilten sich ein Etikett, das beim Wechsel stehen blieb (jetzt `baustelle-<n>`). Neu im
Test: Das Ende jeder Straße muss begehbar sein (auf Sport war die oberste Steg-Kachel ein Hindernis). Chrome ohne
Fenster zeichnet in einem per `/json/new` geöffneten Tab nur nach `Page.bringToFront` laufend Bilder.

## Feste Vorgaben

- Begriffe aus dem Glossar in Code und Texten: Welt, Insel, Startinsel, Straße, Wegweiser, Hafen, Kontaktboot,
  Infotafel, Park, Haus, Schild, Baustelle, Textliste. Code-Namen auf Deutsch wie bisher.
- Inseln und ihre IDs: `start` „Startinsel“, `spieleabend` „Spieleabend“, `sport` „Sport“, `ki-news` „KI & News“.
- Zuordnung: Spieleabend `quiz-poker`, `musik-app`, `karten-app`, `launcher`. Sport `sport-fantasy`,
  `football-sim-27`. KI & News `tages-dashboard`, `claude-ecosystem`. Die Startinsel hat keine Häuser.
- Jede Insel hat 30 × 17 Kacheln zu 16 Pixeln, vergrößert wird nur ganzzahlig (wie Phase 1).
- Startinsel nach Mock D1: Park mit Teich in der Mitte, Spielfigur startet am Park. Straßen: links Spieleabend,
  rechts KI & News, unten Sport. Hafen oben Mitte mit Kontaktboot. Infotafel am Park. Das letzte Stück jeder Straße
  zeigt dezent die Stimmung der Zielinsel: Spieleabend Holzbohlen und Laternen, KI & News Pflaster und Zeitungsstand,
  Sport gestreifter Rasen. (Geändert 2026-12-03 nach Rückfrage: Laternen und gestreifter Rasen fehlen im Paket, das
  Nächstbeste steht unter Aufgabe 5; Laternen und Ball liegen im Parkplatz „eigene Grafiken“.)
- Themeninseln: Grundriss wie Phase 1 (Park mit Rundweg, Häuser in den Ecken), genau eine Straße zurück zur
  Startinsel mit dem Wegweiser „Startinsel“. Ankunft: Spieleabend von rechts, KI & News von links, Sport von oben.
  Freie Ecken sind Baustellen.
- Nur Kacheln aus Ninja Adventure (CC0, ADR 0004), keine eigenen Grafiken in Phase 2. Fehlt im Paket ein Ding aus dem
  Mock (Ball, Funkmast, Boot mit Beschriftung), nimmt die Karte das nächstbeste Ding aus dem Paket oder lässt es weg.
  Jede neue Datei steht in `docs/Grafiken und Lizenzen.md`.
- Wegweiser und die Beschriftung des Kontaktboots sind HTML über dem Spielfeld wie die Schild-Etiketten.
- Private Projekte: kein Link auf ihr Repo, stattdessen der Hinweis „Code privat“. `claude-ecosystem`: „Repo folgt“
  (ADR 0005). Projekte in Arbeit zeigen „in Arbeit“ auf Schild, Wegweiser, Buch und Textliste.
- Kontakt: GitHub-Profil `https://github.com/Matzee3007` und die E-Mail-Adresse aus der Projektvision (Abschnitt
  „Kontakt“) als `mailto:`-Link. Kein Berufsnetzwerk, kein Formular. Die Adresse trägt der Entwickler selbst in
  `src/kontakt.ts` ein: Ein Plugin sperrt Claude, sie in Dateien zu schreiben.
- Kein Datenversand an Dritte, Links nach außen über `link()` aus `html.ts` (`target="_blank" rel="noopener"`).
- Statische Seite, kein Worker-Code (ADR 0001).
- Prüfbefehl vor jedem Commit: `bash checks.sh` (Exit-Code 0). Commit-Nachrichten Englisch im Imperativ.
- Der Deploy veröffentlicht die Seite. Claude deployt erst, wenn der Entwickler die neuen Projekttexte freigegeben hat.

## Prüf-Schwerpunkte

1. Der Besucher wechselt mehrmals zwischen Inseln und drückt dann die Leertaste vor einem Schild → das Schild klappt
   genau einmal auf, nur die Etiketten der aktuellen Insel sind zu sehen. Prüfung: Versuch und Aufgabe 4, Schritt 5.
2. Der Besucher kommt auf einer Themeninsel aus einem Haus → er steht vor dessen Tür auf derselben Insel, nicht auf
   der Startinsel. Prüfung: Aufgabe 4, Schritt 5.
3. Eine Karte zeigt ein Projekt, das laut Daten auf eine andere Insel gehört, oder eine Straße hat auf der Zielinsel
   keinen Ankunftspunkt → der Test schlägt fehl, statt dass die Figur ins Leere wechselt. Test: `karten.test.ts`.
4. Der Besucher öffnet die Textliste auf einer Themeninsel und kehrt zurück → er steht auf derselben Insel, die Figur
   läuft nicht von allein. Prüfung: Aufgabe 4, Schritt 5.
5. Der Besucher steht am Startpunkt → alle drei Wegweiser mit Inselnamen und Projekten sind ohne Laufen zu lesen.
   Prüfung: Aufgabe 5, Schritt 4.
6. Unsichtbar: Kein Link auf ein privates Repo erscheint irgendwo auf der Seite. Tests in Aufgabe 1 und 3 prüfen das
   HTML jedes privaten Projekts auf `github.com/Matzee3007/<id>`, dazu Aufgabe 7, Schritt 3 im gebauten `dist/`.

## Fremde Dienste

| Dienst | Timeout | Bei Ausfall | Grenze des Tarifs | Wiederholung | Bedingungen |
|---|---|---|---|---|---|
| Cloudflare Workers (Static Assets) | – | Seite nicht erreichbar, nichts zu tun außer warten | wie Phase 1: statische Dateien kostenlos (angenommen, nicht in dieser Session nachgelesen) | – | erlaubt (ADR 0001) |

## Dateien

| Datei | Aufgabe |
|---|---|
| `src/projekte.ts` | acht Projekte mit Insel, Stand und Code-Hinweis (eine Quelle für Insel, Buch, Textliste) |
| `src/welt.ts` (neu) | Inseln als reine Logik: Namen, Projekte je Insel, Wegweisertext, Ankunftspunkt |
| `src/kontakt.ts` (neu) | Kontaktwege und ihr HTML |
| `src/karten.test.ts` (neu) | gleicht jede Karte in `public/insel/*.tmj` mit `welt.ts` ab |
| `src/buch.ts`, `src/textliste.ts` | private Projekte, „in Arbeit“, Textliste nach Inseln mit Kontakt |
| `src/szenen/InselSzene.ts` | eine Insel je Aufruf, Straßen, Wegweiser, Kontaktboot, Infotafel |
| `public/insel/start.tmj`, `spieleabend.tmj`, `sport.tmj`, `ki-news.tmj` | Karten aus Tiled; `insel.tmj` wird zu `spieleabend.tmj` |
| `index.html` | Inselname in der Hinweisleiste, Stil für Wegweiser und „in Arbeit“ |
| `docs/Grafiken und Lizenzen.md` | neue Kachelsätze, falls welche dazukommen |

### Aufgabe 1: Acht Projekte mit Insel und Stand

**Dateien:**
- Ändern: `src/projekte.ts`, `src/buch.ts`, `src/textliste.ts`
- Neu: `src/welt.ts` (nur die Typen, Rest in Aufgabe 2)
- Test: `src/projekte.test.ts`, `src/buch.test.ts`, `src/textliste.test.ts`

**Schnittstellen:**
- Liefert in `welt.ts`: `type InselId = "start" | "spieleabend" | "sport" | "ki-news"`,
  `type ThemenInsel = Exclude<InselId, "start">`.
- Liefert in `projekte.ts`: `Projekt["id"]` um `"karten-app" | "launcher" | "sport-fantasy" | "football-sim-27" |
  "claude-ecosystem"` erweitert. Neue Felder `insel: ThemenInsel`, `inArbeit: boolean`, `codeHinweis: string`
  (`""` bei öffentlichem Repo, sonst „Code privat“ bzw. „Repo folgt“). `repo: string | null` (`null` = kein Link).

- [x] **Schritt 1: Fehlschlagende Tests schreiben**

```ts
// projekte.test.ts (ersetzt „enthält die drei öffentlichen Projekte“)
it("enthält acht Projekte in der Reihenfolge der Inseln", () => {
  expect(projekte.map((p) => p.id)).toEqual([
    "quiz-poker", "musik-app", "karten-app", "launcher",
    "sport-fantasy", "football-sim-27",
    "tages-dashboard", "claude-ecosystem",
  ]);
});
it.each(["karten-app", "launcher", "sport-fantasy", "football-sim-27"])("%s ist privat und in Arbeit", (id) => {
  const p = projekte.find((x) => x.id === id)!;
  expect(p.repo).toBeNull();
  expect(p.codeHinweis).toBe("Code privat");
  expect(p.inArbeit).toBe(true);
});
it("claude-ecosystem ist die Werkstatt, Repo folgt", () => {
  const p = projekte.find((x) => x.id === "claude-ecosystem")!;
  expect(p.hausthema).toBe("Werkstatt");
  expect(p.repo).toBeNull();
  expect(p.codeHinweis).toBe("Repo folgt");
});
// buch.test.ts
it.each(["karten-app", "claude-ecosystem"])("Buch von %s verlinkt kein Repo", (id) => {
  const p = projekte.find((x) => x.id === id)!;
  for (const seite of SEITEN) expect(buchHtml(p, seite)).not.toContain(`github.com/Matzee3007/${id}`);
  expect(buchHtml(p, "links")).toContain(p.codeHinweis);
});
// textliste.test.ts
it("verlinkt kein privates Repo", () => {
  const html = textlisteHtml(projekte);
  for (const p of projekte.filter((x) => x.repo === null))
    expect(html).not.toContain(`github.com/Matzee3007/${p.id}`);
});
```

Der bestehende Test „hat für jedes Projekt alle Texte“ prüft `repo` nur, wenn es nicht `null` ist, und erwartet dann
`codeHinweis === ""`.

- [x] **Schritt 2: Tests laufen lassen, sie müssen fehlschlagen**

`npx vitest run src/projekte.test.ts src/buch.test.ts src/textliste.test.ts`
Erwartet: FAIL (fünf IDs fehlen, `codeHinweis` unbekannt).

- [x] **Schritt 3: Typen, Daten und Links**

Texte der fünf neuen Projekte als Entwürfe aus README und `CLAUDE.md` ihrer Repos unter
`~/claude-ecosystem/projects/<id>/`, für die Werkstatt aus `~/claude-ecosystem/` (Arbeitsweise `grill-with-docs` →
Plan → TDD → Review, Skills und Agents). Nichts aus Übergaben, Journalen oder privaten Notizen. `live: null`,
`bild: false`. Hausthemen: `karten-app` Kartenstube, `launcher` Startrampe, `sport-fantasy` Stadionkiosk,
`football-sim-27` Vereinsheim, `claude-ecosystem` Werkstatt.
In `buch.ts` und `textliste.ts` steht ohne Repo an Stelle des Links „Repo auf GitHub“ der `codeHinweis` als Text.

- [x] **Schritt 4: Tests und Typen laufen lassen, sie müssen bestehen**

`npm test && npm run typecheck`
Erwartet: PASS, keine Typfehler.

- [x] **Schritt 5: Prüfen und committen**

```bash
bash checks.sh
git add src/projekte.ts src/projekte.test.ts src/welt.ts src/buch.ts src/buch.test.ts src/textliste.ts src/textliste.test.ts
git commit -m "Add five projects with island and private repo note"
```

### Aufgabe 2: Welt als reine Logik

**Dateien:**
- Ändern: `src/welt.ts`
- Test: `src/welt.test.ts`

**Schnittstellen:**
- Nutzt: `Projekt` mit `insel`, `inArbeit` (Aufgabe 1).
- Liefert:
  - `INSELN: readonly { id: InselId; name: string }[]` in der Reihenfolge start, spieleabend, sport, ki-news.
  - `inselName(id: InselId): string`
  - `projekteAuf(insel: InselId, alle: readonly Projekt[]): Projekt[]` in der Reihenfolge von `alle`.
  - `wegweiserHtml(ziel: InselId, pfeil: string, alle: readonly Projekt[]): string`: Pfeil und Inselname, darunter
    die Projektnamen, Projekte in Arbeit mit `<span class="marke">in Arbeit</span>`. Bei `ziel === "start"` nur Pfeil
    und „Startinsel“.
  - `type Kartenort = { name: string; x: number; y: number; von?: InselId }` und
    `ankunft(orte: readonly Kartenort[], von: InselId | null): { x: number; y: number }`: bei `null` der Ort `start`,
    sonst der Ort `ankunft` mit passendem `von`. Wirft mit Nennung von `von`, wenn keiner passt.

- [x] **Schritt 1: Fehlschlagende Tests schreiben**

```ts
it("Startinsel hat keine Häuser, jede Themeninsel höchstens vier", () => {
  expect(projekteAuf("start", projekte)).toEqual([]);
  for (const id of ["spieleabend", "sport", "ki-news"] as const)
    expect(projekteAuf(id, projekte).length).toBeLessThanOrEqual(4);
});
it("ordnet Projekte ihren Inseln zu", () => {
  expect(projekteAuf("sport", projekte).map((p) => p.id)).toEqual(["sport-fantasy", "football-sim-27"]);
});
it("Wegweiser nennt Insel und Projekte, maskiert", () => {
  const html = wegweiserHtml("ki-news", "→", projekte);
  expect(html).toContain("KI &amp; News");
  expect(html).toContain("tages-dashboard");
  expect(html).toContain("claude-ecosystem");
});
it("Wegweiser markiert Projekte in Arbeit", () => {
  expect(wegweiserHtml("spieleabend", "←", projekte)).toMatch(/karten-app.*in Arbeit/s);
});
it("Wegweiser zur Startinsel nennt keine Projekte", () => {
  expect(wegweiserHtml("start", "→", projekte)).not.toContain("quiz-poker");
});
it("Ankunft: ohne Herkunft am Start, sonst am passenden Ankunftspunkt", () => {
  const orte = [
    { name: "start", x: 1, y: 2 },
    { name: "ankunft", x: 3, y: 4, von: "sport" as const },
  ];
  expect(ankunft(orte, null)).toEqual({ x: 1, y: 2 });
  expect(ankunft(orte, "sport")).toEqual({ x: 3, y: 4 });
  expect(() => ankunft(orte, "ki-news")).toThrow("ki-news");
});
```

- [x] **Schritt 2: Tests laufen lassen, sie müssen fehlschlagen**

`npx vitest run src/welt.test.ts`
Erwartet: FAIL, Exporte fehlen.

- [x] **Schritt 3: Funktionen in `src/welt.ts`**, Text über `maskiert` aus `html.ts`.

- [x] **Schritt 4: Tests laufen lassen, sie müssen bestehen**

`npx vitest run src/welt.test.ts`
Erwartet: PASS

- [x] **Schritt 5: Prüfen und committen**

```bash
bash checks.sh
git add src/welt.ts src/welt.test.ts
git commit -m "Add islands as plain logic"
```

### Aufgabe 3: Textliste nach Inseln, Kontakt, „in Arbeit“

**Dateien:**
- Neu: `src/kontakt.ts`
- Ändern: `src/textliste.ts`, `src/buch.ts`, `index.html` (Stil `.marke`)
- Test: `src/kontakt.test.ts`, `src/textliste.test.ts`, `src/buch.test.ts`

**Schnittstellen:**
- Nutzt: `INSELN`, `projekteAuf` (Aufgabe 2).
- Liefert: `KONTAKT: { github: string; email: string }` und `kontaktHtml(): string` (GitHub über `link()`, E-Mail als
  `mailto:`-Link ohne `target`). `textlisteHtml(projekte)` behält die Signatur und gliedert nach `INSELN` ohne
  `start`: je Insel `<section id="liste-insel-<inselId>">` mit `<h2>`, darin die Projekte mit `<h3>`. Oben
  Sprungmarken zu den Inseln und zu `#liste-kontakt`, am Ende `<section id="liste-kontakt">` mit `kontaktHtml()`,
  dann die Namensnennung. Die Anker `liste-<projektId>` bleiben.

- [x] **Schritt 1: Fehlschlagende Tests schreiben**

```ts
// kontakt.test.ts
it("Kontakt: GitHub im neuen Tab, E-Mail als mailto", () => {
  const html = kontaktHtml();
  expect(html).toContain('href="https://github.com/Matzee3007" target="_blank" rel="noopener"');
  expect(KONTAKT.email).toMatch(/^[^@\s]+@[^@\s]+\.[a-z]+$/);
  expect(html).toContain(`href="mailto:${KONTAKT.email}"`);
});
// textliste.test.ts
it("gliedert nach Inseln in fester Reihenfolge, Kontakt am Ende", () => {
  const html = textlisteHtml(projekte);
  const lage = ["liste-insel-spieleabend", "liste-insel-sport", "liste-insel-ki-news", "liste-kontakt"]
    .map((a) => html.indexOf(`id="${a}"`));
  expect(lage.every((i) => i > 0)).toBe(true);
  expect([...lage].sort((a, b) => a - b)).toEqual(lage);
});
it("markiert Projekte in Arbeit", () => {
  expect(textlisteHtml(projekte)).toMatch(/launcher.*in Arbeit/s);
});
// buch.test.ts
it("Buch zeigt „in Arbeit“ auf der Titelseite", () => {
  expect(buchHtml(projekte.find((x) => x.id === "launcher")!, "titel")).toContain("in Arbeit");
});
```

- [x] **Schritt 2: Tests laufen lassen, sie müssen fehlschlagen**

`npx vitest run src/kontakt.test.ts src/textliste.test.ts src/buch.test.ts`
Erwartet: FAIL

- [x] **Schritt 3: `kontakt.ts`, Gliederung der Textliste, Marke im Buch**

Claude legt `kontakt.ts` mit `email: ""` an. Der Entwickler trägt seine Adresse aus der Projektvision selbst ein,
bis dahin bleibt der Kontakt-Test rot.

- [x] **Schritt 4: Tests laufen lassen, sie müssen bestehen**

`npm test`
Erwartet: PASS

- [x] **Schritt 5: Prüfen und committen**

```bash
bash checks.sh
git add src/kontakt.ts src/kontakt.test.ts src/textliste.ts src/textliste.test.ts src/buch.ts src/buch.test.ts index.html
git commit -m "Group text list by island and add contact"
```

### Aufgabe 4: Eine Szene, viele Inseln

**Dateien:**
- Ändern: `src/szenen/InselSzene.ts`, `index.html`
- Umbenennen: `public/insel/insel.tmj` → `public/insel/spieleabend.tmj`
- Neu: `public/insel/start.tmj`, `sport.tmj`, `ki-news.tmj` (erst grob), `src/karten.test.ts`

**Schnittstellen:**
- Nutzt: `InselId`, `INSELN`, `inselName`, `projekteAuf`, `ankunft`, `Kartenort` (Aufgabe 2).
- Karten: Objektebene `orte` mit Punkten `start` (nur Startinsel), `ankunft` (Eigenschaft `von: InselId`), `strasse`
  (Eigenschaft `ziel: InselId`, auf der letzten begehbaren Kachel am Bildrand), `wegweiser` (Eigenschaften
  `ziel: InselId`, `pfeil: string`), dazu wie bisher `schild` und `tuer` (Eigenschaft `projekt`). Der Punkt `steg`
  entfällt. Kachelebenen wie Phase 1: `boden`, `weg`, `deko`, `hindernisse`, `oben`.
- `InselSzene.init(daten: { insel?: InselId; von?: InselId })`: ohne Daten Startinsel, ohne `von` Ort `start`.
  Karte `insel/<insel>.tmj` mit Cache-Schlüssel `karte-<insel>`. Steht die Figur höchstens 8 Pixel vor einem Punkt
  `strasse`, blendet die Kamera aus, dann folgt `this.scene.restart({ insel: ziel, von: aktuelleInsel })`.
- Beim Ereignis `shutdown` entfernt die Szene ihre Etiketten aus `#schilder` und meldet ihre Listener ab
  (`scale` `resize`, Klick auf `#schild-zu`).
- `index.html`: in `#insel-leiste` ein `<span id="insel-name">`, die Szene setzt den Inselnamen.

- [x] **Schritt 0: Versuch** aus dem Kopf durchführen und das Ergebnis dort eintragen. Trägt er nicht: anhalten und
  dem Entwickler sagen, was nicht geht (Regel „Anhalten statt umgehen“).

- [x] **Schritt 1: Fehlschlagenden Test `karten.test.ts` schreiben**

Liest `public/insel/<id>.tmj` für jede `InselId` mit `readFileSync`:

```ts
it.each(INSELN.map((i) => i.id))("Karte %s hat 30 × 17 Kacheln und alle Ebenen", (id) => { … });
it.each(INSELN.map((i) => i.id))("Karte %s zeigt genau die Projekte ihrer Insel", (id) => {
  // Projekte der Schilder ohne "baustelle" in beliebiger Reihenfolge === projekteAuf(id, projekte),
  // zu jedem Schild eines Projekts gibt es eine Tür mit demselben `projekt`.
});
it.each(INSELN.map((i) => i.id))("jede Straße auf %s hat auf der Zielinsel eine Ankunft von hier", (id) => { … });
it("nur die Startinsel hat einen Startpunkt", () => { … });
```

- [x] **Schritt 2: Test laufen lassen, er muss fehlschlagen**

`npx vitest run src/karten.test.ts`
Erwartet: FAIL (`start.tmj`, `sport.tmj`, `ki-news.tmj` fehlen).

- [x] **Schritt 3: `InselSzene` umbauen**

Wie in „Schnittstellen“. `main.ts` startet unverändert `[InselSzene, HausSzene]`, die Insel startet ohne Daten.
`hausBetreten` und `zurueckAusDemHaus` bleiben, sie wecken dieselbe Insel.

- [x] **Schritt 4: Karten grob anlegen**

`start.tmj`: Wasser, Insel, Park mit Teich, Startpunkt, drei Straßen mit `strasse` und `ankunft`, noch ohne
Wegweiser, Hafen und Stimmung. `spieleabend.tmj`: Steg weg, Straße rechts mit `strasse` (`ziel: start`) und
`ankunft` (`von: start`), Häuser wie in Aufgabe 5. `sport.tmj` und `ki-news.tmj`: Kopie mit Straße an der
richtigen Seite, Häuser der Insel nach Aufgabe 5, noch ohne Deko.

- [x] **Schritt 5: Test laufen lassen, er muss bestehen; im Browser prüfen** (`npm run dev`)

`npx vitest run src/karten.test.ts` → PASS. Im Browser: Startinsel → links Spieleabend → zurück → rechts KI & News
→ zurück → unten Sport → zurück → Spieleabend. Dort: Leertaste vor `quiz-poker` öffnet das Schild genau einmal, in
`#schilder` stehen nur Etiketten dieser Insel (Entwicklerwerkzeuge). Ins Haus und hinaus: Figur steht vor der Tür auf
Spieleabend. Textliste öffnen und schließen: dieselbe Insel, Figur steht still. Keine Warnung in der Konsole.

- [x] **Schritt 6: Prüfen und committen**

```bash
bash checks.sh
git add -A src public/insel index.html
git commit -m "Switch between islands along roads"
```

### Aufgabe 5: Inseln gestalten und Wegweiser

**Dateien:**
- Ändern: `public/insel/start.tmj`, `spieleabend.tmj`, `sport.tmj`, `ki-news.tmj`, `src/szenen/InselSzene.ts`,
  `index.html`, `docs/Grafiken und Lizenzen.md`
- Test: `src/karten.test.ts` (aus Aufgabe 4)

**Schnittstellen:**
- Nutzt: `wegweiserHtml` (Aufgabe 2), Punkte `wegweiser` (Aufgabe 4).

- [x] **Schritt 1: Fehlschlagenden Test ergänzen**

```ts
it.each(INSELN.map((i) => i.id))("jede Straße auf %s hat einen Wegweiser zum selben Ziel", (id) => { … });
```

`npx vitest run src/karten.test.ts` → FAIL (noch keine Wegweiser).

- [x] **Schritt 2: Karten zeichnen**

Claude zeichnet, der Entwickler öffnet die Karten in Tiled und ändert, was ihm nicht gefällt.
- `start.tmj` nach Mock D1: Wegweiser an jeder Abzweigung am Park, Hafen oben Mitte (Steg-Kacheln) mit einem Boot aus
  dem Paket, Straßenenden in der Stimmung der Zielinsel (siehe Feste Vorgaben).
- `spieleabend.tmj`: oben links `musik-app`, oben rechts `karten-app`, unten links `quiz-poker`, unten rechts
  `launcher` (wie Phase 1, `tages-dashboard` und Baustelle ersetzt), Wegweiser „Startinsel“ an der Straße.
- `sport.tmj`: `sport-fantasy` oben links, `football-sim-27` oben rechts, unten zwei Baustellen, Straße oben.
- `ki-news.tmj`: `tages-dashboard` oben links, `claude-ecosystem` oben rechts, unten zwei Baustellen, Straße links.
- Dinge am Haus passend zum Hausthema aus dem Paket.

Umgesetzt (2026-12-03): Stimmung je Insel über Wegbelag (Spieleabend Erde, Sport Rasenweg, KI & News Steinpflaster),
Fahnen in der Inselfarbe und Kleinkram (Fass, Zeitungen). Das Boot ist im Paket keine Kachel, sondern eine eigene
Grafik (`Backgrounds/Vehicles/Boat.png`); es kommt deshalb mit dem Kontaktboot in Aufgabe 6. Durchsicht in Tiled durch
den Entwickler steht noch aus.

- [x] **Schritt 3: Wegweiser und Marke in `InselSzene`**

Je Punkt `wegweiser` ein dauerhaft sichtbares HTML-Etikett in `#schilder` mit `wegweiserHtml(ziel, pfeil, projekte)`,
platziert wie die Schild-Etiketten, Stil wie Mock D1 (dunkles Holz, Inselname groß, Projekte klein). Schilder von
Projekten in Arbeit zeigen im Etikett und im ausgeklappten Schild die Marke „in Arbeit“.

- [x] **Schritt 4: Test laufen lassen, er muss bestehen; im Browser prüfen**

`npx vitest run src/karten.test.ts` → PASS. Am Startpunkt sind alle drei Wegweiser mit Inselnamen und Projekten
lesbar, ohne zu laufen. Jede Straße führt zur Insel, die ihr Wegweiser nennt. Fenster kleiner und größer ziehen:
Etiketten bleiben an ihren Wegweisern.

- [x] **Schritt 5: Prüfen und committen**

```bash
bash checks.sh
git add -A public/insel src index.html "docs/Grafiken und Lizenzen.md"
git commit -m "Draw islands and add signposts"
```

### Aufgabe 6: Kontaktboot und Infotafel

**Dateien:**
- Ändern: `src/szenen/InselSzene.ts`, `index.html`, `public/insel/start.tmj`, `docs/Grafiken und Lizenzen.md`
- Neu: `public/insel/boat.png` (Boot aus Aufgabe 5 hierher verschoben)
- Test: `src/karten.test.ts`

**Schnittstellen:**
- Nutzt: `kontaktHtml()` (Aufgabe 3), neue Punkte `kontakt` und `infotafel` in `start.tmj`.
- Das Kontaktboot verhält sich wie ein Schild (Leertaste, Enter, Klick, `Esc`). Die Schild-Box zeigt dann „Kontakt“
  und `kontaktHtml()` statt der Kurzinfo, ohne Hinweis auf eine Tür. Dauerhaft steht das Etikett
  „Kontakt · GitHub“ am Boot (geändert 2026-12-03 nach Rückfrage: unter dem Boot, weil darüber der Bildrand ist).
- Die Infotafel hat das Etikett „Infotafel: alle Projekte als Text“. Leertaste, Enter oder Klick davor setzen
  `location.hash = "#liste"`.

- [x] **Schritt 1: Fehlschlagenden Test ergänzen**

```ts
it("nur die Startinsel hat Kontaktboot und Infotafel, je genau einmal", () => { … });
```

- [x] **Schritt 2: Test laufen lassen, er muss fehlschlagen**

`npx vitest run src/karten.test.ts`
Erwartet: FAIL (Punkte fehlen).

- [x] **Schritt 3: Punkte in `start.tmj` und Verhalten in `InselSzene`**

- [x] **Schritt 4: Test laufen lassen, er muss bestehen; im Browser prüfen**

`npx vitest run src/karten.test.ts` → PASS. Im Browser: vor dem Boot Leertaste → GitHub und E-Mail, beide Links
funktionieren, `Esc` schließt. Vor der Infotafel Leertaste → Textliste, „Zur Insel“ führt zurück auf die
Startinsel.

- [x] **Schritt 5: Prüfen und committen**

```bash
bash checks.sh
git add src index.html public/insel/start.tmj
git commit -m "Add contact boat and info board"
```

### Aufgabe 7: Texte freigeben und deployen

**Dateien:**
- Ändern nur, was der Entwickler an Texten korrigiert (`src/projekte.ts`).

Freigabe (2026-12-03): Der Entwickler hat alle Texte ohne Änderung freigegeben, Schritt 2 brauchte keinen Commit.
`grep` in `dist` fand keinen Link auf ein privates Repo.

- [x] **Schritt 1: Texte vorlegen**

Claude zeigt die Texte der fünf neuen Projekte (Kurzinfo, Was es kann, Stack, Wie mit KI) im Gespräch. Der
Entwickler prüft sie auf Richtigkeit und darauf, dass nichts Privates darin steht.

- [x] **Schritt 2: Korrekturen einarbeiten, prüfen und committen**

```bash
bash checks.sh
git add src/projekte.ts
git commit -m "Apply reviewed project texts"
```

- [x] **Schritt 3: Kein privates Repo im Ergebnis**

```bash
npm run build
grep -rE 'github.com/Matzee3007/(karten-app|launcher|sport-fantasy|football-sim-27|claude-ecosystem)' dist
```

Erwartet: keine Ausgabe (Exit-Code 1).

- [x] **Schritt 4: Deployen** (nach Freigabe)

`npm run deploy`. Danach ergibt
`/usr/bin/curl -s -o /dev/null -w '%{http_code}' https://portfolio.matzee3007.workers.dev/insel/start.tmj` den Wert
`200`. Der Entwickler läuft online einmal über alle Inseln.

Deployt am 2026-12-03 nach Merge von PR #14 (Version `199b1790`): `/`, `insel/start.tmj`, `insel/sport.tmj` und
`insel/boat.png` antworten mit `200`. Der Rundgang des Entwicklers online steht als Vorschlag in der Übergabe.
