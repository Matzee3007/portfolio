import { describe, expect, it } from "vitest";
import { projekte } from "../projekte";
import { app, DESKTOP, HANDY_LEISTE, HANDY_RASTER, LEISTE } from "./apps";

describe("apps", () => {
  it("kennt jedes Projekt unter seinem Anzeigenamen", () => {
    for (const p of projekte)
      expect(app(p.id)).toEqual({ name: p.name, w: 800, h: 610 });
  });

  it("kennt laufende Programme", () => {
    expect(app("start-quiz-poker")).toEqual({
      name: "Quiz-Poker läuft",
      w: 1040,
      h: 660,
    });
    expect(app("start-tages-dashboard")).toEqual({
      name: "Dashboard-Demo",
      w: 1040,
      h: 660,
    });
  });

  it("legt am PC jedes Projekt auf den Desktop, fertige zuerst", () => {
    expect(DESKTOP).toEqual([
      "ich",
      "projekte",
      "lernweg",
      "portfolio",
      "claude-ecosystem",
      "tages-dashboard",
      "quiz-poker",
      "musik-app",
      "karten-app",
      "launcher",
      "sport-fantasy",
      "football-sim-27",
    ]);
  });

  it("legt fest, was in den Leisten liegt", () => {
    expect(LEISTE).toEqual([
      "ich",
      "projekte",
      "lernweg",
      "terminal",
      "kontakt",
      "papierkorb",
    ]);
    expect(HANDY_LEISTE).toEqual(["projekte", "lernweg", "ich", "kontakt"]);
  });

  it("zeigt am Handy alle Projekte, fertige zuerst, dann die kleinen Apps", () => {
    expect(HANDY_RASTER).toEqual([
      "portfolio",
      "claude-ecosystem",
      "tages-dashboard",
      "quiz-poker",
      "musik-app",
      "karten-app",
      "launcher",
      "sport-fantasy",
      "football-sim-27",
      "terminal",
      "papierkorb",
      "ueber",
    ]);
  });
});
