import { describe, expect, it } from "vitest";
import { PROFIL } from "./profil";
import { projekte } from "./projekte";
import { fallNummer, textlisteHtml } from "./textliste";

describe("textlisteHtml", () => {
  it("hat für jedes Projekt einen Abschnitt mit Anker", () => {
    const html = textlisteHtml(projekte, PROFIL);
    for (const p of projekte) expect(html).toContain(`id="liste-${p.id}"`);
  });

  it("öffnet Links nach außen in neuem Tab", () => {
    expect(textlisteHtml(projekte, PROFIL)).toContain(
      'href="https://github.com/Matzee3007/quiz-poker" target="_blank" rel="noopener"',
    );
  });

  it("zeigt den Hinweis statt eines fehlenden Live-Links", () => {
    expect(textlisteHtml(projekte, PROFIL)).toContain(
      "Live-Seite privat (mit Anmeldung)",
    );
  });

  it("nennt die neuen Abschnitte und den Repo-Namen beim Link", () => {
    const html = textlisteHtml(projekte, PROFIL);
    expect(html).toContain("<h4>Problem und Lösung</h4>");
    expect(html).toContain("<h4>Was ich gelernt habe</h4>");
    expect(html).toContain("Repo auf GitHub</a> <small>quiz-poker</small>");
  });

  it("maskiert HTML-Zeichen in Texten", () => {
    const p = { ...projekte[0], kurzinfo: "<b>Tom & Jerry</b>" };
    expect(textlisteHtml([p], PROFIL)).toContain(
      "&lt;b&gt;Tom &amp; Jerry&lt;/b&gt;",
    );
  });

  it("nennt das Grafikpaket mit Link", () => {
    const html = textlisteHtml(projekte, PROFIL);
    expect(html).toContain(
      "Grafiken: Ninja Adventure von Pixel-Boy und AAA (CC0)",
    );
    expect(html).toContain(
      "https://pixel-boy.itch.io/ninja-adventure-asset-pack",
    );
  });

  it("verlinkt kein privates Repo", () => {
    const html = textlisteHtml(projekte, PROFIL);
    for (const p of projekte.filter((x) => x.repo === null))
      expect(html).not.toContain(`github.com/Matzee3007/${p.id}`);
  });

  it("Kontakt und Namensnennung stehen am Ende", () => {
    const html = textlisteHtml(projekte, PROFIL);
    const kontakt = html.indexOf('id="liste-kontakt"');
    const letztesProjekt = html.indexOf('id="liste-football-sim-27"');
    expect(kontakt).toBeGreaterThan(letztesProjekt);
    expect(html.indexOf("Grafiken: Ninja Adventure")).toBeGreaterThan(kontakt);
  });

  it("beginnt mit dem Profil", () => {
    const html = textlisteHtml(projekte, PROFIL);
    const name = html.indexOf("<h1>Matthias Dornheim</h1>");
    expect(name).toBeGreaterThanOrEqual(0);
    expect(name).toBeLessThan(html.indexOf('id="liste-'));
    expect(html).toContain(PROFIL.leitsatz);
    expect(html).not.toContain('class="ueber-mich"');
  });

  it("zeigt Über mich, sobald er da ist", () => {
    const html = textlisteHtml(projekte, { ...PROFIL, ueberMich: "Hallo" });
    expect(html).toContain('<p class="ueber-mich">Hallo</p>');
  });

  it("zeigt die Vorzeigeprojekte als Fallstudien in fester Reihenfolge vor den weiteren Projekten", () => {
    const html = textlisteHtml(projekte, PROFIL);
    const lage = [
      "liste-claude-ecosystem",
      "liste-tages-dashboard",
      "liste-quiz-poker",
      "liste-musik-app",
      "liste-weitere",
      "liste-karten-app",
    ].map((a) => html.indexOf(`id="${a}"`));
    expect(lage.every((i) => i > 0)).toBe(true);
    expect([...lage].sort((a, b) => a - b)).toEqual(lage);
    expect(html.match(/class="fall"/g)).toHaveLength(4);
  });

  it("markiert nur die Überschrift der weiteren Projekte mit „in Arbeit“", () => {
    expect(
      textlisteHtml(projekte, PROFIL).match(/class="marke"/g),
    ).toHaveLength(1);
  });

  it("zeigt für ein Projekt ohne Bild einen Platzhalter", () => {
    const html = textlisteHtml(projekte, PROFIL);
    const werkstatt = html.slice(
      html.indexOf('id="liste-claude-ecosystem"'),
      html.indexOf('id="liste-tages-dashboard"'),
    );
    expect(werkstatt).not.toContain("<img");
    expect(werkstatt).toContain('class="bild-folgt"');
    expect(html).toContain('src="/haus/bilder/quiz-poker.jpg"');
  });

  it("nummeriert die Fallstudien zweistellig, auch ab zehn", () => {
    expect(fallNummer(0, 4)).toBe("01 / 04");
    expect(fallNummer(9, 10)).toBe("10 / 10");
  });

  it("behält den Anker je Projekt", () => {
    const html = textlisteHtml(projekte, PROFIL);
    for (const p of projekte) expect(html).toContain(`id="liste-${p.id}"`);
  });
});
