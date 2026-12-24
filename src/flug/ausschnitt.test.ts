import { describe, expect, it } from "vitest";
import { bildlage } from "./ausschnitt";
import { FLUG } from "./daten";

const { fokus, vm } = FLUG;

describe("bildlage", () => {
  it("zeigt das Bild auf einem Schirm im Format 16 : 9 ganz und mittig", () => {
    expect(bildlage(1920, 1080, fokus, vm, 0)).toEqual({
      objectPosition: "50% 50%",
      lage: { versatzX: 0, versatzY: 0, massstab: 1.2 },
    });
  });

  it("bleibt mittig, solange kaum etwas abgeschnitten wird", () => {
    // Quiz-Poker steht seitlich: Würde verschoben, käme nicht 50 % heraus
    const k = FLUG.halte[1].k;
    expect(bildlage(1550, 900, fokus, vm, k).objectPosition).toBe("50% 50%");
    expect(bildlage(1500, 900, fokus, vm, k).objectPosition).not.toBe(
      "50% 50%",
    );
  });

  it("Handy 390 × 844: Das Haus jedes Halts steht in der Bildschirmmitte, außer am Bildrand", () => {
    const m = 844 / 900;
    const breite = 1600 * m;
    for (const h of FLUG.halte) {
      const haus = fokus[h.k / vm] * breite;
      const { lage } = bildlage(390, 844, fokus, vm, h.k);
      expect(lage.massstab).toBeCloseTo(m);
      const x = lage.versatzX + haus;
      if (haus < 195) expect(lage.versatzX, h.id).toBe(0);
      else if (haus > breite - 195)
        expect(lage.versatzX, h.id).toBeCloseTo(390 - breite);
      else expect(x, h.id).toBeCloseTo(195, 0);
    }
  });

  it("geht nicht über den Bildrand hinaus", () => {
    const breite = 1600 * (844 / 900);
    expect(bildlage(390, 844, [0, 0], 1, 0).lage.versatzX).toBeCloseTo(0);
    expect(bildlage(390, 844, [1, 1], 1, 0).lage.versatzX).toBeCloseTo(
      390 - breite,
    );
  });

  it("gleitet zwischen zwei Quellbildern weich", () => {
    const k = FLUG.halte[1].k + vm / 2;
    const a = bildlage(390, 844, fokus, vm, k - vm / 2).lage.versatzX;
    const b = bildlage(390, 844, fokus, vm, k + vm / 2).lage.versatzX;
    expect(bildlage(390, 844, fokus, vm, k).lage.versatzX).toBeCloseTo(
      (a + b) / 2,
      0,
    );
  });

  it("passt object-position zum Versatz", () => {
    const { objectPosition, lage } = bildlage(
      390,
      844,
      fokus,
      vm,
      FLUG.halte[3].k,
    );
    const prozent = parseFloat(objectPosition);
    expect((prozent / 100) * (390 - 1600 * lage.massstab)).toBeCloseTo(
      lage.versatzX,
      0,
    );
  });
});
