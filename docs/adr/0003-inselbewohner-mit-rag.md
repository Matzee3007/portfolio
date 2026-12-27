---
titel: "ADR 0003: Inselbewohner mit RAG als Phase 4"
status: akzeptiert
erstellt: 2026-12-01
tags: [adr, architektur, ki, rag]
---

# ADR (Architecture Decision Record) 0003: Inselbewohner mit RAG als Phase 4

## Kontext

Das Portfolio soll zeigen, wie ich mit KI arbeite. Idee aus einer Stellenanzeige (Übergabe vom 2026-12-01): Ein
Inselbewohner beantwortet Besucherfragen zu den Projekten aus deren öffentlichen READMEs und ADRs, mit Link zur
Quelle. Dahinter steckt RAG (Retrieval-Augmented Generation): passende Textstellen suchen, dann formuliert ein
Sprachmodell die Antwort. Das widerspricht zwei Prinzipien der Phasen 0 bis 3: „Statische Seite, kein Server-Code“
(der Schlüssel für die KI braucht einen Server) und „Kein Datenversand an Dritte“ (Fragen gehen an einen
KI-Anbieter).

## Entscheidung

Der Inselbewohner wird als Phase 4 gebaut, nach Domain und Feinschliff. Ab dann gelten die Prinzipien 1 und 5 in
geänderter Form: Server-Code nur für den Inselbewohner, Datenversand nur für dessen Fragen und mit Hinweis für
Besucher. Grund: Es ist das stärkste Stück, um KI-Arbeit vorzuführen, und deckt Lernziele für Stellen mit
KI-Bezug ab (RAG, Embeddings, Chunking, Kosten).

## Alternativen

- **Eigenes Lernprojekt statt Portfolio:** Das Portfolio bliebe einfach und kostenlos, aber Besucher könnten den
  Effekt nicht selbst ausprobieren.
- **Nur parken bis nach Phase 2:** keine Festlegung, aber die Phasen 1 bis 3 würden ohne Blick auf diesen Ausbau
  geplant.

## Konsequenzen

- Ab Phase 4 ist das Portfolio ein Dienst mit laufenden Kosten, nicht nur eine Datei-Seite.
- Nötig: nur öffentliche Inhalte als Quelle, Schutz gegen Prompt Injection, Tageslimit, Kennzeichnung als KI,
  Hinweis zum Datenversand vor der ersten Frage.
- Die Technik (KI-Anbieter, Embedding-Modell, Suche) wird bei Beginn von Phase 4 entschieden (Parkplatz in der
  Projektvision).
- Projektkarten-Texte und READMEs sollten so geschrieben sein, dass sie später als Quelle taugen.

## Nachtrag 2026-12-27: Mat-Bot

Mit dem Desktop ([[projects/portfolio/docs/adr/0012-desktop-statt-stadt|ADR 0012]]) heißt der Inselbewohner **Mat-Bot**: ein Roboter unten rechts, ein Klick
öffnet den Chat. Entscheidung und Reihenfolge bleiben: Phase 4, mit RAG, nach der Domain.
