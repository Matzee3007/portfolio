/** Macht Text sicher für HTML: Zeichen wie < und & werden nicht als Markup gelesen. */
export function maskiert(text: string): string {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}
