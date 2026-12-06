import { describe, expect, it } from "vitest";
import { PROFIL } from "./profil";

describe("PROFIL", () => {
  it("hat Name, Rolle und Leitsatz", () => {
    expect(PROFIL.name).toBe("Matthias Dornheim");
    expect(PROFIL.rolle).toBe("AI Engineer · Project Manager");
    expect(PROFIL.leitsatz.trim()).not.toBe("");
  });
});
