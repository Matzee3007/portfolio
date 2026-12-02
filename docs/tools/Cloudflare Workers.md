---
titel: Cloudflare Workers
status: aktiv
erstellt: 2026-12-01
tags: [tools, hosting, cloudflare]
---

# Cloudflare Workers

Gehört zu [[Tools Übersicht]]. Entscheidung: [[projects/portfolio/docs/adr/0001-stack|ADR 0001]].

## Was ist das

Cloudflare Workers führt Code und Dateien auf den Servern von Cloudflare weltweit aus. Wir nutzen nur
**Static Assets**: Cloudflare liefert die fertigen Dateien aus `dist/` aus, ohne eigenen Worker-Code.
`wrangler` ist das Kommandozeilen-Werkzeug dazu.

## Wofür wir es nutzen

Hosting der Projekt-Insel. Adresse seit 2026-12-01: <https://portfolio.matzee3007.workers.dev>. Ab Phase 3 kommt
eine eigene Domain dazu.

## Wichtige Begriffe

- **Worker:** ein Projekt bei Cloudflare, hier mit dem Namen `portfolio` (Feld `name` in `wrangler.jsonc`).
- **workers.dev-Subdomain:** gilt für das ganze Cloudflare-Konto, hier `matzee3007`. Jeder Worker läuft unter
  `<worker>.<subdomain>.workers.dev`. Das erste Deploy eines Kontos legt sie an. Bei quiz-poker hieß sie deshalb
  `quiz-poker`, am 2026-12-01 im Dashboard umbenannt (Workers & Pages → Konto-Details → Subdomain).
- **Version-ID:** Kennung jedes Deploys, damit sich eine ältere Version wiederherstellen lässt.
- **`not_found_handling: single-page-application`:** Unbekannte Pfade liefern die Startseite statt einer
  Fehlerseite.

## Einrichtung

- `wrangler.jsonc`: Name, `compatibility_date`, Ordner `./dist` als Assets.
- Anmeldung: `npx wrangler login` im eigenen Terminal (öffnet den Browser). War am 2026-12-01 schon vorhanden,
  aus quiz-poker.

## Typischer Ablauf

1. `bash checks.sh` grün
2. `npm run deploy`: baut nach `dist/` und lädt nur neue oder geänderte Dateien hoch
3. Seite von außen prüfen (siehe Befehle)

## Befehle

```bash
npx wrangler whoami                 # Wer ist angemeldet, welche Rechte?
npx wrangler deployments list       # Bisherige Deploys des Workers
npm run deploy                      # Bauen und hochladen
/usr/bin/curl -s -o /dev/null -w '%{http_code}\n' 'https://portfolio.matzee3007.workers.dev/'   # Status, erwartet 200
```

## Fehler

- **Adresse `portfolio.quiz-poker.workers.dev` klingt nach quiz-poker**
  - Ursache: Die Konto-Subdomain hatte das erste Deploy von quiz-poker nach diesem Projekt benannt.
  - Lösung: Subdomain im Dashboard auf `matzee3007` umbenannt. Danach antwortet die alte Adresse sofort nicht mehr.
    Apps mit eigener Adresse in der Konfiguration (quiz-poker: `BETTER_AUTH_URL`) müssen gleich danach neu deployt
    werden, sonst lehnen sie Anfragen ab.

- **`This Worker does not exist on your account. [code: 10007]`** bei `wrangler deployments list`
  - Ursache: Der Worker wurde noch nie deployt.
  - Lösung: Nichts zu beheben. Nach dem ersten `npm run deploy` gibt es ihn.
- **Warnung `Wrangler is missing some expected Oauth scopes … billing:write`** bei `wrangler whoami`
  - Ursache: Die Anmeldung ist älter als neue Rechte von wrangler.
  - Lösung: Für den Deploy nicht nötig, der lief trotzdem. Bei Bedarf `npx wrangler login` erneut.
- **`grep -c '<title>Matthias – Projekt-Insel</title>'` meldet 0, obwohl der Titel stimmt**
  - Ursache: nicht geklärt. Die Bytes des Gedankenstrichs sind gleich. Vermutlich unterscheidet sich ein Zeichen im
    getippten Befehl.
  - Lösung: in zwei Teilen prüfen, `grep -c '<title>Matthias'` und `grep -c 'Projekt-Insel</title>'`.
- **Insel erscheint direkt nach einem Deploy erst nach rund 10 Sekunden** (2026-12-02, Chrome am MacBook)
  - Ursache: Nach dem Deploy liegen die Dateien noch nicht im Zwischenspeicher (Cache) des Cloudflare-Standorts
    Frankfurt. Der erste Abruf jeder Datei wartete 0,8 bis 4,5 Sekunden auf das erste Byte (gemessen mit
    `curl -w '%{time_starttransfer}'`). Danach `cf-cache-status: HIT` und rund 0,15 Sekunden je Datei, die Insel steht
    in unter 1 Sekunde.
  - Lösung: kein Fehler im Code. Den ersten Abruf nach einem Deploy nicht als Maß für die Ladezeit nehmen. Weniger
    einzelne Dateien (z. B. Kachelsätze zusammenfassen) und ein Ladehinweis gehören zu „Ladezeit“ in Phase 3.
