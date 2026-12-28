---
titel: Projektvision
status: aktiv
erstellt: 2026-12-01
tags: [projektvision, roadmap, portfolio]
---

# Projektvision: Portfolio – Desktop

## Ziel

Ein simulierter Desktop im Browser als Portfolio: Besucher melden sich als Gast an, öffnen Projekte in Fenstern und
starten einige davon direkt als Programm. Zu jedem Projekt zeigt ein Lernweg Entscheidungen, Stolpersteine und
verworfene Entwürfe (seit 2026-12-27, [[projects/portfolio/docs/adr/0012-desktop-statt-stadt|ADR 0012]]).
Vorher: bis 2026-12-24 eine begehbare 2D-Pixel-Insel in Phaser, danach ein vorgerenderter Flug durch eine 3D-Stadt, bis
der Desktop sie abgelöst hat.

- **Ergebnis:** Hilft Besuchern, in wenigen Minuten zu sehen, was ich gebaut habe und wie ich mit KI arbeite,
  erkennbar an Rückmeldungen statt Messung: Personalverantwortliche oder Bekannte sprechen ein Projekt von der Seite
  an, und bei einem Test mit 2–3 Bekannten öffnen alle innerhalb von 2 Minuten das erste Projekt. Vorsicht: Eine verspielte Seite darf nicht schwer zu
  bedienen oder langsam sein, sonst gehen Besucher vor dem ersten Projekt. Professionell heißt: Die
  Website hat eine klare Struktur, und es ist direkt erkennbar, worum es geht (ergänzt am 2026-12-05).
- **Für wen:** Wer sich meine Projekte ansehen will, und Personalverantwortliche bei einer Bewerbung, die den Link
  im Lebenslauf anklicken, oft am Laptop, manchmal am Handy. Die Bewerbungen zielen auf AI Engineer und Project
  Manager (ergänzt am 2026-12-05).
- **Heute ohne App:** Die Projekte sind nur auf GitHub zu sehen. GitHub zeigt Code und Verlauf gut, erklärt aber
  nicht, was ein Projekt kann und wie es entstand.
- **Nicht-Ziele:** kein Privatleben, kein Login, nur Informationen über meine Arbeit. Keine Grafiken, Figuren oder
  Musik aus Stardew Valley oder anderen Spielen.

Gewählter Entwurf: `docs/mocks/2026-12-27-desktop-programme.html` (freigegeben am 2026-12-27). Vorher galten Flug B6 in
`docs/mocks/2026-12-21-flug-b6.html` und die „Projekt-Insel“ in `docs/mocks/2026-12-01-portfolio-verspielt.html`.

Weitere Notizen: [[projects/portfolio/docs/Arbeitsumgebung|Arbeitsumgebung]] (was der Rechner braucht), [[projects/portfolio/docs/Nächste Session|Nächste Session]] (womit es weitergeht),
[[projects/portfolio/docs/Tools für später|Tools für später]] (vorgemerkte Werkzeuge).

## Lernziel

- Eine Szene in 3D bauen und vorrendern: Blender per Python-Skript, Cycles auf der GPU, Kamerawege, Videos mit
  ffmpeg, dazu Scroll-Steuerung und Text-Overlay im Browser (seit 2026-12-23; vorher Phaser mit Szenen, Tilemaps,
  Figur und Kamera).
- Eine Oberfläche mit Fenstern in TypeScript bauen: Zustand, Bedienung mit Maus, Touch und Tastatur, Einbetten anderer
  Apps per iframe (seit 2026-12-27).
- Eine Website selbst veröffentlichen: Hosting bei Cloudflare, eigene Domain kaufen und verbinden.

Arbeitsweise (aus der globalen `CLAUDE.md`):
- Erst erklären lassen, dann ausführen. Bei jedem Befehl „Warum?“ fragen.
- Kleine Schritte, ein Pull Request pro Feature.
- Neue Aufgabe: `grill-with-docs` → `plan-schreiben` → `tdd` → `fertig-pruefen`.
- Am Ende jeder Session `journal` und `naechste-session`.

## Stack

Begründung und Alternativen: [[projects/portfolio/docs/adr/0001-stack|ADR 0001]].

| Aufgabe | Werkzeug |
|---|---|
| Sprache | TypeScript |
| Desktop | HTML, CSS und TypeScript, Hintergrundbild aus Blender 5.3 ([[projects/portfolio/docs/adr/0012-desktop-statt-stadt\|ADR 0012]]) |
| Bauen und lokal starten | Vite |
| Tests | Vitest (Logik), Playwright (Bedienung im echten Browser) |
| Prüfen und Formatieren | ESLint, Prettier |
| Hosting | Cloudflare Workers mit Static Assets (`wrangler deploy`) |
| Mat-Bot | Workers AI, Vectorize, Durable Object ([[projects/portfolio/docs/adr/0014-mat-bot-mit-offenem-modell\|ADR 0014]]) |
| Domain | Cloudflare Registrar (Phase 3) |

## Architekturentscheidungen

1. **Statische Seite:** nur Dateien, kein Server-Code und keine Datenbank. Ein Kontaktformular oder eine API wäre
   eine neue Entscheidung. Einzige Ausnahme seit Phase 4: Mat-Bot (früher „Inselbewohner“) braucht Server-Code (bewusst so
   gewählt am 2026-12-01).
2. **Bedienbar vor verspielt:** Der Desktop erklärt sich selbst, es gibt keine zweite Ansicht für Besucher. Alles ist mit
   Maus, Touch, Tastatur und Screenreader bedienbar. Die Projekttexte stehen zusätzlich unsichtbar im HTML, für
   Suchmaschinen und Browser ohne JavaScript.
3. **Eigene oder frei lizenzierte Grafiken:** Jede fremde Grafik mit Lizenz und Quelle in `docs/`. Nichts aus
   bestehenden Spielen. Keine echten Gebäude oder Marken. Ausnahme auf Wunsch
   des Entwicklers: Vereinswappen bei Fun Facts und in Projektbildern ([[projects/portfolio/docs/adr/0012-desktop-statt-stadt|ADR 0012]]).
4. **Schnell laden:** Grafiken klein halten, die erste Szene steht schnell.
5. **Kein Datenversand an Dritte:** kein Tracking, die Telemetrie der Phaser-Vorlage (`log.js`) wird nicht
   übernommen. Eigene Apps laden im Fenster erst nach einem Klick. Fragen an Mat-Bot gehen an ein Modell bei Cloudflare, mit Hinweis für Besucher.

## Roadmap

Jede Phase endet mit etwas, das läuft und getestet ist. Eine fertige Phase wird in derselben Session
abgeschlossen (Regel „Phasenwechsel“ in der globalen `CLAUDE.md`).

- [x] **Phase 0 – Fundament:** Repo und `CLAUDE.md` stehen, Stack eingerichtet, erster Test grün,
  Projektvision mit `/grill-with-docs` geschärft, Phasen 1 bis 3 geplant
  und eine leere Phaser-Szene läuft unter einer kostenlosen Adresse `….workers.dev`
- [x] **Phase 1 – Durchstich:** kleine Pixel-Welt, Spielfigur läuft, 3 Projekthäuser (`quiz-poker`, `musik-app`,
  `tages-dashboard`, die öffentlichen Repos) mit Schild und Hausinnerem, Textliste als Ausweg. Grafiken aus einem freien
  CC0-Paket. Nur Deutsch. Am Handy erscheint statt der Insel die Textliste. Fertig, wenn online und am Laptop im
  Browser bedienbar.
- [x] **Phase 2 – Ganze Welt:** alle Projekte als Häuser mit echten Inhalten aus ihren Repos (bald 7–10 Projekte),
  `claude-ecosystem` als Werkstatt, Kontakt. „Über mich“ entfällt vorerst (entschieden am 2026-12-02).
- [ ] **Phase 3 – Auftritt und Domain:** in dieser Reihenfolge: Inhalte (siehe „Auftritt“) → Schrift und Bedienung →
  Grafik → Umbau zum Desktop (ergänzt am 2026-12-27, ohne Mat-Bot) → eigene Domain kaufen und verbinden. Fertig, wenn die Seite unter der Domain erreichbar ist und
  professionell wirkt (siehe „Ergebnis“). Geändert am 2026-12-05: Die Seite soll für Bewerbungen professioneller
  wirken, und der Feinschliff rückt hinter den Inselbewohner (jetzt Phase 5).
- [x] **Phase 4 – Mat-Bot** (bis 2026-12-27 „Inselbewohner“; vor den Feinschliff gezogen am 2026-12-05, weil er zeigt, dass ich KI in Produkte
  einbaue, wichtig für Bewerbungen als AI Engineer): Der Inselbewohner beantwortet Besucherfragen zu den Projekten aus deren
  öffentlichen READMEs und ADRs, mit Link zur Quelle (RAG), siehe [[projects/portfolio/docs/adr/0003-inselbewohner-mit-rag|ADR 0003]].
  Lernziele: RAG-Pipeline, Embeddings, Chunking, Suche, Kosten. Fertig, wenn der Inselbewohner online Fragen zu den
  öffentlichen Projekten beantwortet, jede Antwort einen Link zur Quelle hat, er als KI gekennzeichnet ist, ein
  Tageslimit gilt und Besucher vor der ersten Frage den Hinweis zum Datenversand sehen.
  Abgeschlossen am 2026-12-28, vor dem Kauf der Domain, Phase 3 bleibt dafür offen
  ([[projects/portfolio/docs/adr/0014-mat-bot-mit-offenem-modell|ADR 0014]]).
- [ ] **Phase 5 – Feinschliff:** Ladezeit, Geräusche, Barrierefreiheit, Umschalter für die ganze Seite auf Englisch.
  Fertig, wenn die Seite schnell lädt, mit Tastatur und Screenreader bedienbar ist und auf Englisch umschaltet.

Nebenaufgabe ab dem Ende von Phase 2: die Grafiken des CC0-Pakets schrittweise durch eigene ersetzen, zuerst die
Häuser ([[projects/portfolio/docs/adr/0002-grafiken-cc0-dann-eigene|ADR 0002]]). Abgelöst am 2026-12-05 durch die
Grafik in Phase 3 (siehe „Auftritt“).

## Aufbau der Insel

Geschichte: Seit dem Desktop ([[projects/portfolio/docs/adr/0012-desktop-statt-stadt|ADR 0012]]) gelten hier nur noch Projekttexte, Projektauswahl und
Kontakt.

Galt für die Phaser-Insel, die mit der Stadt am 2026-12-24 entfernt wurde. Inhalte (Häuser, Projekttexte, Kontakt,
Textliste) gelten für die Stadt weiter, Grundriss, Inseln, Spielfigur und Steuerung nicht
([[projects/portfolio/docs/adr/0007-vorgerenderter-flug-durch-3d-stadt|ADR 0007]]).

Festgelegt bei der Befragung zu Phase 1 am 2026-12-01. „Grundriss“ und die Lage der Häuser beschreiben die Insel
aus Phase 1. Ab Phase 2 gilt „Welt und Inseln“ weiter unten.

- **Grundriss:** Vom Steg oben in der Mitte führt ein Weg in den Park in der Mitte. Ein Rundweg um den Park verbindet
  die Häuser in den vier Ecken. Die Häuser stehen weit in den Ecken, der Park ist rund mit einem Teich (Mock
  `docs/mocks/2026-12-01-insel-schild-hausinneres.html`, Variante A). Die Insel passt auf einen Bildschirm
  (30 × 17 Kacheln, ganzzahlig vergrößert).
- **Häuser:** Jedes Haus hat ein Hausthema passend zum Projekt: `quiz-poker` Spielsalon, `musik-app` Musikhaus,
  `tages-dashboard` Nachrichtenzentrum, später z. B. `claude-ecosystem` Werkstatt. In Phase 1 zeigt sich das Thema
  über Dinge aus dem Grafikpaket am Haus. Oben links `musik-app`, oben rechts `tages-dashboard`, unten links
  `quiz-poker`, unten rechts eine Baustelle.
- **Spielfigur:** „Boy“ aus Ninja Adventure.
- **Schild:** Vor jedem Haus, ausklappbar mit Leertaste oder Enter davor oder per Mausklick. Schließen mit `Esc`,
  Leertaste oder X.
- **Hausinneres:** Die Spielfigur geht durch die Tür hinein. Ein Mausklick auf die Tür setzt sie vor die Tür, und sie
  läuft durch den offenen Türbogen hinein (keine Öffnungs-Animation, entschieden am 2026-12-02). Raus geht es durch die Tür des Raums oder mit `Esc`, danach steht sie vor dem Haus. Neben
  dem Raum (rechts) liegt ein Buch mit allen Angaben, damit es schnell geht. Es blättert seitenweise, eine
  Seite je Station (statt der Doppelseite aus dem Mock, entschieden am 2026-12-02), mit `Q`/`E` oder per Klick auf ein Lesezeichen. Die erste Seite zeigt Name, Satz, Bild,
  Inhaltsverzeichnis und direkte Links für Eilige (Mock `docs/mocks/2026-12-01-hausinneres.html`, Variante 1). Im
  Raum stehen Stationen, je eine für einen Abschnitt des Buchs: Regal = Problem und Lösung (bis 2026-12-06: Was es kann),
  Werkbank = Stack, Schreibtisch = Was ich gelernt habe (bis 2026-12-06: Wie es mit KI entstand), Bilderrahmen = Bild, Briefkasten = Links. Steht die Spielfigur davor, schlägt
  das Buch diesen Abschnitt auf. In Phase 1 ein Raum mit diesen fünf Stationen für alle Häuser, ab Phase 2 eigene
  Gegenstände je Projekt.
- **Projekttexte:** Entwürfe aus den READMEs im Mock, der Entwickler prüft sie vor dem Livegang. `tages-dashboard`
  bekommt nur den Repo-Link und „Live-Seite privat (mit Anmeldung)“. Ab Phase 2 genauso: Claude schreibt Entwürfe aus
  README und ADRs des Projekts, kein automatisches Holen aus GitHub beim Bauen (entschieden am 2026-12-02).
- **Häuser ab Phase 2** (entschieden am 2026-12-02): `quiz-poker`, `musik-app`, `tages-dashboard`,
  `claude-ecosystem`, `sport-fantasy`, `karten-app`, `football-sim-27`, `launcher`. Kein Haus für `aws-spielwiese`,
  `Matzes-WM-Tippspiel-2026`, `quizcraft` und `portfolio`. Private Projekte bekommen Beschreibung und Bilder mit dem
  Hinweis „Code privat“. Wird ein Repo später öffentlich, kommt der Code-Link dazu. Nicht fertige Projekte zeigen
  „in Arbeit“ auf dem Schild.
- **Welt und Inseln:** Ab Phase 2 heißt das Ganze Welt. Sie besteht aus mehreren Inseln, jede passt auf einen
  Bildschirm ([[projects/portfolio/docs/adr/0006-mehrere-inseln-nach-thema|ADR 0006]], entschieden am 2026-12-03):
  - **Startinsel:** Hier kommen Besucher an, die Spielfigur steht zu Beginn am Park in der Mitte. Keine Häuser. Vom
    Rundweg um den Park führen Straßen aus dem Bild hinaus zu den anderen Inseln, je Straße ein Wegweiser mit Insel
    und Projekten. Dazu der Hafen mit dem Kontaktboot (Etikett „Kontakt · GitHub“ auf dem Ufer unter dem Boot, weil das Boot am oberen Bildrand
    liegt; klappt auf wie ein Schild) und
    eine Infotafel am Park, die die Textliste öffnet. Nur die Startinsel hat einen Hafen.
  - **Themeninseln:** Grundriss wie in Phase 1 (Park mit Rundweg, Häuser in den Ecken). Jede hat genau eine Straße
    zurück zur Startinsel mit dem Wegweiser „Startinsel →“, gewechselt wird immer über die Startinsel.
  - **Gestaltung:** Variante D1 aus `docs/mocks/2026-12-03-startinsel.html` (entschieden am 2026-12-03): Grundlage
    Variante A (Wegweiser mit allen Projekten an der Abzweigung am Park, Hafen oben). Das letzte Stück jeder Straße
    zeigt dezent die Stimmung der Zielinsel durch Untergrund und ein, zwei Dinge: Spieleabend Holzbohlen und
    Laternen, KI & News Pflaster, Zeitungsstand und Funkmast, Sport gestreifter Rasen und Ball. Umgesetzt (2026-12-03) mit
    dem Nächstbesten aus dem Grafikpaket, weil es Laternen, gestreiften Rasen, Ball und Funkmast nicht als Kacheln
    gibt: Spieleabend Holzsteg, lila Fahne und Fass, Sport Rasenweg und grüne Fahne, KI & News Steinpflaster, Zeitung
    und rote Fahne.
  - **Spieleabend:** `quiz-poker`, `musik-app`, `karten-app`, `launcher`
  - **Sport:** `sport-fantasy`, `football-sim-27`, dazu Baustellen
  - **KI & News:** `tages-dashboard`, Werkstatt (`claude-ecosystem`), dazu Baustellen
- **Werkstatt:** `claude-ecosystem` bekommt ein Haus mit dem Hausthema Werkstatt. Es zeigt, wie ich mit KI arbeite,
  und verlinkt auf einen bereinigten, öffentlichen Auszug des privaten Repos
  ([[projects/portfolio/docs/adr/0005-werkstatt-mit-oeffentlichem-auszug|ADR 0005]]). Bis der Auszug steht: „Repo
  folgt“.
- **Kontakt:** GitHub-Profil und E-Mail `matthias.dornheim@gmx.net` als `mailto:`-Link. Kein Berufsnetzwerk, kein
  Kontaktformular (statische Seite).
- **Steuerung am Laptop:** Pfeiltasten und WASD. Oben ein Hinweis mit den Tasten als kleine Bilder und ein Knopf
  „Alle Projekte als Liste“.
- **Textliste:** eine normale HTML-Seite mit denselben ausführlichen Angaben wie im Hausinneren, aus einer gemeinsamen
  Datei. Geräte ohne Maus oder Touchpad (`pointer: coarse`) sehen statt der Insel die Textliste. Unter der Textliste
  steht die Namensnennung des Grafikpakets mit Link. Seit 2026-12-06 gegliedert nach Profil,
  Vorzeigeprojekten (Fallstudien), weiteren Projekten und Kontakt (siehe „Auftritt“), vorher nach Inseln.
- **Karte:** im Editor Tiled gezeichnet und als JSON-Datei in Phaser geladen.
- **Schrift:** Fließtext in normaler Schrift. Überschriften und Projektnamen in einer Pixelschrift des Pakets nur,
  wenn deren kleines „i“ sauber aussieht (bei `NormalFont.ttf` sieht es aus wie „ı“), sonst in normaler Schrift.

## Auftritt

Festgelegt bei der Befragung am 2026-12-05. Das Aussehen (Schrift, Farben, Anordnung) entscheidet ein Mock mit
Varianten, hier steht nur, was zu sehen ist. Seit 2026-12-27 gilt für Aussehen und Aufbau der Desktop
([[projects/portfolio/docs/adr/0012-desktop-statt-stadt|ADR 0012]]). Begrüßung, Grafik und Textliste unten sind Geschichte.

- **Profil:** ein gemeinsames Profil für AI Engineer und Project Manager mit einem Leitsatz, den der Entwickler
  selbst formuliert. Dieselben Projekte zeigen beides: Code und KI-Werkzeuge das Bauen, Roadmap, ADRs und Phasen das
  Führen. Die Texte behaupten nur, was die Projekte belegen.
- **Über mich:** Name, Rolle, 2–3 Sätze und Kontakt. Kein Foto, kein Lebenslauf zum Herunterladen.
- **Begrüßung** (galt für die Insel, entfällt seit 2026-12-24; in der Stadt zeigt die Starttafel Name, Rolle und
  Leitsatz): Beim Start erschien über der Insel eine Tafel mit Über mich in Kurzform und zwei Wegen: Insel
  erkunden oder Projekte als Liste. Sie lässt sich schließen und wieder öffnen. Gestaltung: Holzschild im Pixel-Stil,
  Variante C aus `docs/mocks/2026-12-06-begruessung-textliste.html`, Pixelschrift nur in Überschriften (gewählt am
  2026-12-06). Pixelify Sans aus dem Mock scheidet aus („fi“ wird „A“, „j“ sieht aus wie „J“). Überschriften in
  Jersey 10 (SIL Open Font License, selbst ausgeliefert), gewählt nach dem Schrifttest
  `docs/mocks/2026-12-06-pixelschriften.png`.
- **Vorzeigeprojekte:** die vier fertigen Projekte in dieser Reihenfolge: `claude-ecosystem` (die Werkstatt),
  `tages-dashboard` (enthält KI im Produkt), `quiz-poker`, `musik-app` (geändert am 2026-12-06). Sie stehen oben in der Textliste (die Begrüßung der Insel entfiel am 2026-12-24). „In Arbeit“ wird dezent und fehlt auf
  den Wegweisern. `claude-ecosystem` bekommt keine Marke „in Arbeit“, obwohl es sich ständig weiterentwickelt: Es ist
  das erste Vorzeigeprojekt und täglich im Einsatz (entschieden am 2026-12-24). Seit dem Desktop (2026-12-27) steht
  `portfolio` als fünftes fertiges Projekt an erster Stelle. Am Handy stehen `quiz-poker` und `tages-dashboard` vorn (das
  Fenster „Willkommen“ am PC entfiel am 2026-12-27), das
  Fenster „Projekte“ zuerst die Projekte mit Bild.
- **Anzeigenamen:** Jedes Projekt hat einen vorzeigbaren Namen, der Repo-Name steht nur klein beim GitHub-Link.
  Claude schlägt die Namen vor, der Entwickler prüft sie.
- **Projekttexte:** je Projekt Problem, Lösung und Was ich gelernt habe. Der Teil zur KI sagt je Projekt etwas
  Eigenes. Im Hausinneren bleiben die fünf Stationen: Das Regal zeigt jetzt „Problem und Lösung“, der Schreibtisch
  „Was ich gelernt habe“, Werkbank, Bilderrahmen und Briefkasten bleiben (entschieden am 2026-12-06).
- **Grafik:** weg von Pixelgrafik (entschieden am 2026-12-07, vorher: Ninja Adventure besser einsetzen, davor Kenney
  als Vergleich). Ninja Adventure, flache Kenney-Grafik, Kenney-Isometrie, eigenes SVG, im Code gebaute Gebäude und
  eine verspielte Nachtstadt waren als Mock „nicht optimal“. Stand der Wünsche des Entwicklers: eine **Stadt statt
  Inseln**, in **Echtzeit-3D** mit fertigen Modellen (Three.js), **abends oder nachts mit sehr guter Beleuchtung**,
  realistische Gebäude und Menschen, die Projekthäuser deutlich hervorgehoben und an ihrem Thema erkennbar, die ganze
  Fläche des Browsers genutzt, „übersichtlich und mit grafischen Elementen, die Eindruck machen“, weder kindlich noch
  verspielt. Lizenzen: CC0 und CC-BY mit Namensnennung in `docs/` und auf der Seite (entschieden am 2026-12-08), weil
  das Repo öffentlich bleibt (Architekturprinzip 3 bleibt unverändert). Entschieden am 2026-12-23: ein
  vorgerenderter Kameraflug mit Halten statt Echtzeit-3D
  ([[projects/portfolio/docs/adr/0007-vorgerenderter-flug-durch-3d-stadt|ADR 0007]]), Stil B6 Miniatur mit zwei
  senkrechten Lichtsäulen je Projekthaus ([[projects/portfolio/docs/adr/0008-stil-b6-miniatur-mit-lichtsaeulen|ADR 0008]]),
  Fun Facts und Kontakt als HTML-Overlay, Vereinslogos nur dort
  ([[projects/portfolio/docs/adr/0009-text-als-html-overlay|ADR 0009]]), Skripte unter `werkzeuge/`
  ([[projects/portfolio/docs/adr/0010-werkzeuge-ordner|ADR 0010]]). Freigegebener Mock:
  `docs/mocks/2026-12-21-flug-b6.html`. Seit 2026-12-24 live (Plan
  [[projects/portfolio/docs/plaene/2026-12-23-stadt-in-src|Stadt in src]]): Umsetzung in `src/` mit dem Review-Fund aus
  PR #27 als Test, Handy-Ansicht (Ausschnitt mitgeführt, Fun-Fact-Banner am Handy ausgeblendet), Videogröße und
  Ladezeit (Videos als Blob, [[projects/portfolio/docs/adr/0011-videos-als-blob-laden|ADR 0011]]; Handy bei Fast 4G
  18,6 s bis zur Videofahrt, bedienbar ab 1,3 s). Offen: Fun Facts für die übrigen Häuser, Prüfung in Safari auf
  einem echten iPhone.
- **Textliste:** eine Portfolio-Seite: oben Über mich, dann die Vorzeigeprojekte als Fallstudien untereinander mit
  großem Bild, dann die übrigen Projekte. Gestaltung: Variante B aus dem Mock oben (gewählt am 2026-12-06). Die Bilder
  brauchen dafür mehr Auflösung als heute (640 × 400): Quiz-Poker und Musik-Bingo werden neu von den Live-Seiten
  fotografiert, das Bild des Tages-Dashboards bleibt vorerst (Live-Seite privat).

## Stolpersteine

- **Rendern:** Der ganze Flug braucht etwa 4 h, nur am Netzteil mit offenem Deckel. Jede Änderung an der Stadt
  heißt, ab dieser Stelle neu zu rendern (ADR 0007).
- **Grafiken:** Pixel-Art braucht Tiles und eine Figur. Erst ein freies CC0-Paket, wenn alles läuft, schrittweise
  eigene Grafiken. Die eigenen müssen zu Kachelgröße und Farben des Pakets passen.
- **Erster echter Deploy:** Das Stack-Rezept für Cloudflare ist im Ecosystem bisher nur als Probelauf
  (`wrangler deploy --dry-run`) gelaufen.
- **Handy:** Steuerung per Touch und eine Welt, die breiter ist als der Bildschirm. Deshalb zeigte das Handy
  vorerst die Textliste. Seit 2026-12-24 zeigt es den Flug mit mitgeführtem Bildausschnitt.

## Offene Fragen

- Parkplatz: Verkauft Cloudflare Registrar `.de`-Domains, und was kostet die Wunsch-Endung? Wieder aufgreifen,
  wenn Inhalte, Schrift und Grafik stehen.
- ~~Parkplatz: Das Hausinnere hat Gegenstände, die symbolisch für Tools oder Ähnliches des Projekts stehen. In Phase 2
  bekommen die fünf Stationen nur Deko aus dem Grafikpaket passend zum Hausthema. Wieder aufgreifen, wenn die
  Nebenaufgabe „eigene Grafiken“ beginnt.~~ Entfällt mit ADR 0007.
- ~~Parkplatz: Laternen, gestreifter Rasen, Ball und Funkmast für die Straßenenden der Startinsel (Gestaltung D1).
  Wieder aufgreifen, wenn die Nebenaufgabe „eigene Grafiken“ beginnt.~~ Entfällt mit ADR 0007.
- Parkplatz: Geräusche: Die Klänge aus Ninja Adventure wurden nicht gewählt. Kommen andere, oder fallen Geräusche
  weg? Wieder aufgreifen, wenn Phase 5 beginnt. Am 2026-12-23 bestätigt: bis dahin geparkt, Entscheidung erst, wenn
  die Stadt online läuft.
- ~~Parkplatz: Soll man auch am Handy mit der Spielfigur laufen (durch Antippen eines Ziels)? Wieder aufgreifen,
  wenn Phase 4 abgeschlossen ist.~~ Entfällt mit ADR 0007.
- ~~Parkplatz: Technik des Inselbewohners (KI-Anbieter, Embedding-Modell, Schutz gegen Prompt Injection, Tageslimit,
  Kosten). Wieder aufgreifen, wenn Phase 4 beginnt.~~ Entschieden am 2026-12-27:
  [[projects/portfolio/docs/adr/0014-mat-bot-mit-offenem-modell|ADR 0014]].
