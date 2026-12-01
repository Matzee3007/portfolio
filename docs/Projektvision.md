---
titel: Projektvision
status: aktiv
erstellt: 2026-12-01
tags: [projektvision, roadmap, portfolio]
---

# Projektvision: Portfolio – Projekt-Insel

## Ziel

Eine begehbare 2D-Pixel-Insel im Browser als Portfolio: Jedes Projekt ist ein Haus, eine Spielfigur läuft hin, dann
zeigt ein Schild das Projekt, und im Haus stehen die ausführlichen Angaben. Stimmung angelehnt an gemütliche Farmspiele wie Stardew Valley, aber mit
eigenen Grafiken.

- **Ergebnis:** Hilft Besuchern, in wenigen Minuten zu sehen, was ich gebaut habe und wie ich mit KI arbeite,
  erkennbar an Rückmeldungen statt Messung: Personalverantwortliche oder Bekannte sprechen ein Projekt von der Insel
  an, und bei einem Test mit 2–3 Bekannten finden alle innerhalb von 2 Minuten das erste Hausinnere. Vorsicht: Eine verspielte Seite darf nicht schwer zu
  bedienen oder langsam sein, sonst gehen Besucher vor dem ersten Hausinneren.
- **Für wen:** Wer sich meine Projekte ansehen will, und Personalverantwortliche bei einer Bewerbung, die den Link
  im Lebenslauf anklicken, oft am Laptop, manchmal am Handy.
- **Heute ohne App:** Die Projekte sind nur auf GitHub zu sehen. GitHub zeigt Code und Verlauf gut, erklärt aber
  nicht, was ein Projekt kann und wie es entstand.
- **Nicht-Ziele:** kein Privatleben, kein Login, nur Informationen über meine Arbeit. Keine Grafiken, Figuren oder
  Musik aus Stardew Valley oder anderen Spielen.

Gewählter Entwurf: Variante A „Projekt-Insel“ in `docs/mocks/2026-12-01-portfolio-verspielt.html` (Bild:
`docs/mocks/2026-12-01-insel-variante-a.png`). Der Mock ist noch eine flache SVG-Zeichnung, gebaut wird eine
Pixel-Welt in Phaser.

Weitere Notizen: [[projects/portfolio/docs/Arbeitsumgebung|Arbeitsumgebung]] (was der Rechner braucht), [[projects/portfolio/docs/Nächste Session|Nächste Session]] (womit es weitergeht),
[[projects/portfolio/docs/Tools für später|Tools für später]] (vorgemerkte Werkzeuge).

## Lernziel

- Eine Spielwelt im Browser bauen: Game-Engine Phaser, Szenen, Tilemaps (Karten aus Kacheln), Figur, Kamera,
  Steuerung mit Tasten und Touch.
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
| Spielwelt | Phaser 4 |
| Bauen und lokal starten | Vite |
| Tests | Vitest |
| Prüfen und Formatieren | ESLint, Prettier |
| Hosting | Cloudflare Workers mit Static Assets (`wrangler deploy`) |
| Domain | Cloudflare Registrar (Phase 3) |

## Architekturentscheidungen

1. **Statische Seite:** nur Dateien, kein Server-Code und keine Datenbank. Ein Kontaktformular oder eine API wäre
   eine neue Entscheidung. Gilt bis Phase 4: Der Inselbewohner braucht Server-Code (bewusst so gewählt am
   2026-12-01).
2. **Bedienbar vor verspielt:** Jede Szene hat einen kurzen Hinweis, was zu tun ist, und eine Textliste aller
   Projekte als Ausweg (auch für Handy und Screenreader). Wege der Figur bleiben kurz.
3. **Eigene oder frei lizenzierte Grafiken:** Jede fremde Grafik mit Lizenz und Quelle in `docs/`. Nichts aus
   bestehenden Spielen.
4. **Schnell laden:** Grafiken klein halten, die erste Szene steht schnell.
5. **Kein Datenversand an Dritte:** kein Tracking, die Telemetrie der Phaser-Vorlage (`log.js`) wird nicht
   übernommen. Ab Phase 4 gehen Fragen an den Inselbewohner an einen KI-Anbieter, mit Hinweis für Besucher.

## Roadmap

Jede Phase endet mit etwas, das läuft und getestet ist. Eine fertige Phase wird in derselben Session
abgeschlossen (Regel „Phasenwechsel“ in der globalen `CLAUDE.md`).

- [x] **Phase 0 – Fundament:** Repo und `CLAUDE.md` stehen, Stack eingerichtet, erster Test grün,
  Projektvision mit `/grill-with-docs` geschärft, Phasen 1 bis 3 geplant
  und eine leere Phaser-Szene läuft unter einer kostenlosen Adresse `….workers.dev`
- [ ] **Phase 1 – Durchstich:** kleine Pixel-Welt, Spielfigur läuft, 3 Projekthäuser (`quiz-poker`, `musik-app`,
  `tages-dashboard`, die öffentlichen Repos) mit Schild und Hausinnerem, Textliste als Ausweg. Grafiken aus einem freien
  CC0-Paket. Nur Deutsch. Am Handy erscheint statt der Insel die Textliste. Fertig, wenn online und am Laptop im
  Browser bedienbar.
- [ ] **Phase 2 – Ganze Insel:** alle Projekte als Häuser mit echten Inhalten aus ihren Repos, Über mich, Kontakt.
- [ ] **Phase 3 – Domain und Feinschliff:** eigene Domain kaufen und verbinden, Ladezeit, Geräusche,
  Barrierefreiheit, Umschalter für die ganze Seite auf Englisch. Fertig, wenn die Seite unter der Domain erreichbar
  und für Bewerbungen nutzbar ist.
- [ ] **Phase 4 – Inselbewohner:** Der Inselbewohner beantwortet Besucherfragen zu den Projekten aus deren
  öffentlichen READMEs und ADRs, mit Link zur Quelle (RAG), siehe [[projects/portfolio/docs/adr/0003-inselbewohner-mit-rag|ADR 0003]].
  Lernziele: RAG-Pipeline, Embeddings, Chunking, Suche, Kosten. Fertig, wenn der Inselbewohner online Fragen zu den
  öffentlichen Projekten beantwortet, jede Antwort einen Link zur Quelle hat, er als KI gekennzeichnet ist, ein
  Tageslimit gilt und Besucher vor der ersten Frage den Hinweis zum Datenversand sehen.

Nebenaufgabe ab dem Ende von Phase 2: die Grafiken des CC0-Pakets schrittweise durch eigene ersetzen, zuerst die
Häuser ([[projects/portfolio/docs/adr/0002-grafiken-cc0-dann-eigene|ADR 0002]]).

## Aufbau der Insel

Festgelegt bei der Befragung zu Phase 1 am 2026-12-01.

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
- **Hausinneres:** Die Spielfigur geht durch die Tür hinein. Ein Mausklick auf die Tür setzt sie vor die Tür, die Tür
  geht auf, sie läuft hinein. Raus geht es durch die Tür des Raums oder mit `Esc`, danach steht sie vor dem Haus. Neben
  dem Raum (rechts) liegt ein Buch mit allen Angaben, damit es schnell geht. Es blättert seitenweise, eine
  Doppelseite je Station, mit `Q`/`E` oder per Klick auf ein Lesezeichen. Die erste Seite zeigt Name, Satz, Bild,
  Inhaltsverzeichnis und direkte Links für Eilige (Mock `docs/mocks/2026-12-01-hausinneres.html`, Variante 1). Im
  Raum stehen Stationen, je eine für einen Abschnitt des Buchs: Regal = Was es kann, Werkbank = Stack,
  Schreibtisch = Wie es mit KI entstand, Bilderrahmen = Bild, Briefkasten = Links. Steht die Spielfigur davor, schlägt
  das Buch diesen Abschnitt auf. In Phase 1 ein Raum mit diesen fünf Stationen für alle Häuser, ab Phase 2 eigene
  Gegenstände je Projekt.
- **Projekttexte:** Entwürfe aus den READMEs im Mock, der Entwickler prüft sie vor dem Livegang. `tages-dashboard`
  bekommt nur den Repo-Link und „Live-Seite privat (mit Anmeldung)“.
- **Steuerung am Laptop:** Pfeiltasten und WASD. Oben ein Hinweis mit den Tasten als kleine Bilder und ein Knopf
  „Alle Projekte als Liste“.
- **Textliste:** eine normale HTML-Seite mit denselben ausführlichen Angaben wie im Hausinneren, aus einer gemeinsamen
  Datei. Geräte ohne Maus oder Touchpad (`pointer: coarse`) sehen statt der Insel die Textliste. Unter der Textliste
  steht die Namensnennung des Grafikpakets mit Link.
- **Karte:** im Editor Tiled gezeichnet und als JSON-Datei in Phaser geladen.
- **Schrift:** Fließtext in normaler Schrift. Überschriften und Projektnamen in einer Pixelschrift des Pakets nur,
  wenn deren kleines „i“ sauber aussieht (bei `NormalFont.ttf` sieht es aus wie „ı“), sonst in normaler Schrift.

## Stolpersteine

- **Grafiken:** Pixel-Art braucht Tiles und eine Figur. Erst ein freies CC0-Paket, wenn alles läuft, schrittweise
  eigene Grafiken. Die eigenen müssen zu Kachelgröße und Farben des Pakets passen.
- **Erster echter Deploy:** Das Stack-Rezept für Cloudflare ist im Ecosystem bisher nur als Probelauf
  (`wrangler deploy --dry-run`) gelaufen.
- **Handy:** Steuerung per Touch und eine Welt, die breiter ist als der Bildschirm. Deshalb zeigt das Handy
  vorerst die Textliste.

## Offene Fragen

- Parkplatz: Verkauft Cloudflare Registrar `.de`-Domains, und was kostet die Wunsch-Endung? Wieder aufgreifen,
  wenn Phase 3 beginnt.
- Parkplatz: Bekommen private Projekte ein Haus (mit Beschreibung und Bildern, ohne Code-Link), und wird
  `claude-ecosystem` ein eigenes Gebäude? Was davon darf öffentlich sein? Wieder aufgreifen, wenn Phase 2 beginnt.
- Parkplatz: Was steht auf dem Schild und im Hausinneren? Wieder aufgreifen beim Mock von Schild und Hausinnerem in
  Phase 1.
- Parkplatz: Das Hausinnere hat Gegenstände, die symbolisch für Tools oder Ähnliches des Projekts stehen. Wieder
  aufgreifen, wenn Phase 2 beginnt.
- Parkplatz: Reicht ein Bildschirm für alle Häuser, oder braucht die Insel eine Kamera, die der Spielfigur folgt?
  Wieder aufgreifen, wenn Phase 2 beginnt.
- Parkplatz: Soll man auch am Handy mit der Spielfigur laufen (durch Antippen eines Ziels)? Wieder aufgreifen,
  wenn Phase 4 abgeschlossen ist.
- Parkplatz: Technik des Inselbewohners (KI-Anbieter, Embedding-Modell, Schutz gegen Prompt Injection, Tageslimit,
  Kosten). Wieder aufgreifen, wenn Phase 4 beginnt.
