import { describe, expect, it } from "vitest";
import { projekte } from "./projekte";
import { INSELN, ankunft, inselName, projekteAuf, wegweiserHtml } from "./welt";

describe("Inseln", () => {
  it("haben feste Reihenfolge und Namen", () => {
    expect(INSELN.map((i) => i.id)).toEqual([
      "start",
      "spieleabend",
      "sport",
      "ki-news",
    ]);
    expect(inselName("ki-news")).toBe("KI & News");
  });

  it("Startinsel hat keine Häuser, jede Themeninsel höchstens vier", () => {
    expect(projekteAuf("start", projekte)).toEqual([]);
    for (const id of ["spieleabend", "sport", "ki-news"] as const)
      expect(projekteAuf(id, projekte).length).toBeLessThanOrEqual(4);
  });

  it("ordnet Projekte ihren Inseln zu", () => {
    expect(projekteAuf("sport", projekte).map((p) => p.id)).toEqual([
      "sport-fantasy",
      "football-sim-27",
    ]);
  });
});

describe("wegweiserHtml", () => {
  it("nennt Insel und Projekte, maskiert", () => {
    const html = wegweiserHtml("ki-news", "→", projekte);
    expect(html).toContain("KI &amp; News");
    expect(html).toContain("tages-dashboard");
    expect(html).toContain("claude-ecosystem");
  });

  it("markiert Projekte in Arbeit", () => {
    expect(wegweiserHtml("spieleabend", "←", projekte)).toMatch(
      /karten-app.*in Arbeit/s,
    );
  });

  it("zur Startinsel nennt er keine Projekte", () => {
    const html = wegweiserHtml("start", "→", projekte);
    expect(html).toContain("Startinsel");
    expect(html).not.toContain("quiz-poker");
  });
});

describe("ankunft", () => {
  it("ohne Herkunft am Start, sonst am passenden Ankunftspunkt", () => {
    const orte = [
      { name: "start", x: 1, y: 2 },
      { name: "ankunft", x: 3, y: 4, von: "sport" as const },
    ];
    expect(ankunft(orte, null)).toEqual({ x: 1, y: 2 });
    expect(ankunft(orte, "sport")).toEqual({ x: 3, y: 4 });
    expect(() => ankunft(orte, "ki-news")).toThrow("ki-news");
  });
});
