import type { Flaeche } from "./daten";

/** Ein Punkt auf dem Bildschirm in Pixeln: x, y. */
export type Punkt = [number, number];

/**
 * CSS-`matrix3d`, die ein Rechteck `w` × `h` (mit `transform-origin: 0 0`) perspektivisch auf das Viereck `q`
 * legt. Ecken in der Reihenfolge links oben, rechts oben, rechts unten, links unten.
 */
export function quadMatrix(
  w: number,
  h: number,
  q: [Punkt, Punkt, Punkt, Punkt],
): string {
  const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = q;
  const dx1 = x1 - x2,
    dx2 = x3 - x2,
    dx3 = x0 - x1 + x2 - x3;
  const dy1 = y1 - y2,
    dy2 = y3 - y2,
    dy3 = y0 - y1 + y2 - y3;
  const den = dx1 * dy2 - dx2 * dy1;
  const g = (dx3 * dy2 - dx2 * dy3) / den;
  const hh = (dx1 * dy3 - dx3 * dy1) / den;
  const a = x1 - x0 + g * x1,
    b = x3 - x0 + hh * x3;
  const d = y1 - y0 + g * y1,
    e = y3 - y0 + hh * y3;
  const werte = [
    a / w,
    d / w,
    0,
    g / w,
    b / h,
    e / h,
    0,
    hh / h,
    0,
    0,
    1,
    0,
    x0,
    y0,
    0,
    1,
  ];
  return `matrix3d(${werte.map((v) => +v.toFixed(9)).join(",")})`;
}

/** Wo das Videobild (1600 × 900, `object-fit: cover`) auf dem Bildschirm liegt: Versatz in px und Maßstab. */
export type Bildlage = { versatzX: number; versatzY: number; massstab: number };

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

/**
 * Lage und Deckkraft einer Fläche (Banner, Leinwand) der Größe `groesse` bei Videobild `k`, `null`, wenn sie fehlt
 * oder unsichtbar ist. Voll sichtbar bis 35 % des Fensters vom Halt entfernt, ausgeblendet ab 95 %.
 */
export function flaecheZeigen(
  f: Flaeche,
  k: number,
  groesse: { w: number; h: number },
  bild: Bildlage,
): { transform: string; deckkraft: number } | null {
  const e = f.e[Math.round(k) - f.k0];
  const deckkraft = clamp(
    1 - (Math.abs(k - f.halt) - f.w * 0.35) / (f.w * 0.6),
    0,
    1,
  );
  if (!e || deckkraft <= 0) return null;
  // Ecken aus Blender: lu, ru, ro, lo. Liegt rechts links (Fläche von hinten), tauschen, damit der Text lesbar bleibt.
  let lu: Punkt = [e[0], e[1]],
    ru: Punkt = [e[2], e[3]],
    ro: Punkt = [e[4], e[5]],
    lo: Punkt = [e[6], e[7]];
  if (ru[0] + ro[0] < lu[0] + lo[0]) [lu, ru, ro, lo] = [ru, lu, lo, ro];
  const s = (p: Punkt): Punkt => [
    bild.versatzX + p[0] * bild.massstab,
    bild.versatzY + p[1] * bild.massstab,
  ];
  return {
    transform: quadMatrix(groesse.w, groesse.h, [s(lo), s(ro), s(ru), s(lu)]),
    deckkraft,
  };
}
