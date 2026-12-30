---
titel: Playwright
status: aktiv
erstellt: 2026-12-27
tags: [tools, tests, browser]
---

# Playwright

Gehört zu [[projects/portfolio/docs/tools/Tools Übersicht|Tools Übersicht]].

## Was ist das

Playwright startet echte Browser ohne Fenster und bedient eine Seite per Skript: klicken, tippen, ziehen, zurückgehen. Danach
prüft es, was zu sehen ist.

## Wofür wir es nutzen

Vitest prüft die reine Logik ohne Browser. Ob ein Fenster wirklich nach vorn kommt, der Fokus stimmt oder Safari sich anders
verhält, zeigt erst ein Browser. Die Prüfungen liegen in `browser/*.browser.ts`.

## Wichtige Begriffe

- **Projekt:** ein Browser mit einer Bildschirmgröße. Wir haben `pc` (Chromium, 1280 × 800), `pc-safari` (WebKit) und `handy`
  (WebKit als iPhone 13).
- **WebKit:** der Kern von Safari. Er ist nah dran, ersetzt aber kein echtes iPhone (Wischgeste, Bildschirmtastatur).
- **Locator:** beschreibt ein Element, am besten so, wie Menschen es finden: `getByRole("button", { name: "Schließen" })`.
- **Automatisches Warten:** `expect(...).toBeVisible()` versucht es bis zu 3 s lang. Feste Pausen sind selten nötig.

## Einrichtung

- `npm install` holt `@playwright/test`, `npx playwright install chromium webkit` lädt die Browser (einmal je Rechner und
  nach einem Update von Playwright).
- `playwright.config.ts` baut die Seite und startet sie auf Port 4180. Die Prüfungen laufen mit reduzierter Bewegung, nur die
  Tests „mit Bewegung“ schalten Animationen ein.

## Befehle

```bash
npm run test:browser                               # alle Prüfungen
npx playwright test bedienung --project pc          # eine Datei in einem Browser
npx playwright test -g "Lasso"                      # Tests, deren Name „Lasso“ enthält
npx playwright test --headed --project pc           # zusehen
```

## Fehler

- **Safari meldet beim Wechsel der Fenstergröße den alten Wert:** Eine gespeicherte Abfrage mit `matchMedia` ist in WebKit beim
  Ereignis `resize` noch nicht aktualisiert. Lösung: jedes Mal neu abfragen (`schmal()` in `desktop.ts`).
- **Test nur unter Last rot:** Er maß, bevor die Seite fertig war. Lösung: auf einen sichtbaren Zustand warten statt sofort zu
  messen.
- **`page.goto` hängt in WebKit, ohne dass eine Anfrage entsteht:** Der Port steht auf der Sperrliste der Browser, bei uns war es
  4190. Lösung: einen anderen Port nehmen, z. B. 4193.
- **ESLint meldet `ENOENT … test-results`:** Playwright löscht den Ordner, während ESLint ihn liest. Lösung: Laufen beide
  gleichzeitig, Playwright mit `--output <anderer Ordner>` starten.
- **`Found another Vite preview process for this project`:** Es läuft schon ein Vorschau-Server dieses Projekts, auch auf einem
  anderen Port. Lösung: mit `lsof -tiTCP:<port> -sTCP:LISTEN` finden und beenden.
