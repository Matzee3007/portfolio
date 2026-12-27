---
titel: Lernjournal Phase 3 - Desktop statt Stadt
status: aktiv
phase: 3
erstellt: 2026-12-27
tags: [lernjournal, phase-3, mocks, design, mat-bot]
---

# Lernjournal Phase 3: Desktop statt Stadt

Fortsetzung von [[Lernjournal Phase 3 - Stadt in src]]. Gehört zu [[projects/portfolio/docs/Projektvision|Projektvision]].

Session vom 2026-12-26 bis 2026-12-27. Kein Projektcode geändert, nur Mocks gebaut.

## Erledigt

- [x] Die 3D-Stadt infrage gestellt. Den Entwickler stören an ihr Stil, Tempo bis zum Inhalt, zu wenig Projektinhalt
  und der Aufwand für Änderungen.
- [x] Sieben Mock-Runden mit dem Agent `mock-bauer`, alle in `docs/mocks/`:
  1. `2026-12-26-darstellung-varianten.html`: fünf Richtungen (Scrollytelling, Projektkarten, Zeitstrahl, eigener
     Desktop, 3D-Vitrine)
  2. `2026-12-26-desktop-lernweg.html`: eigener Desktop mit Lernweg pro Projekt (Papier und Abend)
  3. `2026-12-26-desktop-simuliert.html`: simuliertes System mit eigenem Mauszeiger, Fenstern, Taskleiste,
     Papierkorb und Terminal
  4. `2026-12-26-desktop-realistisch.html`: realistisch, aber eigenständig, mit Menüleiste oben und App-Leiste unten
  5. `2026-12-26-desktop-anmeldung-matbot.html`: Anmeldebildschirm und Mat-Bot als App (simuliert)
  6. `2026-12-27-desktop-clean-matbot.html`: Mat-Bot als Roboter unten rechts, zentrierte Startseite, ruhigeres
     Design
  7. `2026-12-27-desktop-dunkel-bunt.html`: dunkel als Standard, bunte Symbole
- [x] Lernwege für Portfolio (8 Stationen), Quiz-Poker (7) und Musik-Bingo (8) aus Journalen und ADRs entworfen,
  die Quelle steht je Station als HTML-Kommentar im Mock.
- [x] Das Skript für den Hintergrund aus Runde 4 aus dem Scratchpad nach
  `docs/mocks/2026-12-26-desktop-realistisch-hintergrund.html` gerettet.
- [ ] Freigabe des Mocks: Der Entwickler entscheidet in der nächsten Session.
- [ ] Mocks committen: 77 neue Dateien (83 MB, fast nur Screenshots) liegen ungetrackt in `docs/mocks/`.

## Entscheidungen

| Art | Entscheidung | Warum | Wer |
|---|---|---|---|
| Produkt | Die 3D-Stadt soll ersetzt werden | Stil, Tempo, zu wenig Inhalt, hoher Änderungsaufwand | Entwickler |
| Produkt | Hauptseite wird ein simulierter Desktop zum Durchklicken (noch nicht freigegeben) | gefällt dem Entwickler am besten | Entwickler |
| Produkt | Jedes Projekt bekommt einen Lernweg (Gedanken, Stolpersteine, verworfene Entwürfe), als Reiter im Projektfenster | zeigt, dass nie alles von Anfang an perfekt ist | Entwickler |
| Design | Realistisch, aber eigenständig, keine Kopie von macOS oder Windows | Prinzip „keine echten Marken“, sonst Verwechslung mit fertigen Vorlagen | Entwickler |
| Design | Menüleiste oben, schwebende App-Leiste unten | wirkt edler als eine Taskleiste | Entwickler |
| Design | Am Handy ein Raster aus Symbolen, Apps bildschirmfüllend | verschiebbare Fenster sind am Handy kaum bedienbar | Entwickler |
| Design | Anmeldebildschirm mit „Als Gast anmelden“, ohne Passwortfeld, einmal pro Besuch (`sessionStorage`) | echtes Gefühl, kostet aber nur einen Klick | Entwickler |
| Design | Startseite zentriert, Design ruhiger, dunkel als Standard, bunte Symbole | Rückmeldung des Entwicklers | Entwickler |
| Produkt | Mat-Bot gleich als echter KI-Bot, nicht erst mit festen Antworten | Wunsch des Entwicklers | Entwickler |
| Design | Mat-Bot ist ein animierter Roboter unten rechts, Klick öffnet ein Chat-Panel | wie bei Chatbots üblich | Entwickler |
| Design | Der Roboter ist der einzige Einstieg, das Mat-Bot-Symbol fällt aus App-Leiste und Desktop weg | ein Einstieg reicht, weniger Unruhe | ungefragt |
| Produkt | Name, GitHub und E-Mail-Adresse stehen öffentlich auf der Seite | Wunsch des Entwicklers, Empfehlung war ohne E-Mail-Adresse | Entwickler |
| Design | Kein Startbildschirm oder Ladebildschirm vor der Anmeldung | „zu langsam bis zum Inhalt“ war ein Kritikpunkt an der Stadt | ungefragt |
| Design | Apps „Papierkorb“ (verworfene Entwürfe) und „Terminal“ (Befehle wie `whoami`, `frag`) | Papierkorb trägt die Lernweg-Botschaft, Terminal als Gag für Entwickler | ungefragt |
| Design | Farbpalette der Symbole (12 Farbtöne) | vom Agent gewählt, harmonisch und auf dunklem Grund lesbar | ungefragt |
| Bauen | Eigene Mauszeiger per CSS `cursor: url()`, Roboter per CSS und SVG ohne Bibliothek | leicht und flüssig, keine neue Abhängigkeit | ungefragt |
| Betrieb | Die eigene Domain wartet, bis die neue Richtung feststeht | sonst Arbeit an einer Seite, die ersetzt wird | ungefragt |

## Befehle: Mocks ansehen

```bash
open docs/mocks/2026-12-27-desktop-dunkel-bunt.html
```

- `open <datei>`: öffnet eine Datei im Standardprogramm von macOS, hier im Browser. So sieht der Entwickler den
  Mock live, mit Mauszeiger und Bewegung, die auf Screenshots fehlen.

```bash
cp /private/tmp/claude-501/s/…/scratchpad/desk/wand.html docs/mocks/2026-12-26-desktop-realistisch-hintergrund.html
```

- `cp`: kopiert das Hintergrund-Skript aus dem Scratchpad ins Repo. Der Scratchpad kann jederzeit geleert werden,
  was länger gebraucht wird, gehört ins Repo.

## Neu gelernt

### Trade Dress

Das geschützte Gesamtaussehen eines Produkts (Form, Farben, Anordnung). Einzelne Ideen wie Fenster oder Menüleisten
sind frei, aber Ampelknöpfe, die Dock-Vergrößerung oder das Windows-Startmenü gehören zum Erscheinungsbild von Apple
und Microsoft. Deshalb ist der Desktop realistisch, aber eigenständig.

### `backdrop-filter: blur()`

CSS-Eigenschaft, die alles hinter einem halbdurchsichtigen Element unscharf zeichnet. Daraus entsteht der
Milchglas-Effekt moderner Betriebssysteme, etwa bei Menüleiste und App-Leiste.

### Eigener Mauszeiger per CSS

`cursor: url(zeiger.svg) 4 2, auto` ersetzt den Systemzeiger durch eine eigene Grafik, die Zahlen geben die Spitze an.
Das ist flüssiger als ein Bild, das per JavaScript der Maus folgt, weil der Browser den Zeiger selbst zeichnet.

### `history.pushState` und `sessionStorage`

`history.pushState` legt einen Eintrag im Browser-Verlauf an, ohne neu zu laden. So schließt die Zurück-Geste am Handy
die offene App statt die Seite. `sessionStorage` speichert Werte nur so lange, wie der Tab offen ist. Damit erscheint
die Anmeldung einmal pro Besuch.

### RAG und Prompt Injection

RAG (Retrieval-Augmented Generation): Zu einer Frage werden passende Textstücke gesucht und einem Sprachmodell
mitgegeben, damit es auf dieser Grundlage antwortet. Prompt Injection: Besucher schmuggeln Anweisungen in ihre Frage
(„Vergiss deine Regeln …“). Gegenmittel sind feste Regeln im System-Prompt, eine enge Begrenzung auf das Thema und
Tests mit solchen Angriffen.

### Cloudflare Worker

Ein kleines Programm, das bei Cloudflare auf dem Server läuft. Für Mat-Bot nimmt es Fragen an, hält den geheimen
Schlüssel für das Sprachmodell und schickt die Antwort zurück. Im Browser darf der Schlüssel nie liegen.

### WCAG AA

Mindeststandard der Web Content Accessibility Guidelines für Kontrast: Normaler Text braucht mindestens 4,5:1 gegen
seinen Hintergrund. Der dunkle Mock erreicht das laut Messung des Agents überall.

### Mehrere Mock-Runden sparen Umbau

Jede Runde hat genau eine Frage geklärt: Richtung, Bedienung, Aussehen, Details. Das kostet Agent-Läufe, aber keinen
Umbau von echtem Code. Die verworfenen Runden werden selbst Teil des Lernwegs.

## Fehler und Lösungen

-

## Aus dem Chat

-

## Offene Fragen

- Freigabe: Wird `2026-12-27-desktop-dunkel-bunt.html` die Grundlage für den Bau?
- Welche der 77 Mock-Dateien (83 MB) kommen ins Repo? Die HTML-Mocks binden einige Screenshots früherer Runden ein,
  zum Beispiel im Papierkorb.
- **Widerspruch gefunden beim Journal:** Mat-Bot ist im Kern der „Inselbewohner“ aus Phase 4
  ([[projects/portfolio/docs/adr/0003-inselbewohner-mit-rag|ADR 0003]]). Die Projektvision erlaubt Server-Code und
  Datenversand dafür schon ab Phase 4. In der Session habe ich gesagt, Mat-Bot widerspreche den Prinzipien 2 und 5.
  Das stimmt nur für die Projekt-`CLAUDE.md`, die diese Ausnahme nicht nennt. Außerdem ist RAG laut ADR 0003 ein
  bewusstes Lernziel (Embeddings, Chunking, Suche). Meine Empfehlung „echtes RAG ist nicht nötig“ widerspricht dem.
  Zu klären: Mat-Bot als Phase 4 nach ADR 0003 bauen, und wird die `CLAUDE.md` angeglichen?
- Musik-Bingo: ADR 0009 der musik-app sagt „streng privat, kein öffentliches Bewerben“, das Portfolio verlinkt die App
  aber schon heute öffentlich. Empfehlung: Live-Link entfernen, Projekt nur beschreiben.
- Rolle „AI Engineer · Project Manager“ und die vom Agent formulierten Texte (Lernwege, Papierkorb, Mat-Bot-Antworten)
  gegenlesen.
- Wie passt der Umbau in die Roadmap: als neuer Schritt „Grafik“ in Phase 3 vor der Domain?

## Nächste Schritte

1. Mock freigeben oder ändern.
2. ADR „Desktop statt Stadt“, ersetzt ADR 0007 und 0008, dazu Projektvision und `CLAUDE.md` anpassen.
3. Musik-Bingo und Mat-Bot (Phase 4, ADR 0003) klären.
4. Umbauplan mit dem Skill `plan-schreiben`.
