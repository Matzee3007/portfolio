---
titel: Lernjournal Phase 2 - Ganze Welt
status: abgeschlossen
phase: 2
erstellt: 2026-12-03
tags: [lernjournal, phase-2, phaser, tiled, vitest, cloudflare, chrome-devtools]
---

# Lernjournal Phase 2: Ganze Welt

Fortsetzung von [[Lernjournal Phase 1 - Durchstich]]. Gehört zu [[projects/portfolio/docs/Projektvision|Projektvision]].

## Erledigt

- [x] Klärung von Phase 2 mit ADR 0005 (Werkstatt mit öffentlichem Auszug) und ADR 0006 (mehrere Inseln nach Thema),
  Glossar ergänzt (PR #11)
- [x] Stack-Paket `web-ts` in `.claude/settings.json` eingeschaltet (PR #12)
- [x] Mock der Startinsel mit Varianten A–D2, gewählt D1 (PR #13)
- [x] Plan `docs/plaene/2026-12-03-ganze-welt.md` mit 7 Aufgaben, alle abgehakt
- [x] Acht Projekte mit Insel, Marke „in Arbeit“ und „Code privat“ bzw. „Repo folgt“ statt Link auf private Repos
- [x] Welt als reine Logik (`src/welt.ts`), Textliste nach Inseln mit Kontakt (`src/kontakt.ts`)
- [x] Eine `InselSzene` für vier Inseln (`start`, `spieleabend`, `sport`, `ki-news`), Wechsel über Straßen
- [x] Wegweiser mit Inselname und Projekten, Stimmung je Insel (Wegbelag, Fahnen, Kleinkram)
- [x] Kontaktboot am Hafen und Infotafel am Park der Startinsel
- [x] 89 Tests grün, davon die Kartentests in `src/karten.test.ts`
- [x] `/code-review medium 14`: sechs kleine Funde, fünf behoben, einer bleibt wie entschieden
- [x] Agent `plan-pruefer`: zwei Abweichungen gemeldet, beide mit dem Entwickler entschieden und festgehalten
- [x] PR #14 gemergt und deployt: https://portfolio.matzee3007.workers.dev
- [x] Bild von `tages-dashboard` im Buch (PR #16), Test: `bild: true` genau dann, wenn die Datei existiert; deployt
- [x] Aufgabe „öffentlicher Auszug“ in die Übergabe des Ecosystems eingetragen (Ecosystem PR #289)
- [ ] Rundgang des Entwicklers online über alle Inseln
- [ ] Durchsicht der vier Karten in Tiled durch den Entwickler

## Entscheidungen

| Art | Entscheidung | Warum | Wer |
|---|---|---|---|
| Produkt | Welt aus Startinsel und drei Themeninseln, Wechsel immer über die Startinsel | [[projects/portfolio/docs/adr/0006-mehrere-inseln-nach-thema\|ADR 0006]] | Entwickler |
| Produkt | `claude-ecosystem` als Werkstatt mit „Repo folgt“, kein Link aufs private Repo | [[projects/portfolio/docs/adr/0005-werkstatt-mit-oeffentlichem-auszug\|ADR 0005]] | Entwickler |
| Design | Startinsel nach Mock D1: Park, Wegweiser mit Projekten, Hafen oben, Straßenenden in der Stimmung der Zielinsel | im Mock am deutlichsten | Entwickler |
| Produkt | Texte der fünf neuen Projekte unverändert freigegeben | geprüft, nichts Privates | Entwickler |
| Design | Stimmung der Straßenenden mit dem Nächstbesten aus dem Paket (Holzsteg, Fahnen, Fass, Rasenweg, Steinpflaster, Zeitung); Laternen, Ball und Funkmast in den Parkplatz „eigene Grafiken“ | Paket hat diese Dinge nicht als Kacheln | Entwickler |
| Design | Etikett „Kontakt · GitHub“ unter dem Boot statt darüber | Boot liegt am oberen Bildrand | Entwickler |
| Prüfen | Review-Funde 1–5 beheben, Etikett ohne E-Mail lassen | Etikett ist so im Glossar festgelegt | Entwickler |
| Betrieb | Erst mergen, dann von `main` deployen (Plan sah Deploy vor dem Merge vor) | kein ungeprüfter Code online | Entwickler |
| Produkt | Bild von `tages-dashboard` mit fremden Vereinswappen und Schlagzeilen verwenden | zeigt nur, was die eigene App anzeigt | Entwickler |
| Technik | Karten per Python-Skript aus der alten Karte erzeugt, Bearbeitung danach in Tiled | schneller als von Hand, wiederholbar | ungefragt |
| Technik | Kontaktboot und Infotafel als besondere Schilder (`kontakt`, `infotafel`) in der vorhandenen Schild-Logik | Nähe, Leertaste, Klick und `Esc` ohne neuen Code | ungefragt |
| Technik | Boot als eigenes Bild `public/insel/boat.png`, von Aufgabe 5 nach Aufgabe 6 verschoben | im Paket keine Kachel | ungefragt |
| Design | Schrift der Wegweiser wächst mit der Fensterbreite (`clamp`) | bei kleinem Fenster deckten sie die Insel zu | ungefragt |

## Befehle: Karten

```bash
git show 0d3c393:public/insel/insel.tmj > public/insel/spieleabend.tmj
python3 -I <scratchpad>/karten/bauen.py public/insel
python3 -I <scratchpad>/karten/render.py public/insel/start.tmj <scratchpad>/karten/start.png --grid
```

- `git show <commit>:<datei>`: holt die alte Karte als Ausgangspunkt, damit das Skript bei jedem Lauf vom selben Stand
  startet.
- `bauen.py`: erzeugt die vier Karten (Straßen, Wegweiser, Häuser, Punkte der Objektebene `orte`).
- `render.py --grid`: zeichnet eine Karte als Bild mit Kachelgitter und Punkten, um Lagen ohne Browser zu prüfen.

## Befehle: Prüfen im Browser ohne Fenster

```bash
npx vite build && npx vite preview --port 5198 --strictPort
node <scratchpad>/browser/cdp.mjs http://localhost:5198/ <fotos> <ablauf>.mjs
```

- `vite preview`: liefert die gebaute Seite lokal aus, wie sie später online läuft.
- `cdp.mjs`: steuert Chrome ohne Fenster über das DevTools-Protokoll (Tasten halten, Fotos, Zustand abfragen).

## Befehle: Abschluss

```bash
npm run build && grep -rE 'github.com/Matzee3007/(karten-app|launcher|sport-fantasy|football-sim-27|claude-ecosystem)' dist
gh pr merge 14 --merge --delete-branch
npm run deploy
/usr/bin/curl -s -o /dev/null -w '%{http_code}\n' 'https://portfolio.matzee3007.workers.dev/insel/start.tmj'
```

- `grep … dist`: zeigt, dass kein Link auf ein privates Repo in der gebauten Seite steht (keine Ausgabe, Exit-Code 1).
- `gh pr merge`: übernimmt den PR in `main` und löscht den Branch.
- `npm run deploy`: baut und lädt die Seite zu Cloudflare hoch.
- `curl -w '%{http_code}'`: gibt nur den HTTP-Status aus, `200` heißt erreichbar.

## Neu gelernt

### `scene.restart` mit Daten

Phaser startet eine Szene mit `scene.restart({ insel, von })` neu, `init(daten)` bekommt die Werte. Ereignisse der
Szene (`this.events.on`) überleben den Neustart, deshalb meldet `aufraeumen` sie beim Ereignis `shutdown` wieder ab.
Auch eigenes HTML (Etiketten) muss dort entfernt werden.

### Chrome ohne Fenster zeichnet nur den vorderen Tab flüssig

Ein per `/json/new` geöffneter Tab bekam kaum Bilder, die Figur schien fast stillzustehen. Mit `Page.bringToFront`
läuft die Spielschleife normal. Ein Fehler im Spiel war es nicht.

### Gleiche Form, anderer Belag

Im Kachelsatz `TilesetFloor` liegen Erdweg, Rasenweg und Steinpflaster in gleicher Anordnung nebeneinander. Eine feste
Verschiebung der Kachelnummer (+11 Rasen, +165 Stein) färbt einen ganzen Weg um, ohne seine Form zu ändern.

### Tests für Karten

`import.meta.glob(…, { query: "?raw" })` lädt alle `.tmj` als Text in Vitest, auch ohne `@types/node`. So prüfen Tests,
ob Schilder, Straßen, Ankünfte und Wegweiser zusammenpassen, bevor jemand im Browser läuft.

## Fehler und Lösungen

### Etikett „Baustelle“ bleibt nach dem Inselwechsel stehen

- **Wo:** Wechsel von Sport zurück zur Startinsel
- **Ursache:** Zwei Baustellen hatten dieselbe ID `baustelle`, das zweite Etikett überschrieb das erste in der Map,
  das erste wurde nie entfernt.
- **Lösung:** eindeutige IDs `baustelle-<n>`, Prüfungen über `id.startsWith("baustelle")`
- **Prüfen:** Durchlauf im Browser, nach jedem Wechsel nur die Etiketten der aktuellen Insel

### Straßenende auf Sport nicht erreichbar

- **Wo:** Straße oben auf der Insel Sport
- **Ursache:** Die oberste Steg-Kachel war ein Hindernis.
- **Lösung:** Kachel freigegeben, neuer Test „das Ende jeder Straße ist begehbar“
- **Prüfen:** `npx vitest run src/karten.test.ts`

### `Permission for this action was denied by the Claude Code auto mode classifier. Reason: [Sensitive Information Leakage]`

- **Wo:** `git push` des Branches
- **Ursache:** Mit dem Push landet die E-Mail-Adresse aus `src/kontakt.ts` öffentlich im Repo.
- **Lösung:** Entwickler gefragt, nach seinem Ja erneut gepusht
- **Prüfen:** `git status -sb` zeigt den Branch mit `origin` verbunden

## Aus dem Chat

-

## Offene Fragen

- Parkplatz: Laternen, gestreifter Rasen, Ball und Funkmast für die Straßenenden (Nebenaufgabe „eigene Grafiken“)
- `claude-ecosystem` hat `inArbeit: false`, sein Status lautet aber „Ein öffentlicher Auszug ist in Arbeit“. Soll die
  Werkstatt die Marke „in Arbeit“ bekommen? (Hinweis des Agents `plan-pruefer`)

## Nächste Schritte

1. Online einmal über alle Inseln laufen und die Karten in Tiled ansehen.
2. Öffentlichen Auszug des Ecosystems anlegen (ADR 0005), dann „Repo folgt“ durch den Link ersetzen.
3. Phase 3 – Domain und Feinschliff beginnen.
