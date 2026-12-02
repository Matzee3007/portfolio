import { describe, expect, it } from "vitest";
import { ansichtWaehlen } from "./ansicht";

describe("ansichtWaehlen", () => {
  it("zeigt am Laptop die Insel", () => {
    expect(ansichtWaehlen(false, "")).toBe("insel");
  });

  it("zeigt mit #liste die Textliste", () => {
    expect(ansichtWaehlen(false, "#liste")).toBe("liste");
  });

  it("zeigt mit Anker eines Projekts die Textliste", () => {
    expect(ansichtWaehlen(false, "#liste-musik-app")).toBe("liste");
  });

  it("zeigt bei Touch immer die Textliste", () => {
    expect(ansichtWaehlen(true, "")).toBe("liste");
    expect(ansichtWaehlen(true, "#liste")).toBe("liste");
  });
});
