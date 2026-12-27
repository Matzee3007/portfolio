---
titel: Workers AI und Vectorize
status: aktiv
erstellt: 2026-12-28
tags: [tools, ki, rag, cloudflare]
---

# Workers AI und Vectorize

Gehört zu [[projects/portfolio/docs/tools/Tools Übersicht|Tools Übersicht]]. Entscheidung:
[[projects/portfolio/docs/adr/0014-mat-bot-mit-offenem-modell|ADR 0014]].

## Was ist das

**Workers AI** führt offene KI-Modelle auf den Servern von Cloudflare aus. **Vectorize** ist die Datenbank dazu: Sie
speichert Texte als Zahlenreihen und findet zu einer Frage die ähnlichsten.

## Wofür wir es nutzen

Für Mat-Bot. Eine Frage läuft so: Limit prüfen → Frage in eine Zahlenreihe umwandeln → sechs ähnliche Textstücke
holen → Modell antwortet nur daraus → Antwort ohne gültige Quellennummer wird verworfen.

## Wichtige Begriffe

- **Embedding:** ein Text als Zahlenreihe, hier 1024 Zahlen. Ähnliche Bedeutung ergibt ähnliche Zahlen.
- **Chunk (Textstück):** Teil eines Dokuments, hier höchstens 1200 Zeichen. Zu groß wird ungenau, zu klein verliert den
  Zusammenhang.
- **Bindung:** Zugang des Workers zu einem Dienst, eingetragen in `wrangler.jsonc`. Ersetzt den API-Schlüssel.
- **Durable Object:** kleines Server-Objekt mit eigenem Speicher, von dem es genau eines gibt. Hier zählt es die Fragen.
- **Neuron:** Recheneinheit von Workers AI. Frei sind 10.000 am Tag für das ganze Konto, eine Frage braucht rund 20.

## Befehle

```bash
npm run matbot:index                          # Texte holen, umwandeln, Index auf den neuen Stand bringen
npm run matbot:fragen                         # zwölf Testfragen an die Suche
npm run dev:bot                               # Mat-Bot lokal, neben npm run dev
npx wrangler vectorize info matbot            # Zahl der Einträge
npx wrangler vectorize list-vectors matbot    # Kennungen der Einträge
```

Den Index neu bauen, wenn sich Projekttexte, Lernwege, READMEs oder ADRs geändert haben. READMEs und ADRs kommen aus `main`
bei GitHub, also erst nach dem Merge.

## Fehler und Stolpersteine

- **Alte Antworten direkt nach dem Neubau:** Vectorize übernimmt Änderungen verzögert. Ein bis zwei Minuten warten.
- **Gute Treffer, schlechte Antwort:** `matbot:fragen` prüft nur die Suche. Nach Änderungen auch echte Antworten lesen.
- **Mat-Bot hielt das Portfolio für eine Insel:** Alte ADRs und Lernwege klangen wie der heutige Stand. Lösung: Jedes
  dieser Stücke nennt sein Datum und was heute gilt, überholte ADRs fehlen ganz.
- **Modell weg:** `AiError: 5028 … was deprecated`. Cloudflare schaltet Modelle ab. Neuen Namen in `worker/antwort.ts`
  eintragen. Bei einem anderen Embedding-Modell den Index neu bauen.
- **Erste Frage mit Ollama endet mit „stoerung“:** Das lokale Modell braucht zum Laden länger als die 15 Sekunden Frist.
  Noch einmal fragen.
