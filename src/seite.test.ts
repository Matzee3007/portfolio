/// <reference types="node" />
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import html from "../index.html?raw";

// Direkt von der Festplatte: Vitest liefert CSS-Importe als leeren Text, auch mit ?raw.
const lies = (datei: string) =>
  readFileSync(join(import.meta.dirname, "desktop", datei), "utf8");
const css = lies("desktop.css");

describe("Seite", () => {
  it("lädt nichts von fremden Servern", () => {
    expect(html).not.toMatch(
      /<(script|link|img|video|source|iframe)[^>]+(src|href)="(https?:)?\/\//,
    );
    for (const text of [css, lies("dashboard.css")]) {
      expect(text).not.toMatch(/url\(["']?(https?:)?\/\//);
      expect(text).not.toMatch(/@import/);
    }
  });

  it("liefert die Schriften selbst aus", () => {
    expect(css).toContain("/schriften/geist.woff2");
    expect(css).toContain("/schriften/geist-mono.woff2");
  });

  it("enthält nichts mehr von der Stadt", () => {
    expect(html).not.toMatch(/<video|fahrt|flug|stadt\.css/i);
  });
});

describe("Textfassung ohne JavaScript", () => {
  it("steht nach dem Einsetzen schon in der ausgelieferten Seite", async () => {
    const { listeEinsetzen } = await import("./liste-vorab");
    const fertig = listeEinsetzen(html);
    expect(html).not.toContain('id="liste-quiz-poker"');
    expect(fertig).toContain('id="liste-quiz-poker"');
    expect(fertig).toContain('id="liste-football-sim-27"');
  });
});
