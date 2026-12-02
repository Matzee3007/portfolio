export type Tasten = {
  hoch: boolean;
  runter: boolean;
  links: boolean;
  rechts: boolean;
};

/** Geschwindigkeit der Spielfigur in Pixeln pro Sekunde aus den gedrückten Tasten. */
export function geschwindigkeit(
  tasten: Tasten,
  tempo: number,
): { x: number; y: number } {
  const x = Number(tasten.rechts) - Number(tasten.links);
  const y = Number(tasten.runter) - Number(tasten.hoch);
  // Schräg wäre der Weg sonst um den Faktor √2 schneller: auf die Länge 1 bringen.
  const laenge = Math.hypot(x, y) || 1;
  return { x: (x / laenge) * tempo, y: (y / laenge) * tempo };
}

export type Blick = "unten" | "oben" | "links" | "rechts";

/** Wohin die Spielfigur schaut, abhängig von den Tasten. Ohne Taste bleibt die bisherige Richtung. */
export function blickrichtung(tasten: Tasten, bisher: Blick): Blick {
  const { x, y } = geschwindigkeit(tasten, 1);
  // Schräg zählt die waagerechte Richtung, dafür gibt es eigene Laufbilder zur Seite.
  if (x !== 0) return x > 0 ? "rechts" : "links";
  if (y !== 0) return y > 0 ? "unten" : "oben";
  return bisher;
}

/** Tempo der Spielfigur in Pixeln pro Sekunde: vom Steg bis zu einem Haus rund 4 Sekunden. */
export const TEMPO = 64;
