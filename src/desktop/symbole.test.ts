import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  type AppId,
  DESKTOP,
  HANDY_LEISTE,
  HANDY_RASTER,
  LEISTE,
} from "./apps";
import { symbol } from "./symbole";

describe("symbol", () => {
  it("hat für jede App ein Bild in public", () => {
    const alle = new Set<AppId>([
      ...DESKTOP,
      ...LEISTE,
      ...HANDY_LEISTE,
      ...HANDY_RASTER,
      "bild",
      "start-quiz-poker",
      "start-tages-dashboard",
    ]);
    for (const id of alle) {
      const pfad = /href="([^"]+)"/.exec(symbol(id))![1];
      expect(existsSync(`public${pfad}`), `${id}: ${pfad}`).toBe(true);
    }
  });
});
