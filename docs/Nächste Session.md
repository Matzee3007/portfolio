---
titel: Nächste Session
status: aktiv
erstellt: 2026-12-08
tags: [session, übergabe]
---

# Nächste Session

Stand vom 2026-12-08. Gehört zu [[projects/portfolio/docs/Projektvision|Projektvision]], letztes Journal: [[Lernjournal Phase 3 - Auftritt und Grafik]].

## Stand bei Sessionende

- **Branch:** `main` (nach dem Merge des Journal-PRs)
- **Offene PRs:** keine
- **Nicht committet:** die Grafik-Mocks vom 2026-12-06 bis 2026-12-08 in `docs/mocks/` (HTML und PNG, zusammen 86 MB). Sie liegen nur auf deinem Rechner und wandern beim Branch-Wechsel mit. Welche ins Repo kommen, entscheidest du (siehe unten).
- **Online:** <https://portfolio.matzee3007.workers.dev> (Version `0f4e55ff`: Begrüßung als Holzschild, Textliste als Portfolio-Seite)

## Vor dem Start

1. Claude Code im Projektordner starten:

   ```bash
   cd ~/claude-ecosystem/projects/portfolio
   claude
   ```

## Wartet auf dich

- [ ] Perspektive der 3D-Stadt wählen (blockiert: ADRs, Plan und Umbau)
  - Ort: Finder, Ordner `~/claude-ecosystem/projects/portfolio/docs/mocks/`, Doppelklick auf
    `2026-12-08-perspektive-plan-luftbild.html` (A 3D-Stadtplan, C reduziertes Luftbild) und
    `2026-12-08-perspektive-fahrt-flug.html` (B Straßenblick mit Scrollfahrt, D Kameraflug mit Kapiteln)
  - Erwartet: Nach einigen Sekunden erscheint die 3D-Stadt; in B scrollen, in D die Viertel-Knöpfe klicken. Dabei
    auch prüfen, ob es auf deinem Laptop flüssig läuft und wie lange das Laden dauert.
- [ ] 2–3 Sätze „Über mich“ (blockiert: nichts, die Seite zeigt bis dahin Name, Rolle und Leitsatz)
  - Ort: einfach im Chat sagen
  - Erwartet: Claude trägt sie in `src/profil.ts` ein, sie erscheinen in Begrüßung und Textliste
- [ ] Sketchfab-Token behalten oder löschen (blockiert: weitere Modell-Downloads)
  - Ort: `~/.config/sketchfab-token`; löschen auf sketchfab.com unter Settings → Password & API
  - Erwartet: Solange weitere Modelle nötig sind, liegt die Datei dort
- [ ] Wunsch-Domain nennen: Name und Endungen außer `.de` (blockiert: Domain-Prüfung bei Cloudflare)
  - Ort: einfach im Chat sagen
  - Erwartet: Claude prüft Verfügbarkeit und Preis in der Cloudflare-Domainsuche, ohne zu kaufen
- [ ] Online einmal über alle Inseln laufen (blockiert: nichts)
  - Ort: <https://portfolio.matzee3007.workers.dev>
  - Erwartet: Jede Straße führt zur Insel ihres Wegweisers. Hinweis: Die Inseln werden voraussichtlich durch die Stadt ersetzt.
- [ ] Die vier Karten in Tiled ansehen (blockiert: nichts)
  - Befehl im eigenen Terminal: `open -a Tiled public/insel/start.tmj`
  - Erwartet: Nach dem Speichern bleibt `npm test` grün. Hinweis: entfällt, wenn die Stadt die Inseln ersetzt.
- [ ] Stack-Paket `web-ts` in einer neuen Session prüfen (blockiert: nichts)
  - Ort: neue Session im Projekt, Claude eine `.ts`-Datei ändern lassen
  - Erwartet: Die Statusmeldung „Prettier und ESLint prüfen die Datei …“ erscheint

## KI-Radar

- [ ] 2026-12-06 chrome-devtools-mcp einrichten: Claude sieht in der laufenden Web-App Konsole, Netzwerk, Performance-Traces und Barrierefreiheit; nur hier in `.mcp.json` mit fester Version statt `@latest` und `--isolated --no-usage-statistics --no-performance-crux` (Nutzungsdaten gehen sonst an Google), vorher im Repo von chrome-devtools-mcp `docs/configuration.md` lesen, ob `--isolated` wirklich ohne deine Anmeldungen läuft, und gegen Claude in Chrome und Playwright abgrenzen (https://github.com/ChromeDevTools/chrome-devtools-mcp)

## Womit es weitergeht

**Phase 3 – Auftritt und Domain**, Schritt „Grafik“. Stand der Entscheidungen: Projektvision, Abschnitt „Grafik“,
und [[Lernjournal Phase 3 - Auftritt und Grafik]].

1. **Anstehende Entscheidungen**, zuerst, weil schwer umkehrbar:
   - **Perspektive** (siehe „Wartet auf dich“). Claude empfiehlt das Panorama aus D als Startbild, danach die
     Scrollfahrt aus B.
   - Danach mit `/grill-with-docs` der Umbau: Three.js statt Phaser (ADR 0001), Stadt statt Inseln (ADR 0004, 0006),
     Grafikweg (ADR 0002), Hausinneres in 3D, Ersatz ohne WebGL, Ladezeit (4–6 MB), Stadion ohne Ähnlichkeit zu einem
     echten Stadion, Projekt-`CLAUDE.md` anpassen („2D-Pixel-Insel“, Stack).
   - Welche Mocks ins Repo kommen: komplett (86 MB, das Repo hat heute 25 MB), nur Bildschirmfotos (als JPG
     verkleinert) oder nur die gewählte Richtung. Bisher „ungefragt“ zurückgehalten.
   - Aus der vorigen Übergabe, noch offen: Domain; Geräusche (andere Klänge oder Roadmap anpassen); soll
     `claude-ecosystem` die Marke „in Arbeit“ bekommen; „ungefragt“ aus dem Journal von Phase 2 (Karten per Skript,
     Kontaktboot und Infotafel, Boot als Bild, Schrift der Wegweiser).
   - „Ungefragt“ aus dem neuen Journal: Tastatur abschalten statt Pausieren, `woff` statt `woff2`.
2. ADRs schreiben, dann `/plan-schreiben`, dann bauen mit `tdd`.
3. Tool-Notizen für Lighthouse, `rollup-plugin-visualizer` und `axe-core` (`status: geplant`) stehen noch aus.

Punkte fürs Ecosystem (zwei Zeilen für die globale `CLAUDE.md`): siehe dessen Übergabe.

Bau-Skripte und verkleinerte Modelle der Mocks liegen im Scratchpad der Session und können beim Neustart des Rechners
verschwinden. Die Modelle lassen sich mit dem Token neu laden, die Quellenliste steht in jedem Mock unten.

## Passende Skills

- `grill-with-docs`: Umbau auf die 3D-Stadt klären und ADRs festhalten
- `plan-schreiben`: Plan für den Umbau
- `tdd`: reine Logik (Projektdaten, Etiketten, Kamera-Stationen) testgetrieben bauen
