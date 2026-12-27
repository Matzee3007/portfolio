import { describe, expect, it } from "vitest";
import {
  bildPfad,
  projekte,
  vorzeigeprojekte,
  weitereProjekte,
} from "./projekte";

const jpgs = Object.keys(import.meta.glob("../public/haus/bilder/*.jpg"));

describe("projekte", () => {
  it("hat die Fun Facts, die der Entwickler geliefert hat", () => {
    const fakten = projekte.filter((p) => p.funFact).map((p) => p.id);
    expect(fakten).toEqual([
      "quiz-poker",
      "sport-fantasy",
      "football-sim-27",
      "tages-dashboard",
    ]);
    expect(projekte.find((p) => p.id === "quiz-poker")!.funFact).toBe(
      "Darts-WM ist bei mir Pflichtprogramm.",
    );
  });

  it("verspricht keine Schritte-Kachel, solange es sie nicht gibt", () => {
    for (const p of projekte)
      expect(JSON.stringify(p)).not.toMatch(/Schritte|Gesundheitsdaten/);
  });

  it("enthält alle neun Projekte", () => {
    expect(projekte.map((p) => p.id)).toEqual([
      "portfolio",
      "quiz-poker",
      "musik-app",
      "karten-app",
      "launcher",
      "sport-fantasy",
      "football-sim-27",
      "tages-dashboard",
      "claude-ecosystem",
    ]);
  });

  it.each(["karten-app", "launcher", "sport-fantasy", "football-sim-27"])(
    "%s ist privat und in Arbeit",
    (id) => {
      const p = projekte.find((x) => x.id === id)!;
      expect(p.repo).toBeNull();
      expect(p.codeHinweis).toBe("Code privat");
      expect(p.inArbeit).toBe(true);
    },
  );

  it("claude-ecosystem hat noch kein öffentliches Repo", () => {
    const p = projekte.find((x) => x.id === "claude-ecosystem")!;
    expect(p.repo).toBeNull();
    expect(p.codeHinweis).toBe("Repo folgt");
  });

  it("hat für jedes Projekt alle Texte", () => {
    for (const p of projekte) {
      for (const text of [
        p.name,
        p.kurzinfo,
        p.problemUndLoesung,
        p.gelernt,
        p.liveHinweis,
      ]) {
        expect(text.trim()).not.toBe("");
      }
      expect(p.stack.length).toBeGreaterThan(0);
      if (p.repo !== null) {
        expect(p.repo).toBe(`https://github.com/Matzee3007/${p.id}`);
        expect(p.codeHinweis).toBe("");
      }
    }
  });

  it("zeigt beim tages-dashboard keine Live-Seite", () => {
    const dashboard = projekte.find((p) => p.id === "tages-dashboard");
    expect(dashboard?.live).toBeNull();
    expect(dashboard?.liveHinweis).toBe("Live-Seite privat (mit Anmeldung)");
  });
});

/** Dateinamen in public/haus/bilder/, nur die Schlüssel zählen. */
const bilder = Object.keys(import.meta.glob("../public/haus/bilder/*.jpg")).map(
  (pfad) => pfad.split("/").pop()!.replace(".jpg", ""),
);

describe("Bilder im Buch", () => {
  it.each(projekte.map((p) => p.id))(
    "%s hat genau dann ein Bild, wenn die Datei existiert",
    (id) => {
      expect(projekte.find((p) => p.id === id)!.bild).toBe(bilder.includes(id));
    },
  );
});

describe("vorzeigeprojekte", () => {
  it("ordnet die Vorzeigeprojekte fest", () => {
    expect(vorzeigeprojekte(projekte).map((p) => p.id)).toEqual([
      "portfolio",
      "claude-ecosystem",
      "tages-dashboard",
      "quiz-poker",
      "musik-app",
    ]);
  });

  it("alle weiteren Projekte sind in Arbeit (sonst stimmt die Überschrift der Textliste nicht)", () => {
    expect(weitereProjekte(projekte).every((p) => p.inArbeit)).toBe(true);
  });

  it("Vorzeigeprojekte sind fertig, die weiteren sind der Rest", () => {
    expect(vorzeigeprojekte(projekte).every((p) => !p.inArbeit)).toBe(true);
    expect(weitereProjekte(projekte).map((p) => p.id)).toEqual([
      "karten-app",
      "launcher",
      "sport-fantasy",
      "football-sim-27",
    ]);
  });
});

describe("bildPfad", () => {
  it("legt für jedes Projekt mit Bild eine JPG-Datei ab", () => {
    for (const p of projekte.filter((x) => x.bild)) {
      expect(bildPfad(p)).toBe(`/haus/bilder/${p.id}.jpg`);
      expect(jpgs).toContain(`../public${bildPfad(p)}`);
    }
  });
});
