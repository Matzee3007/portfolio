/** Macht Text sicher für HTML: Zeichen wie < und & werden nicht als Markup gelesen. */
export function maskiert(text: string): string {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

/** Link nach außen: öffnet in neuem Tab, ohne der Zielseite Zugriff auf diese Seite zu geben. `text` ist schon HTML. */
export function link(adresse: string, text: string): string {
  return `<a href="${maskiert(adresse)}" target="_blank" rel="noopener">${text}</a>`;
}
