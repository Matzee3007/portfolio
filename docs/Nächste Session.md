---
titel: Nächste Session
status: aktiv
erstellt: 2026-12-24
tags: [session, übergabe]
---

# Nächste Session

Stand vom 2026-12-24. Gehört zu [[projects/portfolio/docs/Projektvision|Projektvision]], letztes Journal: [[Lernjournal Phase 3 - Stadt in src]].

## Stand bei Sessionende

- **Branch:** `main` (nach dem Merge von PR #33)
- **Offene PRs:** keine
- **Nicht committet:** nichts
- **Live:** Stadt unter <https://portfolio.matzee3007.workers.dev>, Version `6b6b012c`

## Vor dem Start

1. Auf den neuesten Stand holen:

   ```bash
   git switch main && git pull
   ```

   Holt die gemergten PRs aus GitHub, damit du auf dem aktuellen Stand arbeitest.

2. Videos des Flugs prüfen (sie sind nicht im Repo, [[projects/portfolio/docs/adr/0011-videos-als-blob-laden|ADR 0011]]):

   ```bash
   ls public/flug/*.mp4
   ```

   Erwartet: vier Dateien. Fehlen sie (z. B. auf einem anderen Rechner), baut
   `caffeinate -i zsh werkzeuge/abspieler/export_flug.sh` sie aus den Render-Bildern neu (rund 1,5 min).

## Wartet auf dich

- [ ] Stadt auf deinem iPhone in Safari prüfen, einmal auch im Stromsparmodus (blockiert: nichts, es ist der letzte ungeprüfte Fall)
  - Ort: <https://portfolio.matzee3007.workers.dev> auf dem iPhone
  - Erwartet: Scrollen fährt von Haus zu Haus oder blendet über, jede Tafel erscheint, „Projektliste“ springt zur Liste
- [ ] Fun Facts für Musik-Bingo, Sammelkarten, Launcher und KI-Werkstatt (blockiert: nichts, bis dahin Platzhalter)
  - Ort: einfach im Chat sagen
  - Erwartet: Claude trägt sie in `src/projekte.ts` ein (Feld `funFact`), sie erscheinen auf den Bannern
- [ ] 2–3 Sätze „Über mich“ (blockiert: nichts, die Seite zeigt bis dahin Name, Rolle und Leitsatz)
  - Ort: einfach im Chat sagen
  - Erwartet: Claude trägt sie in `src/profil.ts` ein, sie erscheinen in Starttafel und Textliste
- [ ] Sketchfab-Token behalten oder löschen (blockiert: nichts, die Stadt B6 nutzt keine fremden Modelle)
  - Ort: `SKETCHFAB_TOKEN` in `.env`; löschen auf sketchfab.com unter Settings → Password & API
  - Erwartet: Nach dem Löschen fehlt der Token auf der Sketchfab-Seite
- [ ] Wunsch-Domain nennen: Name und Endungen außer `.de` (blockiert: letzter Schritt von Phase 3)
  - Ort: einfach im Chat sagen
  - Erwartet: Claude prüft Verfügbarkeit und Preis in der Cloudflare-Domainsuche, ohne zu kaufen
- [ ] Stack-Paket `web-ts` in einer neuen Session prüfen (blockiert: nichts)
  - Ort: neue Session im Projekt, Claude eine `.ts`-Datei ändern lassen
  - Erwartet: Die Statusmeldung „Prettier und ESLint prüfen die Datei …“ erscheint

## KI-Radar

- [ ] 2026-12-06 chrome-devtools-mcp einrichten: Claude sieht in der laufenden Web-App Konsole, Netzwerk, Performance-Traces und Barrierefreiheit; nur hier in `.mcp.json` mit fester Version statt `@latest` und `--isolated --no-usage-statistics --no-performance-crux` (Nutzungsdaten gehen sonst an Google), vorher im Repo von chrome-devtools-mcp `docs/configuration.md` lesen, ob `--isolated` wirklich ohne deine Anmeldungen läuft, und gegen Claude in Chrome und Playwright abgrenzen (https://github.com/ChromeDevTools/chrome-devtools-mcp)

## Womit es weitergeht

**Phase 3 – Auftritt und Domain.** Der Schritt „Grafik“ ist fertig: Die Stadt läuft live
(Plan [[projects/portfolio/docs/plaene/2026-12-23-stadt-in-src|Stadt in src]], abgeschlossen). Es fehlt der letzte
Schritt der Phase: eigene Domain kaufen und verbinden.

1. **Anstehende Entscheidungen**, zuerst:
   - „Ungefragt“ aus [[Lernjournal Phase 3 - Stadt in src]] bestätigen oder umdrehen: Textliste beim Bauen
     einsetzen, Bühne ohne JavaScript ausblenden, Schriften Geist und Geist Mono, Stack unter 500 px Höhe ausblenden,
     Einrasten erst mit der Klasse `rastet`, Ladefehler per Sichtprüfung statt Test, Feld `hausthema` stehen lassen.
   - Noch offen aus [[Lernjournal Phase 3 - Auftritt und Grafik]] und Phase 2: Tastatur abschalten statt Pausieren,
     `woff` statt `woff2`.
   - Feld `hausthema` in `src/projekte.ts` ist unbenutzt: entfernen?
2. Wunsch-Domain (siehe „Wartet auf dich“), dann mit `/plan-schreiben` den Plan für Kauf und Verbindung bei
   Cloudflare Registrar. Vorher `docs/Tools für später.md` prüfen.
3. Nebenbei: Fun Facts und „Über mich“ einpflegen, sobald du sie lieferst. Vite 8 warnt, dass `vite.config.ts`
   Dateien ohne Endung importiert (künftiger Standard), bei Gelegenheit klären.
4. Tool-Notizen für Blender, ffmpeg und Playwright in `docs/tools/`. Für Lighthouse, `rollup-plugin-visualizer` und
   `axe-core` (`status: geplant`) stehen sie ebenfalls noch aus.

## Passende Skills

- `plan-schreiben`: Plan für Domain-Kauf und Verbindung
- `assistent-bauen`: führt dich durch die Schritte bei Cloudflare, die nur du machen kannst (Kauf, Zahlung)
- `tdd`: für Fun Facts und „Über mich“ in den Projektdaten
