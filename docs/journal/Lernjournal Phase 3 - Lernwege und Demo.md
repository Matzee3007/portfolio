---
titel: Lernjournal Phase 3 - Lernwege und Demo
status: aktiv
phase: 3
erstellt: 2026-12-30
tags: [lernjournal, phase-3, desktop, demo, playwright, vite]
---

# Lernjournal Phase 3: Lernwege und Demo

Fortsetzung von [[Lernjournal Phase 4 - Mat-Bot]]. Gehört zu [[projects/portfolio/docs/Projektvision|Projektvision]].

Session vom 2026-12-29 bis 2026-12-30.

## Erledigt

- [x] Sechs Lernwege ausgearbeitet, vier neue Bilder zum Tages-Dashboard, der Hinweis „Entwurf“ ist weg (PR #44)
- [x] Quiz-Poker nennt die Spielerzahl: ein Quiz-Master und mindestens zwei Mitspieler (PR #45)
- [x] Plan [[projects/portfolio/docs/plaene/2026-12-30-tages-dashboard-demo|2026-12-30-tages-dashboard-demo]] geschrieben und umgesetzt (PR #46)
- [x] `plan-pruefer` und `/code-review low`: vier Funde, alle behoben
- [x] Demo vom Entwickler lokal angesehen und freigegeben, danach live, Suchindex neu gebaut, 12 von 12 Testfragen gut
- [x] Alle Prüfungen grün mit 192 Logik-Tests und 235 Browser-Prüfungen
- [ ] Demo und Quiz-Poker auf einem echten iPhone prüfen

## Entscheidungen

| Art | Entscheidung | Warum | Wer |
|---|---|---|---|
| Produkt | Reihenfolge: Lernwege, Demo, Domain ganz zum Schluss | die Entwürfe waren sichtbar unfertig | Entwickler |
| Produkt | Die Demo zeigt den Stand des Mocks, ohne Gelesen-Markierung und Pokal-Kacheln ([[projects/portfolio/docs/adr/0012-desktop-statt-stadt\|ADR 0012]]) | sie zeigt auch so, was das Dashboard kann | Entwickler |
| Design | Ein Pause-Knopf für die laufende Beispielpartie wird erst in Phase 5 entschieden | die Partie läuft nur etwa 90 Sekunden | Entwickler |
| Design | Am Handy sind die Knöpfe der Demo höher als im Mock, lange Vereinsnamen werden getrennt | 44 px zum Tippen, bei 360 px ragte ein Name heraus | Entwickler |
| Technik | Der Doppelklick-Schutz greift vor allen anderen Klicks, auf dem ganzen Desktop | die Demo reagierte sonst auf den zweiten Klick | Entwickler |
| Prüfen | `ragtHeraus` lässt Text nur für Screenreader aus | er ist absichtlich auf 1 px beschnitten | Entwickler |

## Befehle: Demo

```bash
npx playwright test demo --project=pc
npm run preview -- --port 4181 --strictPort
lsof -tiTCP:4181 -sTCP:LISTEN
```

- `npx playwright test demo --project=pc`: nur die Prüfungen der Demo, nur in Chromium. Schnell genug für jede Runde.
- `npm run preview -- --port 4181 --strictPort`: baut die Seite und zeigt sie lokal, zum Ansehen vor der Freigabe.
- `lsof -tiTCP:4181 -sTCP:LISTEN`: nennt den Prozess, der den Port belegt.

## Neu gelernt

### Capture-Phase

Ein Klick läuft im Browser erst von außen nach innen (Capture), dann zurück nach außen (Bubbling). Wer außen in der
Capture-Phase zuhört, kommt allen inneren Elementen zuvor und kann den Klick anhalten.

### Fokus nach dem Neuzeichnen

Ersetzt man den Inhalt mit `innerHTML`, verschwindet auch der angewählte Knopf, und die Tastatur springt an den Anfang der
Seite. Die Demo merkt sich deshalb den Knopf und wählt ihn danach wieder an.

### Safari und Mausklicks

Safari gibt Knöpfen beim Klicken mit der Maus keinen Fokus. Tests zum Fokus lösen den Knopf deshalb mit der Tastatur aus.

### Gegenprobe

Eine Zeile absichtlich kaputt machen und sehen, ob der Test rot wird. So fiel auf, dass „Nur ein Takt läuft“ nur im Kommentar
stand, aber von keinem Test geprüft wurde.

## Fehler und Lösungen

### `Found another Vite preview process for this project`

- **Wo:** Browser-Prüfungen vor PR #45
- **Ursache:** Ein Vorschau-Server vom Vortag lief noch auf Port 4181. Vite erlaubt nur einen je Projekt.
- **Lösung:** den alten Server beenden
- **Prüfen:** `lsof -tiTCP:4181 -sTCP:LISTEN` zeigt nichts, `npm run test:browser` startet

### `504 Gateway Timeout` beim Suchindex

- **Wo:** erster Lauf von `npm run matbot:index` nach PR #44
- **Ursache:** Cloudflare antwortete beim Auflisten der Vektoren nicht rechtzeitig.
- **Lösung:** den Befehl wiederholen, ein zweiter Lauf schadet nicht
- **Prüfen:** `npm run matbot:fragen`

### Symbol am simulierten Handy verdeckt

- **Wo:** erste Prüfung der Live-Seite direkt nach dem Veröffentlichen von PR #46
- **Ursache:** nicht geklärt. Vermutung: Cloudflare lieferte kurz alte und neue Dateien gemischt aus.
- **Lösung:** keine nötig, in 18 gezielten Versuchen und zwei vollen Durchläufen danach trat es nicht mehr auf
- **Prüfen:** Live-Seite am Handy öffnen und „Tages-Dashboard“ antippen

## Aus dem Chat

-

## Offene Fragen

- Quiz-Poker: Gibt es eine Obergrenze? Dessen Projektvision nennt 8, bestätigt ist das nicht, deshalb steht sie nicht auf der Seite.
- Braucht die laufende Partie der Demo einen Pause-Knopf? (Phase 5)

## Nächste Schritte

1. Fehlende Texte: „Über mich“ und Fun Facts.
2. Domain: Wunschname, Preis prüfen, Plan für Kauf und Verbindung. Damit endet Phase 3.
