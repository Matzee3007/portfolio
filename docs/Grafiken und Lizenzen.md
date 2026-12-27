---
titel: Grafiken und Lizenzen
status: aktiv
erstellt: 2026-12-01
tags: [grafiken, lizenzen]
---

# Grafiken und Lizenzen

Jede fremde Grafik und Schrift der Seite mit Quelle und Lizenz (Architekturprinzip 3, [[projects/portfolio/docs/adr/0002-grafiken-cc0-dann-eigene|ADR 0002]]).
Gehört zu [[projects/portfolio/docs/Projektvision|Projektvision]].

Von 2026-12-24 bis zum Livegang des Desktops zeigte die Seite die Stadt aus eigenen Blender-Renders. Insel, Haus und alle Dateien aus Ninja
Adventure sind aus dem Repo entfernt, ebenso die Namensnennung unter der Textliste. Die Abschnitte zu Ninja Adventure
bleiben als Geschichte stehen.

Der Hintergrund des Desktops (Bergkette) ist ein eigenes Render aus `docs/mocks/2026-12-27-desktop-bergkette.py`, ohne
fremde Dateien.

Die beiden anderen Hintergründe sind ebenfalls eigene Arbeit: `stadt.jpg` ist ein Render der früheren 3D-Stadt, `hell.svg`
ein gezeichneter Verlauf. Die Mauszeiger (`src/desktop/mauszeiger.ts`) sind eigens gezeichnet.

Die Symbole (`public/desktop/symbole/`) sind eigene 3D-Modelle aus `werkzeuge/symbole/symbole.py`
([[projects/portfolio/docs/adr/0013-symbole-aus-blender|ADR 0013]]). Einzige eingebundene Datei ist die eigene Bergkette.

Die Bilder der Lernwege und des Papierkorbs (`public/desktop/lernweg/`, `public/desktop/entwuerfe/`) sind Ausschnitte aus
eigenen Mocks und Bildschirmfotos der eigenen Projekte. Auf zwei älteren Entwürfen (Startinsel, Hausinneres) sind Grafiken
aus Ninja Adventure zu sehen (CC0, siehe unten).

| Paket | Quelle | Lizenz | Benutzt für |
|---|---|---|---|
| Ninja Adventure (Pixel-Boy und AAA) | <https://pixel-boy.itch.io/ninja-adventure-asset-pack>, Beispielprojekt mit einem Teil der Grafiken auf GitHub: <https://github.com/pixel-boy/NinjaAdventure> | CC0 1.0 (Namensnennung nicht nötig, aber erwünscht) | Insel, Häuser, Spielfigur ([[projects/portfolio/docs/adr/0004-grafikpaket-ninja-adventure\|ADR 0004]]) |

Benutzte Dateien aus Ninja Adventure in `public/insel/`:

| Datei im Projekt | Datei im Paket |
|---|---|
| `TilesetWater.png`, `TilesetFloorDetail.png`, `TilesetNature.png`, `TilesetHouse.png`, `TilesetElement.png`, `TilesetField.png` | `Backgrounds/Tilesets/` (unverändert) |
| `TilesetFloor.png` | `Backgrounds/Tilesets/TilesetFloor.png`, auf 352 × 416 zugeschnitten (leere unterste Pixelzeile) |
| `boy.png` | `Actor/Character/Boy/SpriteSheet.png` |
| `boat.png` (Kontaktboot) | `Backgrounds/Vehicles/Boat.png` (unverändert) |
| `tasten/KeyUp.png`, `KeyDown.png`, `KeyLeft.png`, `KeyRight.png`, `KeySpace.png`, `KeyQ.png`, `KeyE.png`, `KeyEscape.png` | `Ui/Input/Keyboard/` (unverändert) |

Die vier Karten `start.tmj`, `spieleabend.tmj`, `sport.tmj` und `ki-news.tmj` nutzen nur Kacheln aus diesen
Kachelsätzen (Wegweiser, Fahnen, Fass, Zeitung, Steinpflaster und Rasenweg eingeschlossen).

Benutzte Dateien aus Ninja Adventure in `public/haus/`:

| Datei im Projekt | Datei im Paket |
|---|---|
| `TilesetInteriorFloor.png`, `TilesetWallSimple.png` | `Backgrounds/Tilesets/Interior/` (unverändert) |
| `HausGegenstaende.png` | zusammengesetzt aus `Items/Tool/Anvil.png`, `Items/Tool/Hammer.png`, `Items/Resource/BarIron.png`, `Items/Object/Book.png`, `Items/Other/Letter.png`, `Items/Resource/feather.png` (je 16 × 16 nebeneinander) |

Der Raum nutzt außerdem `public/insel/TilesetElement.png`.

Eigene Bilder der Projekte in `public/haus/bilder/`, Bildschirmfotos der eigenen Live-Seiten als JPG (Qualität 80).
Quiz-Poker und Musik-Bingo wurden am 2026-12-06 neu fotografiert (1600 × 1000, für die Fallstudien der Textliste),
das Bild des Tages-Dashboards blieb bei 640 × 400 und wurde nur umgewandelt:

| Datei | Quelle |
|---|---|
| `quiz-poker.jpg` | Startseite <https://quiz-poker.matzee3007.workers.dev> |
| `musik-app.jpg` | Startseite <https://musik-bingo.vercel.app> |
| `tages-dashboard.jpg` | Seite „Heute“ nach der Anmeldung, Bildschirmfoto des Entwicklers vom 2026-12-03, Menüleiste von macOS abgeschnitten |

Im Bild von `tages-dashboard` sind Vereinswappen und Schlagzeilen fremder Nachrichtenseiten zu sehen, so wie die App
sie anzeigt. Der Entwickler hat das Bild am 2026-12-03 so für die Seite freigegeben.

Unter der Textliste steht „Grafiken: Ninja Adventure von Pixel-Boy und AAA (CC0)“ mit Link, wie der Autor es sich
wünscht (entschieden am 2026-12-01).

Im Mock `docs/mocks/2026-12-01-grafikpaket.html` stecken zusätzlich Ausschnitte aus Kenney „Tiny Town“ und
„Tiny Farm“ (<https://kenney.nl>, CC0 1.0). Auf der Insel werden sie nicht benutzt.

## Schriften

Seit 2026-12-06 liefert die Seite zwei Schriften selbst aus, damit kein Browser sie bei Google abruft
(Architekturprinzip 5). Lizenztexte: `public/schriften/OFL.txt`.

| Datei im Projekt | Schrift | Quelle | Lizenz | Benutzt für |
|---|---|---|---|---|
| `public/schriften/geist.woff2`, `geist-mono.woff2` | Geist und Geist Mono (The Geist Project Authors) | <https://github.com/vercel/geist-font> | SIL Open Font License 1.1 | alle Texte des Desktops (nicht gekürzt) |
| `public/schriften/fraunces.woff` (mit dem Desktop entfernt) | Fraunces (The Fraunces Project Authors) | <https://github.com/google/fonts/tree/main/ofl/fraunces> | SIL Open Font License 1.1 | Überschriften der Textliste |

Jersey 10 für die Begrüßung der Insel ist seit 2026-12-24 entfernt. Fraunces ist auf die Zeichen der Seite gekürzt (Latein mit Umlauten, Anführungszeichen, Pfeile, ✕) und als `woff`
gespeichert, mit `pyftsubset` aus fontTools. Fraunces ist auf Stärke 600 festgelegt (`fonttools varLib.instancer`).
`woff2` wäre kleiner, braucht aber das Paket Brotli, das auf dem Rechner fehlt.
