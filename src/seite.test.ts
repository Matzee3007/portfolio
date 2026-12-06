import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

describe("index.html", () => {
  it("lädt keine Schrift von fremden Servern", () => {
    const html = readFileSync("index.html", "utf8");
    expect(html).not.toMatch(/googleapis|gstatic/);
    expect(html).toContain("/schriften/jersey-10.woff");
    expect(html).toContain("/schriften/fraunces.woff");
  });
});
