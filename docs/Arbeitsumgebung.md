---
titel: Arbeitsumgebung
status: aktiv
erstellt: 2026-12-01
tags: [arbeitsumgebung, einrichtung]
---

# Arbeitsumgebung

Was dieses Projekt auf dem Rechner braucht, um zu laufen. Gehört zu [[projects/portfolio/docs/Projektvision|Projektvision]].
Die Einrichtung des Rechners für alle Projekte (Terminal, Statuszeile, `install.sh`) steht in [[Rechner]].

## Voraussetzungen

- Node 24 mit npm (am 2026-12-01: Node 24.22)
- Für `npm run deploy`: ein Cloudflare-Konto und einmal `npx wrangler login` im eigenen Terminal-Fenster

## Umgebungsvariablen

Geheimnisse stehen in `.env` (nicht im Repo, Claude darf sie nicht lesen). Welche Variablen es gibt, steht
ohne Werte in `.env.example`, sobald die erste gebraucht wird.

## Starten und stoppen

```bash
npm install     # einmal nach dem Klonen: Abhängigkeiten holen
npm run dev     # startet Vite, die Adresse (z. B. http://localhost:5173) steht in der Ausgabe; Strg+C stoppt
```
