---
titel: Lernjournal Phase 3 - Stadt im Flug
status: aktiv
phase: 3
erstellt: 2026-12-23
tags: [lernjournal, phase-3, blender, cycles, ffmpeg, mocks, adr]
---

# Lernjournal Phase 3: Stadt im Flug

Fortsetzung von [[Lernjournal Phase 3 - Auftritt und Grafik]]. Gehört zu [[projects/portfolio/docs/Projektvision|Projektvision]].

Die Session lief vom 2026-12-13 bis zum 2026-12-23 mit Pausen (Nutzungslimit, nächtliche Render-Läufe).

## Erledigt

- [x] Stilrunden für die Stadt: Look 2, Look 3, Probe mit echten 3D-Modellen, Stil B Miniatur, B2 bis B6 als Mocks in `docs/mocks/`
- [x] Sketchfab-Token per Assistent eingerichtet (`SKETCHFAB_TOKEN` in `.env`, vom Entwickler selbst eingetragen)
- [x] Verlorene Szene-Skripte aus den Sitzungsprotokollen rekonstruiert und dauerhaft unter `werkzeuge/stadt/` abgelegt
- [x] Kamerawege: Tor → Quiz von 48 auf 28 Quellbilder, Kontakt → Totale von 70 auf 40 gekürzt, Anflug zum Platz über das Stadion
- [x] Drei Mängel aus den Kontrollbildern behoben: Schleier am Football-Halt, Football-Tafel angeschnitten, nahe Lichtkegel als weiße Säulen
- [x] Ganzer Flug B6 gerendert: 1993 Bilder, Rauschtest auf jedem 4. Bild ohne Ausreißer
- [x] Videos vor und rück (1600 px etwa 22 MB, 1280 px etwa 15 MB), 11 Haltbilder, Abspielseite `docs/mocks/2026-12-21-flug-b6.html`, vom Entwickler freigegeben
- [x] ADR 0007–0010, Nachträge zu ADR 0001/0002/0004/0006, Projektvision und Projekt-`CLAUDE.md` auf die Stadt umgestellt
- [x] PR #27 mit `/code-review low` geprüft und gemergt
- [x] Regel „Scratchpad nur für Wegwerfdateien“ in der globalen `CLAUDE.md` (Ecosystem-PR #381, gemergt)
- [ ] Handy-Ansicht (390 px) des Flugs geprüft
- [ ] Fun Facts für Musik-Bingo, Sammelkarten, Launcher und KI-Werkstatt
- [ ] Umsetzung der Stadt in `src/`

## Entscheidungen

| Art | Entscheidung | Warum | Wer |
|---|---|---|---|
| Produkt | Vorgerenderter Kameraflug durch eine Stadt statt Phaser-Inseln | [[projects/portfolio/docs/adr/0007-vorgerenderter-flug-durch-3d-stadt\|ADR 0007]] | Entwickler |
| Design | Stil B6: Miniatur, Bronze-Lamellen, zwei senkrechte Lichtsäulen je Projekthaus, kein Orange | [[projects/portfolio/docs/adr/0008-stil-b6-miniatur-mit-lichtsaeulen\|ADR 0008]] | Entwickler |
| Design | Weg vom Fotorealismus, nachdem Look 2, Look 3 und echte Modelle abgelehnt wurden | wirkte KI-generiert oder nicht realistisch genug | Entwickler |
| Technik | Cycles auf der GPU statt EEVEE | Vergleichsbild | Entwickler |
| Technik | Text als HTML-Overlay (Weg A), Vereinslogos nur dort, auf eigenes Risiko | [[projects/portfolio/docs/adr/0009-text-als-html-overlay\|ADR 0009]] | Entwickler |
| Produkt | Tempo 2, Randstrecken kürzen statt beschleunigen, Avenues nicht verbreitern | Anfang und Ende dauerten zu lange | Entwickler |
| Bauen | Skripte dauerhaft unter `werkzeuge/`, Ausgaben per `.gitignore` draußen | [[projects/portfolio/docs/adr/0010-werkzeuge-ordner\|ADR 0010]] | Entwickler |
| Prüfen | Review-Fund (Fahrt im letzten Bild vor einem Halt) erst in `src/` mit Test beheben | Mock-Vorlage, winziges Zeitfenster | Entwickler |
| Betrieb | Rendern nur am Netzteil, auf Akku unter 50 % anhalten | Mac lief auf Akku leer | Entwickler |
| Technik | Lichtkegel nah an der Kamera ausblenden (unter 25 m unsichtbar, ab 80 m voll) | weiße Schleier in Übergängen | Entwickler |
| Prüfen | Ecosystem-PR #381 ohne `/code-review` gemergt | drei Zeilen Regeltext, CI grün, ADR 0045 | Entwickler |

## Befehle: Rendern und Videos

```bash
caffeinate -i zsh werkzeuge/stadt/flug_lauf.sh       # ganzer Flug in Abschnitten, fortsetzbar
zsh werkzeuge/abspieler/videos.sh                    # Videos vor/rück und Haltbilder
python3 -I werkzeuge/abspieler/build_b6.py           # Abspielseite bauen
pmset -g batt                                        # Stromquelle und Akkustand
```

- `caffeinate -i`: hält den Mac wach, solange der Befehl läuft. Hilft nicht gegen den Ruhezustand bei zugeklapptem Deckel ohne Netzteil.
- `flug_lauf.sh`: startet je Abschnitt einen frischen Blender-Prozess (16 GB GPU-Speicher reichen sonst nicht), überspringt fertige Bilder.
- `videos.sh`: ffmpeg mit Schlüsselbild alle 60 Bilder (GOP 60), damit Sprünge und Rückwärtsfahrt schnell anlaufen.
- `pmset -g batt`: zeigt, ob der Mac am Netzteil hängt („AC Power“) oder auf Akku läuft.

## Befehle: Seite prüfen

```bash
python3 -m http.server 8765 --bind 127.0.0.1         # Mocks lokal ausliefern
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --window-size=1280,800 --screenshot=… 'http://127.0.0.1:8765/2026-12-21-flug-b6.html?shot=kontakt'
git worktree add <ordner> -b <branch> origin/main    # zweiter Arbeitsordner für einen anderen Branch
```

- `http.server`: kleiner Webserver nur auf dem eigenen Rechner, nötig, weil die Seite Videos nachlädt.
- Headless-Chrome mit `?shot=<halt>`: Standbild eines Halts als Screenshot ohne sichtbares Fenster.
- `git worktree`: Die Regel im Ecosystem entstand so, ohne den offenen Branch `feature/codex-browser-mcp` anzufassen.

## Neu gelernt

### Tilt-Shift aus echtem Maßstab

Die Miniatur-Wirkung entsteht aus echter Tiefenunschärfe: Die Kamera tut so, als stünde sie 1,2 m vor einem Modell im
Maßstab 1:500. Dann wird alles außerhalb der Schärfeebene weich, wie bei einem Foto eines Architekturmodells.

### Overlay mit `matrix3d`

Blender schreibt je Videobild die vier Bildschirm-Ecken einer Fläche. Aus vier Ecken lässt sich eine perspektivische
Verzerrung berechnen (Homographie), die CSS als `matrix3d` versteht. So sitzt scharfer HTML-Text auf einer Fläche im
Video, und er lässt sich ohne neues Rendern ändern.

### Clamshell-Ruhezustand

Ist der Deckel zu und kein Netzteil dran, schläft der Mac trotz `caffeinate`. Er wacht nur kurz auf, deshalb
brauchte ein Abschnitt 12,7 h statt 25 min. Zugeklappt geht es nur mit Netzteil und externem Bildschirm.

### Headless-Chrome hat eine Mindestbreite

Screenshots mit `--window-size=390,…` rechnen die Seite breiter und schneiden das Bild ab. Für die Handy-Ansicht
taugt das nicht, dafür die Handy-Ansicht der Entwicklertools in Chrome nehmen.

## Fehler und Lösungen

### Scratchpad geleert, alle Szene-Skripte weg

- **Wo:** zwischen 2026-12-13 und 2026-12-21, alle Skripte lagen nur im Scratchpad der Sitzung
- **Ursache:** Das System leert den Scratchpad jederzeit
- **Lösung:** Skripte aus den Sitzungsprotokollen rekonstruiert (Abweichung zu B5 im Mittel 1,0–1,2 von 255), dauerhaft unter `werkzeuge/` abgelegt, Regel in der globalen `CLAUDE.md`
- **Prüfen:** `git ls-files werkzeuge/`

### ESLint meldet über 104.000 Fehler

- **Wo:** `bash checks.sh` nach dem Anlegen von `werkzeuge/stadt/`
- **Ursache:** ESLint prüfte die erzeugten Dateien in `werkzeuge/stadt/ausgabe/`
- **Lösung:** Ordner in `eslint.config.js` und `.prettierignore` ausgeschlossen
- **Prüfen:** `bash checks.sh` → „alles grün“

### Commit trotz rotem `checks.sh`

- **Wo:** Commit `6dd1064`, Prettier meldete „Unexpected closing tag body“ in `werkzeuge/abspieler/src.html`
- **Ursache:** `bash checks.sh ...; git commit` mit `;` statt `&&` verkettet, der Commit lief trotz Exit 2
- **Lösung:** `werkzeuge/abspieler/` in `.prettierignore`, Folgecommit mit grünem `checks.sh`, seitdem nur noch `&&`
- **Prüfen:** `bash checks.sh && git commit …`

### `HALT Akku 49% ohne Netzteil vor Videobild 502`

- **Wo:** Flug B6, Abschnitt 371–620
- **Ursache:** Deckel zu und Netzteil ab, die Strom-Regel hat angehalten
- **Lösung:** Netzteil an, Deckel offen, `flug_lauf.sh` erneut gestartet, es machte bei 502 weiter
- **Prüfen:** `tail ausgabe/flug_b6_lauf.log` → „FERTIG“

### GPU-Speicher voll im B5-Flugstück

- **Wo:** Bild 62 von 64
- **Ursache:** 16 GB gemeinsamer Speicher, ein langer Blender-Prozess
- **Lösung:** Bild einzeln neu gerendert, seitdem jeder Abschnitt in einem frischen Prozess
- **Prüfen:** Speichertest 1–120 im Flug B6 ohne „out of memory“

### Overlay im Standbild-Modus leer

- **Wo:** Screenshots mit `?shot=kontakt`, Kontakt-Leinwand und Fun-Fact-Banner blieben leer
- **Ursache:** Der Standbild-Modus setzte `posK` nie, ein `resize` rief das Overlay mit Bild 0 auf und blendete es aus
- **Lösung:** `posK = kz` im Standbild-Modus (`build_b6.py`)
- **Prüfen:** Screenshot `?shot=kontakt` zeigt den Kontakt-Text auf der Leinwand

## Aus dem Chat

-

## Offene Fragen

- Erlaubt Cloudflare Static Assets 25 MiB je Datei? Die Videos sind 15–22 MB (Annahme in ADR 0007).
- Verschwinden die Fun-Fact-Banner bei 390 px hinter der Projekttafel?
- Welche Mocks kommen ins Repo? `docs/mocks/` hat viele ungetrackte Dateien.

## Nächste Schritte

1. Plan für die Umsetzung in `src/` mit `/plan-schreiben`: Abspieler in TypeScript mit Tests (Review-Fund aus PR #27), Videogröße und Ladezeit, Handy-Ansicht, Phaser entfernen
2. Fun Facts für die übrigen vier Häuser einholen
3. Tool-Notizen Blender und Sketchfab in `docs/tools/`
