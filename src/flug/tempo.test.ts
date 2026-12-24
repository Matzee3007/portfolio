import { describe, expect, it } from "vitest";
import { naechstesTempo, TEMPO_MAX, TEMPO_MIN, TEMPO_START } from "./tempo";

/** Fahrt über `halte` Halte vorwärts, `k` Bilder vor dem Ziel bei Bild 1000, der letzte Abschnitt 150 Bilder lang. */
const lage = (k: number, halte: number, grund = 2) => ({
  k,
  richtung: 1 as const,
  zielK: 1000,
  vorZielK: 850,
  halteVoraus: halte,
  grund,
});

/** Lässt das Tempo `n` Videobilder lang an Bild `k` nachregeln. */
function eingeschwungen(k: number, halte: number, grund = 2, n = 300) {
  let z = { rate: TEMPO_START, schnell: false };
  let t = { ...z, tempo: TEMPO_START };
  for (let i = 0; i < n; i++) z = t = naechstesTempo(z, lage(k, halte, grund));
  return t;
}

describe("Tempo der Fahrt", () => {
  it("erreicht auf einem Abschnitt das Grundtempo 2", () => {
    expect(eingeschwungen(100, 1).tempo).toBe(2);
  });

  it("bremst vor dem Ziel auf mindestens 0,3", () => {
    // 1 Bild vor dem Ziel: 2 · √(1 / 40) ≈ 0,32
    expect(eingeschwungen(999, 1).tempo).toBeCloseTo(0.316, 3);
    expect(eingeschwungen(1000, 1).tempo).toBe(TEMPO_MIN);
  });

  it("fährt bei 3 und mehr Halten voraus schneller als das Grundtempo", () => {
    expect(eingeschwungen(100, 3).tempo).toBe(3);
  });

  it("wird nie schneller als 4", () => {
    expect(eingeschwungen(100, 5, 4).tempo).toBe(TEMPO_MAX);
    expect(eingeschwungen(100, 5, 6).tempo).toBe(TEMPO_MAX);
  });
});
