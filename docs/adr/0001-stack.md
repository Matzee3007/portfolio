---
titel: "ADR 0001: Stack"
status: akzeptiert
erstellt: 2026-12-01
tags: [adr, architektur, stack]
---

# ADR (Architecture Decision Record) 0001: Stack

## Kontext

Das Portfolio ist eine statische Website, die sich wie ein kleines Spiel anfühlt: eine begehbare 2D-Pixel-Welt im
Stil gemütlicher Farmspiele. Es braucht Spielwelt, Figur, Steuerung (Tasten und Touch), schnelles Laden, Hosting
und später eine eigene Domain. Keine Datenbank, kein Login. Lernziele: Spielwelt im Browser, Hosting, Domain.
Bekannt aus anderen Projekten: TypeScript und Vite (quiz-poker), Cloudflare (quiz-poker), Vercel (sport-fantasy).

## Entscheidung

- **Darstellung: 2D-Pixel mit Phaser 4** (4.2.1 am 2026-12-01). Trifft den gewünschten Stil am genauesten, lädt
  schnell, bringt Tilemaps, Kamera und Steuerung mit.
- **Sprache und Bauen: TypeScript mit Vite.** Gerüst aus `create-vite` (`vanilla-ts`) plus Phaser, nicht aus der
  offiziellen Phaser-Vorlage: Die fragt interaktiv nach und schickt über `log.js` bei jedem Start Daten an den
  Hersteller.
- **Prüfen: Vitest, ESLint, Prettier** nach dem Rezept „TypeScript mit Svelte und Cloudflare“ in `STACKS.md` des
  Ecosystems, ohne die Svelte- und Worker-Teile.
- **Hosting: Cloudflare Workers mit Static Assets.** `vite build` nach `dist/`, `wrangler deploy` lädt den Ordner
  hoch, kein Worker-Code. Ein Anbieter für Hosting und Domain.
- **Domain: Cloudflare Registrar** in Phase 3.

## Alternativen

- **3D Low-Poly mit Three.js:** größter Wow-Effekt, aber deutlich mehr Aufwand, langsamer, auf alten Handys
  ruckelig und weiter weg vom Stardew-Stil.
- **2,5D isometrisch:** wirkt räumlich, aber Laufwege und Verdeckung sind kniffliger.
- **Offizielle Phaser-Vorlage (`npm create @phaserjs/game`):** interaktiv und mit Telemetrie, siehe oben.
- **Cloudflare-Vite-Plugin:** nur nötig mit Worker-Code (z. B. später ein Kontaktformular), für eine statische Seite
  reicht `assets.directory`.
- **Vercel mit Domain bei einem anderen Anbieter:** zwei Anbieter, Domain muss umgeleitet werden.
- **GitHub Pages:** kostenlos, aber weniger Lerneffekt beim Hosting.

## Konsequenzen

- Erster echter Deploy auf Cloudflare im Ecosystem. Danach das Rezept „Phaser mit Cloudflare“ in `STACKS.md`
  ergänzen (eigener PR im Ecosystem).
- Phaser-Spiellogik ist schwer automatisch zu testen. Tests decken zuerst reine Logik ab (Projektdaten, Wege),
  das Aussehen prüfen Screenshots.
- Ob `.de` bei Cloudflare Registrar geht, ist offen (Projektvision, Offene Fragen).
- Kein Stack-Paket in `plugins/` des Ecosystems vorhanden.

## Nachtrag 2026-12-23: Stadt statt Inseln

Die Zeile „Darstellung: 2D-Pixel mit Phaser 4“ gilt nicht mehr: Die Stadt wird ein vorgerendertes Video mit Scroll-Steuerung, siehe [[projects/portfolio/docs/adr/0007-vorgerenderter-flug-durch-3d-stadt|ADR 0007]]. Phaser bleibt, bis die Stadt in `src/` umgesetzt ist. Alles andere in diesem ADR gilt weiter.
