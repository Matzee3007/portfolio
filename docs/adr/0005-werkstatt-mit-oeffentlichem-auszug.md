---
titel: "ADR 0005: Werkstatt mit öffentlichem Auszug des Ecosystems"
status: akzeptiert
erstellt: 2026-12-02
tags: [adr, architektur, inhalte]
---

# ADR (Architecture Decision Record) 0005: Werkstatt mit öffentlichem Auszug des Ecosystems

## Kontext

Das Ziel der Insel nennt ausdrücklich, „wie ich mit KI arbeite“. Am direktesten zeigt das `claude-ecosystem` mit
seinen Skills, Agents und Regeln. Das Repo ist privat: Es enthält Pfade, Übergaben und Notizen zu allen Projekten.

## Entscheidung

`claude-ecosystem` bekommt ein Haus mit dem Hausthema **Werkstatt**. Es verlinkt auf einen **bereinigten,
öffentlichen Auszug** des Ecosystems (z. B. ein eigenes Repo mit ausgewählten Skills), nicht auf das private Repo.
So ist die Arbeitsweise sichtbar und nachprüfbar, ohne Interna zu veröffentlichen.

Der Auszug entsteht als eigene Aufgabe im Projekt `claude-ecosystem`. Bis er steht, zeigt die Werkstatt „Repo folgt“.

## Alternativen

- **Werkstatt nur mit Beschreibung, ohne Repo:** wenig Aufwand und nichts Privates draußen, aber die Aussagen über
  die Arbeitsweise lassen sich nicht nachprüfen.
- **Keine Werkstatt:** Die Arbeitsweise steht weiter nur auf der Buchseite „Wie es mit KI entstand“ jedes Hauses.
  Das Thema, das das Ziel ausdrücklich nennt, bliebe verstreut.

## Konsequenzen

- Was in den Auszug kommt, lässt sich nach dem Veröffentlichen nicht zurückholen (Forks, Archive). Vor jedem Push
  in den Auszug auf private Pfade, Namen und Schlüssel prüfen.
- Der Auszug muss gepflegt werden, sonst zeigt die Werkstatt einen veralteten Stand.
