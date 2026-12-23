---
titel: "ADR 0006: Mehrere Inseln nach Thema statt Kamera"
status: ersetzt durch ADR 0007
erstellt: 2026-12-02
tags: [adr, architektur, welt]
---

# ADR (Architecture Decision Record) 0006: Mehrere Inseln nach Thema statt Kamera

## Kontext

In Phase 1 passt die Insel auf einen Bildschirm (30 × 17 Kacheln, ganzzahlig vergrößert) und hat Platz für 4 Häuser
in den Ecken. Ab Phase 2 kommen 8 Häuser, bald 7–10 Projekte. Die Welt muss also wachsen, ohne dass Schilder und
Spielfigur unlesbar klein werden oder Besucher lange suchen (Ziel: erstes Hausinneres in 2 Minuten).

## Entscheidung

Die Welt besteht aus **mehreren Inseln**, jede passt wie in Phase 1 auf einen Bildschirm. Besucher kommen auf der
**Startinsel** an: ohne Häuser, mit Park in der Mitte und Straßen, die aus dem Bild hinaus zu den **Inseln nach
Thema** führen (Spieleabend, Sport, KI & News). Läuft die Spielfigur aus dem Bild, wechselt die Szene. Neue Projekte
kommen auf die Insel ihres Themas oder bringen eine neue Insel mit.

## Alternativen

- **Ein Bildschirm, kleinere Darstellung:** alles auf einen Blick, aber bei 8–10 Häusern werden Häuser, Schilder
  und Spielfigur auf Laptops zu klein.
- **Kamera folgt der Spielfigur:** gut lesbar und typisch für Farmspiele, aber Besucher sehen nicht alles auf
  einmal, die Wege werden länger, und jedes neue Projekt verlangt, die große Karte umzuzeichnen.

## Konsequenzen

- Jede Insel ist eine eigene Karte in Tiled. Neue Inseln lassen sich ergänzen, ohne die anderen anzufassen.
- Auf der Startinsel steht kein Haus. Bis zum ersten Hausinneren ist also immer ein Inselwechsel nötig, das
  kostet Zeit gegenüber dem Ziel „erstes Hausinneres in 2 Minuten“. Die Straßen müssen deshalb klar sagen, wohin
  sie führen, die Textliste gliedert die Projekte nach Insel.
- Die Themen legen die Ordnung fest: Ein Projekt, das zu keinem Thema passt, braucht eine neue Insel oder ein
  weiter gefasstes Thema.
- Die Kamera als Lernziel aus der Projektvision fällt in Phase 2 weg.

## Nachtrag 2026-12-06: Textliste nicht mehr nach Inseln

Die Konsequenz „die Textliste gliedert die Projekte nach Insel“ gilt nicht mehr. Bei der Befragung am 2026-12-05
(Frage F8) hat der Entwickler entschieden, dass die Textliste eine Portfolio-Seite für Personalverantwortliche wird:
Profil, Vorzeigeprojekte als Fallstudien, weitere Projekte, Kontakt (Projektvision, Abschnitt „Auftritt“; Mock
`docs/mocks/2026-12-06-begruessung-textliste.html`, Variante B). Wer die Insel nicht begeht, sucht dort nach
Personen und Ergebnissen, nicht nach Themen. Die Inseln selbst bleiben unverändert.

## Nachtrag 2026-12-23: Stadt statt Inseln

Die Inseln werden durch eine Stadt mit vorgerendertem Kameraflug ersetzt, siehe [[projects/portfolio/docs/adr/0007-vorgerenderter-flug-durch-3d-stadt|ADR 0007]]. Bis zur Umsetzung bleiben die Inseln online.
