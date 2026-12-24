import { describe, expect, it } from "vitest";
import { projekte } from "../projekte";
import { FLUG } from "./daten";

const ohneProjekt = ["intro", "kontakt", "totale"];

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

  it("hat für jedes Projekthaus ein Projekt in projekte.ts", () => {
    const ids = projekte.map((p) => p.id as string);
    const haeuser = FLUG.halte.filter((h) => !ohneProjekt.includes(h.id));
    expect(haeuser.map((h) => h.id).sort()).toEqual([...ids].sort());
  });

  it("legt die Halte aufsteigend ins Video, der letzte auf das letzte Bild", () => {
    const k = FLUG.halte.map((h) => h.k);
    expect(k).toEqual([...k].sort((a, b) => a - b));
    expect(new Set(k).size).toBe(k.length);
    expect(k[0]).toBe(0);
    expect(k.at(-1)).toBe(FLUG.n - 1);
  });

  it("hat eine Fläche je Projekthaus und die Kontakt-Leinwand, jede mit Ecken am Halt", () => {
    expect(Object.keys(FLUG.flaechen).sort()).toEqual(
      ["kontakt", ...projekte.map((p) => `banner_${p.id}`)].sort(),
    );
    for (const f of Object.values(FLUG.flaechen))
      expect(f.e[f.halt - f.k0]).not.toBe(0);
  });
});
