---
titel: "ADR 0010: Werkzeuge für Szene und Abspieler im Repo unter werkzeuge/"
status: akzeptiert
erstellt: 2026-12-23
tags: [adr, architektur, repo, werkzeuge]
---

# ADR (Architecture Decision Record) 0010: Werkzeuge für Szene und Abspieler im Repo unter `werkzeuge/`

## Kontext

Die Stadt aus [[projects/portfolio/docs/adr/0007-vorgerenderter-flug-durch-3d-stadt|ADR 0007]] entsteht aus
Blender-Skripten. Bis zum 2026-12-13 lagen sie nur im Scratchpad der Claude-Sitzung. Zwischen dem 13. und dem
21. Dezember hat das System den Scratchpad geleert, und alle Szene-Skripte waren weg. Sie mussten aus den
Sitzungsprotokollen rekonstruiert werden. Die Ausgaben (Einzelbilder, Videos) sind dagegen groß: Ein Flug hat
1993 Bilder zu je etwa 1,5 MB.

## Entscheidung

- Skripte für Szene, Kamera, Rendern und Abspieler liegen im Repo unter `werkzeuge/`: `werkzeuge/stadt/` (Blender)
  und `werkzeuge/abspieler/` (Videos und Abspielseite).
- **Ausgaben bleiben draußen:** `werkzeuge/stadt/.gitignore` schließt `ausgabe/`, Bilder, Videos und
  Blender-Dateien aus. `werkzeuge/stadt/ausgabe/` ist für ESLint und Prettier ausgeschlossen,
  `werkzeuge/abspieler/` für Prettier (die Vorlage `src.html` ist kein gültiges HTML).
- `werkzeuge/` gehört nicht zum Build der Seite. Was die Seite braucht (Videos, Haltbilder), kommt später gezielt
  nach `public/`.

## Alternativen

- **Scratchpad oder `/tmp`:** kann jederzeit geleert werden, siehe Kontext.
- **Eigenes Repo für die Szene:** trennt sauber, aber Szene und Seite hängen eng zusammen (Halte, Ecken, Namen der
  Projekte).
- **Ausgaben mit Git LFS versionieren:** jeder neue Flug wären mehrere GB. Die Bilder lassen sich aus den Skripten
  neu rendern.

## Konsequenzen

- Ein verlorener Ordner `ausgabe/` kostet nur Renderzeit, keine Arbeit.
- Die Skripte enthalten feste Pfade auf diesen Rechner. Auf einem anderen Rechner müssen sie angepasst werden.
- `checks.sh` prüft die Python- und Shell-Skripte unter `werkzeuge/` nicht, sie werden durch Renders und Screenshots
  geprüft.
