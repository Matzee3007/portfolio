# AGENTS.md – Portfolio – Projekt-Insel

Diese Datei lädt Codex bei jedem Start in diesem Projekt automatisch. Sie enthält den
dauerhaften Projektkontext. Die ausführliche Vision steht in `docs/Projektvision.md`.
Projektunabhängige Regeln (Arbeitsweise, Git, Phasenwechsel, Doku-Konventionen, Antwortstil)
stehen in der globalen `~/.codex/AGENTS.md` (Quelle im Repo `claude-ecosystem`, `codex/AGENTS.md`).

## Projektziel

Eine begehbare 2D-Pixel-Insel im Browser als Portfolio: Jedes Projekt ist ein Haus, eine Figur läuft hin, ein Schild
nennt das Projekt, im Haus stehen die ausführlichen Angaben. Besucher (Interessierte und Personalverantwortliche bei Bewerbungen) sollen staunen
und in wenigen Minuten sehen, was ich gebaut habe. Stimmung wie gemütliche Farmspiele, aber eigene Grafiken.

Gleichwertiges Ziel ist das **Lernen**: eine Spielwelt im Browser mit Phaser bauen, dazu Hosting bei Cloudflare
und eine eigene Domain.

## Stack

- **Sprache:** TypeScript 6 (nicht 7: `typescript-eslint` unterstützt nur `<6.1`)
- **Spielwelt:** Phaser 4
- **Bauen und lokal starten:** Vite 8
- **Tests:** Vitest
- **Prüfen und Formatieren:** ESLint, Prettier
- **Hosting:** Cloudflare Workers mit Static Assets (`wrangler deploy`, kein Worker-Code)

Begründung in `docs/adr/0001-stack.md`.

## Architekturprinzipien

1. **Kontext liegt in Dateien** (`AGENTS.md`, `docs/`), nicht im Chatverlauf.
2. **Statische Seite:** kein Server-Code, keine Datenbank, kein Login.
3. **Bedienbar vor verspielt:** Hinweis je Szene und eine Textliste aller Projekte als Ausweg.
4. **Eigene oder frei lizenzierte Grafiken**, Lizenz und Quelle in `docs/`. Nichts aus bestehenden Spielen.
5. **Kein Datenversand an Dritte:** kein Tracking, keine Telemetrie.
6. **Reine Logik ohne Phaser** in eigenen Dateien, damit Vitest sie ohne Browser testen kann.

## Repo-Struktur

```
index.html            Einstieg, lädt src/main.ts
src/main.ts           startet das Phaser-Spiel
src/szenen/           Phaser-Szenen
src/*.ts              reine Logik, Tests daneben als *.test.ts
public/               statische Dateien (Favicon, später Grafiken)
docs/                 Projektvision, ADRs, Journale, Mocks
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
der globalen `AGENTS.md`. Roadmap und Phasen stehen in `docs/Projektvision.md`.
