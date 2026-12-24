import { describe, expect, it } from "vitest";
import type { Flaeche } from "./daten";
import { flaecheZeigen, type Punkt, quadMatrix } from "./overlay";

/** Wendet eine CSS-`matrix3d` (spaltenweise) auf den Punkt (x, y) an, mit Division durch w. */
function abbilden(m: string, x: number, y: number): Punkt {
  const v = m.slice(9, -1).split(",").map(Number);
  const w = v[3] * x + v[7] * y + v[15];
  return [(v[0] * x + v[4] * y + v[12]) / w, (v[1] * x + v[5] * y + v[13]) / w];
}

describe("quadMatrix", () => {
  it("Rechteck auf sich selbst ergibt die Einheitsmatrix", () => {
    expect(
      quadMatrix(200, 400, [
        [0, 0],
        [200, 0],
        [200, 400],
        [0, 400],
      ]),
    ).toBe("matrix3d(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1)");
  });

  it("legt die Ecken eines Rechtecks auf ein schräges Viereck", () => {
    const q: [Punkt, Punkt, Punkt, Punkt] = [
      [610, 120],
      [790, 160],
      [770, 520],
      [600, 470],
    ];
    const m = quadMatrix(200, 400, q);
    const ecken: Punkt[] = [
      [0, 0],
      [200, 0],
      [200, 400],
      [0, 400],
    ];
    ecken.forEach(([x, y], i) => {
      const [px, py] = abbilden(m, x, y);
      expect(px).toBeCloseTo(q[i][0], 1);
      expect(py).toBeCloseTo(q[i][1], 1);
    });
  });
});

describe("flaecheZeigen", () => {
  const EINS = { versatzX: 0, versatzY: 0, massstab: 1 };
  const GROESSE = { w: 200, h: 400 };
  /** Ecken lu, ru, ro, lo eines Banners, das genau auf dem Rechteck 200 × 400 liegt. */
  const GERADE = [0, 400, 200, 400, 200, 0, 0, 0];
  /** Fläche mit Halt bei Bild 1000, Fenster 200, überall dieselben Ecken. */
  const flaeche = (e: number[] | 0 = GERADE): Flaeche => ({
    k0: 800,
    halt: 1000,
    w: 200,
    e: Array.from({ length: 401 }, () => e),
  });
  const EINHEIT = "matrix3d(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1)";

  it("ist am Halt voll sichtbar und liegt auf ihren Ecken", () => {
    expect(flaecheZeigen(flaeche(), 1000, GROESSE, EINS)).toEqual({
      transform: EINHEIT,
      deckkraft: 1,
    });
  });

  it("blendet rund um den Halt weich aus", () => {
    expect(flaecheZeigen(flaeche(), 1070, GROESSE, EINS)?.deckkraft).toBe(1);
    expect(
      flaecheZeigen(flaeche(), 1130, GROESSE, EINS)?.deckkraft,
    ).toBeCloseTo(0.5);
    expect(flaecheZeigen(flaeche(), 1190, GROESSE, EINS)).toBeNull();
  });

  it("fehlt, wo die Fläche nicht im Bild ist", () => {
    expect(flaecheZeigen(flaeche(0), 1000, GROESSE, EINS)).toBeNull();
    expect(flaecheZeigen(flaeche(), 600, GROESSE, EINS)).toBeNull();
  });

  it("zeigt eine spiegelverkehrte Fläche seitenrichtig", () => {
    const gespiegelt = [200, 400, 0, 400, 0, 0, 200, 0];
    expect(
      flaecheZeigen(flaeche(gespiegelt), 1000, GROESSE, EINS)?.transform,
    ).toBe(EINHEIT);
  });

  it("folgt Versatz und Maßstab des Videobilds", () => {
    const lage = { versatzX: 10, versatzY: 20, massstab: 0.5 };
    expect(flaecheZeigen(flaeche(), 1000, GROESSE, lage)?.transform).toBe(
      "matrix3d(0.5,0,0,0,0,0.5,0,0,0,0,1,0,10,20,0,1)",
    );
  });
});
