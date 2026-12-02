---
titel: Lernjournal Phase 1 - Durchstich
status: abgeschlossen
phase: 1
erstellt: 2026-12-02
tags: [lernjournal, phase-1, phaser, tiled, cloudflare, vitest]
---

# Lernjournal Phase 1: Durchstich

Fortsetzung von [[Lernjournal Phase 0 - Projektstart]]. Gehört zu [[projects/portfolio/docs/Projektvision|Projektvision]].

## Erledigt

- [x] Befragung mit `/grill-with-docs` (Runden 1–9): Steuerung, Schild, Hausinneres, Grundriss, Grafikpaket. Drei
  Mocks mit dem Agent `mock-bauer` (Grafikpaket, Insel/Schild/Hausinneres, Hausinneres). Neu:
  [[projects/portfolio/docs/adr/0004-grafikpaket-ninja-adventure|ADR 0004]], `docs/Grafiken und Lizenzen.md`,
  Abschnitt „Aufbau der Insel“ in der Projektvision, Glossar mit Schild, Hausinneres, Buch, Station, Steg, Park,
  Hausthema, Baustelle (PR #6)
- [x] Plan 1 `docs/plaene/2026-12-02-insel-begehbar.md`: Projektdaten, Textliste (`#liste`), Insel aus Tiled,
  Spielfigur „Boy“, Hinweisleiste, Schilder und Türen, online. `plan-pruefer`: ERFÜLLT, `/code-review medium`: 4 Funde
  behoben (PR #7)
- [x] Plan 2 `docs/plaene/2026-12-02-hausinneres.md`: zweite Szene `HausSzene`, Raum 12 × 10 Kacheln, Buch mit 6
  Seiten, 5 Stationen, hinein und hinaus, Bilder von quiz-poker und musik-app. `plan-pruefer`: ERFÜLLT, `/code-review
  medium`: 4 von 6 Funden behoben, 1 ohne Änderung nötig, 1 bewusst gelassen (PR #8)
- [x] Abnahme durch den Entwickler online am Laptop, Handy zeigt die Textliste
- [x] Phase 1 abgeschlossen, Roadmap abgehakt
- [x] 43 Tests mit Vitest, `bash checks.sh` grün, online unter <https://portfolio.matzee3007.workers.dev>

## Entscheidungen

| Art | Entscheidung | Warum | Wer |
|---|---|---|---|
| Design | Grafikpaket Ninja Adventure | [[projects/portfolio/docs/adr/0004-grafikpaket-ninja-adventure\|ADR 0004]] | Entwickler |
| Produkt | Schild vor dem Haus (kurz) und Hausinneres (ausführlich) statt Projektkarte | zwei Stufen: schnell lesen, dann vertiefen | Entwickler |
| Produkt | Hausinneres als Raum mit 5 Stationen und Buch rechts daneben | Buch für Eilige, Stationen erklären das Projekt | Entwickler |
| Design | Grundriss: Steg oben, runder Park mit Teich, Häuser in den Ecken, Baustelle unten rechts | eigene Skizze des Entwicklers | Entwickler |
| Design | Offener Türbogen statt Öffnungs-Animation | Häuser des Pakets haben offene Bögen | Entwickler |
| Design | Eine Seite je Station statt Doppelseite | schmale Buchspalte, kurze Texte | Entwickler |
| Produkt | tages-dashboard vorerst ohne Bild („Bild folgt“) | Seite nur mit Anmeldung | Entwickler |
| Bauen | Zwei Pläne für Phase 1 (Insel, Hausinneres) | jeder für sich lauffähig, kürzer zu prüfen | Entwickler |
| Bauen | Insel als erste Fassung per Skript aus dem Mock, Entwickler ändert in Tiled | schneller Start, Tiled bleibt das Werkzeug | Entwickler |
| Technik | Textliste als Bereich in `index.html` über `#liste`, keine zweite Seite | keine Vite-Konfiguration, Link teilbar | Entwickler (Plan) |
| Technik | Tasten ohne Abfangen (`addKey(code, false)`), aktive Szene pausiert während der Textliste | sonst gingen Leertaste und Enter in der Textliste nicht | Entwickler (bestätigt) |
| Technik | Gegenstände (Amboss, Hammer, Buch, Feder, Brief) als eigener Kachelsatz `HausGegenstaende.png` | im Paket einzelne Bilder, so normal in Tiled nutzbar | Entwickler (bestätigt) |
| Technik | Stationen tragen in Tiled die Eigenschaft `rahmen` | leuchtender Rahmen liegt genau um das Möbelstück | Entwickler (bestätigt) |
| Prüfen | Browser-Prüfungen über das DevTools-Protokoll gegen den fertigen Build (`vite preview`) | der Dev-Server lädt bei langsamem Netz neu | Entwickler (bestätigt) |
| Prüfen | Code-Review Fund 4 (Pfeiltasten scrollen das Buch mit) so gelassen | harmlos, Fokus nur auf Knöpfen und Links | Entwickler |

## Befehle: Karte und Grafiken

```bash
brew install --cask tiled
open -a Tiled public/insel/insel.tmj
tiled --export-map json public/haus/raum.tmj <ziel>.json
```

- `brew install --cask tiled`: installiert den Karteneditor Tiled als Mac-App.
- `open -a Tiled …`: öffnet eine Karte zum Bearbeiten.
- `tiled --export-map json …`: Tiled liest die Karte ohne Fenster ein und schreibt sie neu. Läuft es durch, ist die
  Karte gültig.

## Befehle: Prüfen im Browser

```bash
npx vite build && npx vite preview --port 5198
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --remote-debugging-port=9337 about:blank
/usr/bin/curl -s -o /dev/null -w '%{http_code} %{time_starttransfer}\n' https://portfolio.matzee3007.workers.dev/
```

- `vite build` und `vite preview`: bauen die fertige Seite und liefern sie lokal aus, ohne Live-Verbindung.
- Chrome mit `--remote-debugging-port`: lässt sich per DevTools-Protokoll fernsteuern (echte Tastendrücke, Klicks,
  JavaScript auswerten). Ein Node-Skript mit `WebSocket` reicht dafür.
- `curl -w '%{time_starttransfer}'`: misst die Zeit bis zum ersten Byte (TTFB) einer Datei.

## Befehle: Deploy

```bash
npm run deploy
```

- Baut die Seite und lädt `dist/` zu Cloudflare. Danach jede Datei einmal mit `curl` abrufen, damit sie im
  Zwischenspeicher liegt.

## Neu gelernt

### Tilemap und Ebenen

Eine Karte aus Kacheln in Ebenen: `boden`, `weg`, `deko`, `oben` (über der Spielfigur, z. B. Baumkronen) und das
unsichtbare `hindernisse`, das nur sagt, wo man nicht laufen kann. Phaser lädt nur Kachelsätze, die in der Karte
eingebettet sind.

### Ganzzahlige Vergrößerung

Pixel-Art bleibt nur scharf, wenn jedes Pixel genau 2-, 3- oder 4-mal so groß wird. Deshalb rechnet
`ganzzahligerZoom` den größten ganzen Faktor aus, der ins Fenster passt.

### Physik-Körper an den Füßen

Der Körper der Spielfigur ist nur 10 × 8 Pixel an den Füßen. So steht sie dicht vor Häusern, ohne mit dem Kopf
anzustoßen.

### Tasten abfangen (key capture)

Ein Spiel kann Tasten für die ganze Seite schlucken. Liegen Spiel und normale Seite zusammen, bricht das die normale
Seite. Deshalb melden die Szenen ihre Tasten ohne Abfangen an.

### Fokus

Das Element, das gerade Tastatureingaben bekommt. Ein ausgeblendetes oder neu gezeichnetes Element verliert ihn
sofort. Deshalb wertet die Insel Leertaste und Enter nur aus, wenn kein Knopf oder Link den Fokus hat.

### Schlafen und Aufwecken von Szenen

`scene.switch` legt die Insel schlafen und weckt sie unverändert wieder auf. Beim Aufwecken läuft `init()` nicht noch
einmal, neue Daten kommen nur über das Ereignis `wake` an.

### CDN-Zwischenspeicher und TTFB

Cloudflare hält Kopien der Dateien an jedem Standort. Nach einem Deploy sind sie leer, der erste Abruf wartet
länger. `cf-cache-status: HIT` heißt: Die Datei kam aus der Kopie.

### Dangling else

Ohne geschweifte Klammern gehört ein `else` zum nächstgelegenen `if`, auch wenn die Einrückung etwas anderes zeigt.
Prettier machte es durch die neue Einrückung sichtbar.

## Fehler und Lösungen

### `Image tile area not tile size multiple in: TilesetFloor`

- **Wo:** Versuch zu Plan 1, Laden der Karte in Phaser
- **Ursache:** `TilesetFloor.png` ist 417 Pixel hoch, kein Vielfaches von 16 (unterste Zeile leer)
- **Lösung:** auf 352 × 416 zugeschnitten nach `public/insel/`
- **Prüfen:** Konsole im Browser ohne Warnung

### Insel erscheint erst nach rund 10 Sekunden

- **Wo:** erster Abruf direkt nach dem Deploy, Chrome am MacBook
- **Ursache:** Zwischenspeicher von Cloudflare noch leer, erste Antwort je Datei 0,8 bis 4,5 s
- **Lösung:** kein Code-Fehler. Nach dem Deploy alle Dateien einmal abrufen. Beim Neuladen unter 1 s
- **Prüfen:** `curl -w '%{time_starttransfer}'` je Datei, `cf-cache-status: HIT`

### Sprung zu `#liste-tages-dashboard` landet oben

- **Wo:** Textliste mit Anker in der Adresse
- **Ursache:** Der Browser springt beim Laden, bevor `main.ts` die Liste eingefügt hat, und setzt die Position zurück
- **Lösung:** einen Takt später selbst springen (`setTimeout(…, 0)` mit `scrollIntoView`)
- **Prüfen:** `scrollY` nach dem Laden größer als 0

### Größe 0 × 0 nach Rückkehr aus der Textliste

- **Wo:** Code-Review Fund 3 zu PR #7
- **Ursache:** `scale.refresh()` rechnet mit der zuletzt gemessenen Größe, die bei ausgeblendetem `#app` 0 × 0 war
- **Lösung:** vorher `scale.getParentBounds()` aufrufen
- **Prüfen:** Spielgröße direkt nach der Rückkehr gleich der Fenstergröße

### Enter auf einem Etikett öffnet und schließt das Schild sofort

- **Wo:** Code-Review Fund 2 zu PR #7
- **Ursache:** Knopf und Insel lösen beide aus. Zusätzlich nahm das Ausblenden des Etiketts ihm den Fokus
- **Lösung:** `inselHoertTasten` (Test), Etikett bleibt sichtbar
- **Prüfen:** Tab auf Etikett, Enter: Schild bleibt offen

### Zweites Haus zeigt die Angaben des ersten

- **Wo:** Versuch zu Plan 2
- **Ursache:** `init()` läuft beim Aufwecken einer schlafenden Szene nicht erneut
- **Lösung:** Projekt zusätzlich im Ereignis `wake` übernehmen
- **Prüfen:** zweites Haus betreten, Buch zeigt dessen Namen

### Buch verdeckt „Alle Projekte als Liste“

- **Wo:** Code-Review Fund 1 zu PR #8
- **Ursache:** `#buch` steht im DOM nach der Leiste, ohne `z-index` liegt es darüber
- **Lösung:** `z-index: 2` für `#insel-leiste`
- **Prüfen:** `document.elementFromPoint` über dem Knopf liefert `zur-liste`

## Aus dem Chat

-

## Offene Fragen

- Parkplatz: Gegenstände im Hausinneren je Projekt (Tools symbolisch). Wieder aufgreifen, wenn Phase 2 beginnt.
- Parkplatz: Reicht ein Bildschirm für alle Häuser? Wieder aufgreifen, wenn Phase 2 beginnt.
- Bild für tages-dashboard fehlt noch.

## Nächste Schritte

1. Phase 2 – Ganze Insel: vorher fragen, ob etwas anderes ansteht, dann `/grill-with-docs` mit den fälligen
   Parkplätzen.
