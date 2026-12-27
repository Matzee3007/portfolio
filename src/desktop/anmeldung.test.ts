import { describe, expect, it } from "vitest";
import { merker } from "./anmeldung";

function speicherAttrappe(): Storage {
  const werte = new Map<string, string>();
  return {
    getItem: (k: string) => werte.get(k) ?? null,
    setItem: (k: string, w: string) => void werte.set(k, w),
    removeItem: (k: string) => void werte.delete(k),
  } as Storage;
}

describe("merker", () => {
  it("merkt sich die Anmeldung für diesen Tab", () => {
    const speicher = speicherAttrappe();
    const m = merker(() => speicher);
    expect(m.istAngemeldet()).toBe(false);
    m.setze(true);
    expect(m.istAngemeldet()).toBe(true);
    m.setze(false);
    expect(m.istAngemeldet()).toBe(false);
  });

  it("wirft nicht, wenn der Speicher gesperrt ist", () => {
    const m = merker(() => {
      throw new DOMException("gesperrt", "SecurityError");
    });
    expect(() => m.setze(true)).not.toThrow();
    expect(m.istAngemeldet()).toBe(false);
  });
});
