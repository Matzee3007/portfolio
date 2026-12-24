import { describe, expect, it } from "vitest";
import { FLUG } from "./daten";

describe("Daten des Flugs", () => {
  it("hält am Tor, an allen Projekten in Flugreihenfolge, am Kontakt und an der Totale", () => {
    expect(FLUG.halte.map((h) => h.id)).toEqual([
      "intro",
      "quiz-poker",
      "musik-app",
      "karten-app",
      "launcher",
      "tages-dashboard",
      "claude-ecosystem",
      "sport-fantasy",
      "football-sim-27",
      "kontakt",
      "totale",
    ]);
  });
});
