export type Ansicht = "insel" | "liste";

/** Wählt, ob die Insel oder die Textliste erscheint. */
export function ansichtWaehlen(grobZeiger: boolean, hash: string): Ansicht {
  return grobZeiger || hash.startsWith("#liste") ? "liste" : "insel";
}

/**
 * Ob die Insel Leertaste, Enter und Esc auswertet. Hat ein Knopf oder Link den Fokus, gehören die Tasten ihm,
 * sonst lösen beide aus (Schild geht auf und sofort wieder zu). `tagName` ist der des fokussierten Elements.
 */
export function inselHoertTasten(tagName: string | undefined): boolean {
  return tagName !== "BUTTON" && tagName !== "A";
}

/** Ob beim Laden die Begrüßung erscheint: nur wenn die Insel zu sehen ist, also nicht am Handy und nicht bei `#liste…`. */
export function begruessungBeimStart(
  grobZeiger: boolean,
  hash: string,
): boolean {
  return ansichtWaehlen(grobZeiger, hash) === "insel";
}
