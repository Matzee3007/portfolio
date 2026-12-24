/// <reference types="node" />
import { existsSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { FLUG } from "./daten";

const ORDNER = join(import.meta.dirname, "../../public/flug");
/** Grenze je Datei bei Cloudflare Workers Static Assets (ADR 0011). */
const GRENZE = 25 * 1024 * 1024;

function alleDateien(ordner: string): string[] {
  if (!existsSync(ordner)) return [];
  return readdirSync(ordner, { recursive: true, withFileTypes: true })
    .filter((d) => d.isFile())
    .map((d) => join(d.parentPath, d.name));
}

describe("Dateien des Flugs in public/flug", () => {
  it("hat ein Haltbild je Halt", () => {
    for (const h of FLUG.halte)
      expect(existsSync(join(ORDNER, "halt", `${h.id}.webp`)), h.id).toBe(true);
  });

  it("hat keine Datei über 25 MiB", () => {
    const zuGross = alleDateien(ORDNER).filter(
      (d) => statSync(d).size > GRENZE,
    );
    expect(zuGross).toEqual([]);
  });
});
