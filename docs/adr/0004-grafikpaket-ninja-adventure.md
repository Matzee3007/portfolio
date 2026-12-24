---
titel: "ADR 0004: Grafikpaket Ninja Adventure"
status: veraltet
erstellt: 2026-12-01
tags: [adr, architektur, grafiken]
---

# ADR (Architecture Decision Record) 0004: Grafikpaket Ninja Adventure

## Kontext

[[projects/portfolio/docs/adr/0002-grafiken-cc0-dann-eigene|ADR 0002]] legt fest: Phase 1 nutzt ein freies
CC0-Paket, ab dem Ende von Phase 2 kommen schrittweise eigene Grafiken, die zu Kachelgröße und Farben des Pakets
passen müssen. Verglichen wurden drei Varianten im Mock `docs/mocks/2026-12-01-grafikpaket.html`, alle CC0 und
16 × 16 Pixel je Kachel.

## Entscheidung

Die Insel nutzt **Ninja Adventure** von Pixel-Boy und AAA (CC0, Quelle und Lizenz in
[[projects/portfolio/docs/Grafiken und Lizenzen|Grafiken und Lizenzen]]). Der Stil passt dem Entwickler am besten.
Dazu bringt das Paket Spielfiguren mit Laufanimation in 4 Richtungen und Wasserkacheln mit, die eine Insel braucht.

## Alternativen

- **Kenney Tiny Town und Tiny Farm:** hell, freundlich, am nächsten an der Farmspiel-Stimmung, Häuser aus Teilen
  zusammensetzbar. Aber keine Laufanimation der Spielfigur und keine Wasserkacheln, Wasser und Ufer wären die erste
  eigene Grafik gewesen.
- **Kenney-Welt mit Ninja-Spielfigur:** helle Welt und laufende Spielfigur, aber ein sichtbarer Stilbruch
  (andere Umrisslinien und Farben).

## Konsequenzen

- Kachelgröße 16 × 16 und die erdige, moosige Farbpalette gelten für alle eigenen Grafiken ab Phase 2.
- Die Stimmung wird eher abenteuerlich als „gemütliches Farmspiel“ (Projektvision). Der Entwickler hat das bewusst
  so gewählt.
- Das Paket ist groß (ZIP rund 89 MB). Auf die Seite kommen nur die benutzten Grafiken, damit sie schnell lädt
  (Architekturprinzip 4).
- An den Übergängen der Wasserkacheln meldet ein Nutzer Probleme. Das zeigt sich erst beim Bauen der Insel.

## Nachtrag 2026-12-23: Stadt statt Inseln

Das Grafikpaket entfällt mit der Stadt aus [[projects/portfolio/docs/adr/0007-vorgerenderter-flug-durch-3d-stadt|ADR 0007]]. Bis zur Umsetzung bleibt es auf den Inseln online, samt Namensnennung.

## Nachtrag 2026-12-24: nicht mehr im Einsatz

Mit der Stadt in `src/` sind Insel, Karten und alle Grafiken des Pakets aus dem Repo entfernt. Die Namensnennung in
der Textliste entfällt damit.
