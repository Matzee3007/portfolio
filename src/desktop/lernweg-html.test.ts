import { describe, expect, it } from "vitest";
import { lernwegHtml, lernwegListe, wegkarteSvg } from "./lernweg-html";
import { LERNWEGE, type Station } from "./lernwege";

const zaehle = (html: string, muster: RegExp) => html.match(muster)?.length;
const station = (art: Station["art"], titel = "T"): Station => ({
  art,
  datum: "1. Dez. 2026",
  titel,
  text: "Text",
  bilder: [],
});

describe("lernwegHtml", () => {
  it("zeigt je Station eine Zeile mit Datum, Titel und Art", () => {
    const html = lernwegHtml("portfolio");
    expect(html).toMatch(/<ol class="strahl">/);
    expect(zaehle(html, /<li /g)).toBe(8);
    for (const s of LERNWEGE.portfolio.stationen) {
      expect(html).toContain(s.datum);
      expect(html).toContain(`<h4>${s.titel}</h4>`);
    }
    expect(html).toContain(
      "Gelernt: In temporäre Ordner gehören nur Wegwerfdateien.",
    );
  });

  it("macht jedes Bild zum Knopf und blasst Verworfenes ab", () => {
    const html = lernwegHtml("portfolio");
    const bilder = LERNWEGE.portfolio.stationen.flatMap((s) => s.bilder);
    expect(zaehle(html, /data-bild="/g)).toBe(bilder.length);
    expect(html).toContain('aria-label="Bild vergrößern: Startinsel"');
    expect(zaehle(html, /class="bild weg"/g)).toBe(3);
  });

  it("kennzeichnet nur Entwürfe als Entwurf", () => {
    expect(lernwegHtml("launcher")).toContain("Entwurf, wird ergänzt.");
    expect(lernwegHtml("portfolio")).not.toContain("Entwurf, wird ergänzt.");
  });

  it("erklärt in der Legende nur Arten, die vorkommen", () => {
    const legende = (html: string) =>
      html.slice(html.indexOf('"legende"'), html.indexOf("<ol"));
    expect(legende(lernwegHtml("launcher"))).not.toContain("Durchbruch");
    expect(legende(lernwegHtml("portfolio"))).toContain("Durchbruch");
  });
});

describe("wegkarteSvg", () => {
  it("nennt die Stationen und wie viele davon verworfen sind", () => {
    expect(wegkarteSvg(LERNWEGE.portfolio.stationen, false)).toContain(
      'aria-label="Weg mit 8 Stationen, davon 2 verworfen"',
    );
  });

  it("legt Verworfenes als Abzweig unter die Linie", () => {
    const svg = wegkarteSvg(
      [station("entscheidung"), station("verworfen"), station("aktuell")],
      false,
    );
    const hoehen = [...svg.matchAll(/<svg x="\d+" y="(\d+)"/g)].map((m) =>
      Number(m[1]),
    );
    expect(hoehen).toEqual([5, 35, 5]);
    expect(zaehle(svg, /stroke-dasharray/g)).toBe(1);
  });

  it("springt nur in der großen Fassung zu den Stationen", () => {
    const st = [station("entscheidung", "<b>"), station("aktuell")];
    expect(zaehle(wegkarteSvg(st, false), /data-sprung=/g)).toBe(2);
    expect(wegkarteSvg(st, false)).toContain("&lt;b&gt;");
    expect(wegkarteSvg(st, true)).not.toContain("data-sprung");
  });
});

describe("lernwegListe", () => {
  it("führt zu jedem Lernweg, ausgearbeitete zuerst", () => {
    const ids = [...lernwegListe().matchAll(/data-auf="([^"]+)"/g)];
    expect(ids.map((m) => m[1])).toEqual([
      "portfolio",
      "quiz-poker",
      "musik-app",
      "claude-ecosystem",
      "tages-dashboard",
      "karten-app",
      "launcher",
      "sport-fantasy",
      "football-sim-27",
    ]);
    expect(zaehle(lernwegListe(), /data-reiter="lernweg"/g)).toBe(9);
    expect(lernwegListe()).toContain("8 Stationen, 2 verworfen");
  });
});
