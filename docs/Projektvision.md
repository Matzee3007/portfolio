---
titel: Projektvision
status: aktiv
erstellt: 2026-12-01
tags: [projektvision, roadmap, portfolio]
---

# Projektvision: Portfolio – Projekt-Insel

## Ziel

Eine begehbare 2D-Pixel-Insel im Browser als Portfolio: Jedes Projekt ist ein Haus, eine Figur läuft hin, dann
öffnet sich eine Karte mit dem Projekt. Stimmung angelehnt an gemütliche Farmspiele wie Stardew Valley, aber mit
eigenen Grafiken.

- **Ergebnis:** Hilft Besuchern, in wenigen Minuten zu sehen, was ich gebaut habe und wie ich mit KI arbeite,
  erkennbar daran, dass sie staunen und sich Projekte ansehen. Vorsicht: Eine verspielte Seite darf nicht schwer zu
  bedienen oder langsam sein, sonst gehen Besucher vor der ersten Projektkarte.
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
   eine neue Entscheidung.
2. **Bedienbar vor verspielt:** Jede Szene hat einen kurzen Hinweis, was zu tun ist, und eine Textliste aller
   Projekte als Ausweg (auch für Handy und Screenreader). Wege der Figur bleiben kurz.
3. **Eigene oder frei lizenzierte Grafiken:** Jede fremde Grafik mit Lizenz und Quelle in `docs/`. Nichts aus
   bestehenden Spielen.
4. **Schnell laden:** Grafiken klein halten, die erste Szene steht schnell.
5. **Kein Datenversand an Dritte:** kein Tracking, die Telemetrie der Phaser-Vorlage (`log.js`) wird nicht
   übernommen.

## Roadmap

Jede Phase endet mit etwas, das läuft und getestet ist. Eine fertige Phase wird in derselben Session
abgeschlossen (Regel „Phasenwechsel“ in der globalen `CLAUDE.md`).

- [ ] **Phase 0 – Fundament:** Repo und `CLAUDE.md` stehen, Stack eingerichtet, erster Test grün,
  Projektvision mit `/grill-with-docs` geschärft, Phasen 1 bis 3 geplant
  und eine leere Phaser-Szene läuft unter einer kostenlosen Adresse `….workers.dev`
- [ ] **Phase 1 – Durchstich:** kleine Pixel-Welt, Figur läuft, 3 Projekthäuser mit Projektkarte, Textliste als
  Ausweg. Fertig, wenn online und am Handy bedienbar.
- [ ] **Phase 2 – Ganze Insel:** alle Projekte als Häuser mit echten Inhalten aus ihren Repos, Über mich, Kontakt.
- [ ] **Phase 3 – Domain und Feinschliff:** eigene Domain kaufen und verbinden, Ladezeit, Geräusche,
  Barrierefreiheit. Fertig, wenn die Seite unter der Domain erreichbar und für Bewerbungen nutzbar ist.

## Stolpersteine

- **Grafiken:** Pixel-Art braucht Tiles und eine Figur. Freie Pakete nur mit passender Lizenz, sonst selbst
  erstellen.
- **Erster echter Deploy:** Das Stack-Rezept für Cloudflare ist im Ecosystem bisher nur als Probelauf
  (`wrangler deploy --dry-run`) gelaufen.
- **Handy:** Steuerung per Touch und eine Welt, die breiter ist als der Bildschirm.

## Offene Fragen

- Parkplatz: Verkauft Cloudflare Registrar `.de`-Domains, und was kostet die Wunsch-Endung? Wieder aufgreifen,
  wenn Phase 3 beginnt.
- Parkplatz: Woher kommen die Pixel-Grafiken (selbst gezeichnet, freies Paket, erzeugt)? Wieder aufgreifen beim
  `/grill-with-docs` in Phase 0.
