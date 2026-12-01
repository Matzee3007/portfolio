---
titel: Lernjournal Phase 0 - Projektstart
status: aktiv
phase: 0
erstellt: 2026-12-01
tags: [lernjournal, phase-0, phaser, vite, typescript, cloudflare]
---

# Lernjournal Phase 0: Projektstart

Gehört zu [[projects/portfolio/docs/Projektvision|Projektvision]].

## Wie es anfing

Auslöser war ein YouTube-Video von NextWork über kreative Portfolio-Websites (ausgewertet im Ecosystem,
`docs/Video-Tipps.md`, PR #269). Ein erster Mock war zu sachlich. Ein zweiter Mock mit drei verspielten Varianten
(Insel, Retro-Konsole, Schreibtisch) liegt in `docs/mocks/`, gewählt wurde die Projekt-Insel. In der Befragung kam
der Wunsch dazu, die Welt wie ein gemütliches Farmspiel begehbar zu machen.

## Erledigt

- [x] Projekt mit `/projekt-starten` geklärt: Name, Ziel, Lernziel, Stack, Phasen, Sichtbarkeit (öffentlich)
- [x] Vorlage kopiert und ausgefüllt, Stack-Entscheidung in [[projects/portfolio/docs/adr/0001-stack|ADR 0001]]
- [x] Stack eingerichtet: Phaser 4.2.1, Vite 8.4, TypeScript 6.0, Vitest 5.1, ESLint 10, Prettier 3.10, wrangler 4.170
- [x] Erster Test erst rot, dann grün: `begruessung` (deutscher Genitiv, „Matthias'“ statt „Matthiass“)
- [x] `bash checks.sh` mit Exit-Code 0
- [ ] Erster echter Deploy zu Cloudflare (braucht `npx wrangler login` im eigenen Terminal-Fenster)
- [ ] Projektvision mit `/grill-with-docs` schärfen

## Befehle: Einrichtung

```bash
npm create vite@latest portfolio -- --template vanilla-ts --no-interactive   # Gerüst im Scratchpad
npm install phaser                                   # Game-Engine
npm install -D 'typescript@~6.0.3'                    # TS 7 passt nicht zu typescript-eslint
npm install -D wrangler vitest eslint @eslint/js typescript-eslint eslint-config-prettier globals
npm install -D --save-exact prettier
npm install-scripts deny esbuild workerd fsevents    # Installationsskripte bewusst nicht ausführen
npm run format                                       # einmal alles formatieren
bash checks.sh                                       # Lint, Format, Typen, Tests, Build
```

## Was nicht funktionierte

- **`ERESOLVE unable to resolve dependency tree`** beim Installieren von `typescript-eslint`.
  Ursache: `create-vite` 9.4 bringt TypeScript 7, `typescript-eslint` 8.74 verlangt `>=4.8.4 <6.1.0`.
  Lösung: `typescript@~6.0.3` wie in quiz-poker, kein `--force`.
- **Erster Test rot:** `begruessung("Matthias")` ergab „Matthiass“. Ursache: Genitiv einfach mit „s“ gebildet.
  Lösung: Namen auf s, ß, x, z bekommen einen Apostroph.
- **Offizielle Phaser-Vorlage nicht genommen:** `npm create @phaserjs/game` fragt interaktiv nach (geht im
  Bash-Werkzeug von Claude nicht) und schickt über `log.js` Daten an den Hersteller.
- **`npm install-scripts deny sharp`** trug ein Paket ein, das gar nicht installiert ist. Wieder entfernt.

## Offene Fragen

- Vite warnt: Das Bündel ist 1,37 MB groß (357 kB gezippt), fast alles Phaser. Für Phase 3 (Ladezeit) vormerken.
- Verkauft Cloudflare Registrar `.de`-Domains? (Projektvision, Offene Fragen)
- Woher kommen die Pixel-Grafiken?
