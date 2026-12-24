import { PROFIL } from "./profil";
import { projekte } from "./projekte";
import { textlisteHtml } from "./textliste";

const LEER = '<main id="textliste"></main>';

/** Setzt die Textliste schon beim Bauen in `index.html` ein, damit sie auch ohne JavaScript da ist. Aufruf: `vite.config.ts`. */
export function listeEinsetzen(html: string): string {
  if (!html.includes(LEER)) throw new Error(`index.html: ${LEER} fehlt`);
  return html.replace(
    LEER,
    `<main id="textliste">${textlisteHtml(projekte, PROFIL)}</main>`,
  );
}
