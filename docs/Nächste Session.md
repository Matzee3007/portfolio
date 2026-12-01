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

**Aus dem Ecosystem (2026-12-01): KI-Idee „Inselbewohner, der Fragen beantwortet“** (aus einer Stellenanzeige als
Lernkarte, Begriffe im [KI-Kompass](https://claude.ai/artifact/3bW7k5dqcdV2GaVUJp6izD)). Eine Figur auf der Insel beantwortet Besucherfragen zu den Projekten
aus deren öffentlichen READMEs und ADRs, mit Link zur Quelle (RAG). Das passt zum Ziel der Projektvision, zu zeigen, wie
ich mit KI arbeite. Lernziele: RAG-Pipeline, Embedding-Modell, Chunking, Hybridsuche, Reranking, Kontextaufbereitung,
Recall, Latenz, Kosten. Öffentlich, deshalb nur öffentliche Inhalte, Schutz gegen Prompt Injection, Tageslimit und
Kennzeichnung. In `/grill-with-docs Projektvision schärfen` als mögliche spätere Phase einbringen, gebaut frühestens nach Phase 2.

## Passende Skills

- `grill-with-docs`: Projektvision und Phasen schärfen
- `plan-schreiben`: Plan für Phase 0
- `tdd`: der erste Test
