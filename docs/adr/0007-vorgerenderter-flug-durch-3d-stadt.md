---
titel: "ADR 0007: Vorgerenderter Kameraflug durch eine 3D-Stadt statt Phaser-Inseln"
status: ersetzt durch ADR 0012
erstellt: 2026-12-23
tags: [adr, architektur, welt, grafik, stack]
---

# ADR (Architecture Decision Record) 0007: Vorgerenderter Kameraflug durch eine 3D-Stadt statt Phaser-Inseln

## Kontext

Bis Phase 2 ist das Portfolio eine begehbare 2D-Pixel-Welt in Phaser mit mehreren Inseln
([[projects/portfolio/docs/adr/0001-stack|ADR 0001]], [[projects/portfolio/docs/adr/0006-mehrere-inseln-nach-thema|ADR 0006]]).
In Phase 3, Schritt „Grafik“, sollte die Seite für Bewerbungen professioneller wirken. Pixelgrafik, flache und
isometrische Grafik und im Code gebaute Gebäude waren als Mock „nicht optimal“ (Projektvision, Abschnitt
„Auftritt“). Gewünscht war eine Stadt statt Inseln, abends mit sehr guter Beleuchtung, die Projekthäuser deutlich
hervorgehoben, die ganze Fläche des Browsers genutzt. Offen war die Perspektive. Nach den Mocks vom 2026-12-08 bis
2026-12-21 fiel die Wahl auf einen Kameraflug mit Halten.

Randbedingungen: statische Seite ohne Server-Code, schnelles Laden, am Laptop und am Handy bedienbar, ein
MacBook mit 16 GB gemeinsamem Speicher als einziger Rechner.

## Entscheidung

- **Eine Stadt statt Inseln:** Jedes Projekt ist ein Haus. Der Flug beginnt am Tor, hält an jedem Projekthaus,
  endet am Platz mit der Kontakt-Leinwand und zeigt zum Schluss die ganze Stadt.
- **Vorgerendert statt Echtzeit:** Die Stadt entsteht als Skript in Blender und wird mit Cycles auf der GPU zu
  Einzelbildern gerendert (1600 × 900, 60 Bilder pro Sekunde), daraus werden Videos vorwärts und rückwärts.
- **Abspielen per Scroll:** Scrollen, Tasten oder ein Klick auf das Liniennetz fahren das Video zum nächsten Halt,
  vorwärts oder rückwärts. Am Halt erscheint eine Tafel mit dem Projekt. Tempo 2 gilt als Standard.
- **Phaser fällt weg**, sobald die Stadt in `src/` umgesetzt ist. TypeScript, Vite, Vitest, ESLint, Prettier und
  Cloudflare Workers mit Static Assets bleiben.

## Alternativen

- **Phaser-Inseln weiterführen:** schon online und getestet, aber der Pixel-Stil wirkt für Bewerbungen als AI
  Engineer und Project Manager zu verspielt.
- **Echtzeit-3D mit Three.js und fertigen Modellen:** frei begehbar, aber gute Beleuchtung und Schatten kosten auf
  Laptops und Handys viel Rechenzeit, und die Seite lädt große Modelldateien. Vorgerendert sieht jeder Besucher
  dieselbe Bildqualität.
- **Blender EEVEE statt Cycles:** schneller gerendert. Nach einem Vergleichsbild fiel die Wahl auf Cycles auf der
  GPU. Mit 16 Samples und Entrauschen braucht Cycles etwa 6–7 s je Bild, der ganze Flug (1993 Bilder) etwa 4 h am
  Netzteil.
- **Andere Perspektiven** (3D-Stadtplan, reduziertes Luftbild, Straßenblick mit Scrollfahrt): als Mocks vom
  2026-12-08 gezeigt, gewählt wurde der Kameraflug mit Halten.

## Konsequenzen

- Die Projektvision und die Projekt-`CLAUDE.md` beschreiben die Stadt. Die Phaser-Szenen, Tiled-Karten und das
  Grafikpaket bleiben bis zur Umsetzung online und werden dann entfernt.
  [[projects/portfolio/docs/adr/0006-mehrere-inseln-nach-thema|ADR 0006]] ist ersetzt,
  [[projects/portfolio/docs/adr/0002-grafiken-cc0-dann-eigene|ADR 0002]] und
  [[projects/portfolio/docs/adr/0004-grafikpaket-ninja-adventure|ADR 0004]] sind veraltet,
  [[projects/portfolio/docs/adr/0001-stack|ADR 0001]] gilt ohne die Zeile „Darstellung“.
- **Jede Änderung an der Stadt heißt neu rendern.** Ein neues Projekthaus verlängert den Flug, und Bilder ab
  dieser Stelle müssen neu entstehen. Texte liegen deshalb nicht im Video
  ([[projects/portfolio/docs/adr/0009-text-als-html-overlay|ADR 0009]]).
- **Größe:** Ein Video in 1600 px ist etwa 22 MB groß, in 1280 px etwa 15 MB, je Richtung. Annahme, noch nicht
  geprüft: Cloudflare Static Assets erlaubt 25 MiB je Datei. Ladezeit und Videogröße prüft der nächste Schritt.
- **Rendern braucht Strom und Zeit:** nur am Netzteil mit offenem Deckel, Abschnitte in frischen Prozessen
  (`werkzeuge/stadt/flug_lauf.sh`), siehe [[projects/portfolio/docs/adr/0010-werkzeuge-ordner|ADR 0010]].
- Die Textliste bleibt der Ausweg für Besucher ohne Lust auf den Flug und für Screenreader (Architekturprinzip 3).
- Lernziel verschiebt sich von Phaser (Szenen, Tilemaps, Figur) zu Blender, Cycles, Videos und Scroll-Steuerung im
  Browser. Hosting und Domain bleiben Lernziel.
