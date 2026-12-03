/** Ein Punkt auf der Insel, z. B. ein Schild, mit der ID seines Projekts. */
export type Ort = { id: string; x: number; y: number };

/** Abstand in Pixeln, bis zu dem die Spielfigur ein Schild lesen kann. */
export const REICHWEITE_SCHILD = 20;

/** Abstand in Pixeln, ab dem die Spielfigur am Ende einer Straße die Insel wechselt. */
export const REICHWEITE_STRASSE = 8;

/** ID des Orts, der der Spielfigur am nächsten ist, wenn er in Reichweite liegt, sonst `null`. */
export function naechsterOrt(
  figur: { x: number; y: number },
  orte: readonly Ort[],
  reichweite: number,
): string | null {
  let beste: string | null = null;
  let besterAbstand = reichweite;
  for (const ort of orte) {
    const abstand = Math.hypot(ort.x - figur.x, ort.y - figur.y);
    if (abstand <= besterAbstand) {
      beste = ort.id;
      besterAbstand = abstand;
    }
  }
  return beste;
}
