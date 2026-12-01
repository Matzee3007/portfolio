import { describe, expect, it } from "vitest";
import { begruessung } from "./begruessung";

describe("begruessung", () => {
  it("setzt bei Namen auf s einen Apostroph", () => {
    expect(begruessung("Matthias")).toBe("Matthias' Projekt-Insel – bald hier");
  });

  it("hängt sonst ein s an", () => {
    expect(begruessung("Anna")).toBe("Annas Projekt-Insel – bald hier");
  });
});
