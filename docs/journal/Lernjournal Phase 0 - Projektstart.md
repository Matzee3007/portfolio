---
titel: Lernjournal Phase 0 - Projektstart
status: abgeschlossen
phase: 0
erstellt: 2026-12-01
tags: [lernjournal, phase-0, phaser, vite, typescript, cloudflare]
---

# Lernjournal Phase 0: Projektstart

Gehört zu [[projects/portfolio/docs/Projektvision|Projektvision]].

## Wie es anfing

Auslöser war ein YouTube-Video von NextWork über kreative Portfolio-Websites (ausgewertet im Ecosystem,
`docs/Video-Tipps.md`, PR #269). Ein erster Mock war zu sachlich. Ein zweiter Mock mit drei verspielten Varianten
(Insel, Retro-Konsole, Schreibtisch) liegt in `docs/mocks/`, gewählt wurde die Projekt-Insel. In der Befragung kam
der Wunsch dazu, die Welt wie ein gemütliches Farmspiel begehbar zu machen.

## Erledigt

- [x] Projekt mit `/projekt-starten` geklärt: Name, Ziel, Lernziel, Stack, Phasen, Sichtbarkeit (öffentlich)
- [x] Vorlage kopiert und ausgefüllt, Stack-Entscheidung in [[projects/portfolio/docs/adr/0001-stack|ADR 0001]]
- [x] Stack eingerichtet: Phaser 4.2.1, Vite 8.4, TypeScript 6.0, Vitest 5.1, ESLint 10, Prettier 3.10, wrangler 4.170
- [x] Erster Test erst rot, dann grün: `begruessung` (deutscher Genitiv, „Matthias'“ statt „Matthiass“)
- [x] `bash checks.sh` mit Exit-Code 0
- [x] Erster echter Deploy zu Cloudflare (Anmeldung war aus quiz-poker schon vorhanden)
- [x] Projektvision mit `/grill-with-docs` schärfen
- [x] Projektvision geschärft (PR #2): Erfolgsbeleg, Phase 1 mit 3 öffentlichen Repos, Englisch in Phase 3, neue
  Phase 4 „Inselbewohner“, Parkplätze. Neu: `docs/Glossar.md`, [[projects/portfolio/docs/adr/0002-grafiken-cc0-dann-eigene|ADR 0002]],
  [[projects/portfolio/docs/adr/0003-inselbewohner-mit-rag|ADR 0003]]
- [x] Plan `docs/plaene/2026-12-01-erster-deploy.md` geschrieben und umgesetzt, `plan-pruefer`: ERFÜLLT (PR #3)
- [x] Seite online unter <https://portfolio.matzee3007.workers.dev>, Tool-Notiz `docs/tools/Cloudflare Workers.md`
- [x] Stack-Rezept „Spiel im Browser mit Phaser und Cloudflare“ im Ecosystem (claude-ecosystem PR #279)
- [x] Konto-Subdomain von `quiz-poker` auf `matzee3007` umbenannt, quiz-poker umgestellt und neu deployt
  (quiz-poker PR #39, mit `/code-review high`)
- [x] Phase 0 abgeschlossen, Roadmap abgehakt

## Entscheidungen

| Art | Entscheidung | Warum | Wer |
|---|---|---|---|
| Produkt | Erfolg zeigt sich an Rückmeldungen (Personalverantwortliche, Test mit 2–3 Bekannten), nicht an Messung | Tracking ist ausgeschlossen | Entwickler |
| Produkt | Phase 1 baut `quiz-poker`, `musik-app` und `tages-dashboard` als Häuser | nur diese Repos sind öffentlich; private Projekte und Ecosystem geparkt bis Phase 2 | Entwickler |
| Produkt | Erst nur Deutsch, ab Phase 3 Umschalter auf Englisch | Bewerbungen vorerst in Deutschland | Entwickler |
| Produkt | Laptop zuerst; am Handy ab Phase 1 die Textliste, Laufen per Antippen geparkt bis nach Phase 4 | Textliste kostet am Handy nichts extra | Entwickler |
| Produkt | Inhalt der Projektkarte wird beim Mock in Phase 1 entschieden | lieber am Bild auswählen | Entwickler |
| Produkt | Glossar mit Insel, Besucher, Spielfigur, Haus, Projektkarte, Textliste, Inselbewohner | ein Wort pro Sache | Entwickler |
| Design | Grafiken erst CC0-Paket, dann schrittweise eigene | [[projects/portfolio/docs/adr/0002-grafiken-cc0-dann-eigene\|ADR 0002]] | Entwickler |
| Technik | Inselbewohner mit RAG als Phase 4, Prinzipien „statisch“ und „kein Datenversand“ enden dann | [[projects/portfolio/docs/adr/0003-inselbewohner-mit-rag\|ADR 0003]] | Entwickler |
| Bauen | „Phasen 1 bis 3 geplant“ heißt: Roadmap mit „Fertig, wenn“; Umsetzungspläne entstehen je Phase | sonst plant man Dinge, die sich bis dahin ändern | Entwickler (mit dem Plan bestätigt) |
| Betrieb | Konto-Subdomain heißt `matzee3007`, nicht mehr `quiz-poker` | gilt für alle Projekte im Konto; `portfolio.quiz-poker…` klang nach quiz-poker | Entwickler |
| Betrieb | quiz-poker sofort nach der Umbenennung umstellen und deployen | `BETTER_AUTH_URL` und die Herkunftsprüfung lehnen sonst Anfragen ab | Entwickler |
| Bauen | Änderungen im Ecosystem in einem Git-Worktree im Scratchpad statt Branchwechsel | dort war ein fremder Branch mit nicht committeten Änderungen ausgecheckt | Entwickler |
| Bauen | `ADRESSE` in `scripts/datenbank.ts` von quiz-poker nur ersetzt, nicht aus `BETTER_AUTH_URL` gelesen | kleinste Änderung; Lesen aus der Konfiguration wäre ein Umbau | Entwickler |
| Prüfen | Titel der Seite in zwei Teilen prüfen (`<title>Matthias`, `Projekt-Insel</title>`) | Prüfung mit Gedankenstrich fand nichts, Ursache ungeklärt | Entwickler |
| Prüfen | Rezept im Ecosystem bleibt beim Stand `e60ff42` (Review-Fund nicht übernommen) | danach änderte sich nur Doku, keine Datei des Rezepts | Entwickler |

## Befehle: Einrichtung

```bash
npm create vite@latest portfolio -- --template vanilla-ts --no-interactive   # Gerüst im Scratchpad
npm install phaser                                   # Game-Engine
npm install -D 'typescript@~6.0.3'                    # TS 7 passt nicht zu typescript-eslint
npm install -D wrangler vitest eslint @eslint/js typescript-eslint eslint-config-prettier globals
npm install -D --save-exact prettier
npm install-scripts deny esbuild workerd fsevents    # Installationsskripte bewusst nicht ausführen
npm run format                                       # einmal alles formatieren
bash checks.sh                                       # Lint, Format, Typen, Tests, Build
```

## Befehle: Deploy und Prüfung

```bash
npx wrangler whoami                 # angemeldet? welche Rechte?
npx wrangler deployments list       # gibt es den Worker schon?
npm run deploy                      # bauen und zu Cloudflare hochladen
/usr/bin/curl -s -o /dev/null -w '%{http_code}\n' 'https://portfolio.matzee3007.workers.dev/'   # Status von außen
git worktree add -b <branch> <ordner> origin/main   # zweiter Arbeitsordner, ohne den anderen Branch zu stören
gh pr view <nr> --json mergeable    # erst bei MERGEABLE mergen
```

- `npx wrangler whoami`: zeigt Konto und Rechte; hier war die Anmeldung aus quiz-poker noch gültig.
- `npx wrangler deployments list`: vor dem ersten Deploy der Beleg, dass es den Worker noch nicht gibt (Test „rot“).
- `npm run deploy`: lädt nur neue oder geänderte Dateien aus `dist/` hoch und nennt Adresse und Version-ID.
- `curl … -w '%{http_code}'`: prüft die Seite von außen wie ein Besucher, ohne Browser.
- `git worktree add`: nötig, weil im Ecosystem gerade ein anderer Branch mit fremden Änderungen ausgecheckt war.
- `gh pr view --json mergeable`: `UNKNOWN` heißt „noch nicht berechnet“, kurz warten und erneut fragen.

## Neu gelernt

### workers.dev-Subdomain

Sie gehört zum ganzen Cloudflare-Konto, nicht zu einem Projekt. Jede Adresse hat die Form
`<worker>.<konto-subdomain>.workers.dev`; `portfolio.workers.dev` allein geht nicht. Das erste Deploy eines Kontos legt
sie an, deshalb hieß sie nach dem ersten Projekt `quiz-poker`. Umbenennen geht im Dashboard, die alte Adresse ist dann
sofort weg.

### Eine Adresse an mehreren Stellen

Beim Umzug von quiz-poker hing die Adresse an `BETTER_AUTH_URL`, an der Herkunftsprüfung `worker/anfrage.ts` und fest
kopiert in `scripts/datenbank.ts`. Eine Suche muss vollständig sein; `/code-review high` fand die Stelle, die meine
gekürzte Suche übersehen hatte.

### Grill, Glossar, Parkplatz

`/grill-with-docs` stellt Fragen in Runden. Weichenfragen (schwer umkehrbar) kommen mit Abwägung statt Empfehlung und
werden zu ADRs. Was noch nicht dran ist, kommt als „Parkplatz“ mit Auslöser in die Projektvision.

### CC0 und RAG

CC0: Lizenz ohne Bedingungen, der Urheber verzichtet auf alle Rechte. RAG (Retrieval-Augmented Generation): erst
passende Textstellen suchen, dann formuliert ein Sprachmodell daraus die Antwort mit Quelle.

## Fehler und Lösungen

### `This Worker does not exist on your account. [code: 10007]`

- **Wo:** `npx wrangler deployments list` vor dem ersten Deploy
- **Ursache:** Der Worker `portfolio` war noch nie deployt.
- **Lösung:** keine nötig, das war der erwartete „rote“ Zustand.
- **Prüfen:** nach `npm run deploy` liefert `curl` Status 200.

### `Wrangler is missing some expected Oauth scopes … billing:write`

- **Wo:** `npx wrangler whoami`
- **Ursache:** Die Anmeldung ist älter als neue Rechte von wrangler.
- **Lösung:** für den Deploy nicht nötig; bei Bedarf `npx wrangler login`.
- **Prüfen:** `npm run deploy` lief durch.

### `grep -c '<title>Matthias – Projekt-Insel</title>'` meldet 0

- **Wo:** Prüfung der veröffentlichten Seite
- **Ursache:** nicht geklärt; die Bytes des Gedankenstrichs online und im Befehl sind gleich.
- **Lösung:** in zwei Teilen prüfen.
- **Prüfen:** `grep -c '<title>Matthias'` und `grep -c 'Projekt-Insel</title>'` liefern je 1.

### Adresse `portfolio.quiz-poker.workers.dev`

- **Wo:** nach dem ersten Deploy
- **Ursache:** Konto-Subdomain hieß nach dem ersten Projekt `quiz-poker`.
- **Lösung:** im Dashboard auf `matzee3007` umbenannt, quiz-poker (`BETTER_AUTH_URL`, `scripts/datenbank.ts`, Doku)
  angepasst und neu deployt.
- **Prüfen:** `curl` auf `https://portfolio.matzee3007.workers.dev/` und `https://quiz-poker.matzee3007.workers.dev/api/health` liefern 200.

### `Permission for this action was denied by the Claude Code auto mode classifier. Reason: [Destructive or Unwanted Actions]`

- **Wo:** Claude wollte `npm run deploy` in quiz-poker ausführen.
- **Ursache:** Der Auto-Modus lässt Deploys einer laufenden App mit echten Nutzern nicht ohne Weiteres zu.
- **Lösung:** Der Entwickler hat `npm run deploy` im eigenen Terminal ausgeführt.
- **Prüfen:** `npx wrangler deployments list` in quiz-poker zeigt die neue Version `d3c92dca`.

## Aus dem Chat

-

## Was nicht funktionierte

- **`ERESOLVE unable to resolve dependency tree`** beim Installieren von `typescript-eslint`.
  Ursache: `create-vite` 9.4 bringt TypeScript 7, `typescript-eslint` 8.74 verlangt `>=4.8.4 <6.1.0`.
  Lösung: `typescript@~6.0.3` wie in quiz-poker, kein `--force`.
- **Erster Test rot:** `begruessung("Matthias")` ergab „Matthiass“. Ursache: Genitiv einfach mit „s“ gebildet.
  Lösung: Namen auf s, ß, x, z bekommen einen Apostroph.
- **Offizielle Phaser-Vorlage nicht genommen:** `npm create @phaserjs/game` fragt interaktiv nach (geht im
  Bash-Werkzeug von Claude nicht) und schickt über `log.js` Daten an den Hersteller.
- **`npm install-scripts deny sharp`** trug ein Paket ein, das gar nicht installiert ist. Wieder entfernt.

## Offene Fragen

- Vite warnt: Das Bündel ist 1,37 MB groß (357 kB gezippt), fast alles Phaser. Für Phase 3 (Ladezeit) vormerken.
- Verkauft Cloudflare Registrar `.de`-Domains? (Projektvision, Offene Fragen)
- Woher kommen die Pixel-Grafiken? (geklärt: ADR 0002)
- Alte Einladungs- und Passwort-Links von quiz-poker (vor dem 2026-12-01 verschickt) zeigen auf die tote Adresse.

## Nächste Schritte

1. Phase 1 – Durchstich beginnen: vorher fragen, ob etwas anderes ansteht, dann `docs/Tools für später.md` prüfen.
2. Mock der Projektkarte (Parkplatz „Was steht auf einer Projektkarte?“) und CC0-Paket wählen.
3. `/plan-schreiben` für Phase 1.
