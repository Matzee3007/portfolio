---
titel: "ADR 0014: Mat-Bot mit offenem Modell bei Cloudflare"
status: akzeptiert
erstellt: 2026-12-27
tags: [adr, ki, rag, cloudflare]
---

# ADR 0014: Mat-Bot mit offenem Modell bei Cloudflare

Ergänzt [[projects/portfolio/docs/adr/0003-inselbewohner-mit-rag|ADR 0003]]. Dort steht, was Mat-Bot darf, hier, womit er läuft.

## Kontext

Mat-Bot beantwortet Fragen von Besuchern aus öffentlichen Texten (RAG, Retrieval-Augmented Generation: erst passende
Textstellen suchen, dann das Modell nur daraus antworten lassen). Offen waren Modell, Suche, Quellen und Limit. Gewünscht
war ein lokales Modell. Auf dem Mac läuft es aber nur, solange der Mac an ist, und der müsste aus dem Internet
erreichbar sein.

## Entscheidung

- **Modell:** `@cf/google/gemma-4-26b-a4b-it` auf Cloudflare Workers AI. Beim Entwickeln wahlweise ein lokales Modell über
  Ollama.
- **Suche:** Embeddings (Text als Zahlenreihe, ähnliche Texte liegen nah beieinander) mit `@cf/baai/bge-m3`, gespeichert in
  Cloudflare Vectorize.
- **Quellen:** Texte der Seite, dazu READMEs und ADRs der öffentlichen Repos `quiz-poker`, `musik-app`,
  `tages-dashboard` und `portfolio`. Private Projekte nur mit dem, was auf der Seite steht.
  Überholte ADRs fehlen, ebenso einzelne Texte, die ohne ihren Zusammenhang missverständlich wären (entschieden am
  2026-12-28, Liste in `werkzeuge/matbot/stuecke.ts`).
- **Am Handy** ist der Roboter ausgeblendet, solange ein Programm läuft: Er läge sonst auf dessen Knöpfen.
- **Kosten:** Free-Tarif. Ist das Kontingent verbraucht, pausiert Mat-Bot bis zum nächsten Tag.
- **Reihenfolge:** Phase 4 beginnt vor dem Kauf der Domain. Phase 3 bleibt dafür offen. Das ersetzt „nach der Domain“ im
  Nachtrag von ADR 0003.

## Alternativen

- **Modell nur auf dem Mac:** kostenlos, aber nachts und unterwegs offline, und ein privater Rechner hinge am Netz.
- **Mac mit Cloudflare als Ersatz:** zwei Wege, die beide gepflegt und geprüft werden müssen.
- **Claude Haiku oder Sonnet:** voraussichtlich bessere Antworten, kostet aber je Frage und braucht einen Schlüssel.
- **`@cf/openai/gpt-oss-20b`:** im Versuch langsamer (bis 3,3 s), längere Antworten, eine Ablehnung auf Englisch.
- **`@cf/qwen/qwen3-30b-a3b-fp8`:** seit 2026-11-20 abgeschaltet.
- **Alle Texte bei jeder Frage mitschicken:** keine Suche nötig, aber viel mehr Token je Frage.
- **Vektoren als Datei im Worker statt Vectorize:** bei rund 400 Textstücken möglich. Vectorize gewählt, weil die
  RAG-Pipeline ein Lernziel der Phase ist.

## Konsequenzen

- Die Seite bekommt zum ersten Mal Server-Code: einen Worker, der nur `/api/matbot` beantwortet.
- Kein API-Schlüssel nötig, der Worker greift über Bindungen auf Modell und Vektoren zu.
- Fragen gehen an Cloudflare. Laut Modellseite gilt für beide Modelle „Zero data retention“. Der Chat weist darauf hin.
- Cloudflare schaltet Modelle ab. Der Name steht deshalb an genau einer Stelle im Code.
- Ändern sich Quelltexte, muss der Index neu gebaut werden.
