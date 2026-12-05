import { describe, expect, it } from "vitest";
import { projekte } from "./projekte";
import { textlisteHtml } from "./textliste";

describe("textlisteHtml", () => {
  it("hat für jedes Projekt einen Abschnitt mit Anker", () => {
    const html = textlisteHtml(projekte);
    for (const p of projekte) expect(html).toContain(`id="liste-${p.id}"`);
  });

  it("öffnet Links nach außen in neuem Tab", () => {
    expect(textlisteHtml(projekte)).toContain(
      'href="https://github.com/Matzee3007/quiz-poker" target="_blank" rel="noopener"',
    );
  });

  it("zeigt den Hinweis statt eines fehlenden Live-Links", () => {
    expect(textlisteHtml(projekte)).toContain(
      "Live-Seite privat (mit Anmeldung)",
    );
  });

  it("nennt die neuen Abschnitte und den Repo-Namen beim Link", () => {
    const html = textlisteHtml(projekte);
    expect(html).toContain("<h4>Problem und Lösung</h4>");
    expect(html).toContain("<h4>Was ich gelernt habe</h4>");
    expect(html).toContain("Repo auf GitHub</a> <small>quiz-poker</small>");
  });

  it("maskiert HTML-Zeichen in Texten", () => {
    const p = { ...projekte[0], kurzinfo: "<b>Tom & Jerry</b>" };
    expect(textlisteHtml([p])).toContain("&lt;b&gt;Tom &amp; Jerry&lt;/b&gt;");
  });

  it("nennt das Grafikpaket mit Link", () => {
    const html = textlisteHtml(projekte);
    expect(html).toContain(
      "Grafiken: Ninja Adventure von Pixel-Boy und AAA (CC0)",
    );
    expect(html).toContain(
      "https://pixel-boy.itch.io/ninja-adventure-asset-pack",
    );
  });

  it("verlinkt kein privates Repo", () => {
    const html = textlisteHtml(projekte);
    for (const p of projekte.filter((x) => x.repo === null))
      expect(html).not.toContain(`github.com/Matzee3007/${p.id}`);
  });

  it("gliedert nach Inseln in fester Reihenfolge, Kontakt am Ende", () => {
    const html = textlisteHtml(projekte);
    const lage = [
      "liste-insel-spieleabend",
      "liste-insel-sport",
      "liste-insel-ki-news",
      "liste-kontakt",
    ].map((a) => html.indexOf(`id="${a}"`));
    expect(lage.every((i) => i > 0)).toBe(true);
    expect([...lage].sort((a, b) => a - b)).toEqual(lage);
  });

  it("markiert Projekte in Arbeit", () => {
    expect(textlisteHtml(projekte)).toContain(
      '<h3>Spiele-Launcher <span class="marke">in Arbeit</span></h3>',
    );
  });
});
