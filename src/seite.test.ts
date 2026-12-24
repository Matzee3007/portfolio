/// <reference types="node" />
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import html from "../index.html?raw";

// Direkt von der Festplatte: Vitest liefert CSS-Importe als leeren Text, auch mit ?raw.
const css = readFileSync(join(import.meta.dirname, "stadt.css"), "utf8");

describe("Seite", () => {
  it("lädt nichts von fremden Servern", () => {
    expect(html).not.toMatch(
      /<(script|link|img|video|source|iframe)[^>]+(src|href)="(https?:)?\/\//,
    );
    expect(css).not.toMatch(/url\(["']?(https?:)?\/\//);
    expect(css).not.toMatch(/@import/);
  });

  it("liefert die Schriften selbst aus", () => {
    expect(css).toContain("/schriften/geist.woff2");
    expect(css).toContain("/schriften/geist-mono.woff2");
    expect(css).toContain("/schriften/fraunces.woff");
  });

  it("hat zwei stumme Videos, die Bühne und die Textliste als Ausweg", () => {
    expect(
      html.match(/<video[^>]*\bmuted\b[^>]*\bplaysinline\b/g),
    ).toHaveLength(2);
    expect(html).toContain('id="fahrt"');
    expect(html).toContain('id="liste"');
  });
});

describe("Liste ohne JavaScript", () => {
  it("steht nach dem Einsetzen schon in der ausgelieferten Seite", async () => {
    const { listeEinsetzen } = await import("./liste-vorab");
    const fertig = listeEinsetzen(html);
    expect(html).not.toContain('id="liste-quiz-poker"');
    expect(fertig).toContain('id="liste-quiz-poker"');
    expect(fertig).toContain('id="liste-football-sim-27"');
  });
});

describe("Handy", () => {
  it("blendet die Fun-Fact-Banner aus, damit sie nicht hinter der Tafel liegen", () => {
    const handy = css.slice(css.indexOf("@media (max-width: 860px)"));
    expect(handy).toMatch(/\.ue-banner\s*\{\s*visibility:\s*hidden;?\s*\}/);
  });
});

describe("Liniennetz", () => {
  it("nimmt Klicks auf die Punkte an (ADR 0007), obwohl die Leiste selbst durchlässig ist", () => {
    expect(css).toMatch(/\.linie li\s*\{[^}]*pointer-events:\s*auto/);
  });
});

describe("Einrasten", () => {
  it("beginnt erst, wenn die Halte eingesetzt sind, sonst rastet die Seite beim Laden an der Liste ein", () => {
    expect(css).not.toMatch(/html\.js\s*\{[^}]*scroll-snap-type/);
    expect(css).toMatch(
      /html\.rastet\s*\{[^}]*scroll-snap-type:\s*y mandatory/,
    );
  });
});
