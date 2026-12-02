---
titel: Nächste Session
status: aktiv
erstellt: 2026-12-02
tags: [session, übergabe]
---

# Nächste Session

Stand vom 2026-12-02. Gehört zu [[projects/portfolio/docs/Projektvision|Projektvision]], letztes Journal: [[Lernjournal Phase 1 - Durchstich]].

## Stand bei Sessionende

- **Branch:** `main` (nach dem Merge von PR #9)
- **Offene PRs:** keine
- **Nicht committet:** nichts
- **Online:** <https://portfolio.matzee3007.workers.dev> (Insel, Schilder, Hausinneres, Textliste)

## Vor dem Start

1. Claude Code im Projektordner starten, damit die Projekt-`CLAUDE.md` geladen wird:

   ```bash
   cd ~/claude-ecosystem/projects/portfolio
   claude
   ```

## Wartet auf dich

- [ ] Bild von `tages-dashboard` für das Buch im Hausinneren (blockiert: nichts, bis dahin steht dort „Bild folgt“)
  - Bildschirmfoto der eingeloggten Seite (PNG, etwa 1280 × 800, ohne private Daten), z. B. nach `~/Downloads`
  - Erwartet: Claude legt es als `public/haus/bilder/tages-dashboard.png` ab und setzt `bild: true` in
    `src/projekte.ts`

## Womit es weitergeht

**Phase 1 ist abgeschlossen** (Roadmap abgehakt, PRs #6–#9). Die nächste Session beginnt mit **Phase 2 – Ganze
Insel** (Roadmap in der Projektvision: alle Projekte als Häuser mit echten Inhalten aus ihren Repos, Über mich,
Kontakt).

1. Zuerst fragen, ob vorher etwas anderes ansteht: neue Ideen, Skills, Tools oder Restpunkte. Vorschläge:
   - Bild von `tages-dashboard` (siehe „Wartet auf dich“)
   - Bündelgröße 1,3 MB (fast alles Phaser) und weniger einzelne Dateien: gehört laut Roadmap zu Phase 3, nur zur
     Kenntnis
   - Aus dem Journal von Phase 0 noch ungeklärt: warum `grep` den Titel mit Gedankenstrich nicht fand
2. `docs/Tools für später.md` für Phase 2 prüfen (derzeit leer).
3. **Anstehende Entscheidungen** (fällige Parkplätze, Auslöser „wenn Phase 2 beginnt“), mit `/grill-with-docs`
   klären, bevor gebaut wird:
   - Bekommen private Projekte ein Haus (Beschreibung und Bilder, ohne Code-Link), und wird `claude-ecosystem` ein
     eigenes Gebäude (Werkstatt)? Was davon darf öffentlich sein? Schwer umkehrbar, weil es bestimmt, was online steht.
   - Reicht ein Bildschirm für alle Häuser, oder braucht die Insel eine Kamera, die der Spielfigur folgt?
   - Gegenstände im Hausinneren je Projekt, die symbolisch für seine Tools stehen.
4. Danach `/plan-schreiben` für Phase 2, dann bauen mit `tdd`.

### Aus dem Ecosystem (2026-12-02): Stack-Pakete und `checks.sh`

Eigener kleiner PR, gern vor dem nächsten Schritt der Phase ([[0032-stack-pakete-als-lokaler-marktplatz|ADR 0032]], Plan [[docs/plaene/2026-12-02-stack-pakete|Stack-Pakete]]).

- [ ] In `.claude/settings.json` die Pakete einschalten (Block `enabledPlugins` anlegen oder ergänzen):

  ```json
  "enabledPlugins": {
    "web-ts@ecosystem-stacks": true
  }
  ```
- [ ] Prüfen: neue Session im Projekt starten, eine `.ts`-Datei ändern lassen, die Statusmeldung „Prettier und ESLint prüfen die Datei …“ erscheint.

## Passende Skills

- `grill-with-docs`: Parkplätze und Inhalt von Phase 2 klären
- `plan-schreiben`: Plan für Phase 2
- `tdd`: reine Logik testgetrieben bauen
