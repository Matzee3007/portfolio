# Portfolio – Desktop

Mein Portfolio als simulierter Desktop im Browser: Projekte öffnen sich in Fenstern, und zu jedem gibt es einen Lernweg
mit Entscheidungen, Stolpersteinen und verworfenen Entwürfen. Am Handy sieht derselbe Desktop aus wie ein Startbildschirm
mit Apps. Gebaut mit TypeScript und Vite, gehostet bei Cloudflare.

Unten rechts sitzt Mat-Bot, ein KI-Assistent. Er beantwortet Fragen zu den Projekten aus den öffentlichen Texten der Seite,
den READMEs und ADRs und nennt zu jeder Antwort die Quelle (RAG mit Workers AI und Vectorize).

Entstanden mit `/projekt-starten` aus dem [claude-ecosystem](https://github.com/Matzee3007/claude-ecosystem)
am 2026-12-01.

## Loslegen

```bash
cd ~/claude-ecosystem/projects/portfolio
claude
```

Lokal starten:

```bash
npm install
npm run dev
```

## Doku

Alles Wichtige steht in `docs/` (zugleich Teil des Obsidian-Vaults `~/claude-ecosystem`):

- `docs/Projektvision.md`: Ziel, Stack, Roadmap mit Phasen
- `docs/Nächste Session.md`: Stand und womit es weitergeht
- `docs/adr/`: Architekturentscheidungen
- `docs/journal/`: Lernjournale
