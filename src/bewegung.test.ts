import { describe, expect, it } from "vitest";
import { blickrichtung, geschwindigkeit } from "./bewegung";

const keine = { hoch: false, runter: false, links: false, rechts: false };

describe("geschwindigkeit", () => {
  it("steht ohne Taste still", () => {
    expect(geschwindigkeit(keine, 64)).toEqual({ x: 0, y: 0 });
  });

  it("läuft nach rechts", () => {
    expect(geschwindigkeit({ ...keine, rechts: true }, 64)).toEqual({
      x: 64,
      y: 0,
    });
  });

  it("hebt Gegenrichtungen auf", () => {
    expect(
      geschwindigkeit({ ...keine, links: true, rechts: true }, 64),
    ).toEqual({ x: 0, y: 0 });
  });

  it("ist schräg nicht schneller als gerade", () => {
    const v = geschwindigkeit({ ...keine, hoch: true, rechts: true }, 64);
    expect(Math.hypot(v.x, v.y)).toBeCloseTo(64);
  });
});

describe("blickrichtung", () => {
  it("behält ohne Taste die bisherige Blickrichtung", () => {
    expect(blickrichtung(keine, "links")).toBe("links");
  });

  it("schaut in die gedrückte Richtung", () => {
    expect(blickrichtung({ ...keine, hoch: true }, "unten")).toBe("oben");
  });

  it("schaut schräg in die waagerechte Richtung", () => {
    expect(blickrichtung({ ...keine, hoch: true, rechts: true }, "unten")).toBe(
      "rechts",
    );
  });
});
