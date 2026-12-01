---
titel: Nächste Session
status: aktiv
erstellt: 2026-12-01
tags: [session, übergabe]
---

# Nächste Session

Stand vom 2026-12-01. Gehört zu [[projects/portfolio/docs/Projektvision|Projektvision]], letztes Journal: [[Lernjournal Phase 0 - Projektstart]].

## Stand bei Sessionende

- **Branch:** `main` (nach dem Merge von PR #4)
- **Offene PRs:** keine
- **Nicht committet:** nichts
- **Online:** <https://portfolio.matzee3007.workers.dev> (leere Startszene)

## Vor dem Start

1. Claude Code im Projektordner starten, damit die Projekt-`CLAUDE.md` geladen wird:

   ```bash
   cd ~/claude-ecosystem/projects/portfolio
   claude
   ```

## Womit es weitergeht

**Phase 0 ist abgeschlossen** (Roadmap abgehakt, PRs #2–#4). Die nächste Session beginnt mit **Phase 1 – Durchstich**
(Inhalt und „Fertig, wenn“ in der Roadmap der Projektvision).

1. Zuerst fragen, ob vorher etwas anderes ansteht: neue Ideen, Skills, Tools oder Restpunkte. Vorschläge:
   - Bündelgröße 1,3 MB (fast alles Phaser): gehört laut Roadmap zu Phase 3, nur zur Kenntnis.
   - Ungeklärt, warum `grep` den Titel mit Gedankenstrich nicht fand (Journal, „Fehler und Lösungen“).
2. Anstehende Entscheidungen aus dem Journal, bitte bestätigen oder umdrehen (alle „ungefragt“):
   - Ecosystem-Änderungen in einem Git-Worktree statt Branchwechsel, wenn dort ein fremder Branch ausgecheckt ist.
   - `ADRESSE` in `scripts/datenbank.ts` von quiz-poker nur ersetzt, nicht aus `BETTER_AUTH_URL` gelesen.
   - Titel der Seite in zwei Teilen prüfen.
   - Stack-Rezept bleibt beim Stand `e60ff42`.
3. `docs/Tools für später.md` für Phase 1 prüfen (derzeit leer).
4. Mit `/grill-with-docs` die offenen Punkte von Phase 1 klären: welches CC0-Paket (legt Kachelgröße und Farben fest,
   [[projects/portfolio/docs/adr/0002-grafiken-cc0-dann-eigene|ADR 0002]]), Aufbau der Insel, Steuerung am Laptop.
   Den Parkplatz „Was steht auf einer Projektkarte?“ mit einem Mock (Agent `mock-bauer`) entscheiden.
5. Danach `/plan-schreiben` für Phase 1, dann bauen mit `tdd`.

## Passende Skills

- `grill-with-docs`: offene Fragen von Phase 1 klären
- `plan-schreiben`: Plan für Phase 1
- `tdd`: reine Logik (z. B. Wege, Abstand zum Haus) testgetrieben bauen
