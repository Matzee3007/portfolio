import { describe, expect, it } from "vitest";
import { gleicheAb, legeAuf } from "./verlauf";

describe("legeAuf", () => {
  it("legt eine neue App oben auf", () => {
    expect(legeAuf(["projekte"], "quiz-poker")).toEqual([
      "projekte",
      "quiz-poker",
    ]);
  });

  it("holt eine offene App nach oben, statt sie doppelt zu stapeln", () => {
    expect(legeAuf(["projekte", "quiz-poker"], "projekte")).toEqual([
      "quiz-poker",
      "projekte",
    ]);
  });
});

describe("gleicheAb", () => {
  it("schließt bei Zurück nur, was nicht mehr im Ziel steht", () => {
    expect(gleicheAb(["projekte", "quiz-poker"], ["projekte"])).toEqual({
      schliessen: ["quiz-poker"],
      oeffnen: null,
    });
    expect(gleicheAb(["projekte"], [])).toEqual({
      schliessen: ["projekte"],
      oeffnen: null,
    });
  });

  it("öffnet bei Vorwärts die oberste App des Ziels", () => {
    expect(gleicheAb([], ["projekte"])).toEqual({
      schliessen: [],
      oeffnen: "projekte",
    });
    expect(gleicheAb([], ["projekte", "quiz-poker"]).oeffnen).toBe(
      "quiz-poker",
    );
  });
});
