import { describe, expect, it } from "vitest";
import { begruessungHtml } from "./begruessung";
import { PROFIL } from "./profil";
import { projekte, vorzeigeprojekte } from "./projekte";

const vorzeige = vorzeigeprojekte(projekte);

describe("begruessungHtml", () => {
  it("zeigt Name, Rolle, Leitsatz und die Vorzeigeprojekte in fester Reihenfolge", () => {
    const html = begruessungHtml(PROFIL, vorzeige);
    expect(html).toContain("Matthias Dornheim");
    expect(html).toContain("AI Engineer · Project Manager");
    expect(html).toContain(PROFIL.leitsatz);
    const lage = [
      "KI-Werkstatt",
      "Tages-Dashboard",
      "Quiz-Poker",
      "Musik-Bingo",
    ].map((n) => html.indexOf(n));
    expect(lage.every((i) => i > 0)).toBe(true);
    expect([...lage].sort((a, b) => a - b)).toEqual(lage);
  });

  it("lässt den Absatz Über mich weg, solange er fehlt", () => {
    const html = begruessungHtml({ ...PROFIL, ueberMich: null }, vorzeige);
    expect(html).not.toContain('class="ueber-mich"');
  });

  it("zeigt Über mich, sobald er da ist, maskiert", () => {
    const html = begruessungHtml(
      { ...PROFIL, ueberMich: "<b>Hallo</b>" },
      vorzeige,
    );
    expect(html).toContain(
      '<p class="ueber-mich">&lt;b&gt;Hallo&lt;/b&gt;</p>',
    );
  });

  it("zeigt für ein Projekt ohne Bild einen Platzhalter", () => {
    const werkstatt = vorzeige.filter((p) => p.id === "claude-ecosystem");
    const html = begruessungHtml(PROFIL, werkstatt);
    expect(html).not.toContain("<img");
    expect(html).toContain('class="bild-folgt"');
  });

  it("verlinkt jedes Vorzeigeprojekt auf seine Fallstudie", () => {
    const html = begruessungHtml(PROFIL, vorzeige);
    for (const p of vorzeige) expect(html).toContain(`href="#liste-${p.id}"`);
  });

  it("hat Schließen, Insel erkunden und Projekte als Liste", () => {
    const html = begruessungHtml(PROFIL, vorzeige);
    expect(html).toContain('id="begruessung-zu"');
    expect(html).toContain('id="begruessung-insel"');
    expect(html).toMatch(
      /id="begruessung-liste"[^>]*href="#liste"|href="#liste"[^>]*id="begruessung-liste"/,
    );
  });
});
