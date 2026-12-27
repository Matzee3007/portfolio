import { existsSync, readdirSync, statSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { ENTWUERFE } from "./entwuerfe";
import { LERNWEGE } from "./lernwege";

describe("Papierkorb", () => {
  it("enthält zwölf Entwürfe mit Begründung und Stelle im Lernweg", () => {
    expect(ENTWUERFE).toHaveLength(12);
    for (const e of ENTWUERFE) {
      expect(e.text, e.name).not.toBe("");
      expect(LERNWEGE.portfolio.stationen[e.station], e.name).toBeDefined();
    }
  });

  it("zeigt nur Bilder, die es gibt, je unter 150 KB", () => {
    for (const e of ENTWUERFE) {
      const pfad = `public/desktop/${e.bild.datei}`;
      expect(existsSync(pfad), pfad).toBe(true);
      expect(statSync(pfad).size, pfad).toBeLessThan(150_000);
    }
    const benutzt = ENTWUERFE.map((e) => e.bild.datei);
    for (const datei of readdirSync("public/desktop/entwuerfe"))
      expect(benutzt).toContain(`entwuerfe/${datei}`);
  });
});
