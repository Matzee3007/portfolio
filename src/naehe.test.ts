import { describe, expect, it } from "vitest";
import { naechsterOrt } from "./naehe";

const orte = [
  { id: "quiz-poker", x: 100, y: 100 },
  { id: "musik-app", x: 130, y: 100 },
];

describe("naechsterOrt", () => {
  it("findet das Schild in Reichweite", () => {
    expect(naechsterOrt({ x: 105, y: 110 }, orte, 20)).toBe("quiz-poker");
  });

  it("findet außer Reichweite nichts", () => {
    expect(naechsterOrt({ x: 300, y: 300 }, orte, 20)).toBeNull();
  });

  it("nimmt bei zwei Schildern das nähere", () => {
    expect(naechsterOrt({ x: 120, y: 100 }, orte, 20)).toBe("musik-app");
  });

  it("zählt genau die Reichweite noch mit", () => {
    expect(naechsterOrt({ x: 100, y: 120 }, orte, 20)).toBe("quiz-poker");
  });
});
