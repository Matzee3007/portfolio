import { describe, expect, it } from "vitest";
import { KONTAKT } from "../kontakt";
import { PROFIL } from "../profil";
import { projekte } from "../projekte";
import { ENTWUERFE } from "./entwuerfe";
import {
  ansichtVonBild,
  ansichtVonEntwurf,
  bildHtml,
  type Filter,
  galerieHtml,
  inhaltHtml,
  vorneHtml,
  projektHtml,
  vorschauHtml,
} from "./inhalte";
import { LERNWEGE } from "./lernwege";

describe("Über mich", () => {
  const html = inhaltHtml("ich");

  it("zeigt Leitsatz und alle Fun Facts", () => {
    expect(html).toContain(PROFIL.leitsatz);
    const fakten = projekte.flatMap((p) => p.funFact ?? []);
    expect(fakten.length).toBeGreaterThan(0);
    for (const f of fakten) expect(html).toContain(`<li>${f}</li>`);
  });

  it("zeigt keinen Platzhalter, solange der Text über mich fehlt", () => {
    expect(html).not.toContain("Platzhalter");
    expect(html).not.toContain("null");
  });

  it("zählt die Wörter des Dokuments", () => {
    const dokument = html.slice(
      html.indexOf("<article"),
      html.indexOf("</article>"),
    );
    const woerter = dokument.replace(/<[^>]+>/g, " ").match(/\S+/g)!.length;
    expect(html).toContain(`${woerter} Wörter`);
  });
});

describe("Kontakt", () => {
  it("öffnet Mailprogramm und GitHub", () => {
    const html = inhaltHtml("kontakt");
    expect(html).toContain(`href="mailto:${KONTAKT.email}"`);
    expect(html).toMatch(
      /href="https:\/\/github\.com\/Matzee3007" target="_blank" rel="noopener"/,
    );
  });
});

const projekt = (id: string) => projekte.find((p) => p.id === id)!;
const geoeffnet = (html: string) =>
  [...html.matchAll(/data-auf="([^"]+)"/g)].map((m) => m[1]);

describe("Startbildschirm am Handy", () => {
  const html = vorneHtml();

  it("führt zu zwei Projekten und zu allen Projekten", () => {
    expect(geoeffnet(html)).toEqual([
      "quiz-poker",
      "start-quiz-poker",
      "tages-dashboard",
      "start-tages-dashboard",
      "projekte",
    ]);
    expect(html).toContain("Alle Projekte");
  });

  it("verspricht nichts, was es noch nicht gibt", () => {
    expect(html).not.toMatch(/Mat-Bot/);
  });
});

describe("Projekte", () => {
  const karten = (filter: Filter) => geoeffnet(galerieHtml(filter));

  it("zeigt fünf fertige Projekte, die mit Bild zuerst", () => {
    expect(karten("fertig")).toEqual([
      "tages-dashboard",
      "start-tages-dashboard",
      "quiz-poker",
      "start-quiz-poker",
      "musik-app",
      "portfolio",
      "claude-ecosystem",
    ]);
  });

  it("startet Quiz-Poker und die Demo direkt von der Karte", () => {
    const html = galerieHtml("alle");
    expect(html.match(/data-auf="start-[^"]*"/g)).toHaveLength(2);
    expect(html).toContain(
      'data-auf="start-quiz-poker" aria-label="Quiz-Poker: Starten"',
    );
    expect(html).toContain(
      'data-auf="start-tages-dashboard" aria-label="Tages-Dashboard: Demo starten"',
    );
  });

  it("zeigt vier Projekte in Arbeit", () => {
    expect(karten("arbeit")).toEqual([
      "karten-app",
      "launcher",
      "sport-fantasy",
      "football-sim-27",
    ]);
  });

  it("zeigt unter „Alle“ beide Gruppen und die Anzahl je Filter", () => {
    expect(karten("alle")).toEqual([...karten("fertig"), ...karten("arbeit")]);
    const seite = inhaltHtml("projekte");
    for (const [filter, name, anzahl] of [
      ["alle", "Alle", 9],
      ["fertig", "Fertig", 5],
      ["arbeit", "In Arbeit", 4],
    ])
      expect(seite).toMatch(
        new RegExp(
          `data-filter="${filter}"[^>]*>.*?${name}<span>${anzahl}</span>`,
        ),
      );
  });
});

describe("Projektfenster", () => {
  it("nennt alle Angaben zum Projekt", () => {
    const p = projekt("quiz-poker");
    const html = projektHtml(p, "ueberblick");
    for (const text of [p.name, p.kurzinfo, p.problemUndLoesung, p.gelernt])
      expect(html).toContain(text);
    expect(html).toContain(p.stack.join(", "));
    expect(html).toContain(`href="${p.live}"`);
    expect(html).toContain(`href="${p.repo}"`);
    expect(html).toContain('src="/haus/bilder/quiz-poker.jpg"');
  });

  it("verrät bei privatem Code kein Repo, nur den Hinweis", () => {
    const privat = projekte.filter((p) => !p.repo);
    expect(privat.length).toBeGreaterThan(0);
    for (const p of privat) {
      const html = inhaltHtml(p.id);
      expect(html).toContain(p.codeHinweis);
      expect(html).not.toContain("github.com");
    }
  });

  it("behält bei Musik-Bingo den Live-Link", () => {
    expect(inhaltHtml("musik-app")).toContain(
      'href="https://musik-bingo.vercel.app"',
    );
  });

  it("zeigt Texte als Text, nicht als HTML", () => {
    const boese = {
      ...projekt("launcher"),
      name: "<b>n</b>",
      kurzinfo: "<b>k</b>",
      problemUndLoesung: "<b>p</b>",
      gelernt: "<b>g</b>",
      stack: ["<b>s</b>"],
      codeHinweis: "<b>c</b>",
      liveHinweis: "<b>l</b>",
    };
    const html = projektHtml(boese, "ueberblick");
    expect(html).not.toContain("<b>");
    for (const z of "nkpgscl")
      expect(html).toContain(`&lt;b&gt;${z}&lt;/b&gt;`);
  });

  it("wählt den Reiter und beschriftet den Inhalt danach", () => {
    const html = projektHtml(projekt("quiz-poker"), "lernweg");
    expect(html).toMatch(/data-reiter="lernweg"[^>]*aria-selected="true"/);
    expect(html).toMatch(/data-reiter="ueberblick"[^>]*aria-selected="false"/);
    expect(html).not.toContain(projekt("quiz-poker").kurzinfo);
  });
});

describe("Papierkorb und Bild", () => {
  it("zeigt alle Entwürfe, der erste ist gewählt und begründet", () => {
    const html = inhaltHtml("papierkorb");
    expect(html.match(/data-muell="/g)).toHaveLength(ENTWUERFE.length);
    expect(html.match(/aria-pressed="true"/g)).toHaveLength(1);
    expect(html).toContain(ENTWUERFE[0].text);
    expect(html).toContain("12 verworfene Entwürfe");
  });

  it("führt vom Entwurf zur Stelle im Lernweg", () => {
    expect(vorschauHtml(3)).toMatch(
      /data-auf="portfolio" data-reiter="lernweg" data-station="4"/,
    );
    expect(bildHtml(ansichtVonEntwurf(3))).toContain('data-station="4"');
  });

  it("zeigt Bilder aus Lernwegen mit Beschreibung, ohne Sprung", () => {
    const b = LERNWEGE["musik-app"].stationen.flatMap((s) => s.bilder)[0];
    const ansicht = ansichtVonBild(b.datei);
    expect(ansicht.titel).toBe(b.titel);
    expect(bildHtml(ansicht)).toContain(b.alt);
    expect(bildHtml(ansicht)).not.toContain("data-station");
  });
});
