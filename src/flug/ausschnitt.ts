import type { Bildlage } from "./overlay";

/** Größe der gerenderten Bilder. */
const BILD_B = 1600,
  BILD_H = 900;

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

/**
 * Ausschnitt des Videos (`object-fit: cover`) auf einem Schirm `schirmB` × `schirmH` bei Videobild `k`. Wird mehr
 * als 5 % der Breite abgeschnitten (Handy, Hochformat), rückt der Ausschnitt so, dass das Haus (`fokus`, je
 * Quellbild 0 bis 1 der Bildbreite) in der Mitte steht, ohne über den Bildrand hinauszugehen. `objectPosition` gilt
 * für Video und Haltbild, `lage` für das Overlay. Beide beruhen auf demselben gerundeten Prozentwert.
 */
export function bildlage(
  schirmB: number,
  schirmH: number,
  fokus: readonly number[],
  vm: number,
  k: number,
): { objectPosition: string; lage: Bildlage } {
  const massstab = Math.max(schirmB / BILD_B, schirmH / BILD_H);
  const breite = BILD_B * massstab;
  const rand = schirmB - breite;
  let prozent = 50;
  if (breite > schirmB * 1.05) {
    const f = k / vm;
    const i = clamp(Math.floor(f), 0, fokus.length - 1);
    const j = Math.min(fokus.length - 1, i + 1);
    const haus = fokus[i] + (fokus[j] - fokus[i]) * (f - i);
    prozent = +(
      (100 * clamp(schirmB / 2 - haus * breite, rand, 0)) /
      rand
    ).toFixed(2);
  }
  return {
    objectPosition: `${prozent}% 50%`,
    lage: {
      versatzX: (rand * prozent) / 100,
      versatzY: (schirmH - BILD_H * massstab) / 2,
      massstab,
    },
  };
}
