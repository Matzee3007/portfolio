import { existsSync, readdirSync, statSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { LERNWEGE } from "./lernwege";

const alle = Object.entries(LERNWEGE);
const bilder = alle.flatMap(([, w]) => w.stationen.flatMap((s) => s.bilder));

describe("Lernwege", () => {
  it("haben die Stationen aus dem Mock", () => {
    const anzahl = alle.map(([id, w]) => [id, w.stationen.length]);
    expect(Object.fromEntries(anzahl)).toEqual({
      portfolio: 8,
      "quiz-poker": 7,
      "musik-app": 8,
      "claude-ecosystem": 3,
      "tages-dashboard": 3,
      "sport-fantasy": 2,
      "karten-app": 2,
      launcher: 2,
      "football-sim-27": 2,
    });
  });

  it("sind bis auf drei noch Entwürfe", () => {
    const fertig = alle.filter(([, w]) => !w.entwurf).map(([id]) => id);
    expect(fertig.sort()).toEqual(["musik-app", "portfolio", "quiz-poker"]);
  });

  it("enden beim aktuellen Stand", () => {
    for (const [id, w] of alle)
      expect(w.stationen.at(-1)!.art, id).toBe("aktuell");
  });

  it("haben Bilder mit Alternativtext, je unter 150 KB", () => {
    expect(bilder.length).toBeGreaterThan(10);
    for (const b of bilder) {
      const pfad = `public/desktop/${b.datei}`;
      expect(existsSync(pfad), pfad).toBe(true);
      expect(statSync(pfad).size, pfad).toBeLessThan(150_000);
      expect(b.alt, pfad).not.toBe("");
    }
  });

  it("lassen keine Bilddatei unbenutzt", () => {
    const benutzt = bilder.map((b) => b.datei.replace("lernweg/", ""));
    expect(readdirSync("public/desktop/lernweg").sort()).toEqual(
      [...new Set(benutzt)].sort(),
    );
  });
});
