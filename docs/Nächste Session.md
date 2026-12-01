---
titel: Nächste Session
status: aktiv
erstellt: 2026-12-01
tags: [session, übergabe]
---

# Nächste Session

Stand vom 2026-12-01. Gehört zu [[projects/portfolio/docs/Projektvision|Projektvision]]. Angelegt von `/projekt-starten`, ab dem ersten
Session-Ende schreibt der Skill `naechste-session` diese Datei.

## Stand bei Sessionende

- **Branch:** `main` (Initial-Commit)
- **Offene PRs:** keine
- **Nicht committet:** nichts

## Vor dem Start

1. Claude Code im Projektordner starten, damit die Projekt-`CLAUDE.md` geladen wird:

   ```bash
   cd ~/claude-ecosystem/projects/portfolio
   claude
   ```

## Womit es weitergeht

**Phase 0 – Fundament** beginnt. Die erste Aufgabe:

1. `/grill-with-docs Projektvision schärfen`: Ziel, Zielgruppe, Abgrenzung und Phasen in Fragerunden klären.
   Fachbegriffe landen dabei in `docs/Glossar.md`, Entscheidungen als ADR.
2. Danach mit `plan-schreiben` den Plan für den Rest von Phase 0 schreiben. Erster Test und `checks.sh` stehen
   schon (grün am 2026-12-01).
3. Erster echter Deploy: im eigenen Terminal-Fenster `npx wrangler login`, dann `npm run deploy`. „Fertig, wenn“
   von Phase 0: die leere Szene läuft unter `….workers.dev`. Danach im Ecosystem das Rezept „Phaser mit Cloudflare“
   in `STACKS.md` ergänzen (eigener PR dort).

## Passende Skills

- `grill-with-docs`: Projektvision und Phasen schärfen
- `plan-schreiben`: Plan für Phase 0
- `tdd`: der erste Test
