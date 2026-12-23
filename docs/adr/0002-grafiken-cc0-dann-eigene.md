---
titel: "ADR 0002: Grafiken erst aus CC0-Paket, dann eigene"
status: veraltet
erstellt: 2026-12-01
tags: [adr, architektur, grafiken]
---

# ADR (Architecture Decision Record) 0002: Grafiken erst aus CC0-Paket, dann eigene

## Kontext

Die Insel braucht Pixel-Grafiken: Tiles (Kacheln) für die Karte, Häuser und eine Spielfigur mit Laufanimation.
Die Quelle legt den Stil fest, vor allem Kachelgröße und Farbpalette. Ein späterer Wechsel heißt, Karten und
Häuser neu zu bauen. Architekturprinzip 3: nur eigene oder frei lizenzierte Grafiken, Lizenz und Quelle in
`docs/`, nichts aus bestehenden Spielen. Lernziel ist Phaser, nicht Pixel-Art.

## Entscheidung

Phase 1 nutzt ein freies Paket mit CC0-Lizenz (ohne Bedingungen nutzbar). Ab dem Ende von Phase 2 werden
Grafiken schrittweise durch eigene ersetzt, zuerst die Häuser, weil sie die Projekte zeigen. So steht schnell
etwas online, und der eigene Stil bleibt das Ziel.

## Alternativen

- **Nur freies Paket:** am schnellsten, aber die Insel sieht aus wie viele Hobbyprojekte, weniger Staunen.
- **Von Anfang an selbst zeichnen:** wirklich eigen, aber viel Zeit für eine Fähigkeit außerhalb der Lernziele,
  Phase 1 würde deutlich länger dauern.
- **KI-erzeugte Grafiken:** bei Pixel-Art oft unsauber (unscharfe Pixel, keine einheitliche Kachelgröße), und die
  Lizenzlage ist unklar. Widerspricht Prinzip 3.

## Konsequenzen

- Die Wahl des Pakets in Phase 1 legt Kachelgröße und Farbpalette fest. Eigene Grafiken müssen dazu passen.
- Risiko eines Mischstils, solange nur ein Teil ersetzt ist.
- Paket, Lizenz und Quelle kommen in `docs/`, sobald das Paket gewählt ist.

## Nachtrag 2026-12-23: Stadt statt Inseln

Die Pixel-Grafiken entfallen mit der Stadt aus [[projects/portfolio/docs/adr/0007-vorgerenderter-flug-durch-3d-stadt|ADR 0007]]. Die Stadt entsteht vollständig im Skript, siehe [[projects/portfolio/docs/adr/0008-stil-b6-miniatur-mit-lichtsaeulen|ADR 0008]].
