# Stadt-Szene (Blender)

Prozedurale Miniatur-Stadt für die vorgerenderten Bilder und Flugstücke des Portfolios. Alles entsteht im
Skript, es werden keine fremden Dateien geladen. Die einzige Ausnahme ist die Schrift Inter, die Blender mitliefert
(SIL Open Font License).

## Voraussetzungen

- Blender **5.3.1** (getestet; `blender` im `PATH`, z. B. über Homebrew)
- macOS mit Metal-GPU. Cycles rendert auf der GPU und entrauscht mit OIDN.
- ffmpeg, nur für das Flug-Video

## Aufruf

```bash
zsh render.sh bilder                           # B5-S2: Totale, Quiz-Poker, Tor nach ausgabe/bilder/
STIL=stil_b6.py STRAHLEN=3 NAME=V3 ODIR=b6 zsh render.sh bilder   # B6 mit 3 Strahlen je Haus
STIL=stil_b6.py STRAHLEN=2 ODIR=b6flug zsh render.sh flug 1 40    # Flugstück, Bilder 1–40 von 120
```

Ganzer Flug B6 (Stil `stil_b6.py` mit zwei Strahlen, Text-Weg A, 8 Unterschritte je Quellbild, Randstrecken gekürzt):

```bash
zsh render.sh ganz kontrolle                   # ein Bild je Halt und je Übergang, Strahlprüfung -> ausgabe/flug_b6_kontrolle/
zsh render.sh ganz render 1 120                # Videobilder 1–120 -> ausgabe/flug_b6/ (vorhandene werden übersprungen)
```

Den ganzen Flug in Abschnitten (erst 1–120 als Speichertest, dann je 250 Bilder, wartet ohne Netzteil, fortsetzbar):

```bash
caffeinate -i zsh flug_lauf.sh                 # Protokoll in ausgabe/flug_b6_lauf.log
zsh ../abspieler/videos.sh                     # Videos vor/rück (1600 und 1280) und Haltbilder nach docs/mocks/
python3 -I ../abspieler/build_b6.py            # Abspielseite docs/mocks/2026-12-21-flug-b6.html
```

Der Flug schreibt außerdem `flug_b6/fahrt.json` (Halte als Videobild, Fokus je Halt) und je Abschnitt
`ecken_VON_BIS.json` mit den Bildschirm-Ecken der Textflächen für das HTML-Overlay.

Jeder Aufruf startet einen frischen Blender-Prozess. Längere Flüge in Abschnitten rendern, nichts parallel: Bei
16 GB gemeinsamem Speicher fällt sonst das GPU-Entrauschen aus. Ein Bild ohne Entrauschen lässt sich mit `DN_CPU=1`
einzeln neu rechnen.

Video aus den Flugbildern:

```bash
ffmpeg -framerate 60 -i ausgabe/b6flug/flug/f_%04d.png -c:v libx264 -crf 20 -preset slow -pix_fmt yuv420p -movflags +faststart flug.mp4
```

`strom.sh` prüft vor jedem Lauf den Strom: Ohne Netzteil und mit Akku unter 50 % bricht `render.sh` ab.

## Renderweg

- Cycles, **16 Samples**, adaptive Rauschgrenze 0,08, danach **OIDN**-Entrauschen
- 1600 × 900, Persistent Data, ein Aufwärmbild vor den eigentlichen Bildern
- AgX Punchy, Belichtung 0,35, Glare/Bloom, Sättigung 1,1
- Tilt-Shift über echte Tiefenschärfe: Maßstab 1:496 (Fokus der Totale / 1,2 m), Blende 0,004
- Kein Dunst und kein Volumen. Das halbiert die Renderzeit.
- Zeiten auf dem MacBook (M-Serie, 16 GB): Szene aufbauen etwa 65 s, je Bild 6 bis 9 s

## Dateien

| Datei | Inhalt |
|---|---|
| `teile/1_kopf.py` | Importe, Umgebungsschalter, Sonne |
| `teile/2_knoten.py` | Node-Builder `NB` für Materialien |
| `teile/3_material.py` | Fassaden-, Glas-, Straßen- und Baum-Materialien |
| `teile/4_geometrie.py` | Bauteile: `box`, `cyl`, `prism`, `quad`, `text` … |
| `teile/5_szene.py` | Welt und Licht, Boden, Park mit Teich und Fontäne vor dem Tor, Tor, Hochbahn, Projekthäuser, Wahrzeichen, Platz mit LED-Wänden |
| `teile/6_stadt.py` | Türme im Straßenraster mit Formen wie in New York und Singapur, Umland, Verkehr, Laternen, Lufttaxis |
| `kamera.py` | Kamerafahrt, Halte (Tor, Projekthäuser, Platz, Totale), Fun-Fact-Banner an den Halten, `set_frame` |
| `teile/8_render.py` | Cycles, Farbe, Compositor. Hängt die Stilschicht aus `EXTRA` an |
| `stil_b5.py` | Stil B5: Miniatur, wenig Lack, Bronze-Lamellen (H3), Suchscheinwerfer (`SSTUFE` 1/2) |
| `stil_b6.py` | Stil B6: wie B5-S2, aber 2 oder 3 senkrechte, schmale Strahlen je Haus (`STRAHLEN`) |
| `render.sh` | Setzt `ausgabe/city.py` aus den Teilen zusammen und rendert |
| `strom.sh` | Strom-Prüfung |
| `vergleich.py` | Mittlere Abweichung zweier Bilder, z. B. Neuaufbau gegen B5 |
| `flug.py` | Ganzer Flug: Kontrollbilder, Strahlprüfung, Abschnitts-Render, weicher Fokus- und Blendenverlauf, Ecken-Export |
| `kontaktblatt.py` | Mehrere Bilder verkleinert in einem Raster |
| `rauschtest.py` | Laplace-Werte je Bild. Ein Ausreißer nach oben zeigt ausgefallenes Entrauschen |

Die Teile werden in dieser Reihenfolge zu `ausgabe/city.py` verkettet und teilen sich einen Namensraum. Sie sind
also keine eigenständigen Module.

Alle Ausgaben (PNG, Logs, `city.py`, `.blend`) landen in `ausgabe/`. Der Ordner steht in `.gitignore`.

## Herkunft

Die Skripte sind am 21.12.2026 aus den Sitzungsprotokollen wiederhergestellt worden, nachdem der Scratchpad
geleert worden war. Dafür wurden alle Datei-Änderungen der Sitzungen vom 8. bis 13.12. in einem Spielordner
nachgespielt. Der Neuaufbau weicht von den B5-S2-Bildern in `docs/mocks/2026-12-13-stil-b5-s2-*.jpg` im Mittel um
etwa 1 von 255 Helligkeitsstufen ab (`vergleich.py`). Das ist JPEG-Rauschen.
