import { describe, expect, it } from "vitest";
import { projekte } from "../projekte";
import { inhaltHtml } from "./inhalte";
import {
  programm,
  PROGRAMME,
  programmHtml,
  programmVon,
  skalierung,
  type WebProgramm,
} from "./programme";
import { symbol } from "./symbole";

const g = programm("start-quiz-poker") as WebProgramm;
const demo = programm("start-tages-dashboard")!;

describe("skalierung", () => {
  it("lässt schmale und breite Fenster, wie sie sind", () => {
    for (const w of [390, 700, 1100, 1600])
      expect(skalierung(g, { w, h: 600 })).toEqual({ w, h: 600, k: 1 });
  });

  it("verkleinert zwischen 701 und 1099 px auf die Breite der Bühne", () => {
    expect(skalierung(g, { w: 880, h: 600 })).toEqual({
      w: 1100,
      h: 750,
      k: 0.8,
    });
    expect(skalierung(g, { w: 701, h: 600 }).w).toBe(1100);
    expect(skalierung(g, { w: 1099, h: 600 }).w).toBe(1100);
  });
});

describe("Programme", () => {
  it("bettet die Live-Adresse mit engen Rechten ein", () => {
    const html = programmHtml(g);
    const { live } = projekte.find((p) => p.id === "quiz-poker")!;
    expect(html).toContain(`<iframe title="Quiz-Poker" src="${live}"`);
    expect(html).toContain(
      'sandbox="allow-scripts allow-same-origin allow-forms allow-modals allow-popups"',
    );
    expect(html).toContain('allow="clipboard-write"');
    expect(html).toContain('referrerpolicy="no-referrer"');
    expect(html).toMatch(/target="_blank" rel="noopener">In neuem Tab öffnen/);
    expect(html).toContain("Quiz-Poker wird geladen …");
    expect(inhaltHtml(g.id)).toBe(html);
  });

  it("kennzeichnet die Demo und bettet nichts ein", () => {
    const html = programmHtml(demo);
    expect(html).toContain(
      "Demo mit Beispieldaten. Vereine, Ergebnisse und Meldungen sind erfunden.",
    );
    expect(html).not.toMatch(/<iframe|http/);
    expect(inhaltHtml(demo.id)).toBe(html);
  });

  it("bettet nur Projekte mit Live-Adresse ein, nicht Musik-Bingo", () => {
    for (const p of PROGRAMME.filter((x) => x.art === "web"))
      expect(projekte.find((x) => x.id === p.projekt)!.live).not.toBeNull();
    expect(projekte.find((x) => x.id === demo.projekt)!.live).toBeNull();
    expect(programmVon("tages-dashboard")).toBe(demo);
    expect(programmVon("quiz-poker")).toBe(g);
    expect(programmVon("musik-app")).toBeUndefined();
    expect(programmVon(null)).toBeUndefined();
  });

  it("zeigt das Symbol des Projekts mit einem Startzeichen", () => {
    expect(symbol(g.id)).toContain('href="/desktop/symbole/quiz-poker.webp"');
    expect(symbol(g.id)).not.toBe(symbol("quiz-poker"));
  });
});
