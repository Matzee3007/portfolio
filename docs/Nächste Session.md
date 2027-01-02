---
titel: Nächste Session
status: aktiv
erstellt: 2026-12-30
tags: [session, übergabe]
---

# Nächste Session

Stand vom 2026-12-30. Gehört zu [[projects/portfolio/docs/Projektvision|Projektvision]], letztes Journal: [[Lernjournal Phase 3 - Lernwege und Demo]].

## Stand bei Sessionende

- **Branch:** `main` (nach dem Merge von PR #47)
- **Offene PRs:** keine
- **Nicht committet:** Screenshots der Mocks in `docs/mocks/` (`2026-12-26-*` und `2026-12-27-*`). Sie bleiben absichtlich
  außerhalb des Repos und können gelöscht werden, wenn du sie nicht mehr brauchst.
- **Live:** der Desktop mit allen Lernwegen und der Dashboard-Demo (PR #46) unter <https://portfolio.matzee3007.workers.dev>.
  Notfall: `npx wrangler rollback 6c24a25e-025e-438e-9452-e683ea1ca83a` holt den Stand ohne die Demo zurück.

## Vor dem Start

1. Auf den neuesten Stand holen:

   ```bash
   git switch main && git pull
   ```

   Holt den gemergten Stand. Die ungetrackten Screenshots wandern unverändert mit.

## Wartet auf dich

- [ ] Live-Seite kurz auf dem iPhone in Safari prüfen, die letzten Korrekturen kamen nach deiner Abnahme (blockiert: nichts)
  - Ort: <https://portfolio.matzee3007.workers.dev>: „Info“ öffnen, abmelden, wieder anmelden, dann zurückwischen
  - Erwartet: Nach dem Anmelden erscheint der Startbildschirm, das Zurückwischen öffnet keine alte App
- [ ] Quiz-Poker im Fenster auf dem iPhone in Safari prüfen (blockiert: letzter Schritt in [[projects/portfolio/docs/plaene/2026-12-27-quiz-poker-im-fenster|2026-12-27-quiz-poker-im-fenster]])
  - Ort: <https://portfolio.matzee3007.workers.dev>: Quiz-Poker starten, im Spiel weitertippen, oben „Zurück“, noch einmal starten
    und zurückwischen
  - Erwartet: „Zurück“ schließt das Spiel sofort. Wischen geht erst im Spiel zurück und schließt es dann. Der Desktop bleibt da
- [ ] Dashboard-Demo auf dem iPhone in Safari prüfen (blockiert: nichts)
  - Ort: <https://portfolio.matzee3007.workers.dev>: „Tages-Dashboard“ → „Demo starten“ → „Sport“ → „Musterliga“ → oben „Zurück“
  - Erwartet: Nichts ragt heraus, „Zurück“ schließt die Demo, das Projektfenster ist wieder da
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
- [ ] 2027-01-02 Raea (Render Anything Engine): Claude baut kurze Projektvideos, Animationen oder 3D-Szenen als TypeScript-Code und rendert sie lokal; vorher Lizenz, Voraussetzungen und Leistung auf dem MacBook Air prüfen (https://github.com/shinyobjectz/raea)

## Womit es weitergeht

**Phase 3 – Auftritt und Domain ist noch offen.** Lernwege und Dashboard-Demo sind live, es fehlt die Domain. Sie kommt auf Wunsch
des Entwicklers ganz zum Schluss.

1. **Zuerst fragen**, ob vor der Domain noch etwas ansteht: „Über mich“, Fun Facts, Ergebnisse der iPhone-Prüfungen, neue Ideen.
2. **Anstehende Entscheidungen:**
   - Domain: Wunschname und Endung. Ein Kauf lässt sich kaum rückgängig machen, deshalb vorher Preis und Verfügbarkeit zeigen.
     Parkplatz aus der Projektvision: Verkauft Cloudflare Registrar `.de`-Domains?
   - „Ungefragt“ aus [[Lernjournal Phase 4 - Mat-Bot]]: Limit je IPv6-Netz, Platz für den Roboter am Ende jeder App, kein
     Zurückholen beim Rollen im Chat.
   - „Ungefragt“ aus [[Lernjournal Phase 3 - Desktop statt Stadt]] bestätigen oder umdrehen, vor allem: Hintergrund gilt nur bis
     zum Neuladen, Stationen der Wegkarte einzeln per Tab erreichbar, Browser-Prüfungen mit reduzierter Bewegung.
   - „Ungefragt“ aus [[Lernjournal Phase 3 - Stadt in src]] und [[Lernjournal Phase 3 - Auftritt und Grafik]]: Prüfen, was mit
     dem Desktop noch gilt.
   - Quiz-Poker: Gibt es eine Obergrenze für Spieler?
3. **Domain:** Plan für Kauf und Verbindung mit `/plan-schreiben`. Vorher `docs/Tools für später.md` prüfen. Zu beachten: Mit eigener
   Domain klappt die Anmeldung bei Quiz-Poker im Fenster nicht mehr, Ausweg ist „In neuem Tab öffnen“ (ADR 0012). Damit endet
   Phase 3.
4. **Klein, bei Gelegenheit:** Anschlussfragen an Mat-Bot („Und welches davon kann ich spielen?“) werden umständlich beantwortet.
5. **Phase 5:** entscheiden, ob die laufende Partie der Demo einen Pause-Knopf bekommt.

## Passende Skills

- `plan-schreiben`: Plan für Kauf und Verbindung der Domain
- `assistent-bauen`: führt durch die Handgriffe, die nur du bei Cloudflare machen kannst
