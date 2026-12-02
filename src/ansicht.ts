export type Ansicht = "insel" | "liste";

/** Wählt, ob die Insel oder die Textliste erscheint. */
export function ansichtWaehlen(grobZeiger: boolean, hash: string): Ansicht {
  return grobZeiger || hash.startsWith("#liste") ? "liste" : "insel";
}
