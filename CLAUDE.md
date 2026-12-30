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

Vorher zeigte die Seite eine Pixel-Insel, danach einen Flug durch eine 3D-Stadt. Beide sind nur noch in der Git-Geschichte,
ihre Entwürfe stehen im Lernweg und im Papierkorb der Seite.

Gleichwertiges Ziel ist das **Lernen**: eine Oberfläche mit Fenstern in TypeScript bauen, andere Apps per iframe
einbetten, dazu Hosting bei Cloudflare und eine eigene Domain.

## Stack

- **Sprache:** TypeScript 6 (nicht 7: `typescript-eslint` unterstützt nur `<6.1`)
- **Desktop:** HTML, CSS und TypeScript ohne Framework, Hintergrundbild und Symbole aus Blender 5.3
- **Bauen und lokal starten:** Vite 8
- **Tests:** Vitest für die Logik, Playwright für die Bedienung in Chromium und WebKit (Safari)
- **Prüfen und Formatieren:** ESLint, Prettier
- **Hosting:** Cloudflare Workers mit Static Assets (`wrangler deploy`), Worker-Code nur für Mat-Bot
- **Mat-Bot:** Workers AI, Vectorize und ein Durable Object als Zähler (ADR 0014)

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
index.html               Gerüst: Anmeldung, Menüleiste, Fläche, App-Leiste, Textfassung (beim Bauen eingesetzt)
vite.config.ts           setzt die Textfassung beim Bauen in index.html ein
src/main.ts              startet den Desktop
src/projekte.ts          Angaben zu allen Projekten, die eine Quelle für Desktop und Textfassung
src/profil.ts, kontakt.ts  Name, Rolle, Leitsatz, E-Mail, GitHub
src/textliste.ts         Textfassung für Browser ohne JavaScript und Suchmaschinen
src/desktop/desktop.ts   Zustand ins DOM übertragen, Maus, Tasten, Anmelden und Abmelden
src/desktop/fenster.ts, verlauf.ts, menues.ts, terminal.ts   reine Logik
src/desktop/programme.ts, programm-fenster.ts   Projekte, die im Fenster laufen: Quiz-Poker (iframe), Dashboard-Demo
src/desktop/dashboard.ts, dashboard-daten.ts   Demo des Tages-Dashboards: reine Logik und erfundene Beispieldaten
src/desktop/dashboard-fenster.ts, dashboard.css   Demo im Fenster: Klicks, laufende Partie, Gestaltung
src/desktop/inhalte.ts   Inhalte der Fenster; lernwege.ts und entwuerfe.ts sind die Texte dazu
src/desktop/desktop.css  Gestaltung nach dem Mock
src/matbot/vertrag.ts    Typen, die Seite und Worker austauschen
worker/                  Mat-Bot auf dem Server: antwort.ts und limit.ts reine Logik, index.ts verbindet Cloudflare
werkzeuge/matbot/        Texte zerlegen, Suchindex bauen, Testfragen
src/**/*.test.ts         Tests der Logik, neben der Datei
browser/                 Prüfungen im echten Browser (Playwright)
public/                  statische Dateien (Favicon, Schriften, Hintergründe, Bilder)
docs/                    Projektvision, ADRs, Pläne, Journale, Mocks
werkzeuge/symbole/       Blender-Skript für die Symbole in public/desktop/symbole/ (ADR 0013)
werkzeuge/stadt, abspieler  frühere Stadt, von der Seite nicht mehr benutzt
wrangler.jsonc           Cloudflare-Hosting: lädt dist/ und den Worker hoch
checks.sh                alle Prüfungen
```

## Befehle

```bash
npm install            # Abhängigkeiten installieren
npm run dev            # lokal starten (Adresse steht in der Ausgabe)
npm run dev:bot        # Mat-Bot dazu starten (Modell und Suche bei Cloudflare, Zähler lokal)
npm run dev:bot -- --var OLLAMA_MODELL:qwen3.5:9b   # Antworten vom lokalen Modell, die erste Frage lädt es nur
npm run matbot:index   # Suchindex neu bauen, nach Änderungen an Projekttexten, READMEs oder ADRs
npm run matbot:fragen  # Testfragen: Findet die Suche die richtigen Quellen?
npm run lint           # ESLint
npm test               # Vitest
npm run test:browser   # Playwright, einmalig nötig: npx playwright install chromium webkit
npm run check          # Lint, Format, Typen, Tests, Build
npm run deploy         # bauen und zu Cloudflare hochladen (braucht Anmeldung: npx wrangler login)
```

Vor jedem Commit und vor `/code-review`: `bash checks.sh` (führt alle Prüfbefehle aus, Exit-Code 0 heißt grün).

## Dokumentation

Allgemeine Konventionen (ADRs, Lernjournale, Tool-Notizen, Skills, Tools für später) stehen in
der globalen `CLAUDE.md`. Roadmap und Phasen stehen in `docs/Projektvision.md`.
