import { describe, expect, it } from "vitest";
import { KONTAKT } from "../kontakt";
import { PROFIL } from "../profil";
import { fuehreAus } from "./terminal";

describe("Terminal", () => {
  it("help nennt alle Befehle, aber keine, die es noch nicht gibt", () => {
    const { text, aktion } = fuehreAus("help");
    const befehle = text.split("\n").map((z) => z.split(/ {2,}/)[0]);
    expect(befehle).toEqual([
      "whoami",
      "projekte",
      "lernweg <projekt>",
      "kontakt",
      "clear",
      "help",
    ]);
    expect(aktion).toBeUndefined();
  });

  it("öffnet einen Lernweg auch bei halbem Namen und Großschreibung", () => {
    const ziel = { art: "oeffne", app: "quiz-poker", reiter: "lernweg" };
    expect(fuehreAus("lernweg quiz").aktion).toEqual(ziel);
    expect(fuehreAus("  LERNWEG   Quiz-Poker ").aktion).toEqual(ziel);
    expect(fuehreAus("lernweg musik-bingo").aktion).toMatchObject({
      app: "musik-app",
    });
  });

  it("öffnet ohne Namen die Übersicht der Lernwege", () => {
    expect(fuehreAus("lernweg").aktion).toEqual({
      art: "oeffne",
      app: "lernweg",
    });
  });

  it("sagt, wenn es ein Projekt nicht gibt", () => {
    const { text, aktion } = fuehreAus("lernweg xyz");
    expect(text).toContain("Kein Projekt „xyz“.");
    expect(aktion).toBeUndefined();
  });

  it("listet die Projekte und öffnet ihr Fenster", () => {
    const { text, aktion } = fuehreAus("projekte");
    expect(text.split("\n")).toHaveLength(9);
    expect(text).toMatch(/^quiz-poker +Quiz-Poker$/m);
    expect(text).toMatch(/^launcher +Spiele-Launcher \(in Arbeit\)$/m);
    expect(aktion).toEqual({ art: "oeffne", app: "projekte" });
  });

  it("nennt Person und Kontakt", () => {
    expect(fuehreAus("whoami").text).toContain(PROFIL.name);
    const kontakt = fuehreAus("kontakt");
    expect(kontakt.text).toBe(`${KONTAKT.email}\n${KONTAKT.github}`);
    expect(kontakt.aktion).toEqual({ art: "oeffne", app: "kontakt" });
  });

  it("leert die Ausgabe", () => {
    expect(fuehreAus("clear")).toEqual({ text: "", aktion: { art: "leere" } });
  });

  it.each(["foo", "constructor", "__proto__", "start", "frag"])(
    "kennt den Befehl %s nicht",
    (befehl) => {
      expect(fuehreAus(befehl)).toEqual({
        text: `Den Befehl „${befehl}“ gibt es nicht. help zeigt alle.`,
      });
    },
  );
});
