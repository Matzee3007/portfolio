import { describe, expect, it } from "vitest";
import { KONTAKT } from "../kontakt";
import { PROFIL } from "../profil";
import { type Projekt, projekte } from "../projekte";
import { FLUG } from "./daten";
import {
  bannerHtml,
  haltText,
  introHtml,
  kontaktTafelHtml,
  leinwandHtml,
  leisteHtml,
  tafelHtml,
  totaleHtml,
} from "./stadt-html";

const projekt = (id: string) => projekte.find((p) => p.id === id)!;

describe("Tafeln der Stadt", () => {
  it("Tafel zeigt Nummer, Viertel, Marke und den Weg in die Liste", () => {
    const html = tafelHtml(projekt("karten-app"), 3, 8);
    expect(html).toContain('data-stop="karten-app"');
    expect(html).toContain("03<i> / 08</i>");
    expect(html).toContain("Spieleabend");
    expect(html).toContain('<span class="st wip">In Arbeit</span>');
    expect(html).toContain('href="#liste-karten-app"');
    expect(html).toContain("Code privat");
  });

  it("fertiges Projekt verlinkt Live-Seite und Code in neuem Tab", () => {
    const html = tafelHtml(projekt("quiz-poker"), 1, 8);
    expect(html).toContain('<span class="st ok">Fertig</span>');
    expect(html).toContain('href="https://quiz-poker.matzee3007.workers.dev"');
    expect(html).toContain('href="https://github.com/Matzee3007/quiz-poker"');
    expect(html).toMatch(/target="_blank" rel="noopener"/);
  });

  it("maskiert Text", () => {
    const boese: Projekt = {
      ...projekt("quiz-poker"),
      name: "<b>",
      kurzinfo: "a & b",
    };
    const html = tafelHtml(boese, 1, 8);
    expect(html).toContain("&lt;b&gt;");
    expect(html).toContain("a &amp; b");
    expect(html).not.toContain("<b>");
  });

  it("Tafel am Tor zeigt Name, Rolle, Leitsatz und den direkten Weg zur Liste", () => {
    const html = introHtml(PROFIL, 8);
    expect(html).toContain(`<h1>${PROFIL.name}</h1>`);
    expect(html).toContain("AI Engineer<i></i>Project Manager");
    expect(html).toContain(PROFIL.leitsatz);
    expect(html).toContain('href="#liste"');
  });

  it("Kontakt-Tafel und Leinwand haben die echten Angaben", () => {
    expect(kontaktTafelHtml()).toContain(`href="mailto:${KONTAKT.email}"`);
    expect(kontaktTafelHtml()).toContain(`href="${KONTAKT.github}"`);
    expect(leinwandHtml()).toContain(KONTAKT.email);
    expect(leinwandHtml()).toContain('data-ue="kontakt"');
  });

  it("Totale verweist auf die Liste", () => {
    expect(totaleHtml(8)).toContain('data-stop="totale"');
    expect(totaleHtml(8)).toContain('href="#liste"');
  });
});

describe("Fun-Fact-Banner", () => {
  it("ohne Fun Fact zeigt es den Platzhalter", () => {
    const html = bannerHtml(projekt("musik-app"));
    expect(html).toContain('data-ue="banner_musik-app"');
    expect(html).toContain('class="platzhalter"');
  });

  it("mit Vereinsfarben zeigt es Streifen, kein Bild", () => {
    const html = bannerHtml(projekt("sport-fantasy"));
    expect(
      html.match(/<i style="background:#[0-9a-f]{6}"><\/i>/g),
    ).toHaveLength(5);
    expect(html).not.toContain("<img");
    expect(html).toContain("FC Arsenal");
  });
});

describe("Leiste und Liniennetz", () => {
  const html = leisteHtml(FLUG.halte, projekte);

  it("hat einen Punkt je Halt", () => {
    expect(html.match(/<li data-halt=/g)).toHaveLength(FLUG.halte.length);
  });

  it("Kapitel springen zum Tor, zum ersten Haus jedes Viertels und zum Kontakt", () => {
    const ziele = [...html.matchAll(/data-ziel="([^"]+)"/g)].map((m) => m[1]);
    expect(ziele).toEqual([
      "intro",
      "quiz-poker",
      "tages-dashboard",
      "sport-fantasy",
      "kontakt",
    ]);
  });

  it("hat den Link zur Projektliste", () => {
    expect(html).toContain(
      '<a class="listenlink" href="#liste">Projektliste</a>',
    );
  });

  it("beschriftet Halte für die Anzeige „Nächster Halt“", () => {
    expect(haltText("musik-app", projekte)).toEqual({
      name: "Musik-Bingo",
      unter: "Spieleabend · 02 / 08",
    });
    expect(haltText("intro", projekte)).toEqual({
      name: "Tor",
      unter: "Start",
    });
    expect(haltText("totale", projekte)).toEqual({
      name: "Die ganze Stadt",
      unter: "Überblick",
    });
  });
});
