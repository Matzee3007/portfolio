import { describe, expect, it } from "vitest";
import {
  ansichtWaehlen,
  inselHoertTasten,
  begruessungBeimStart,
} from "./ansicht";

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

describe("inselHoertTasten", () => {
  it("überlässt Leertaste und Enter einem Knopf mit Fokus", () => {
    expect(inselHoertTasten("BUTTON")).toBe(false);
  });

  it("überlässt sie auch einem Link mit Fokus", () => {
    expect(inselHoertTasten("A")).toBe(false);
  });

  it("hört ohne Fokus auf einem Knopf oder Link", () => {
    expect(inselHoertTasten("BODY")).toBe(true);
    expect(inselHoertTasten(undefined)).toBe(true);
  });
});

describe("begruessungBeimStart", () => {
  it("zeigt die Begrüßung beim Start auf der Insel", () => {
    expect(begruessungBeimStart(false, "")).toBe(true);
  });

  it("zeigt die Begrüßung nicht am Handy", () => {
    expect(begruessungBeimStart(true, "")).toBe(false);
  });

  it("zeigt die Begrüßung nicht, wenn die Adresse auf die Liste zeigt", () => {
    expect(begruessungBeimStart(false, "#liste-quiz-poker")).toBe(false);
  });
});
