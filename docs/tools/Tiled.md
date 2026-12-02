---
titel: Tiled
status: aktiv
erstellt: 2026-12-02
tags: [tools, karte, tilemap]
---

# Tiled

Gehört zu [[Tools Übersicht]]. Plan: [[projects/portfolio/docs/plaene/2026-12-02-insel-begehbar|Plan Insel begehbar]].

## Was ist das

Tiled ist ein kostenloser Editor für **Tilemaps**: Karten aus gleich großen Kacheln (hier 16 × 16 Pixel). Man malt
Kacheln aus einem Kachelsatz (Tileset, ein Bild mit vielen Kacheln) in Ebenen übereinander und setzt Objekte wie
Startpunkte. Phaser kann die Karte als JSON-Datei direkt laden.

## Wofür wir es nutzen

Die Insel: `public/insel/insel.tmj`. Die erste Fassung hat Claude am 2026-12-02 per Skript aus dem Mock erzeugt,
seitdem wird sie in Tiled bearbeitet.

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
- **Objektebene `orte`:** Punkte mit Namen `steg` (Start der Spielfigur), `schild` und `tuer`, beide mit der
  Eigenschaft `projekt` (z. B. `quiz-poker`, bei der Baustelle `baustelle`).
- **Eingebetteter Kachelsatz (embedded tileset):** Der Kachelsatz steckt in der Karte selbst statt in einer eigenen
  `.tsx`-Datei. Phaser kann nur eingebettete laden.
- **gid:** Nummer einer Kachel über alle Kachelsätze hinweg. 0 heißt „leer“.

## Einrichtung

```bash
brew install --cask tiled   # installiert die Mac-App nach /Applications/Tiled.app (am 2026-12-02)
```

## Typischer Ablauf

1. Karte öffnen: `open -a Tiled public/insel/insel.tmj`
2. Ebene links wählen, Kachel im Kachelsatz rechts wählen, malen (Taste `B`), radieren (Taste `E`).
3. Gesperrte Zellen: in `hindernisse` eine beliebige Kachel malen (die Ebene ist ausgeblendet, zum Malen das Auge
   anklicken).
4. Speichern (`Cmd+S`), im Browser neu laden (`npm run dev` läuft).

## Fehler

- **„Image tile area not tile size multiple“** in der Konsole: Ein Kachelsatz ist nicht durch 16 teilbar.
  `TilesetFloor.png` ist im Paket 417 Pixel hoch, die unterste Zeile ist leer. Lösung: auf 416 Pixel zugeschnitten
  nach `public/insel/` kopiert.
