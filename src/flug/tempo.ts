/** Tempo beim Anfahren (Faktor der Abspielgeschwindigkeit). */
export const TEMPO_START = 0.5;
/** Langsamer wird es beim Bremsen nicht, damit das Video nicht vor dem Halt stehen bleibt. */
export const TEMPO_MIN = 0.3;
/** Schneller spielt kein Browser ein Video flüssig ab. */
export const TEMPO_MAX = 4;

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

/** Was sich von Videobild zu Videobild merkt: Reisetempo und ob die Fahrt über mehrere Halte geht. */
export type Fahrtempo = { rate: number; schnell: boolean };

/**
 * Tempo für das nächste Videobild, wie im Mock B6 und in `werkzeuge/abspieler/sim.py`: weich anfahren, über
 * mehrere Halte schneller, auf den letzten Bildern mit gleichmäßiger Verzögerung bremsen (Tempo ~ √Restweg).
 * `vorZielK` ist der Halt vor dem Ziel in Fahrtrichtung, `halteVoraus` die Halte bis einschließlich Ziel,
 * `grund` das eingestellte Tempo (Standard 2).
 */
export function naechstesTempo(
  z: Fahrtempo,
  a: {
    k: number;
    richtung: 1 | -1;
    zielK: number;
    vorZielK: number;
    halteVoraus: number;
    grund: number;
  },
): Fahrtempo & { tempo: number } {
  const B = a.grund;
  const schnell = z.schnell || a.halteVoraus >= 3;
  const boost = Math.min(TEMPO_MAX, B * 1.5);
  const bisLetzter = (a.vorZielK - a.k) * a.richtung;
  const soll =
    schnell && a.halteVoraus >= 2
      ? B + (Math.max(boost, B) - B) * clamp((bisLetzter - 15) / 90, 0, 1)
      : B;
  let rate = z.rate + (soll - z.rate) * (soll > z.rate ? 0.06 : 0.12);
  if (Math.abs(rate - soll) < 0.02) rate = soll;
  const rest = Math.max(0, (a.zielK - a.k) * a.richtung);
  const brems = Math.max(24, B * 20);
  const tempo = Math.min(
    TEMPO_MAX,
    rate,
    Math.max(TEMPO_MIN, B * Math.sqrt(rest / brems)),
  );
  return { rate, schnell, tempo };
}
