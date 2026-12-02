import { describe, expect, it } from "vitest";
import { ganzzahligerZoom, rahmenInPixeln, weltZuBildschirm } from "./massstab";

describe("ganzzahligerZoom", () => {
  it.each([
    [1440, 900, 3],
    [1280, 720, 2],
    [1920, 1080, 3],
    [800, 400, 1],
    [300, 200, 1],
  ])("Fenster %i × %i ergibt Zoom %i", (breite, hoehe, zoom) => {
    expect(ganzzahligerZoom(breite, hoehe)).toBe(zoom);
  });
});

describe("ganzzahligerZoom für andere Welten", () => {
  it("passt auch einen Raum von 192 × 160 ein", () => {
    expect(ganzzahligerZoom(700, 760, 192, 160)).toBe(3);
    expect(ganzzahligerZoom(500, 400, 192, 160)).toBe(2);
  });
});

describe("weltZuBildschirm", () => {
  it("rechnet Weltpunkte in Bildschirmpunkte um", () => {
    expect(
      weltZuBildschirm(
        { x: 100, y: 50 },
        { scrollX: 20, scrollY: 10, zoom: 3 },
      ),
    ).toEqual({
      x: 240,
      y: 120,
    });
  });
});

describe("rahmenInPixeln", () => {
  it("rechnet einen Rahmen aus Kacheln in Pixel um", () => {
    expect(rahmenInPixeln("1,5,3,1")).toEqual({ x: 16, y: 80, b: 48, h: 16 });
  });

  it("meldet einen Tippfehler, statt mit NaN weiterzurechnen", () => {
    expect(() => rahmenInPixeln("1;5,3,1")).toThrow("rahmen");
  });
});
