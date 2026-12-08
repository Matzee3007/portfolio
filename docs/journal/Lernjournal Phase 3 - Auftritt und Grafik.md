---
titel: Lernjournal Phase 3 - Auftritt und Grafik
status: aktiv
phase: 3
erstellt: 2026-12-08
tags: [lernjournal, phase-3, three-js, mocks, cloudflare, playwright, lizenzen]
---

# Lernjournal Phase 3: Auftritt und Grafik

Fortsetzung von [[Lernjournal Phase 3 - Tools und Domain]]. Gehört zu [[projects/portfolio/docs/Projektvision|Projektvision]].

Die Session lief vom 2026-12-05 bis 2026-12-08.

## Erledigt

- [x] Befragung mit `/grill-with-docs` zum professionelleren Auftritt (PR #19), Projekttexte mit Anzeigenamen und „Was ich gelernt habe“ (PR #20)
- [x] Mock Begrüßung und Textliste, gewählt: Holzschild (C) und Fallstudien (B) (PR #21)
- [x] Plan `docs/plaene/2026-12-06-begruessung-textliste.md` umgesetzt: Profil, selbst ausgelieferte Schriften (Jersey 10, Fraunces), schärfere Bilder als JPG, Begrüßung als Holzschild, Textliste als Portfolio-Seite (PR #22)
- [x] `plan-pruefer`: STATUS ERFÜLLT; Drift gegen ADR 0006 mit einem Nachtrag behoben
- [x] `/code-review medium` zu PR #22: 5 Funde, alle behoben (Esc im Haus, Schild über der Liste, Wächter-Test „in Arbeit“, `fallNummer`, schmale Kacheln)
- [x] Deploy: Version `0f4e55ff` online, live geprüft (Schriften, Bilder, keine fremden Anfragen)
- [x] Elf Grafik-Mocks in `docs/mocks/` (2026-12-06 bis 2026-12-08), siehe Entscheidungen
- [x] Projektvision, Abschnitt „Grafik“, auf den Stand der Entscheidungen gebracht
- [ ] Perspektive der 3D-Stadt nicht gewählt, der Entwickler entscheidet in der nächsten Session
- [ ] Die neuen Mocks (86 MB) sind nicht committet, siehe Offene Fragen
- [ ] „Über mich“ fehlt weiter (`PROFIL.ueberMich` ist `null`)

## Entscheidungen

| Art | Entscheidung | Warum | Wer |
|---|---|---|---|
| Produkt | Begrüßung als Holzschild, Textliste als Fallstudien | Mock 2026-12-06 | Entwickler |
| Technik | Tastatur der Insel abschalten statt Szene pausieren, Schriften als `woff` statt `woff2` | Szene läuft beim Laden noch nicht; Brotli fehlt | ungefragt |
| Produkt | ADR 0006 bekommt einen Nachtrag: Textliste nicht mehr nach Inseln gegliedert | folgt aus F8 | Entwickler |
| Design | Kenney fällt als Vergleich weg, nur Ninja Adventure in drei Varianten | schon in ADR 0004 verworfen | Entwickler |
| Design | Weg von Pixelgrafik | Ninja-Mock gefiel nicht: Paket, Farben, Aufbau, Pixel überhaupt | Entwickler |
| Design | Stadt statt Inseln, in Echtzeit-3D (Three.js) | D2 „deutlich besser und hochwertiger als die Insel“ | Entwickler |
| Design | Abend oder Nacht mit sehr guter Beleuchtung, realistische Gebäude und Menschen, Projekte am Thema erkennbar, ganze Browserfläche | Rückmeldungen zu den Stadt-Mocks | Entwickler |
| Betrieb | Lizenzen CC0 und CC-BY (Namensnennung in `docs/` und auf der Seite) | mehr realistische Modelle; Repo bleibt öffentlich | Entwickler |
| Technik | Echtzeit-3D statt vorgerendertem Bild mit Hotspots | Figur soll frei laufen können | Entwickler |
| Bauen | Modelle von Sketchfab mit dem eigenen API-Token des Entwicklers laden (`~/.config/sketchfab-token`) | Download braucht ein Konto | Entwickler |
| Bauen | Neue Mocks (86 MB) erst nach Wahl der Perspektive ins Repo, nicht alle | würde das Repo (25 MB) mehr als vervierfachen | ungefragt |

## Befehle: Mocks und 3D-Material

```bash
/usr/bin/curl -s -A "$UA" -c cj.txt -b cj.txt "https://kenney.nl/download-link/<id>"
tok | /usr/bin/curl -s -K - "https://api.sketchfab.com/v3/models/<uid>/download"
npx @gltf-transform/cli resize --width 512 ein.glb aus.glb
open -R docs/mocks/<datei>.html
```

- `curl … download-link`: holt bei Kenney den signierten Link wie „Continue without donating“ im Browser.
- `curl -K -`: liest den Authorization-Header aus der Standardeingabe, so steht der Token nicht in der Prozessliste.
- `gltf-transform`: verkleinert 3D-Modelle (Texturen, Geometrie), von über 90 MB auf rund 5 MB.
- `open -R`: zeigt eine Datei markiert im Finder. `open <datei>` allein ging beim Entwickler unbemerkt unter.

## Neu gelernt

### Tastendruck mit Dauer testen

Playwright `press` drückt und lässt sofort los. Phaser wertet Tasten erst im nächsten Bild aus, deshalb zeigte erst
`down`, 100 ms warten, `up` den Fehler „Esc verlässt das Haus“.

### `setTimeout` ohne Zeit

Der Code läuft nach dem aktuellen Ereignis. So sieht Phaser das Esc nicht mehr, mit dem die Begrüßung geschlossen wurde.

### PBR-Textur und HDRI

Ein PBR-Material besteht aus Farbe, Normal Map und Rauheit und reagiert dadurch wie echtes Material auf Licht. Eine
HDRI ist ein Rundum-Foto mit echten Lichtstärken für Umgebungslicht und Spiegelungen.

### CC0 und CC-BY

CC0 ist gemeinfrei. CC-BY erlaubt dasselbe, verlangt aber die Nennung des Urhebers.

## Fehler und Lösungen

### `TS2591: Cannot find name 'fs'` trotz Commit

- **Wo:** Commit nach `bash checks.sh | tail -1 && git commit`
- **Ursache:** Die Pipe verschluckt den Exit-Code von `checks.sh`, der Commit lief trotz Rot.
- **Lösung:** `if bash checks.sh > log; then git commit …; fi` und `?raw`-Import statt `node:fs`
- **Prüfen:** `bash checks.sh; echo $?` zeigt `0`

### `URLError` beim Download mit Python

- **Wo:** Sketchfab-Download mit `urllib`
- **Ursache:** Das Python aus Anaconda kann die Zertifikate nicht lesen (wie das Anaconda-`curl`)
- **Lösung:** `/usr/bin/curl`
- **Prüfen:** 14 Modelle mit „OK“ geladen

### Subagent bricht ab

- **Wo:** `mock-bauer` für den Wahrzeichen-Mock
- **Ursache:** Nutzungslimit, Ruhezustand des Rechners, Zeitüberschreitung der Schnittstelle
- **Lösung:** Zwischenstände früh in die Ablage schreiben lassen; den fertigen Stand selbst ansehen statt erneut zu starten
- **Prüfen:** Mock-Dateien in `docs/mocks/` vorhanden

## Aus dem Chat

-

## Offene Fragen

- Welche Perspektive: A 3D-Stadtplan, C reduziertes Luftbild, B Straßenblick mit Scrollfahrt, D Kameraflug mit Kapiteln? Claude empfiehlt D als Startbild mit B als Fahrt.
- Welche Mocks kommen ins Repo (komplett, nur Bildschirmfotos, nur die gewählte Richtung)?
- Zeile für die globale `CLAUDE.md`: Prüfbefehle vor Commit und Merge selbst auswerten, nie hinter `| tail`.
- Zeile für die globale `CLAUDE.md`: Nach einem Mock den Ordner im Finder öffnen und den vollen Pfad nennen.
- Stadion: kein Modell, das an ein echtes Stadion erinnert (Camp Nou).
- Leistung und Ladezeit (4–6 MB) auf echtem Laptop prüfen.

## Nächste Schritte

1. Perspektive wählen, danach `/grill-with-docs` zum Umbau: Three.js statt Phaser, Stadt statt Inseln, Hausinneres, Laptops ohne WebGL, Ladezeit.
2. ADRs zu 0001, 0002, 0004, 0006 schreiben, Projekt-`CLAUDE.md` anpassen.
3. Plan mit `/plan-schreiben`, dann bauen.
