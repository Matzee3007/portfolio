---
titel: Lernjournal Phase 3 - Stadt in src
status: aktiv
phase: 3
erstellt: 2026-12-24
tags: [lernjournal, phase-3, typescript, vitest, playwright, cloudflare, ffmpeg, scroll-snap]
---

# Lernjournal Phase 3: Stadt in src

Fortsetzung von [[Lernjournal Phase 3 - Stadt im Flug]]. Gehört zu [[projects/portfolio/docs/Projektvision|Projektvision]].

Die Session lief vom späten Abend des 2026-12-23 bis zum 2026-12-24.

## Erledigt

- [x] Gewählte B6-Mocks ohne Videos ins Repo, alte Mocks nach `~/Documents/portfolio-mocks-archiv/` verschoben (PR #30)
- [x] Geräusche bis Phase 5 geparkt (PR #31)
- [x] Plan [[projects/portfolio/docs/plaene/2026-12-23-stadt-in-src|Stadt in src]] geschrieben und vom Entwickler freigegeben
- [x] Versuch vor Aufgabe 1: Cloudflare beantwortet keine Range-Anfragen, Videos werden als Blob geladen ([[projects/portfolio/docs/adr/0011-videos-als-blob-laden|ADR 0011]])
- [x] Aufgaben 1 bis 4 testgetrieben: Export der Flugdaten (`flug.json`, Videos, Haltbilder), Steuerung und Tempo, Overlay mit `matrix3d`, Bildausschnitt am Handy, Projektdaten mit Viertel und Fun Facts, HTML der Tafeln
- [x] Aufgabe 5: Abspieler `src/flug/abspieler.ts`, `src/stadt.css`, Textliste beim Bauen in `index.html` eingesetzt (`vite.config.ts`, `src/liste-vorab.ts`)
- [x] Aufgabe 6: Phaser, Insel, Karten, Grafikpaket und Jersey-Schrift entfernt (57 Dateien, rund 2700 Zeilen weniger)
- [x] Aufgabe 7: Ladezeit auf einer Vorschau gemessen, 1280er-Videos mit `-crf 24`
- [x] Aufgabe 8: Abnahme, Fun-Fact-Banner am Handy ausgeblendet, live geschaltet
- [x] `plan-pruefer`: zwei Funde dokumentiert bzw. per Sichtprüfung belegt, veraltete Sätze in Projektvision, ADR 0009 und ADR 0011 korrigiert
- [x] Punkte des Liniennetzes klickbar (ADR 0007)
- [x] `/code-review low 32`: alle fünf Funde behoben, dabei den Sprung zur Liste beim Laden gefunden und behoben
- [x] Live-Version `6b6b012c`, PR #32 gemergt
- [x] Regel zu `IFS=…` in die globale `CLAUDE.md` (Ecosystem-PR #382)
- [ ] Safari auf einem echten iPhone prüfen
- [ ] Fun Facts für Musik-Bingo, Sammelkarten, Launcher und KI-Werkstatt

## Entscheidungen

| Art | Entscheidung | Warum | Wer |
|---|---|---|---|
| Technik | Videos per `fetch` ganz laden und als Blob abspielen | [[projects/portfolio/docs/adr/0011-videos-als-blob-laden\|ADR 0011]] | Entwickler |
| Bauen | Alte Mocks ins Archiv außerhalb des Repos verschieben statt löschen | bleiben greifbar, Repo bleibt schlank | Entwickler |
| Produkt | Geräusche bis Phase 5 parken | erst entscheiden, wenn die Stadt online läuft | Entwickler |
| Produkt | `claude-ecosystem` bekommt keine Marke „in Arbeit“ | in der Projektvision festgehalten | Entwickler |
| Bauen | Textliste beim Bauen in `index.html` einsetzen (`transformIndexHtml`) | sonst ist sie ohne JavaScript leer, wie im Plan verlangt | ungefragt |
| Design | Ohne JavaScript ist die Bühne ganz ausgeblendet, nur die Liste bleibt | Tafeln und Leiste setzt erst das Skript ein | ungefragt |
| Design | Schriften Geist und Geist Mono aus dem Mock als eigene `woff2`-Dateien | kein Abruf bei fremden Servern, OFL | ungefragt |
| Betrieb | 1280er-Videos mit `-crf 24` statt 20 | Handy bei Fast 4G 18,6 statt 29 s bis zur Videofahrt, kaum sichtbarer Unterschied | Entwickler |
| Design | Fun-Fact-Banner am Handy ausblenden (`visibility: hidden`) | lagen hinter der Tafel; `visibility` statt `display`, damit die Größe messbar bleibt | Entwickler |
| Produkt | Punkte des Liniennetzes klickbar machen statt ADR-Text zu korrigieren | direkter Sprung zu jedem Haus, passt zu ADR 0007 | Entwickler |
| Prüfen | Alle fünf Review-Funde vor dem Livegang beheben | live kommt nur ein geprüfter Stand | Entwickler |
| Design | Unter 500 px Höhe den Stack der Tafeln ausblenden | sonst liegen die Links im Querformat unter dem sichtbaren Teil | ungefragt |
| Technik | Einrasten erst mit der Klasse `rastet`, die der Abspieler nach dem Einsetzen der Halte setzt | sonst springt die Seite beim Laden zur Liste | ungefragt |
| Prüfen | Ladefehler der Videos per Sichtprüfung statt Test | Vitest läuft ohne DOM | ungefragt |
| Prüfen | Feld `hausthema` in `src/projekte.ts` stehen lassen | war schon vor der Änderung unbenutzt, fremden toten Code nur erwähnen | ungefragt |

## Befehle: Cloudflare und Video

```bash
npx wrangler versions upload                         # Vorschau mit eigener Adresse, Live-Seite bleibt
npm run deploy                                       # bauen und live schalten
/usr/bin/curl -sI 'https://portfolio.matzee3007.workers.dev/flug/vor.mp4'   # erwartet 200, video/mp4
caffeinate -i zsh werkzeuge/abspieler/export_flug.sh # Flugdaten, Videos und Haltbilder neu bauen, Mac bleibt wach
ffprobe -v error -count_frames -select_streams v -show_entries stream=nb_read_frames -of csv=p=0 <datei>.mp4
```

- `wrangler versions upload`: lädt eine Version hoch, die nur unter `https://<id>-portfolio.matzee3007.workers.dev` erreichbar ist. Nötig, um Ladezeit auf echtem Hosting zu messen, ohne die Live-Seite zu ändern.
- `caffeinate -i`: verhindert, dass der Mac während eines langen Laufs schläft. Der erste Export dauerte ohne es 2 h 18 min statt 1:31 min.
- `ffprobe … nb_read_frames`: zählt die Bilder eines Videos. Das Export-Skript bricht ab, wenn ein Video nicht genau 1993 Bilder hat.

## Befehle: Git und Prüfen

```bash
git worktree add --detach <ordner> <commit>   # zweiten Arbeitsordner auf einem alten Stand anlegen
git worktree remove --force <ordner>          # wieder entfernen
npm uninstall phaser                          # Abhängigkeit aus package.json und package-lock.json entfernen
bash checks.sh                                # Lint, Format, Typen, Tests, Build
```

- `git worktree`: ein zweiter Arbeitsordner desselben Repos. Damit ließen sich einzelne Commits bauen und vergleichen, ohne den eigenen Stand anzufassen.

## Neu gelernt

### Vitest liefert CSS als leeren Text

Ein Import wie `import css from "./stadt.css?raw"` ergibt in Vitest einen leeren Text. Ein Test „CSS lädt nichts Fremdes“ wäre so immer grün gewesen. Erst die Gegenprobe hat das gezeigt. Lösung: die Datei mit `readFileSync` direkt lesen.

### `transformIndexHtml`

Ein Hook in der Vite-Konfiguration, der `index.html` beim Bauen und im Entwicklungsserver umschreibt. So steht die Textliste schon in der ausgelieferten Seite und ist auch ohne JavaScript lesbar.

### Einrasten beim Scrollen (`scroll-snap-type: mandatory`)

Der Browser rastet schon beim ersten Aufbau der Seite an einem Einrastpunkt ein und hält dieses Ziel, auch wenn die Seite danach wächst. Setzt ein Skript die Einrastpunkte erst später ein, muss das Einrasten auch erst dann beginnen.

### Range-Anfragen

Ein Video-Player holt große Dateien in Stücken (`Range: bytes=…`, Antwort `206`). Cloudflare Static Assets liefert stattdessen immer die ganze Datei mit `200`. Chromium kann dann im Video nicht springen. Deshalb lädt die Seite die Videos ganz und spielt sie als Blob ab.

### Drosselung per CDP

Playwright kann über das Chrome DevTools Protocol ein langsames Netz nachstellen (`Network.emulateNetworkConditions`). So wird eine Ladezeit-Messung wiederholbar.

### Eingrenzen per Vergleich

Statt weiter Ursachen zu raten, den Fehler an mehreren Commits messen. Das zeigte, dass der Sprung zur Liste schon live war und nicht von den letzten Änderungen kam.

## Fehler und Lösungen

### `unlink: Operation not permitted` beim Verschieben der alten Mocks

- **Wo:** `rsync --remove-source-files` ins Archiv
- **Ursache:** Die Sandbox von Claude Code erlaubt kein Löschen im Repo.
- **Lösung:** Nach ausdrücklicher Freigabe des Entwicklers ohne Sandbox gelöscht, vorher jede Datei mit `cmp` gegen die Kopie geprüft.
- **Prüfen:** `ls docs/mocks/` zeigt nur noch die gewählten Mocks.

### Rückwärts-Video mit 1995 statt 1993 Bildern

- **Wo:** Export der Videos, Rückwärts-Video über `concat` mit gerundeten Dauern (Fehler schon im Mock)
- **Ursache:** zwei doppelte Bilder am Anfang, das Video lag 2 Bilder neben der Rechnung
- **Lösung:** Bildfolge per Symlinks umgekehrt nummerieren, das Skript bricht bei falscher Bildzahl ab
- **Prüfen:** `ffprobe … nb_read_frames` meldet 1993 für alle vier Videos

### `TS1294` (Parameter-Properties bei `erasableSyntaxOnly`)

- **Wo:** Konstruktor von `Steuerung`
- **Ursache:** `tsconfig` erlaubt nur Syntax, die sich beim Übersetzen einfach weglassen lässt
- **Lösung:** Felder ausdrücklich ausschreiben
- **Prüfen:** `npx tsc -p tsconfig.json` ohne Ausgabe

### Gegenproben mit `IFS='|'` bzw. `IFS='#'` griffen nicht

- **Wo:** Skripte für die Gegenproben bei Aufgabe 3 und 4
- **Ursache:** Das Trennzeichen kam im Code selbst vor (`||`, `#liste`), die Ersetzung lief ins Leere
- **Lösung:** passendes Trennzeichen bzw. Python mit `assert`, dass sich etwas geändert hat. Neue Regel in der globalen `CLAUDE.md`.
- **Prüfen:** Der Test wird bei der Gegenprobe rot.

### Liste ohne JavaScript leer und ungestaltet

- **Wo:** Sichtprüfung von Aufgabe 5
- **Ursache:** `main.ts` setzte die Liste ein und lud das CSS
- **Lösung:** Liste beim Bauen einsetzen, CSS per `<link>`
- **Prüfen:** Playwright mit `javaScriptEnabled: false` zeigt die Liste oben

### Seite springt beim Laden zur Liste (auch live)

- **Wo:** gefunden beim Prüfen von Review-Fund 3 im Querformat, betraf alle Größen am Laptop
- **Ursache:** Der Ordner `.halte` ist in `index.html` leer, beim ersten Aufbau war `#liste` der einzige Einrastpunkt. Ein erster Erklärungsversuch (Höhe `--n` fehlt) war falsch und wurde zurückgenommen.
- **Lösung:** Einrasten erst mit der Klasse `rastet`
- **Prüfen:** Live steht `scrollY` nach dem Laden bei 0, Test „Einrasten“ in `src/seite.test.ts`

### Fünf Funde aus `/code-review low 32`

- **Wo:** Abspieler, Steuerung, CSS
- **Ursache:** abgelehntes `play()`, fehlendes `requestVideoFrameCallback`, Gleichzeitigkeit beim Laden, Mindesthöhe der Bühne, kein Signal für ein neues Ziel während der Fahrt
- **Lösung:** siehe Nachtrag im Plan, zwei neue Tests, die übrigen per Playwright nachgestellt
- **Prüfen:** `bash checks.sh` grün (95 Tests), Playwright-Skripte grün

## Aus dem Chat

-

## Offene Fragen

- Läuft die Stadt in Safari auf einem echten iPhone, auch im Stromsparmodus?
- Fun Facts für Musik-Bingo, Sammelkarten, Launcher und KI-Werkstatt (je ein Satz vom Entwickler)
- 2–3 Sätze „Über mich“ für die Seite
- Vite 8 warnt, dass `vite.config.ts` Dateien ohne Endung importiert (künftiger Standard `configLoader: 'native'`)
- Feld `hausthema` in `src/projekte.ts` ist unbenutzt. Entfernen?

## Nächste Schritte

1. Stadt auf dem iPhone prüfen
2. Fun Facts und „Über mich“ einpflegen
3. Restliche Schritte von Phase 3 laut Projektvision (eigene Domain)
