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
Zweite Session am 2026-12-27: Mock freigegeben, Desktop gebaut und live geschaltet.
Dritte Session am 2026-12-27: Quiz-Poker läuft als Programm im Fenster und ist live.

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

Zweite Session:

- [x] Mock `docs/mocks/2026-12-27-desktop-programme.html` freigegeben, [[projects/portfolio/docs/adr/0012-desktop-statt-stadt|ADR 0012]] geschrieben (PR #35)
- [x] Sicherheitslücke in `ws` durch ein Update von wrangler behoben (PR #36)
- [x] Umbauplan [[projects/portfolio/docs/plaene/2026-12-27-desktop|2026-12-27-desktop]] in neun Aufgaben umgesetzt (PR #37): Anmeldung, Fenster, Handy-Ansicht, Projekte,
  Lernwege, Papierkorb, Terminal, Menüs, Hintergründe, Bewegung
- [x] Playwright eingeführt, `checks.sh` führt die Browser-Prüfungen mit aus (am Ende 122 Logik-Tests, 141 Browser-Prüfungen)
- [x] `/code-review low 37` und Agent `plan-pruefer`: sechs Fehler gefunden und behoben, je mit Test
- [x] Desktop live unter <https://portfolio.matzee3007.workers.dev>, er ersetzt die Stadt
- [ ] Sechs Lernwege sind noch als „Entwurf, wird ergänzt“ gekennzeichnet

Dritte Session:

- [x] Einbetten von Quiz-Poker in Chromium und WebKit ausprobiert, bevor der Plan entstand
- [x] Plan [[projects/portfolio/docs/plaene/2026-12-27-quiz-poker-im-fenster|2026-12-27-quiz-poker-im-fenster]] geschrieben und umgesetzt (PR #39): Quiz-Poker startet
  von der Karte, im Projektfenster, über „Ablage“ und im Terminal
- [x] Eine echte Frage im Fenster gespielt, mit Quiz-Master und zwei Spielern, vom Einsatz bis zur Auflösung
- [x] Agent `plan-pruefer` (eine Testlücke, behoben) und `/code-review low 39` (ein Fund, als bekannte Grenze notiert)
- [x] Live geschaltet und dort in Chromium, WebKit und der iPhone-Ansicht geprüft
- [ ] Test auf dem echten iPhone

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
| Produkt | Desktop statt Stadt, Bergkette als Hintergrund, keine zweite Ansicht wie eine Liste ([[projects/portfolio/docs/adr/0012-desktop-statt-stadt\|ADR 0012]]) | siehe ADR | Entwickler |
| Produkt | Mat-Bot erst in Phase 4 | gehört laut Roadmap dorthin | Entwickler |
| Produkt | Live-Link von Musik-Bingo bleibt | bewusst so gewählt | Entwickler |
| Produkt | Sechs Lernwege gehen als „Entwurf“ gekennzeichnet online | der Hinweis ist ehrlich, ausarbeiten geht danach | Entwickler |
| Bauen | Von den Mocks kommen nur HTML und nötige Bilder ins Repo | sonst zu viele große Screenshots | Entwickler |
| Prüfen | Playwright mit Chromium und WebKit als Teil von `checks.sh` | Bedienung zeigt sich erst im echten Browser | Entwickler |
| Betrieb | Desktop live geschaltet, obwohl die letzten Korrekturen nicht auf dem iPhone geprüft waren | kleine Korrekturen mit Tests, alte Version bleibt abrufbar | Entwickler |
| Prüfen | Browser-Prüfungen laufen mit reduzierter Bewegung, nur einzelne Tests mit Animation | Ergebnisse sind sofort da, Tests nicht vom Tempo abhängig | ungefragt |
| Design | Der gewählte Hintergrund gilt nur bis zum Neuladen | stand im Plan, einfachster Weg | ungefragt |
| Design | Stationen der Wegkarte sind einzeln per Tab erreichbar | ADR 0012 verlangt Bedienung per Tastatur, kostet bis zu acht Tab-Schritte | ungefragt |
| Produkt | Programme im Fenster vor den Lernwegen, zuerst nur Quiz-Poker, die Dashboard-Demo bekommt einen eigenen Plan | Quiz-Poker geht so früher online | Entwickler |
| Produkt | Klappt die Anmeldung von Quiz-Poker mit eigener Domain im Fenster nicht mehr, bleibt das so ([[projects/portfolio/docs/adr/0012-desktop-statt-stadt\|ADR 0012]]) | Spielen geht ohne Konto, Ausweg ist „In neuem Tab öffnen“ | Entwickler |
| Produkt | Nach dem Neuladen am Handy lädt ein offenes Programm ohne neuen Klick | der Besucher hat es selbst gestartet | Entwickler |
| Design | Die Zurück-Geste geht erst im Spiel zurück, der Knopf „Zurück“ schließt sofort | übliches Verhalten im Browser | Entwickler |
| Technik | Bekannte Grenze: In älteren Handy-Browsern kann die Rückfrage aus dem Quiz-Editor mehrfach kommen ([[projects/portfolio/docs/adr/0012-desktop-statt-stadt\|ADR 0012]]) | sehr seltener Fall, von außen nicht sicher erkennbar | Entwickler |
| Technik | „Zurück“ nutzt `navigation.back()`, der schrittweise Weg bleibt nur für ältere Browser | ein Sprung statt 400 ms je Schritt | Entwickler |
| Technik | Beim Ziehen nimmt das Spiel keine Maus an, obwohl Chromium und WebKit das nicht brauchen | Firefox ist ungetestet | Entwickler |

## Befehle: Browser-Prüfungen und Livegang

```bash
npm run test:browser
npx wrangler versions upload
npm run deploy
npx wrangler deployments list
npx wrangler rollback <version-id>
```

- `npm run test:browser`: bedient die gebaute Seite in Chromium und WebKit. Siehe [[projects/portfolio/docs/tools/Playwright|Playwright]].
- `npx wrangler versions upload`: lädt eine Vorschau mit eigener Adresse hoch, die Live-Seite bleibt gleich.
- `npm run deploy`: baut die Seite und schaltet sie live.
- `npx wrangler deployments list`: zeigt, welche Version live ist.
- `npx wrangler rollback <version-id>`: holt eine alte Version zurück. Nicht ausgeführt, nur für den Notfall. Die letzte
  Version der Stadt ist `6b6b012c-6b63-4156-afdc-3e66b9d3ceda`.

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

### Gegenprobe

Nach dem ersten grünen Test wird eine Zeile Code absichtlich kaputt gemacht. Bleibt der Test grün, prüft er nichts. So
fielen mehrere Testlücken auf, z. B. beim Tooltip in der App-Leiste.

### Aus dem richtigen Grund rot

Ein roter Test beweist nur etwas, wenn die Fehlermeldung zum gesuchten Fehler passt. Der erste Touch-Test war rot, weil er
in der Handy-Ansicht landete, nicht wegen des Fehlers im Menü.

### `inert`

HTML-Attribut, das einen Bereich für Maus, Tastatur und Screenreader abschaltet. Damit ist der Desktop hinter der Anmeldung
nicht erreichbar.

### iframe und `sandbox`

Ein iframe zeigt eine andere Webseite innerhalb der eigenen. Mit `sandbox` bekommt sie nur die Rechte, die einzeln aufgezählt
sind. Quiz-Poker darf Skripte und Formulare benutzen, aber nicht das Portfolio umleiten.

### `SameSite`-Cookies

Ein Cookie mit `SameSite=Lax` nimmt der Browser im iframe nur an, wenn beide Seiten zur selben Domain gehören. Deshalb hängt die
Anmeldung von Quiz-Poker im Fenster davon ab, unter welcher Adresse das Portfolio läuft.

### Gemeinsamer Browser-Verlauf und `navigation.back()`

Schritte in einem iframe landen im selben Verlauf wie die der Hauptseite. `history.back()` geht deshalb erst im Spiel zurück.
`navigation.back()` aus der Navigation API springt zum vorigen Eintrag der Hauptseite und überspringt die des iframes.

### Mehr parallele Tests sind nicht immer schneller

Mit 75 % statt 50 % der Prozessorkerne brauchten die Browser-Prüfungen 2,5 statt 1,1 Minuten, und zwei zeitkritische Tests
wurden rot. Schneller wurde es, Lint, Typen, Logik-Tests und Browser-Prüfungen gleichzeitig laufen zu lassen.

## Fehler und Lösungen

### „Zurück“ verlässt in Safari die ganze Seite

- **Wo:** Versuch vor dem Plan, mit dem Rückweg aus dem Mock
- **Ursache:** Der Mock entfernt den iframe und geht dann zurück. WebKit überspringt die Schritte des entfernten iframes.
- **Lösung:** iframe stehen lassen, bis der eigene Eintrag erreicht ist, inzwischen über `navigation.back()`
- **Prüfen:** `npx playwright test handy.browser -g 'Zurück-Knopf schließt'`

### Startknopf am Handy minimal kleiner als 44 px

- **Wo:** Test „Schaltflächen sind mindestens 44 px hoch“
- **Ursache:** vermutlich ein Rundungsfehler durch `transform: translateY(-50%)`
- **Lösung:** mit `align-self: center` statt `transform` zentrieren
- **Prüfen:** `npx playwright test handy.browser -g '44 px'`

### `page.goto: Timeout 30000ms exceeded` nur in WebKit

- **Wo:** eigenes Screenshot-Skript, Vorschau auf Port 4190
- **Ursache:** vermutlich steht 4190 auf der Sperrliste der Browser, es entstand gar keine Anfrage
- **Lösung:** Port 4193, siehe [[projects/portfolio/docs/tools/Playwright|Playwright]]
- **Prüfen:** Dieselbe Seite lädt auf dem anderen Port sofort.

### Dunkler Verlauf auf dem Hintergrund „Hell“

- **Wo:** Aufgabe 8, gefunden vom Kontrasttest (2,8 statt 4,5)
- **Ursache:** `:is(.wand::before, .schleier)`: CSS lässt Pseudo-Elemente wie `::before` in `:is()` nicht zu und übergeht sie still.
- **Lösung:** zwei ausgeschriebene Selektoren
- **Prüfen:** `npx playwright test bedienung -g 'gut lesbar'`

### Escape auf der Anmeldung leert den Desktop

- **Wo:** `/code-review` und `plan-pruefer` zu PR #37
- **Ursache:** Der Tastatur-Code prüfte nicht, ob der Desktop gesperrt ist, und schloss „Willkommen“ hinter der Anmeldung.
- **Lösung:** bei gesperrtem Desktop abbrechen
- **Prüfen:** `npx playwright test bedienung -g 'Escape auf'`

### `matchMedia` meldet in Safari den alten Wert

- **Wo:** Wechsel zwischen PC- und Handy-Ansicht
- **Ursache:** Eine gespeicherte Abfrage ist in WebKit beim Ereignis `resize` noch nicht aktualisiert.
- **Lösung:** jedes Mal neu abfragen
- **Prüfen:** `npx playwright test fenster --project pc-safari`

### `locator.click: Timeout 30000ms exceeded` direkt nach dem Livegang

- **Wo:** Prüfung der Live-Seite in Chromium, Sekunden nach `npm run deploy`
- **Ursache:** nicht bewiesen. Vermutlich lieferte ein Server von Cloudflare noch kurz die alte Version.
- **Lösung:** keine Änderung nötig, danach luden alle sieben Versuche in Chromium den neuen Stand.
- **Prüfen:** `/usr/bin/curl -s https://portfolio.matzee3007.workers.dev/ | cmp - dist/index.html`

## Aus dem Chat

-

## Offene Fragen

- Läuft der Desktop auf dem echten iPhone auch nach den letzten Korrekturen rund (Abmelden, Zurück-Geste, Leiste)?
- Verhält sich die Wischgeste auf dem echten iPhone im laufenden Quiz-Poker wie im Test?
- Firefox ist ungetestet.

## Nächste Schritte

1. Plan für die Demo des Tages-Dashboards mit Beispieldaten.
2. Die sechs Lernwege im Entwurf ausarbeiten.
3. Domain aussuchen und verbinden, damit endet Phase 3.
