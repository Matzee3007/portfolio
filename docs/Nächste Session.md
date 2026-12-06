---
titel: Nächste Session
status: aktiv
erstellt: 2026-12-04
tags: [session, übergabe]
---

# Nächste Session

Stand vom 2026-12-04. Gehört zu [[projects/portfolio/docs/Projektvision|Projektvision]], letztes Journal: [[Lernjournal Phase 3 - Tools und Domain]].

## Stand bei Sessionende

- **Branch:** `main` (nach dem Merge von PR #18)
- **Offene PRs:** keine
- **Nicht committet:** nichts
- **Online:** <https://portfolio.matzee3007.workers.dev>

## Vor dem Start

1. Claude Code im Projektordner starten, damit die Projekt-`CLAUDE.md` und das Stack-Paket `web-ts` geladen werden:

   ```bash
   cd ~/claude-ecosystem/projects/portfolio
   claude
   ```

## Wartet auf dich

- [ ] Wunsch-Domain nennen: Name und Endungen außer `.de` (blockiert: Domain-Prüfung bei Cloudflare, Plan für Phase 3)
  - Ort: einfach im Chat sagen
  - Erwartet: Claude prüft mit Claude in Chrome Verfügbarkeit und Preis in der Cloudflare-Domainsuche, ohne zu kaufen
- [ ] Online einmal über alle Inseln laufen (blockiert: nichts)
  - Ort: <https://portfolio.matzee3007.workers.dev>, je Insel ein Haus betreten, Kontaktboot und Infotafel ausprobieren
  - Erwartet: Jede Straße führt zur Insel ihres Wegweisers, keine Etiketten der vorigen Insel bleiben stehen
- [ ] Die vier Karten in Tiled ansehen und ändern, was dir nicht gefällt (blockiert: nichts)
  - Befehl im eigenen Terminal: `open -a Tiled public/insel/start.tmj` (ebenso `spieleabend`, `sport`, `ki-news`)
  - Erwartet: Nach dem Speichern bleibt `npm test` grün (die Kartentests prüfen Straßen, Ankünfte und Schilder)
- [ ] Stack-Paket `web-ts` in einer neuen Session prüfen (blockiert: nichts)
  - Ort: neue Session im Projekt, Claude eine `.ts`-Datei ändern lassen
  - Erwartet: Die Statusmeldung „Prettier und ESLint prüfen die Datei …“ erscheint

## KI-Radar

- [ ] 2026-12-06 chrome-devtools-mcp einrichten: Claude sieht in der laufenden Web-App Konsole, Netzwerk, Performance-Traces und Barrierefreiheit; nur hier in `.mcp.json` mit fester Version statt `@latest` und `--isolated --no-usage-statistics --no-performance-crux` (Nutzungsdaten gehen sonst an Google), vorher im Repo von chrome-devtools-mcp `docs/configuration.md` lesen, ob `--isolated` wirklich ohne deine Anmeldungen läuft, und gegen Claude in Chrome und Playwright abgrenzen (https://github.com/ChromeDevTools/chrome-devtools-mcp)

## Womit es weitergeht

**Phase 3 – Domain und Feinschliff hat begonnen.** Die Tool-Suche ist erledigt, die Auswahl steht in
[[Lernjournal Phase 3 - Tools und Domain]]: Lighthouse mit `rollup-plugin-visualizer`, `axe-core`, eigenes
Mini-Wörterbuch für Englisch.

1. **Anstehende Entscheidungen**, mit `/grill-with-docs` klären, bevor gebaut wird:
   - **Domain** (schwer umkehrbar, deshalb zuerst): Wunsch-Domain nennen (siehe „Wartet auf dich“), dann live prüfen.
     Cloudflare Registrar verkauft `.de` laut Websuche offenbar nicht. Bleibt es bei `.de`, braucht der Kauf bei einem
     anderen Anbieter einen ADR, weil die Projektvision Cloudflare Registrar nennt.
   - **Geräusche:** Die Ninja-Adventure-Sounds wurden nicht gewählt. Kommen andere Klänge, oder fallen Geräusche aus
     Phase 3 heraus (dann Roadmap anpassen)?
   - Parkplatz: Über mich (was dort steht, ob mit Foto oder Lebenslauf).
   - Soll `claude-ecosystem` die Marke „in Arbeit“ bekommen? (offene Frage aus [[Lernjournal Phase 2 - Ganze Welt]])
   - Im Journal von Phase 2 noch „ungefragt“: Karten per Skript erzeugt; Kontaktboot und Infotafel als besondere
     Schilder; Boot als eigenes Bild; Schrift der Wegweiser wächst mit der Fensterbreite. Bestätigen, umdrehen oder parken.
2. Tool-Notizen für Lighthouse, `rollup-plugin-visualizer` und `axe-core` in `docs/tools/` anlegen (`status: geplant`).
3. `/plan-schreiben` für Phase 3, dann bauen mit `tdd`.

Restpunkt in einem anderen Repo: Den öffentlichen Auszug des Ecosystems legt die Übergabe des Ecosystems an. Ist er
online, im Portfolio „Repo folgt“ durch den Link ersetzen.

## Passende Skills

- `grill-with-docs`: Domain, Geräusche und die offenen Entscheidungen klären
- `plan-schreiben`: Plan für Phase 3
- `tdd`: Wörterbuch für den Englisch-Umschalter testgetrieben bauen
