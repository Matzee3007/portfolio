---
titel: "ADR 0013: Symbole als 3D-Modelle aus Blender"
status: akzeptiert
erstellt: 2026-12-27
tags: [adr, design, grafiken]
---

# ADR (Architecture Decision Record) 0013: Symbole als 3D-Modelle aus Blender

## Kontext

Die Symbole des Desktops waren im Code gezeichnet: farbige Kacheln mit weißem Motiv. Dem Entwickler waren sie zu
einfach. Außerdem lag am PC nur ein Projekt direkt auf dem Desktop, die übrigen acht erreichte man über „Projekte“.

## Entscheidung

- **Alle neun Projekte liegen am PC auf dem Desktop.** Ein Klick öffnet das Projektfenster, nicht gleich das Programm. Das Fenster
  „Willkommen“ entfällt deshalb, nach der Anmeldung ist der Desktop frei. Am Handy bleibt der Startbildschirm.
- **Die Symbole sind eigene 3D-Modelle**, realistisch wie Symbole von Windows und macOS, aber keine Kopien
  ([[projects/portfolio/docs/adr/0012-desktop-statt-stadt|ADR 0012]]): Gegenstände auf einer dunklen, abgerundeten
  Kachel. Die Kachel zeichnet das CSS (`.kachel`), die Bilder selbst sind durchsichtig.
- `werkzeuge/symbole/symbole.py` modelliert und rendert sie und legt sie als WebP (256 × 256) in
  `public/desktop/symbole/` ab. Der Entwickler hat die Richtung an vier Proben freigegeben und die Kachel nach
  dem Ansehen der fertigen Seite ergänzt.

## Alternativen

- **Gezeichnete Symbole (SVG)** in drei Richtungen, plastisch, flach und ohne Kachel
  (`docs/mocks/2026-12-27-desktop-symbole.html`): dem Entwickler nicht realistisch genug.
- **Dieselben Modelle ohne Kachel:** größere Motive, so zuerst gebaut. Dem Entwickler fehlte der dunkle Hintergrund.
- **Klick startet die App direkt:** geht nur bei Quiz-Poker, und Besucher sähen das Spiel vor der Erklärung.
- **Fertige Symbole aus dem Netz:** Lizenz und Stil wären fremd, Prinzip 4 verlangt eigene oder freie Grafiken.

## Konsequenzen

- Ein neues Projekt braucht ein Modell in `symbole.py`. Fehlt das Bild, wird `src/desktop/symbole.test.ts` rot.
- Zum Ändern braucht man Blender und `cwebp`. Immer nur einen Lauf starten: Zwei gleichzeitig sprengten den
  Grafikspeicher („Insufficient Memory“).
- Die Farbflächen hinter Projekten ohne Bildschirmfoto stehen jetzt einzeln in `symbole.ts`.
