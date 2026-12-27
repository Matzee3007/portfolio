---
titel: "ADR 0009: Text als HTML-Overlay über dem Video, Vereinslogos nur dort"
status: ersetzt durch ADR 0012
erstellt: 2026-12-23
tags: [adr, architektur, grafik, inhalte]
---

# ADR (Architecture Decision Record) 0009: Text als HTML-Overlay über dem Video, Vereinslogos nur dort

## Kontext

Im Flug aus [[projects/portfolio/docs/adr/0007-vorgerenderter-flug-durch-3d-stadt|ADR 0007]] stehen Texte auf
Flächen in der Stadt: Fun-Fact-Banner an den Projekthäusern und die Kontakt-Leinwand am Platz. Text im Video wäre
unscharf, nur mit neuem Rendern änderbar und für Suchmaschinen und Screenreader unsichtbar. Für die Fun Facts zu
Sport wünscht der Entwickler die Logos seiner Lieblingsvereine. Architekturprinzip 3 schließt fremde Grafiken ohne
freie Lizenz aus, Vereinslogos sind geschützte Marken.

## Entscheidung

- **Weg A, Overlay:** Banner und Kontakt-Leinwand sind im Video leer. Beim Rendern schreibt Blender je Videobild
  die vier Bildschirm-Ecken jeder Fläche in `ecken_*.json`. Die Seite legt den Text als HTML darüber und verzerrt
  ihn mit `matrix3d` perspektivisch passend. Rund um den Halt blendet er weich ein und aus.
- **Vereinslogos oder -farben nur im Overlay**, nie im Video und nie in Blender-Dateien. Das geschieht auf
  ausdrücklichen Wunsch und auf eigenes Risiko des Entwicklers. Es ist eine bewusste Ausnahme von
  Architekturprinzip 3, beschränkt auf die Fun-Fact-Banner. Der Mock zeigt bisher nur Vereinsfarben als Streifen.
- **Kontakt im Mock nur mit Platzhaltern**, die echten Angaben kommen erst in die fertige Seite.

## Alternativen

- **Weg B, Text im Video:** einfacher abzuspielen, aber unscharf, nur mit neuem Rendern änderbar und nicht lesbar
  für Suchmaschinen und Screenreader.
- **Keine Logos, nur Text:** sicher, aber vom Entwickler nicht gewünscht.

## Konsequenzen

- Texte lassen sich ohne neues Rendern ändern. Ändert sich der Kameraweg, müssen die Ecken mit dem Flug neu
  entstehen.
- Die Ecken fehlen, wo eine Fläche außerhalb des Bildes liegt. Dort blendet das Overlay aus.
- Auf schmalen Schirmen (390 px) kann ein Banner hinter der Projekttafel liegen. Das ist noch zu prüfen.
- Werden die Logos beanstandet, lassen sie sich entfernen, ohne das Video anzufassen.

## Nachtrag 2026-12-24: Banner am Handy

Die Prüfung bei 390 px zeigte das Banner hinter der Projekttafel. Der Entwickler hat entschieden, die Fun-Fact-Banner
unter 860 px Breite auszublenden (`visibility: hidden` in `src/stadt.css`, Test in `src/seite.test.ts`).
