---
titel: Nächste Session
status: aktiv
erstellt: 2026-12-03
tags: [session, übergabe]
---

# Nächste Session

Stand vom 2026-12-03. Gehört zu [[projects/portfolio/docs/Projektvision|Projektvision]], letztes Journal: [[Lernjournal Phase 2 - Ganze Welt]].

## Stand bei Sessionende

- **Branch:** `main` (nach dem Merge von PR #15 und #16)
- **Offene PRs:** keine
- **Nicht committet:** nichts
- **Online:** <https://portfolio.matzee3007.workers.dev> (Startinsel, drei Themeninseln, Kontaktboot, Infotafel)

## Vor dem Start

1. Claude Code im Projektordner starten, damit die Projekt-`CLAUDE.md` und das Stack-Paket `web-ts` geladen werden:

   ```bash
   cd ~/claude-ecosystem/projects/portfolio
   claude
   ```

## Wartet auf dich

- [ ] Online einmal über alle Inseln laufen (blockiert: nichts)
  - Ort: <https://portfolio.matzee3007.workers.dev>, je Insel ein Haus betreten, Kontaktboot und Infotafel ausprobieren
  - Erwartet: Jede Straße führt zur Insel ihres Wegweisers, keine Etiketten der vorigen Insel bleiben stehen
- [ ] Die vier Karten in Tiled ansehen und ändern, was dir nicht gefällt (blockiert: nichts)
  - Befehl im eigenen Terminal: `open -a Tiled public/insel/start.tmj` (ebenso `spieleabend`, `sport`, `ki-news`)
  - Erwartet: Nach dem Speichern bleibt `npm test` grün (die Kartentests prüfen Straßen, Ankünfte und Schilder)
- [ ] Stack-Paket `web-ts` in einer neuen Session prüfen (blockiert: nichts; in der Session vom 2026-12-03 griffen
  die Hooks nicht, weil das Paket erst mitten in der Session eingeschaltet wurde)
  - Ort: neue Session im Projekt, Claude eine `.ts`-Datei ändern lassen
  - Erwartet: Die Statusmeldung „Prettier und ESLint prüfen die Datei …“ erscheint

## Womit es weitergeht

**Phase 2 ist abgeschlossen** (Roadmap abgehakt, PRs #11–#16, deployt). Die nächste Session beginnt mit **Phase 3 –
Domain und Feinschliff** (Roadmap in der Projektvision).

1. Zuerst fragen, ob vorher etwas anderes ansteht: neue Ideen, Skills, Tools oder Restpunkte. Vorschläge:
   - die drei Punkte unter „Wartet auf dich“
   - Bündelgröße und Ladezeit (gehört zu Phase 3)
   - Aus dem Journal von Phase 0 noch ungeklärt: warum `grep` den Titel mit Gedankenstrich nicht fand
2. `docs/Tools für später.md` für Phase 3 prüfen: Dort steht Cloudflare Registrar für die Domain.
3. **Anstehende Entscheidungen**, mit `/grill-with-docs` klären, bevor gebaut wird:
   - Parkplatz (Auslöser „wenn Phase 3 beginnt“): Verkauft Cloudflare Registrar `.de`-Domains, und was kostet die
     Wunsch-Endung? Schwer umkehrbar (Kauf, Name), deshalb zuerst.
   - Parkplatz (Auslöser „wenn Phase 3 beginnt“): Über mich (was dort steht, ob mit Foto oder Lebenslauf).
   - Soll `claude-ecosystem` die Marke „in Arbeit“ bekommen? Sein Status lautet „Ein öffentlicher Auszug ist in
     Arbeit“ (offene Frage aus [[Lernjournal Phase 2 - Ganze Welt]]).
   - Im Journal noch „ungefragt“: Karten per Skript erzeugt; Kontaktboot und Infotafel als besondere Schilder; Boot
     als eigenes Bild; Schrift der Wegweiser wächst mit der Fensterbreite. Bestätigen, umdrehen oder parken.
4. Danach `/plan-schreiben` für Phase 3, dann bauen mit `tdd`.

Restpunkt in einem anderen Repo: Den öffentlichen Auszug des Ecosystems legt die Übergabe des Ecosystems an. Ist er
online, im Portfolio „Repo folgt“ durch den Link ersetzen.

## Passende Skills

- `grill-with-docs`: Domain, Über mich und die offenen Entscheidungen klären
- `plan-schreiben`: Plan für Phase 3
- `tdd`: bauen
