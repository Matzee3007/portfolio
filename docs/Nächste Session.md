---
titel: Nächste Session
status: aktiv
erstellt: 2026-12-27
tags: [session, übergabe]
---

# Nächste Session

Stand vom 2026-12-27. Gehört zu [[projects/portfolio/docs/Projektvision|Projektvision]], letztes Journal: [[Lernjournal Phase 3 - Desktop statt Stadt]].

## Stand bei Sessionende

- **Branch:** `main` (nach dem Merge von PR #34)
- **Offene PRs:** keine
- **Nicht committet:** 77 neue Mock-Dateien in `docs/mocks/` (`2026-12-26-*` und `2026-12-27-*`, 83 MB, fast nur
  Screenshots). Sie bleiben bewusst liegen, bis du entscheidest, welche ins Repo kommen.
- **Live:** weiterhin die Stadt unter <https://portfolio.matzee3007.workers.dev>

## Vor dem Start

1. Auf den neuesten Stand holen:

   ```bash
   git switch main && git pull
   ```

   Holt den gemergten Journal-PR. Die ungetrackten Mock-Dateien wandern dabei unverändert mit.

2. Den letzten Mock ansehen:

   ```bash
   open docs/mocks/2026-12-27-desktop-dunkel-bunt.html
   ```

   Öffnet den Desktop-Mock im Browser. Die Anmeldung erscheint einmal pro Tab, danach wieder über „MD“ → „Abmelden“.

## Wartet auf dich

- [ ] Desktop-Mock freigeben oder ändern (blockiert: ADR, Plan und Bau des Desktops)
  - Ort: `docs/mocks/2026-12-27-desktop-dunkel-bunt.html` im Browser, Antwort im Chat
  - Erwartet: „freigegeben“ oder Änderungswünsche
- [ ] Texte gegenlesen: Rolle „AI Engineer · Project Manager“, Lernwege, Papierkorb-Sätze und Mat-Bot-Antworten im
  Mock (blockiert: nichts, sie stammen vom Agent)
  - Ort: der Mock, Korrekturen im Chat
  - Erwartet: Claude übernimmt sie beim Bau
- [ ] Fun Facts für Musik-Bingo, Sammelkarten, Launcher und KI-Werkstatt (blockiert: nichts, bis dahin Platzhalter)
  - Ort: einfach im Chat sagen
  - Erwartet: Claude trägt sie in `src/projekte.ts` ein (Feld `funFact`)
- [ ] 2–3 Sätze „Über mich“ (blockiert: nichts, Mock und Seite zeigen bis dahin einen Platzhalter)
  - Ort: einfach im Chat sagen
  - Erwartet: Claude trägt sie in `src/profil.ts` ein
- [ ] Stadt auf deinem iPhone in Safari prüfen, einmal auch im Stromsparmodus (blockiert: nichts; entfällt, wenn der
  Desktop die Stadt ersetzt)
  - Ort: <https://portfolio.matzee3007.workers.dev> auf dem iPhone
  - Erwartet: Scrollen fährt von Haus zu Haus oder blendet über, jede Tafel erscheint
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

**Phase 3 – Auftritt und Domain.** Die Stadt soll durch einen simulierten Desktop ersetzt werden
([[Lernjournal Phase 3 - Desktop statt Stadt]]). Die Domain wartet, bis die Richtung feststeht.

1. **Anstehende Entscheidungen, zuerst** (schwer umkehrbar):
   - **Freigabe des Desktop-Mocks.** Danach ADR „Desktop statt Stadt“, die ADR 0007 und 0008 ersetzt, dazu
     Projektvision und `CLAUDE.md` anpassen.
   - **Mat-Bot = Inselbewohner aus Phase 4?** Laut [[projects/portfolio/docs/adr/0003-inselbewohner-mit-rag|ADR 0003]]
     und Projektvision sind Server-Code und Datenversand dafür ab Phase 4 schon erlaubt, und RAG ist ein bewusstes
     Lernziel. In der Session hatte Claude das übersehen und RAG als unnötig bezeichnet. Klären: Mat-Bot als Phase 4
     nach ADR 0003 bauen (Empfehlung) und die Projekt-`CLAUDE.md` angleichen, die diese Ausnahme nicht nennt.
   - **Musik-Bingo:** ADR 0009 der musik-app verlangt „streng privat, kein öffentliches Bewerben“, das Portfolio
     verlinkt die App aber öffentlich. Empfehlung: Live-Link entfernen, Projekt nur beschreiben.
   - **Welche Mock-Dateien ins Repo?** Empfehlung: alle HTML-Mocks und nur die Screenshots, die sie einbinden.
   - **Wie passt der Umbau in die Roadmap?** Vermutlich als erneuter Schritt „Grafik“ in Phase 3, vor der Domain.
   - „Ungefragt“ aus [[Lernjournal Phase 3 - Desktop statt Stadt]] bestätigen oder umdrehen: Roboter als einziger
     Einstieg zu Mat-Bot, kein Startbildschirm, Apps Papierkorb und Terminal, Farbpalette der Symbole, Mauszeiger und
     Roboter ohne Bibliothek, Domain zurückgestellt.
   - Noch offen aus früheren Journalen: „Ungefragt“ aus [[Lernjournal Phase 3 - Stadt in src]] (Textliste beim
     Bauen einsetzen, Schriften Geist und Geist Mono u. a.), aus [[Lernjournal Phase 3 - Auftritt und Grafik]]
     Tastatur abschalten statt Pausieren und `woff` statt `woff2`. Vieles davon erledigt sich mit dem Desktop.
2. Nach der Freigabe: Umbauplan mit `/plan-schreiben`, erst der Desktop, Mat-Bot als eigener Schritt.
3. Danach die Domain (Wunsch-Domain, dann Plan für Kauf und Verbindung). Vorher `docs/Tools für später.md` prüfen.

## Passende Skills

- `plan-schreiben`: Umbauplan für den Desktop nach der Freigabe
- `module-entwerfen`: Schnittstellen für Fenster, Apps und Projektdaten, damit die Logik ohne DOM testbar bleibt
- `tdd`: Logik des Desktops (Fensterstapel, Anmeldung pro Besuch) zuerst mit Tests
