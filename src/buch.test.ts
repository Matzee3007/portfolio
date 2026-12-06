import { describe, expect, it } from "vitest";
import { SEITEN, blaettern, buchHtml } from "./buch";
import { projekte } from "./projekte";

describe("blaettern", () => {
  it("blättert vor und zurück", () => {
    expect(blaettern("titel", 1)).toBe("kann");
    expect(blaettern("stack", -1)).toBe("kann");
  });

  it("bleibt am Anfang und am Ende stehen", () => {
    expect(blaettern("titel", -1)).toBe("titel");
    expect(blaettern("links", 1)).toBe("links");
  });
});

describe("buchHtml", () => {
  it("zeigt auf der Titelseite das Inhaltsverzeichnis mit fünf Stationen", () => {
    const html = buchHtml(projekte[0], "titel");
    for (const station of [
      "Regal",
      "Werkbank",
      "Schreibtisch",
      "Bilderrahmen",
      "Briefkasten",
    ]) {
      expect(html).toContain(station);
    }
    expect(html).toContain(
      'href="https://github.com/Matzee3007/quiz-poker" target="_blank" rel="noopener"',
    );
  });

  it("zeigt auf der Stack-Seite jeden Eintrag des Stacks", () => {
    const html = buchHtml(projekte[1], "stack");
    for (const s of projekte[1].stack) expect(html).toContain(s);
  });

  it("nennt die Seitenzahl", () => {
    expect(buchHtml(projekte[0], "stack")).toContain("Seite 3 von 6");
  });

  it("hat ein Lesezeichen je Seite", () => {
    const html = buchHtml(projekte[0], "titel");
    for (const s of SEITEN) expect(html).toContain(`data-seite="${s}"`);
  });

  it("maskiert Texte", () => {
    expect(
      buchHtml({ ...projekte[0], problemUndLoesung: "<b>&</b>" }, "kann"),
    ).toContain("&lt;b&gt;&amp;&lt;/b&gt;");
  });

  it("zeigt „Bild folgt“, solange ein Projekt kein Bild hat", () => {
    const ohne = { ...projekte[0], bild: false };
    expect(buchHtml(ohne, "bild")).toContain("Bild folgt");
    expect(buchHtml(ohne, "bild")).not.toContain("<img");
    expect(buchHtml(ohne, "titel")).not.toContain("<img");
  });

  it.each(["karten-app", "claude-ecosystem"])(
    "Buch von %s verlinkt kein Repo",
    (id) => {
      const p = projekte.find((x) => x.id === id)!;
      for (const seite of SEITEN)
        expect(buchHtml(p, seite)).not.toContain(`github.com/Matzee3007/${id}`);
      expect(buchHtml(p, "links")).toContain(p.codeHinweis);
    },
  );

  it("zeigt das JPG-Bild auf der Titelseite", () => {
    const quiz = projekte.find((x) => x.id === "quiz-poker")!;
    expect(buchHtml(quiz, "titel")).toContain(
      'src="/haus/bilder/quiz-poker.jpg"',
    );
  });

  it("zeigt den Anzeigenamen und den Repo-Namen nur beim Link", () => {
    const quiz = projekte.find((x) => x.id === "quiz-poker")!;
    expect(buchHtml(quiz, "titel")).toContain("<h2>Quiz-Poker</h2>");
    expect(buchHtml(quiz, "links")).toContain(
      "Repo auf GitHub</a> <small>quiz-poker</small>",
    );
  });

  it("nennt die Abschnitte Problem und Lösung und Was ich gelernt habe", () => {
    expect(buchHtml(projekte[0], "kann")).toContain("Problem und Lösung");
    expect(buchHtml(projekte[0], "ki")).toContain("Was ich gelernt habe");
  });

  it("zeigt „in Arbeit“ auf der Titelseite", () => {
    const launcher = projekte.find((x) => x.id === "launcher")!;
    expect(buchHtml(launcher, "titel")).toContain("in Arbeit");
  });
});
