---
titel: Cloudflare Workers
status: aktiv
erstellt: 2026-12-01
tags: [tools, hosting, cloudflare]
---

# Cloudflare Workers

Gehört zu [[Tools Übersicht]]. Entscheidung: [[projects/portfolio/docs/adr/0001-stack|ADR 0001]].

## Was ist das

Cloudflare Workers führt Code und Dateien auf den Servern von Cloudflare weltweit aus. Wir nutzen
**Static Assets**: Cloudflare liefert die fertigen Dateien aus `dist/` aus. Eigener Worker-Code läuft seit 2026-12-27 nur
unter `/api/` für Mat-Bot ([[Workers AI und Vectorize]]).
`wrangler` ist das Kommandozeilen-Werkzeug dazu.

## Wofür wir es nutzen

Hosting des Portfolios. Adresse seit 2026-12-01: <https://portfolio.matzee3007.workers.dev>. Ab Phase 3 kommt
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

## Grenzen für die Videos der Stadt

Galt für den Flug. Der Desktop hat keine Videos und lädt insgesamt 2,7 MB hoch (Vorschau vom 2026-12-27).

- **Eine Datei darf höchstens 25 MiB groß sein** (Static Assets). Die Videos liegen darunter: `vor.mp4` und
  `rueck.mp4` je rund 21 MiB, die 1280er-Fassungen je rund 10 MiB. `src/flug/dateien.test.ts` prüft die Grenze.
- **Keine Range-Anfragen:** Static Assets antwortet auf `Range: bytes=…` mit `200` und der ganzen Datei statt `206`.
  Chromium kann dann im `<video>` nicht springen. Deshalb lädt der Abspieler die Videos ganz per `fetch` und spielt
  sie als Blob ab ([[projects/portfolio/docs/adr/0011-videos-als-blob-laden|ADR 0011]]).
- **Vorschau ohne Livegang:** `npx wrangler versions upload` lädt eine Version mit eigener Adresse
  `https://<id>-portfolio.matzee3007.workers.dev` hoch. Die Live-Seite ändert sich erst mit `wrangler versions deploy`
  oder `npm run deploy`.

### Ladezeit der Stadt (gemessen am 2026-12-24)

Vorschau `51cb610f`, Playwright mit Chromium, Netz gedrosselt per CDP auf „Fast 4G“ (Annahme nach der Voreinstellung
von Chrome: 9 Mbit/s herunter, 1,5 Mbit/s hoch, 165 ms Latenz), Zwischenspeicher des Browsers aus.

| Ansicht | Haltbild da | Starttafel da | Sprung per Überblendung | „Flug bereit“ | übertragen |
|---|---|---|---|---|---|
| Handy 390 px (1280er-Videos) | 1,7 s | 1,7 s | 0,7 s | 29,4 s | 29,5 MB |
| Laptop 1440 px | 1,1 s | 1,1 s | 0,7 s | 41,2 s | 43,1 MB |
| Handy 390 px, 1280er mit `-crf 24` (Vorschau `f1944cef`) | 1,3 s | 1,3 s | 0,6 s | 18,6 s | 18,5 MB |

Das erste Haltbild steht wie geplant in unter 2 s, und die Seite ist sofort per Überblendung bedienbar. Bis die Fahrt
als Video lief, dauerte es am Handy zuerst 29 s, länger als die 20 s aus dem Plan. Deshalb kodiert
`werkzeuge/abspieler/export_flug.sh` die 1280er-Videos seit 2026-12-24 mit `-crf 24` statt 20 (vom Entwickler gewählt,
im Standbild kaum ein Unterschied). Danach 18,6 s. Ungedrosselt läuft die Fahrt auf der
Vorschau vorwärts, rückwärts und beim weiten Sprung.

Messskript (nicht versioniert): Playwright öffnet eine CDP-Sitzung, setzt `Network.emulateNetworkConditions` und
summiert `encodedDataLength` aus `Network.loadingFinished`.

## Befehle

```bash
npx wrangler whoami                 # Wer ist angemeldet, welche Rechte?
npx wrangler deployments list       # Bisherige Deploys des Workers
npm run deploy                      # Bauen und hochladen
npx wrangler versions upload        # Vorschau-Version mit eigener Adresse, Live-Seite bleibt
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
