/** Text der Startszene, solange die Insel noch nicht steht. */
export function begruessung(name: string): string {
  // Deutscher Genitiv: Namen auf s, ß, x oder z bekommen einen Apostroph statt eines „s“.
  const genitiv = /[sßxz]$/i.test(name) ? `${name}'` : `${name}s`;
  return `${genitiv} Projekt-Insel – bald hier`;
}
