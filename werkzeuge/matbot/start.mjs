// Startet ein Werkzeug aus diesem Ordner. Vite übersetzt dabei die TypeScript-Dateien der Seite.
// Aufruf: npm run matbot:index oder npm run matbot:fragen
import { runnerImport } from "vite";

const { module } = await runnerImport(
  `/werkzeuge/matbot/${process.argv[2]}.ts`,
  { configFile: false },
);
await module.default();
