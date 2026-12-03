---
titel: Lernjournal Phase 3 - Tools und Domain
status: aktiv
phase: 3
erstellt: 2026-12-04
tags: [lernjournal, phase-3, cloudflare, lighthouse, axe-core]
---

# Lernjournal Phase 3: Tools und Domain

Fortsetzung von [[Lernjournal Phase 2 - Ganze Welt]]. Gehört zu [[projects/portfolio/docs/Projektvision|Projektvision]].

## Erledigt

- [x] Vor dem Start von Phase 3 gefragt, ob etwas anderes ansteht: Gewählt wurde, zuerst Skills und Tools zu suchen
- [x] `docs/Tools für später.md` (Projekt und Ecosystem) geprüft: Für Phase 3 ist nichts vorgemerkt
- [x] Stack-Paket `web-ts` angesehen: Es enthält nur den Prettier-Hook `prettier-nach-aenderung.sh`
- [x] Kandidaten je Thema von Phase 3 zusammengestellt, drei davon ausgewählt (siehe Entscheidungen)
- [ ] Parkplatz-Frage „Verkauft Cloudflare Registrar `.de`?“: Websuche spricht dagegen, nicht sicher geklärt
- [ ] Wunsch-Domain fehlt noch, deshalb noch keine Prüfung in der Cloudflare-Domainsuche

## Entscheidungen

| Art | Entscheidung | Warum | Wer |
|---|---|---|---|
| Prüfen | Ladezeit mit Lighthouse (Chrome DevTools) messen, Bundle-Größe mit `rollup-plugin-visualizer` (Dev-Abhängigkeit) sichtbar machen | Phaser macht das Bundle vermutlich groß, erst messen, dann verkleinern | Entwickler |
| Prüfen | Barrierefreiheit der Textliste mit `axe-core` prüfen | Die Canvas-Insel kann ein Screenreader nicht lesen, die Textliste ist der Hauptweg | Entwickler |
| Technik | Englisch-Umschalter ohne Bibliothek, als eigenes kleines Wörterbuch in einer reinen Logik-Datei mit Vitest-Test | `i18next` wäre für zwei Sprachen und wenige Texte zu viel | Entwickler |
| Produkt | Ninja-Adventure-Sounds nicht übernommen. Offen, ob Geräusche in Phase 3 anders kommen oder wegfallen | nicht ausgewählt, Grund nicht genannt | Entwickler |
| Betrieb | Vor der Wahl der Domain erst live in der Cloudflare-Domainsuche Verfügbarkeit und Preis prüfen, ohne zu kaufen | `.de` gibt es bei Cloudflare Registrar vermutlich nicht | Entwickler |

## Befehle: Bestand prüfen

```bash
grep -n -A25 -i 'Phase 3' docs/Projektvision.md
find ~/.claude/plugins/cache -type d -name 'web-ts*'
```

- `grep -n -A25 -i 'Phase 3' …`: zeigt den Roadmap-Eintrag der Phase mit 25 Folgezeilen.
- `find … -name 'web-ts*'`: findet den Ordner des Stack-Pakets, um zu sehen, was es mitbringt.

## Neu gelernt

### Bundle

Die JavaScript-Datei, die Vite aus eigenem Code und Bibliotheken baut. Je kleiner, desto schneller steht die erste
Szene. `rollup-plugin-visualizer` zeigt als Grafik, welcher Teil wie viel Platz braucht.

### Dev-Abhängigkeit

Ein Paket, das nur beim Entwickeln und Prüfen läuft (`devDependencies`) und nicht mit auf die Website geht.

### Cloudflare Registrar und `.de`

Cloudflare verkauft über 400 Endungen, `.de` gehört laut Websuche (Forum-Anfragen bis April 2026) offenbar nicht dazu.
Ausweg wäre `.de` bei einem anderen Anbieter und nur die DNS-Verwaltung bei Cloudflare. Das weicht von der
Projektvision ab und bräuchte einen ADR.

## Fehler und Lösungen

-

## Aus dem Chat

-

## Offene Fragen

- Wie lautet die Wunsch-Domain, und welche Endungen außer `.de` kommen infrage?
- Kommen Geräusche in Phase 3 mit anderen Klängen, oder fallen sie weg (dann Roadmap anpassen)?
- Verkauft Cloudflare Registrar `.de` wirklich nicht? Klären über cloudflare.com/tld-policies oder die Domainsuche.

## Nächste Schritte

1. Wunsch-Domain nennen, dann mit Claude in Chrome Verfügbarkeit und Preis bei Cloudflare prüfen.
2. Frage zu den Geräuschen klären.
3. Tool-Notizen für Lighthouse, `rollup-plugin-visualizer` und `axe-core` anlegen (`status: geplant`).
4. Plan für Phase 3 mit `plan-schreiben`.
