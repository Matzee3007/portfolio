---
titel: Nächste Session
status: aktiv
erstellt: 2026-12-28
tags: [session, übergabe]
---

# Nächste Session

Stand vom 2026-12-28. Gehört zu [[projects/portfolio/docs/Projektvision|Projektvision]], letztes Journal: [[Lernjournal Phase 4 - Mat-Bot]].

## Stand bei Sessionende

- **Branch:** `main` (nach dem Merge von PR #PRNR)
- **Offene PRs:** keine
- **Nicht committet:** Screenshots der Mocks in `docs/mocks/` (`2026-12-26-*` und `2026-12-27-*`). Sie bleiben absichtlich
  außerhalb des Repos und können gelöscht werden, wenn du sie nicht mehr brauchst.
- **Live:** der Desktop mit Mat-Bot (PR #42) unter <https://portfolio.matzee3007.workers.dev>. Notfall:
  `npx wrangler rollback 249ede09-204c-4e64-bc7b-5d694bf0c8ca` holt den ersten Stand von Mat-Bot zurück, ohne die Korrekturen
  aus dem Review. Weiter zurück geht es vermutlich nicht, weil ältere Versionen den Zähler (Durable Object) nicht kennen.

## Vor dem Start

1. Auf den neuesten Stand holen:

   ```bash
   git switch main && git pull
   ```

   Holt den gemergten Stand. Die ungetrackten Screenshots wandern unverändert mit.

## Wartet auf dich

- [ ] Spielerzahl von Quiz-Poker nennen (blockiert: nichts, bis dahin weiß Mat-Bot darauf keine Antwort)
  - Ort: einfach im Chat sagen
  - Erwartet: Claude trägt sie in `src/projekte.ts` ein und baut den Suchindex neu
- [ ] Live-Seite kurz auf dem iPhone in Safari prüfen, die letzten Korrekturen kamen nach deiner Abnahme (blockiert: nichts)
  - Ort: <https://portfolio.matzee3007.workers.dev>: „Info“ öffnen, abmelden, wieder anmelden, dann zurückwischen
  - Erwartet: Nach dem Anmelden erscheint der Startbildschirm, das Zurückwischen öffnet keine alte App
- [ ] Quiz-Poker im Fenster auf dem iPhone in Safari prüfen (blockiert: letzter Schritt in [[projects/portfolio/docs/plaene/2026-12-27-quiz-poker-im-fenster|2026-12-27-quiz-poker-im-fenster]])
  - Ort: <https://portfolio.matzee3007.workers.dev>: Quiz-Poker starten, im Spiel weitertippen, oben „Zurück“, noch einmal starten
    und zurückwischen
  - Erwartet: „Zurück“ schließt das Spiel sofort. Wischen geht erst im Spiel zurück und schließt es dann. Der Desktop bleibt da
- [ ] Fun Facts für Musik-Bingo, Sammelkarten, Launcher und KI-Werkstatt (blockiert: nichts, bis dahin fehlen sie auf der Seite)
  - Ort: einfach im Chat sagen
  - Erwartet: Claude trägt sie in `src/projekte.ts` ein (Feld `funFact`)
- [ ] 2–3 Sätze „Über mich“ (blockiert: nichts, bis dahin fehlt der Absatz auf der Seite)
  - Ort: einfach im Chat sagen
  - Erwartet: Claude trägt sie in `src/profil.ts` ein
- [ ] Sketchfab-Token behalten oder löschen (blockiert: nichts)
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

**Phase 4 ist abgeschlossen, Phase 3 – Auftritt und Domain ist noch offen.** Es fehlen die Lernwege, die Demo des
Tages-Dashboards und die Domain.

1. **Zuerst fragen**, ob etwas anderes ansteht: neue Ideen, Skills, Tools oder Restpunkte.
2. **Anstehende Entscheidungen:**
   - Was zuerst: Lernwege, Demo des Tages-Dashboards oder Domain? Empfehlung: die Lernwege, denn sechs sind sichtbar als
     Entwurf gekennzeichnet.
   - „Ungefragt“ aus [[Lernjournal Phase 4 - Mat-Bot]]: Limit je IPv6-Netz, Platz für den Roboter am Ende jeder App, kein
     Zurückholen beim Rollen im Chat.
   - „Ungefragt“ aus [[Lernjournal Phase 3 - Desktop statt Stadt]] bestätigen oder umdrehen, vor allem: Hintergrund gilt nur bis
     zum Neuladen, Stationen der Wegkarte einzeln per Tab erreichbar, Browser-Prüfungen mit reduzierter Bewegung.
   - „Ungefragt“ aus [[Lernjournal Phase 3 - Stadt in src]] und [[Lernjournal Phase 3 - Auftritt und Grafik]]: Prüfen, was mit
     dem Desktop noch gilt.
3. **Lernwege:** sechs Entwürfe in `src/desktop/lernwege.ts` ausarbeiten (`entwurf: true`), aus Journalen und ADRs der Projekte.
   Danach `npm run matbot:index`, damit Mat-Bot sie kennt.
4. **Demo des Tages-Dashboards:** eigener Plan mit `/plan-schreiben`. Nachbildung mit erfundenen Beispieldaten, immer als Demo
   gekennzeichnet (ADR 0012, Mock `docs/mocks/2026-12-27-desktop-programme.html`, Suchwort `dashboardDemo`). Sie baut auf
   `src/desktop/programme.ts` auf.
5. **Domain:** Wunschname, dann Plan für Kauf und Verbindung. Vorher `docs/Tools für später.md` prüfen. Damit endet Phase 3.
6. **Klein, bei Gelegenheit:** Anschlussfragen an Mat-Bot („Und welches davon kann ich spielen?“) werden umständlich beantwortet.

## Passende Skills

- `plan-schreiben`: Plan für die Demo des Tages-Dashboards
- `tdd`: neue Teile des Desktops zuerst mit Tests
