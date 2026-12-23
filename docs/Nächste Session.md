---
titel: Nächste Session
status: aktiv
erstellt: 2026-12-23
tags: [session, übergabe]
---

# Nächste Session

Stand vom 2026-12-23. Gehört zu [[projects/portfolio/docs/Projektvision|Projektvision]], letztes Journal: [[Lernjournal Phase 3 - Stadt im Flug]].

## Stand bei Sessionende

- **Branch:** `main` (nach dem Merge von PR #28)
- **Offene PRs:** keine
- **Nicht committet:** die Mocks in `docs/mocks/` (HTML, Bilder, Videos des Flugs B6), nur auf deinem Rechner. Die Render-Ausgaben in `werkzeuge/stadt/ausgabe/` sind per `.gitignore` ausgeschlossen.
- **Online:** <https://portfolio.matzee3007.workers.dev>, noch die Phaser-Insel

## Vor dem Start

1. Claude Code im Projektordner starten:

   ```bash
   cd ~/claude-ecosystem/projects/portfolio
   claude
   ```

2. Zum Ansehen des Flugs B6 einen lokalen Webserver starten (die Seite lädt Videos nach):

   ```bash
   cd ~/claude-ecosystem/projects/portfolio/docs/mocks && python3 -m http.server 8765 --bind 127.0.0.1
   ```

   Danach <http://127.0.0.1:8765/2026-12-21-flug-b6.html> öffnen, beenden mit `Ctrl+C`.

## Wartet auf dich

- [ ] Flug B6 in Handybreite ansehen (blockiert: Handy-Ansicht im Plan)
  - Ort: Chrome, Entwicklertools `Cmd+Alt+I`, dann `Cmd+Shift+M`, Breite 390
  - Erwartet: Fun-Fact-Banner und Kontakt-Leinwand sind lesbar und liegen nicht hinter der Projekttafel
- [ ] Fun Facts für Musik-Bingo, Sammelkarten, Launcher und KI-Werkstatt (blockiert: nichts, bis dahin Platzhalter)
  - Ort: einfach im Chat sagen
  - Erwartet: Claude trägt sie in `werkzeuge/abspieler/build_b6.py` bzw. später in `src/` ein
- [ ] 2–3 Sätze „Über mich“ (blockiert: nichts, die Seite zeigt bis dahin Name, Rolle und Leitsatz)
  - Ort: einfach im Chat sagen
  - Erwartet: Claude trägt sie in `src/profil.ts` ein, sie erscheinen in Begrüßung und Textliste
- [ ] Sketchfab-Token behalten oder löschen (blockiert: nichts, die Stadt B6 nutzt keine fremden Modelle)
  - Ort: `SKETCHFAB_TOKEN` in `.env`; löschen auf sketchfab.com unter Settings → Password & API
  - Erwartet: Nach dem Löschen fehlt der Token auf der Sketchfab-Seite
- [ ] Wunsch-Domain nennen: Name und Endungen außer `.de` (blockiert: Domain-Prüfung bei Cloudflare)
  - Ort: einfach im Chat sagen
  - Erwartet: Claude prüft Verfügbarkeit und Preis in der Cloudflare-Domainsuche, ohne zu kaufen
- [ ] Stack-Paket `web-ts` in einer neuen Session prüfen (blockiert: nichts)
  - Ort: neue Session im Projekt, Claude eine `.ts`-Datei ändern lassen
  - Erwartet: Die Statusmeldung „Prettier und ESLint prüfen die Datei …“ erscheint

## KI-Radar

- [ ] 2026-12-06 chrome-devtools-mcp einrichten: Claude sieht in der laufenden Web-App Konsole, Netzwerk, Performance-Traces und Barrierefreiheit; nur hier in `.mcp.json` mit fester Version statt `@latest` und `--isolated --no-usage-statistics --no-performance-crux` (Nutzungsdaten gehen sonst an Google), vorher im Repo von chrome-devtools-mcp `docs/configuration.md` lesen, ob `--isolated` wirklich ohne deine Anmeldungen läuft, und gegen Claude in Chrome und Playwright abgrenzen (https://github.com/ChromeDevTools/chrome-devtools-mcp)

## Womit es weitergeht

**Phase 3 – Auftritt und Domain**, Schritt „Grafik“. Die Stadt ist entschieden und als Mock freigegeben
([[projects/portfolio/docs/adr/0007-vorgerenderter-flug-durch-3d-stadt|ADR 0007]] bis
[[projects/portfolio/docs/adr/0010-werkzeuge-ordner|ADR 0010]]). Jetzt folgt die Umsetzung in `src/`.

1. **Anstehende Entscheidungen**, zuerst:
   - Welche Mocks ins Repo kommen: keine, nur Bildschirmfotos als JPG oder nur die gewählte Richtung (B6). Die Videos
     des Flugs sind je 15–22 MB.
   - „Ungefragt“ aus [[Lernjournal Phase 3 - Stadt im Flug]]: Akku-Grenze 50 % beim Rendern, Nahblende der
     Lichtkegel (25/80 m), Ecosystem-PR #381 ohne `/code-review`.
   - Aus der vorigen Übergabe, noch offen: Geräusche (andere Klänge oder Roadmap anpassen); soll `claude-ecosystem`
     die Marke „in Arbeit“ bekommen; „ungefragt“ aus dem Journal von Phase 2 und aus
     [[Lernjournal Phase 3 - Auftritt und Grafik]] (Tastatur abschalten statt Pausieren, `woff` statt `woff2`).
2. `/plan-schreiben` für die Umsetzung in `src/`: Abspieler in TypeScript mit Vitest (Review-Fund aus PR #27 als
   erster roter Test, siehe Projektvision, Abschnitt „Grafik“), Videogröße und Ladezeit (Grenze je Datei bei
   Cloudflare prüfen), Handy-Ansicht, Textliste als Ausweg, Phaser, Tiled-Karten und Grafikpaket entfernen.
3. Danach bauen mit `tdd`.
4. Tool-Notizen für Blender und ffmpeg in `docs/tools/`. Für Lighthouse, `rollup-plugin-visualizer` und `axe-core`
   (`status: geplant`) stehen sie ebenfalls noch aus.

## Passende Skills

- `plan-schreiben`: Plan für die Umsetzung der Stadt in `src/`
- `tdd`: Abspieler-Logik (Halte, Fahrt, Overlay-Ecken) testgetrieben bauen
- `fertig-pruefen`: vor dem Deploy der neuen Startseite
