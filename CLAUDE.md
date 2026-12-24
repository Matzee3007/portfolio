# CLAUDE.md – Portfolio – Projekt-Stadt

Diese Datei lädt Claude Code bei jedem Start in diesem Projekt automatisch. Sie enthält den
dauerhaften Projektkontext. Die ausführliche Vision steht in `docs/Projektvision.md`.
Projektunabhängige Regeln (Arbeitsweise, Git, Phasenwechsel, Doku-Konventionen, Antwortstil)
stehen in der globalen `~/.claude/CLAUDE.md` (Repo `claude-ecosystem`, `config/CLAUDE.md`).

## Projektziel

Eine Stadt im Browser als Portfolio: Jedes Projekt ist ein Haus. Ein vorgerenderter Kameraflug (Blender, Cycles)
führt per Scroll vom Tor durch die Stadt und hält an jedem Projekthaus, dort zeigt eine Tafel das Projekt. Besucher
(Interessierte und Personalverantwortliche bei Bewerbungen) sollen staunen und in wenigen Minuten sehen, was ich
gebaut habe. Stil: Miniatur-Stadt mit Lichtsäulen an den Projekthäusern, möglichst realistisch, nicht verspielt
(ADR 0007, 0008). Die frühere 2D-Pixel-Insel in Phaser ist seit 2026-12-24 entfernt.

Gleichwertiges Ziel ist das **Lernen**: eine 3D-Szene per Skript bauen und vorrendern, Videos per Scroll steuern,
dazu Hosting bei Cloudflare und eine eigene Domain.

## Stack

- **Sprache:** TypeScript 6 (nicht 7: `typescript-eslint` unterstützt nur `<6.1`)
- **Stadt:** vorgerenderte Videos aus Blender 5.3 (Cycles), Abspieler in TypeScript
- **Bauen und lokal starten:** Vite 8
- **Tests:** Vitest
- **Prüfen und Formatieren:** ESLint, Prettier
- **Hosting:** Cloudflare Workers mit Static Assets (`wrangler deploy`, kein Worker-Code)

Begründung in `docs/adr/0001-stack.md` und `docs/adr/0007-vorgerenderter-flug-durch-3d-stadt.md`.

## Architekturprinzipien

1. **Kontext liegt in Dateien** (`CLAUDE.md`, `docs/`), nicht im Chatverlauf.
2. **Statische Seite:** kein Server-Code, keine Datenbank, kein Login.
3. **Bedienbar vor verspielt:** Hinweis je Szene und eine Textliste aller Projekte als Ausweg.
4. **Eigene oder frei lizenzierte Grafiken**, Lizenz und Quelle in `docs/`. Nichts aus bestehenden Spielen, keine
   echten Gebäude oder Marken. Einzige Ausnahme: Vereinslogos in den Fun-Fact-Bannern, nur als HTML-Overlay (ADR 0009).
5. **Kein Datenversand an Dritte:** kein Tracking, keine Telemetrie.
6. **Reine Logik ohne DOM** in eigenen Dateien, damit Vitest sie ohne Browser testen kann.

## Repo-Struktur

```
index.html            Einstieg: Bühne des Flugs, Textliste (beim Bauen eingesetzt), lädt src/main.ts
vite.config.ts        setzt die Textliste beim Bauen in index.html ein
src/main.ts           startet den Flug durch die Stadt
src/flug/             Abspieler, Steuerung und Daten des Flugs (flug.json)
src/stadt.css         Gestaltung von Stadt und Textliste
src/*.ts              reine Logik, Tests daneben als *.test.ts
public/               statische Dateien (Favicon, Schriften, Haltbilder, Projektbilder; Videos nicht versioniert)
docs/                 Projektvision, ADRs, Journale, Mocks
werkzeuge/stadt/      Blender-Skripte der Stadt, Render-Läufe (Ausgaben in ausgabe/, nicht versioniert)
werkzeuge/abspieler/  Videos, Haltbilder und Abspielseite aus den Renders (ADR 0010)
wrangler.jsonc        Cloudflare-Hosting: lädt dist/ hoch
checks.sh             alle Prüfungen
```

## Befehle

```bash
npm install            # Abhängigkeiten installieren
npm run dev            # lokal starten (Adresse steht in der Ausgabe)
npm run lint           # ESLint
npm test               # Vitest
npm run check          # Lint, Format, Typen, Tests, Build
npm run deploy         # bauen und zu Cloudflare hochladen (braucht Anmeldung: npx wrangler login)
```

Vor jedem Commit und vor `/code-review`: `bash checks.sh` (führt alle Prüfbefehle aus, Exit-Code 0 heißt grün).

## Dokumentation

Allgemeine Konventionen (ADRs, Lernjournale, Tool-Notizen, Skills, Tools für später) stehen in
der globalen `CLAUDE.md`. Roadmap und Phasen stehen in `docs/Projektvision.md`.
