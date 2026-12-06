import { describe, expect, it } from "vitest";
import html from "../index.html?raw";

describe("index.html", () => {
  it("lädt keine Schrift von fremden Servern", () => {
    expect(html).not.toMatch(/googleapis|gstatic/);
    expect(html).toContain("/schriften/jersey-10.woff");
    expect(html).toContain("/schriften/fraunces.woff");
  });
});
