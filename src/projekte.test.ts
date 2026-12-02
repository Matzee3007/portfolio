import { describe, expect, it } from "vitest";
import { projekte } from "./projekte";

describe("projekte", () => {
  it("enthält die drei öffentlichen Projekte", () => {
    expect(projekte.map((p) => p.id)).toEqual([
      "quiz-poker",
      "musik-app",
      "tages-dashboard",
    ]);
  });

  it("hat für jedes Projekt alle Texte", () => {
    for (const p of projekte) {
      for (const text of [
        p.name,
        p.hausthema,
        p.kurzinfo,
        p.wasEsKann,
        p.wieMitKi,
        p.liveHinweis,
      ]) {
        expect(text.trim()).not.toBe("");
      }
      expect(p.stack.length).toBeGreaterThan(0);
      expect(p.repo).toBe(`https://github.com/Matzee3007/${p.id}`);
    }
  });

  it("zeigt beim tages-dashboard keine Live-Seite", () => {
    const dashboard = projekte.find((p) => p.id === "tages-dashboard");
    expect(dashboard?.live).toBeNull();
    expect(dashboard?.liveHinweis).toBe("Live-Seite privat (mit Anmeldung)");
  });
});
