---
titel: "Plan: Erster Deploy (Rest von Phase 0)"
status: abgeschlossen
erstellt: 2026-12-01
tags: [plan, deploy, cloudflare, phase-0]
---

# Plan: Erster Deploy (Rest von Phase 0)

**Ziel:** Die leere Phaser-Startszene läuft öffentlich unter einer kostenlosen Adresse `portfolio.<subdomain>.workers.dev`
(ergab am 2026-12-01: <https://portfolio.matzee3007.workers.dev>).

**Vorgehen:** Das Hosting ist schon eingerichtet (`wrangler.jsonc`, Skript `deploy`), aber noch nie echt gelaufen.
Der Deploy kommt deshalb zuerst, solange die Seite winzig ist. Danach halten wir das erprobte Rezept fest: im
Projekt als Tool-Notiz, im Ecosystem als Stack-Rezept.

**Technik:** wrangler 4 (Cloudflare Workers mit Static Assets, ohne Worker-Code), Vite-Build nach `dist/`, `curl`
für die Prüfung von außen.

**Anforderung:** [[projects/portfolio/docs/Projektvision|Projektvision]], Roadmap Phase 0: „eine leere
Phaser-Szene läuft unter einer kostenlosen Adresse `….workers.dev`“. Dazu die Übergabe vom 2026-12-01, Punkt 3
(Rezept in `STACKS.md`). Der Punkt „Projektvision geschärft, Phasen 1 bis 3 geplant“ ist mit PR #2 erledigt: Die
Roadmap legt Inhalt und „Fertig, wenn“ je Phase fest. Die Umsetzungspläne für die einzelnen Phasen entstehen jeweils
zu Beginn der Phase.

**Versuch:** keiner. Der Deploy ist selbst Aufgabe 1 und so klein, dass ein Fehlschlag nichts verbaut. `npx wrangler
whoami` zeigt am 2026-12-01 ein angemeldetes Konto. Die Warnung zum fehlenden Recht `billing:write` betrifft den
Deploy nicht (angenommen).

## Feste Vorgaben

- Kein Worker-Code, nur `dist/` als statische Dateien (ADR 0001, Architekturprinzip 1).
- Kein Datenversand an Dritte: Die Seite lädt nichts von fremden Adressen (Architekturprinzip 5).
- Prüfbefehl vor jedem Commit: `bash checks.sh` (Exit-Code 0).
- Commit-Nachrichten auf Englisch im Imperativ, ein PR für diesen Plan im Projekt, ein eigener PR im Ecosystem.
- Der Deploy veröffentlicht die Seite. Claude führt ihn erst nach dem Ja des Entwicklers zum Plan aus.

## Prüf-Schwerpunkte

1. Aufruf der Hauptadresse → Status 200, die Seite hat den Titel „Matthias – Projekt-Insel“, das Skript unter
   `/assets/` liefert ebenfalls 200. Ohne das Skript bliebe die Seite einfach grün und leer. (Aufgabe 1, Schritt 4)
2. Aufruf eines unbekannten Pfads wie `/gibt-es-nicht` → Status 200 mit derselben Startseite statt einer Fehlerseite
   (`not_found_handling: single-page-application`). (Aufgabe 1, Schritt 4)
3. Unsichtbar, nichts Geheimes online: `dist/` enthält nur `index.html`, `favicon.svg` und `assets/`, keine `.env`
   und keine Quelldateien. (Aufgabe 1, Schritt 1)
4. Unsichtbar, kein Datenversand: `dist/index.html` enthält keine Adresse `http://` oder `https://`, lädt also
   nichts von fremden Servern. (Aufgabe 1, Schritt 1)
5. Ausfall von Cloudflare oder ein fehlgeschlagener Deploy → Die alte Version bleibt online. Ein erneuter `npm run
   deploy` ist gefahrlos (siehe „Fremde Dienste“). Spürbar wird nur der Ausfall selbst, der Code muss dafür nichts
   tun. (kein Test, Beobachtung beim Deploy)

## Fremde Dienste

| Dienst | Timeout | Bei Ausfall | Grenze des Tarifs | Wiederholung | Bedingungen |
|---|---|---|---|---|---|
| Cloudflare Workers (Static Assets, Free-Tarif) | – | Seite nicht erreichbar, nichts zu tun | Abrufe statischer Dateien laut Cloudflare kostenlos und unbegrenzt (angenommen, nicht neu nachgelesen); Größe je Datei begrenzt (25 MiB, angenommen), das JS-Bündel hat heute 1,3 MB | sicher: `wrangler deploy` lädt einfach die aktuelle Version erneut hoch | für persönliche Website erlaubt (angenommen, quiz-poker läuft dort bereits) |

## Aufgabe 1: Erster echter Deploy

**Dateien:**
- Neu: `docs/tools/Cloudflare Workers.md` (Tool-Notiz: Was, wofür, Begriffe, Einrichtung, Ablauf, Befehle, Fehler, die
  Adresse der Seite)
- Ändern: `docs/tools/Tools Übersicht.md` (Zeile „Cloudflare Workers (wrangler)“ auf die neue Notiz verlinken)

**Schnittstellen:**
- Nutzt: Skript `deploy` aus `package.json` (`npm run build && wrangler deploy`), `wrangler.jsonc`
- Liefert: die öffentliche Adresse `https://portfolio.<subdomain>.workers.dev`, auf die Phase 1 aufbaut

- [x] **Schritt 1: Build prüfen (Prüf-Schwerpunkte 3 und 4)**

```bash
bash checks.sh                                       # muss mit „alles grün“ enden
ls dist                                              # erwartet: assets favicon.svg index.html
grep -c 'https\?://' dist/index.html                 # erwartet: 0
```

- [x] **Schritt 2: Prüfung von außen laufen lassen, sie muss fehlschlagen**

```bash
/usr/bin/curl -s -o /dev/null -w '%{http_code}\n' 'https://portfolio.<subdomain>.workers.dev/'
```

Erwartet: kein 200 (Adresse gibt es noch nicht). `<subdomain>` steht in der Ausgabe von `npx wrangler whoami` bzw.
im Dashboard. Ist sie vorher unbekannt, gilt dieser Schritt als bestanden, wenn noch kein Worker `portfolio`
existiert (`npx wrangler deployments list` meldet einen Fehler).

- [x] **Schritt 3: Deployen**

```bash
npm run deploy
```

Erwartet: Die Ausgabe nennt `https://portfolio.<subdomain>.workers.dev` und eine Version-ID.

- [x] **Schritt 4: Prüfung von außen laufen lassen, sie muss bestehen (Prüf-Schwerpunkte 1 und 2)**

```bash
URL='https://portfolio.<subdomain>.workers.dev'
/usr/bin/curl -s -o /dev/null -w '%{http_code}\n' "$URL/"                     # 200
/usr/bin/curl -s "$URL/" | grep -c '<title>Matthias'                         # 1
/usr/bin/curl -s "$URL/" | grep -c 'Projekt-Insel</title>'                    # 1
JS=$(/usr/bin/curl -s "$URL/" | grep -o '/assets/[^"]*\.js')
/usr/bin/curl -s -o /dev/null -w '%{http_code}\n' "$URL$JS"                   # 200
/usr/bin/curl -s -o /dev/null -w '%{http_code}\n' "$URL/gibt-es-nicht"        # 200
```

Dazu einmal im Browser öffnen: Der Text „Matthias' Projekt-Insel – bald hier“ steht auf grünem Grund. Das prüft der
Entwickler.

- [x] **Schritt 5: Tool-Notiz schreiben, prüfen und committen**

Notiz `docs/tools/Cloudflare Workers.md` mit Adresse, benutzten Befehlen und allen Fehlern samt Ursache und Lösung, die
bei Schritt 3 auftraten. Link in `Tools Übersicht.md`.

```bash
bash checks.sh
git add docs/tools/'Cloudflare Workers.md' docs/tools/'Tools Übersicht.md' docs/plaene/2026-12-01-erster-deploy.md
git commit -m "Deploy to workers.dev and document Cloudflare Workers"
```

## Aufgabe 2: Rezept „Phaser mit Cloudflare“ im Ecosystem

**Dateien:**
- Ändern: `~/claude-ecosystem/skills/planungs-skills/projekt-starten/STACKS.md`: neuer Abschnitt
  `## Spiel im Browser mit Phaser und Cloudflare` vor `## Neuer Stack`, im Aufbau der anderen Rezepte (erprobt
  wo und wann mit Versionen, Dateien aus `portfolio` per `git archive` mit Commit, `npm install`-Zeilen,
  Anpassungen, Skripte in `package.json`).

**Schnittstellen:**
- Nutzt: Commit von Aufgabe 1 (für `git archive`), die Versionen aus `package.json` (Phaser 4.2, Vite 8.4,
  TypeScript 6.0, Vitest 5.1, wrangler 4.170)
- Liefert: Rezept, mit dem `/projekt-starten` das nächste Phaser-Projekt aufsetzt

- [x] **Schritt 1: Rezept schreiben**, im Ecosystem auf einem eigenen Branch `docs/stack-phaser-cloudflare`. Den Satz
  „Noch nie gelaufen sind eine echte Veröffentlichung“ im Svelte-Rezept nicht anfassen: Er gehört zu quiz-poker.

- [x] **Schritt 2: Prüfen, dass die genannten Dateien im Commit existieren**

```bash
git -C ~/claude-ecosystem/projects/portfolio archive <commit> index.html src wrangler.jsonc package.json | tar -t
```

Erwartet: alle im Rezept genannten Pfade erscheinen, kein Fehler.

- [x] **Schritt 3: Prüfen und committen**, mit den Prüfbefehlen des Ecosystems (`bash checks.sh` im Wurzelordner
  des Ecosystems, falls vorhanden), dann `git commit -m "Add Phaser with Cloudflare stack recipe"` und eigener PR.

## Danach: Phase 0 abschließen

Keine Aufgabe dieses Plans, sondern die Regel „Phasenwechsel“: PRs mergen (Ecosystem-PR mit `/code-review low`,
weil ein Skill-Rezept geändert wird), Roadmap Phase 0 abhaken (Skill `journal`), Übergabe (Skill `naechste-session`).
