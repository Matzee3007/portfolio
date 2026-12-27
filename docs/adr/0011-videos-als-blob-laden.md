---
titel: "ADR 0011: Videos des Flugs ganz per fetch laden und als Blob abspielen"
status: ersetzt durch ADR 0012
erstellt: 2026-12-24
tags: [adr, architektur, hosting, abspieler]
---

# ADR (Architecture Decision Record) 0011: Videos des Flugs ganz per `fetch` laden und als Blob abspielen

## Kontext

Der Flug aus [[projects/portfolio/docs/adr/0007-vorgerenderter-flug-durch-3d-stadt|ADR 0007]] springt in den Videos
an jedes Bild. Ein Browser springt in einem Video, das noch vom Server kommt, mit Range-Anfragen (nur einen Teil der
Datei holen, Antwort `206`). Der Versuch am 2026-12-24 mit einer Vorschau-Version bei Cloudflare Workers Static Assets
(Plan `docs/plaene/2026-12-23-stadt-in-src.md`) zeigte:

- Die Grenze je Datei ist 25 MiB (Cloudflare-Doku „Workers Limits“). Die Videos B6 haben 21,4 MiB (1600 px) und
  14,6 MiB (1280 px).
- Static Assets beantwortet `Range: bytes=…` mit `200` und der ganzen Datei, nicht mit `206`.
- Direkt als `<video src>` springt Chromium deshalb nicht: Das Video bleibt nach `currentTime = 20` bei 0,00 s
  stehen.
- Die Nutzungsbedingungen der Developer Platform erlauben das Hosten von Inhalten. Die Einschränkung für Videos gilt
  nur für das CDN ohne einen der bezahlten Dienste, zu denen die Developer Platform zählt.

## Entscheidung

Die Seite lädt jedes Video ganz per `fetch` (mit Fortschritt für die Ladeanzeige), legt es als `Blob` in den
Speicher und spielt es über `URL.createObjectURL` ab. Bis beide Videos da sind, wechseln die Halte per Überblendung
der Haltbilder. Im Versuch sprangen so Chromium und WebKit (die Engine von Safari) genau auf 20,00 s.

## Alternativen

- **Kleiner Worker, der Range-Anfragen selbst beantwortet:** sauber auf dem Server, aber es wäre Worker-Code, gegen
  [[projects/portfolio/docs/adr/0001-stack|ADR 0001]] (nur statische Dateien).
- **Cloudflare R2 für die Videos:** kann Range-Anfragen, ist aber ein weiterer Dienst mit eigener Einrichtung,
  eigener Adresse und eigenen Grenzen.
- **Direkt als `<video src>`:** springt in Chromium nicht (siehe Kontext).

## Konsequenzen

- Jeder Besucher lädt beide Videos ganz, bevor der Flug fährt: am Laptop etwa 43 MiB, am Handy etwa 29 MiB. Der
  Mock hat ebenfalls gewartet, bis beide Videos ganz geladen waren. Die Ladezeit misst Aufgabe 7 des Plans.
- Die Videos liegen im Arbeitsspeicher des Browsers. Am Handy ist das die größere Last.
- Kein Server-Code, keine neuen Dienste. Die Seite bleibt statisch.

## Nachtrag 2026-12-24: kleinere Handy-Videos

Die 1280er-Videos sind seit der Messung mit `-crf 24` kodiert, je rund 9,1 MiB statt 14,6 MiB. Am Handy lädt ein
Besucher damit etwa 18 MiB, „Flug bereit“ kam bei Fast 4G nach 18,6 s (Werte in `docs/tools/Cloudflare Workers.md`).
