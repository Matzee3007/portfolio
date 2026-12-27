# CLAUDE.md – Portfolio – Desktop

Diese Datei lädt Claude Code bei jedem Start in diesem Projekt automatisch. Sie enthält den
dauerhaften Projektkontext. Die ausführliche Vision steht in `docs/Projektvision.md`.
Projektunabhängige Regeln (Arbeitsweise, Git, Phasenwechsel, Doku-Konventionen, Antwortstil)
stehen in der globalen `~/.claude/CLAUDE.md` (Repo `claude-ecosystem`, `config/CLAUDE.md`).

## Projektziel

Ein simulierter Desktop im Browser als Portfolio: Besucher (Interessierte und Personalverantwortliche bei Bewerbungen)
öffnen Projekte in Fenstern, starten einige direkt als Programm und sehen in wenigen Minuten, was ich gebaut habe. Stil:
realistisch, aber eigenständig, keine Kopie von macOS oder Windows (ADR 0012, freigegebener Mock:
`docs/mocks/2026-12-27-desktop-programme.html`).

**Stand:** Online und in `src/` ist noch der Flug durch die 3D-Stadt, bis der Umbau fertig ist. Repo-Struktur und die
Zeile „Stadt“ im Stack beschreiben diesen Stand.

Gleichwertiges Ziel ist das **Lernen**: eine Oberfläche mit Fenstern in TypeScript bauen, andere Apps per iframe
einbetten, dazu Hosting bei Cloudflare und eine eigene Domain.

## Stack

- **Sprache:** TypeScript 6 (nicht 7: `typescript-eslint` unterstützt nur `<6.1`)
- **Stadt:** vorgerenderte Videos aus Blender 5.3 (Cycles), Abspieler in TypeScript
- **Bauen und lokal starten:** Vite 8
- **Tests:** Vitest
- **Prüfen und Formatieren:** ESLint, Prettier
- **Hosting:** Cloudflare Workers mit Static Assets (`wrangler deploy`, kein Worker-Code)

Begründung in `docs/adr/0001-stack.md` und `docs/adr/0012-desktop-statt-stadt.md`.

## Architekturprinzipien

1. **Kontext liegt in Dateien** (`CLAUDE.md`, `docs/`), nicht im Chatverlauf.
2. **Statische Seite:** kein Server-Code, keine Datenbank, kein Login. Ab Phase 4 Server-Code nur für Mat-Bot (ADR 0003).
3. **Bedienbar vor verspielt:** Der Desktop erklärt sich selbst, keine zweite Ansicht für Besucher. Alles geht mit Maus,
   Touch, Tastatur und Screenreader. Projekttexte stehen zusätzlich unsichtbar im HTML (ADR 0012).
4. **Eigene oder frei lizenzierte Grafiken**, Lizenz und Quelle in `docs/`. Nichts aus bestehenden Spielen, keine
   echten Gebäude oder Marken. Einzige Ausnahme: Vereinswappen bei Fun Facts und in Projektbildern (ADR 0012).
5. **Kein Datenversand an Dritte:** kein Tracking, keine Telemetrie. Eigene Apps laden im Fenster erst nach einem Klick,
   private Projekte nur als Demo mit Beispieldaten. Ab Phase 4 gehen Fragen an Mat-Bot an einen KI-Anbieter, mit Hinweis.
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
