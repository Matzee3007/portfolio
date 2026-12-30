---
titel: "ADR 0012: Simulierter Desktop statt 3D-Stadt"
status: akzeptiert
erstellt: 2026-12-27
tags: [adr, architektur, design, stack]
---

# ADR (Architecture Decision Record) 0012: Simulierter Desktop statt 3D-Stadt

## Kontext

Seit 2026-12-24 zeigt die Seite einen vorgerenderten Flug durch eine 3D-Stadt
([[projects/portfolio/docs/adr/0007-vorgerenderter-flug-durch-3d-stadt|ADR 0007]]). Den Entwickler stören daran der
Stil, das Tempo bis zum Inhalt, zu wenig Projektinhalt und der Aufwand für Änderungen (jede Änderung heißt neu
rendern). In neun Mock-Runden am 2026-12-26 und 2026-12-27 fiel die Wahl auf einen Desktop zum Durchklicken
([[Lernjournal Phase 3 - Desktop statt Stadt]]).

Freigegeben am 2026-12-27: `docs/mocks/2026-12-27-desktop-programme.html`.

## Entscheidung

- **Die Hauptseite ist ein simulierter Desktop:** Anmeldung als Gast, Menüleiste oben, App-Leiste unten, Fenster zum
  Verschieben, am Handy ein Raster mit bildschirmfüllenden Apps. Realistisch, aber eigenständig, keine Kopie von macOS
  oder Windows. Dunkel ist Standard.
- **Keine zweite Ansicht für Besucher:** Textliste, „Alles als Text“ und Listen-Umschalter entfallen. Der Desktop muss
  sich selbst erklären, ein einfacher Klick öffnet alles. Die Projekttexte bleiben im HTML, aber unsichtbar, für
  Suchmaschinen und Browser ohne JavaScript.
- **Projekte laufen als Programme im Fenster:** Öffentliche Apps werden per iframe eingebettet und laden erst beim
  Klick auf „Starten“ (zuerst Quiz-Poker). Private Projekte gibt es nur als Demo mit erfundenen Beispieldaten, immer
  sichtbar so gekennzeichnet (zuerst das Tages-Dashboard). Die echte Dashboard-Seite wird nie eingebettet.
- **Jedes Projekt bekommt einen Lernweg** mit Entscheidungen, Stolpersteinen und verworfenen Entwürfen.
- **Hintergrund:** eine erfundene Bergkette, selbst in Blender gerendert.
- **Mat-Bot** ist der „Inselbewohner“ aus [[projects/portfolio/docs/adr/0003-inselbewohner-mit-rag|ADR 0003]] und
  bleibt Phase 4. Der Desktop geht ohne ihn online, auch ohne Roboter und den Knopf „Mat-Bot fragen“.
- **Vereinswappen** sind auch in Projektbildern erlaubt, nicht mehr nur in den Fun-Fact-Bannern. Der Entwickler
  wünscht das und trägt das Risiko.

## Alternativen

- **Stadt behalten und verbessern:** löst weder das Tempo noch den Aufwand für Änderungen.
- **Scrollytelling, Projektkarten, Zeitstrahl oder 3D-Vitrine:** als Mocks gezeigt
  (`docs/mocks/2026-12-26-darstellung-varianten.html`), der Desktop gefiel dem Entwickler am besten.
- **Textliste als sichtbarer Ausweg:** Empfehlung war, sie zu behalten. Der Entwickler will keine zweite Ansicht.
- **Echtes Tages-Dashboard einbetten:** Es liegt hinter einem Login für genau einen Nutzer, Besucher sähen nur die
  Anmeldung.
- **Mat-Bot zusammen mit dem Desktop bauen:** Er braucht Server-Code und würde den Livegang verzögern.

## Konsequenzen

- [[projects/portfolio/docs/adr/0007-vorgerenderter-flug-durch-3d-stadt|ADR 0007]],
  [[projects/portfolio/docs/adr/0008-stil-b6-miniatur-mit-lichtsaeulen|ADR 0008]],
  [[projects/portfolio/docs/adr/0009-text-als-html-overlay|ADR 0009]] und
  [[projects/portfolio/docs/adr/0011-videos-als-blob-laden|ADR 0011]] sind ersetzt. Die Stadt bleibt online, bis der
  Desktop fertig ist, danach werden Flug, Videos und Haltbilder entfernt.
- Ohne sichtbare Textliste hängt die Barrierefreiheit am Desktop selbst: Alles muss mit Tastatur und Screenreader
  bedienbar sein. Das gehört in den Umbau, nicht erst in Phase 5.
- Eine eingebettete App ist eine eigene Seite: Der Browser verbindet sich beim Start mit ihr. Prinzip 5 bleibt gewahrt,
  solange nur eigene Apps und nur nach einem Klick geladen werden.
- Quiz-Poker verlangt ab 701 px Fensterbreite mindestens 1100 px und wird im Fenster verkleinert. Spielen
  geht im iframe ohne Konto. Die Anmeldung braucht ein Cookie mit `SameSite=Lax`: Browser nehmen es im iframe nur an, solange
  beide Seiten unter `matzee3007.workers.dev` liegen, mit eigener Domain nicht mehr (geprüft am 2026-12-27 mit einem
  Test-Cookie in Chromium und WebKit). Ausweg ist „In neuem Tab öffnen“.
- **Bekannte Grenze (so entschieden am 2026-12-27):** In Browsern ohne Navigation API geht „Zurück“ am Handy schrittweise durch
  den Verlauf des Programms. Wer dort im Quiz-Editor ein ungespeichertes Quiz hat und die Rückfrage mit „Abbrechen“
  beantwortet, kann sie bis zu 30-mal bekommen (Fund aus dem Review von PR #39, nicht nachgestellt).
- Die Demo des Tages-Dashboards ist eine Nachbildung. Ändert sich das echte Dashboard, veraltet sie. Sie zeigt den Stand des
  Mocks vom 2026-12-27. Gelesen-Markierung (ADR 0017 des Dashboards) und Pokal-Kacheln (ADR 0018 des Dashboards) kamen
  danach und fehlen (so entschieden am 2026-12-30).
- „Nicht kommerziell“ hebt Markenrechte an Wappen nicht automatisch auf. Bei einer Beanstandung wird das Bild ersetzt.
- **Offen:** Der Live-Link zu Musik-Bingo bleibt (entschieden am 2026-12-27). Das widerspricht ADR 0009 der musik-app
  („kein öffentliches Bewerben“ wegen der Spotify-Regeln). Eingebettet wird die App nicht, solange das ungeklärt ist.
