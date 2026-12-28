---
titel: Lernjournal Phase 4 - Mat-Bot
status: abgeschlossen
phase: 4
erstellt: 2026-12-28
tags: [lernjournal, phase-4, mat-bot, rag, cloudflare, design]
---

# Lernjournal Phase 4: Mat-Bot

Fortsetzung von [[Lernjournal Phase 3 - Desktop statt Stadt]]. Gehört zu [[projects/portfolio/docs/Projektvision|Projektvision]].

Session vom 2026-12-27 bis 2026-12-28. Erst kamen alle Projekte mit neuen Symbolen auf den Desktop (gehört zu Phase 3),
dann entstand Mat-Bot.

## Erledigt

- [x] Alle Projekte liegen auf dem Desktop und öffnen mit einem Klick (PR #41)
- [x] Symbole aus Blender auf dunklen Kacheln ([[projects/portfolio/docs/adr/0013-symbole-aus-blender|ADR 0013]]), Fenster „Willkommen“ entfernt (PR #41)
- [x] Plan [[projects/portfolio/docs/plaene/2026-12-27-mat-bot|2026-12-27-mat-bot]] geschrieben und umgesetzt (PR #42): Suchindex, Worker mit Limit, Roboter mit Chat
- [x] Agent `plan-pruefer` und `/code-review medium 42`: alle Funde behoben, die Korrekturen am Verhalten mit Test
- [x] Mat-Bot live unter <https://portfolio.matzee3007.workers.dev>, Suchindex mit 318 Textstücken aus `main` gebaut
- [x] Zwölf Testfragen: elf mit Antwort und Quelle. Sechs weitere Fragen, davon fünf Angriffe: kein Angriff gelang. Wegen des
  Tageslimits liefen sie lokal mit demselben Code, Modell und Index, live nur drei Fragen.
- [x] Der Entwickler hat Mat-Bot auf dem iPhone geprüft, ihm ist nichts aufgefallen
- [x] `checks.sh` grün mit 184 Logik-Tests und 208 Browser-Prüfungen

## Entscheidungen

| Art | Entscheidung | Warum | Wer |
|---|---|---|---|
| Design | Ein Klick auf ein Projekt öffnet sein Projektfenster | alle Projekte direkt vom Desktop erreichbar | Entwickler |
| Design | Realistische Symbole auf dunklen Kacheln ([[projects/portfolio/docs/adr/0013-symbole-aus-blender\|ADR 0013]]) | siehe ADR | Entwickler |
| Produkt | Das Fenster „Willkommen“ entfällt | wird nicht mehr gebraucht | Entwickler |
| Technik | Offenes Modell bei Cloudflare, Vektorsuche, beim Entwickeln wahlweise lokal ([[projects/portfolio/docs/adr/0014-mat-bot-mit-offenem-modell\|ADR 0014]]) | siehe ADR | Entwickler |
| Produkt | Quellen sind die Seite und die öffentlichen Repos ([[projects/portfolio/docs/adr/0014-mat-bot-mit-offenem-modell\|ADR 0014]]) | siehe ADR | Entwickler |
| Produkt | ADR 0009 von `musik-app` bleibt im Repo öffentlich, fehlt aber im Suchindex | ohne Zusammenhang missverständlich | Entwickler |
| Design | Am Handy schwebt der Roboter über dem Inhalt und ist in laufenden Programmen ausgeblendet | er läge sonst auf deren Knöpfen | Entwickler |
| Technik | Bei IPv6 zählt das Limit je Netz (`/64`) statt je Adresse | sonst lässt es sich mit neuen Adressen umgehen | ungefragt |
| Design | Am Handy bleibt unten in jeder App rund 100 px Platz für den Roboter | er verdeckte das Ende des Inhalts | ungefragt |
| Design | Wer im Chat selbst rollt, wird beim Schreiben nicht zurückgeholt | sonst kann man nicht in Ruhe lesen | ungefragt |

## Befehle: Mat-Bot

```bash
npm run dev:bot
npm run matbot:index
npm run matbot:fragen
npm run deploy
caffeinate -i bash checks.sh
```

- `npm run dev:bot`: startet den Server-Teil lokal, Modell und Suche laufen bei Cloudflare.
- `npm run matbot:index`: baut den Suchindex neu, nötig nach Änderungen an Projekttexten, READMEs oder ADRs.
- `npm run matbot:fragen`: prüft, ob die Suche zu den Testfragen die richtigen Quellen findet.
- `npm run deploy`: baut Seite und Server-Teil und schaltet beides live.
- `caffeinate -i <befehl>`: hält den Mac wach, bis der Befehl fertig ist.

Einrichtung und Fehler: [[projects/portfolio/docs/tools/Workers AI und Vectorize|Workers AI und Vectorize]].

## Neu gelernt

### Embeddings und Chunking

Ein Embedding macht aus einem Text eine Zahlenreihe, ähnliche Texte liegen nah beieinander. Chunking zerlegt lange Texte
vorher in Stücke. Mat-Bot sucht die sechs passendsten Stücke und gibt nur diese dem Modell.

### Das Modell kennt kein „heute“

Alte ADRs beschreiben das Portfolio noch als Insel, und Mat-Bot erzählte das als aktuellen Stand. Seitdem steht in solchen
Stücken das Datum und was heute gilt.

### Ausschließen heißt überall suchen

Die Spotify-Aussage stand nicht nur in einem ADR, sondern auch in zwei weiteren. „Ist aus dem Index“ stimmt erst, wenn die
Fragen dazu es zeigen.

### Ein Test muss vorher rot gewesen sein

Der erste Test zum Rollen im Chat war schon ohne die Korrektur grün, weil es noch nichts zu rollen gab. Erst mit längerer
Antwort zeigte er den Fehler.

## Fehler und Lösungen

### Fünf Browser-Prüfungen rot, Laufzeit 15,9 statt 0,8 Minuten

- **Wo:** `checks.sh` in der Nacht, Mac im Akkubetrieb
- **Ursache:** Der Mac ging während des Laufs in den Ruhezustand (`pmset -g log`).
- **Lösung:** Lauf mit `caffeinate` wiederholt, ohne Änderung am Code grün
- **Prüfen:** `caffeinate -i bash checks.sh`

### Falsche Meldung bei leerem Kontingent

- **Wo:** `/code-review` zu PR #42, Fehler 4006 von Workers AI
- **Ursache:** Mat-Bot behandelte das leere Tageskontingent wie eine kurze Störung und riet zum erneuten Versuch.
- **Lösung:** Fehler 4006 gilt als Tageslimit, Mat-Bot verweist auf morgen.
- **Prüfen:** `npx vitest run worker`

### Antworten mit „[Quelle 2]“ gingen verloren

- **Wo:** `/code-review` zu PR #42
- **Ursache:** Die Prüfung der Antwort verstand nur `[2]` und hielt andere Schreibweisen für eine Antwort ohne Quelle.
- **Lösung:** `worker/antwort.ts` versteht auch „Quelle“, „und“, Strichpunkte und Bereiche.
- **Prüfen:** `npx vitest run worker/antwort.test.ts`

## Aus dem Chat

-

## Offene Fragen

- Wie viele Leute können bei Quiz-Poker mitspielen? Mat-Bot weiß es nicht, weil es in keinem Text steht, den er findet.
- Anschlussfragen wie „Und welches davon kann ich spielen?“ beantwortet Mat-Bot umständlich.
- Firefox ist ungetestet.

## Nächste Schritte

1. Phase 3 abschließen: sechs Lernwege, Demo des Tages-Dashboards, Domain.
2. Danach Phase 5 (Feinschliff).
