---
titel: Tiled
status: veraltet
erstellt: 2026-12-02
tags: [tools, karte, tilemap]
---

# Tiled

Seit 2026-12-24 nicht mehr im Einsatz: Die Insel ist mit der Stadt (ADR 0007) entfernt.

Gehört zu [[Tools Übersicht]]. Plan: [[projects/portfolio/docs/plaene/2026-12-02-insel-begehbar|Plan Insel begehbar]].

## Was ist das

Tiled ist ein kostenloser Editor für **Tilemaps**: Karten aus gleich großen Kacheln (hier 16 × 16 Pixel). Man malt
Kacheln aus einem Kachelsatz (Tileset, ein Bild mit vielen Kacheln) in Ebenen übereinander und setzt Objekte wie
Startpunkte. Phaser kann die Karte als JSON-Datei direkt laden.

## Wofür wir es nutzen

Die Inseln der Welt, eine Karte je Insel (seit 2026-12-03, vorher eine Karte `insel.tmj`): `public/insel/start.tmj`,
`spieleabend.tmj`, `sport.tmj` und `ki-news.tmj`, je 30 × 17 Kacheln. Die Fassungen vom 2026-12-03 hat Claude per
Skript erzeugt, seitdem werden sie in Tiled bearbeitet. `src/karten.test.ts` prüft nach jeder Änderung, ob Ebenen,
Schilder, Straßen und Ankünfte zusammenpassen (`npm test`).

Seit 2026-12-02 auch der Raum des Hausinneren: `public/haus/raum.tmj` (12 × 10 Kacheln), ebenfalls per Skript als
erste Fassung erzeugt. Ebenen `boden`, `deko`, `dinge` (Gegenstände auf Möbeln), `hindernisse`, `oben`. Objektebene
`orte` mit `start`, `tuer` und `station` (Eigenschaft `seite`: `kann`, `stack`, `ki`, `bild`, `links`).

## Wichtige Begriffe

- **Kachelebene (Tile Layer):** eine Schicht Kacheln. Unsere Ebenen, von unten nach oben:
  - `boden`: Wasser, Gras, Ufer
  - `weg`: Wege, Grasbüschel, Steg, Teich, Erde der Baustelle
  - `deko`: Häuser, Bäume (unterer Teil), Büsche, Blumen, Schilder
  - `hindernisse`: unsichtbar, jede Kachel darin sperrt die Zelle für die Spielfigur
  - `oben`: liegt über der Spielfigur, z. B. Baumkronen und Schildköpfe
- **Objektebene `orte`:** Punkte mit diesen Namen:
  - `start`: Start der Spielfigur, nur auf der Startinsel
  - `schild` und `tuer`: beide mit der Eigenschaft `projekt` (z. B. `quiz-poker`, bei der Baustelle `baustelle`)
  - `strasse`: Ende einer Straße, Eigenschaft `ziel` (Insel, zu der sie führt)
  - `ankunft`: Hier erscheint die Figur, Eigenschaft `von` (Insel, von der sie kommt). Mehr als 8 px von jeder
    `strasse` entfernt, sonst wechselt die Figur sofort zurück.
  - `wegweiser`: Eigenschaften `ziel` und `pfeil` (`←`, `→`, `↑` oder `↓`)
  - `kontakt` und `infotafel`: nur auf der Startinsel
- **Eingebetteter Kachelsatz (embedded tileset):** Der Kachelsatz steckt in der Karte selbst statt in einer eigenen
  `.tsx`-Datei. Phaser kann nur eingebettete laden.
- **gid:** Nummer einer Kachel über alle Kachelsätze hinweg. 0 heißt „leer“.

## Einrichtung

```bash
brew install --cask tiled   # installiert die Mac-App nach /Applications/Tiled.app (am 2026-12-02)
```

## Typischer Ablauf

1. Karte öffnen, z. B. `open -a Tiled public/insel/start.tmj`
2. Ebene links wählen, Kachel im Kachelsatz rechts wählen, malen (Taste `B`), radieren (Taste `E`).
3. Gesperrte Zellen: in `hindernisse` eine beliebige Kachel malen (die Ebene ist ausgeblendet, zum Malen das Auge
   anklicken).
4. Speichern (`Cmd+S`), im Browser neu laden (`npm run dev` läuft).

## Fehler

- **„Image tile area not tile size multiple“** in der Konsole: Ein Kachelsatz ist nicht durch 16 teilbar.
  `TilesetFloor.png` ist im Paket 417 Pixel hoch, die unterste Zeile ist leer. Lösung: auf 416 Pixel zugeschnitten
  nach `public/insel/` kopiert.
