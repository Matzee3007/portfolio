#!/usr/bin/env bash
# Alle Prüfungen des Projekts in einem Befehl: bash checks.sh
# Läuft vor jedem Commit und vor /code-review. Exit-Code 0 heißt: alles grün.
# Regeln: nichts abfragen, keine Dateien umschreiben (kein --fix, kein Snapshot-Update), bei jedem Fehler abbrechen.
set -euo pipefail
cd "$(dirname "$0")"

# Lint, Formatierung, Typen, Tests und Build (Skript „check“ in package.json)
npm run check

# Bedienung im echten Browser (Chromium und WebKit), einmalig nötig: npx playwright install chromium webkit
npm run test:browser

echo 'checks.sh: alles grün'
