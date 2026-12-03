import { describe, expect, it } from "vitest";
import { KONTAKT, kontaktHtml } from "./kontakt";

describe("kontaktHtml", () => {
  it("verlinkt GitHub im neuen Tab", () => {
    expect(kontaktHtml()).toContain(
      'href="https://github.com/Matzee3007" target="_blank" rel="noopener"',
    );
  });

  it("verlinkt die E-Mail-Adresse als mailto", () => {
    expect(KONTAKT.email).toMatch(/^[^@\s]+@[^@\s]+\.[a-z]+$/);
    expect(kontaktHtml()).toContain(`href="mailto:${KONTAKT.email}"`);
  });
});
