import { describe, expect, it } from "vitest";
import { KONTAKT } from "../kontakt";
import { PROFIL } from "../profil";
import { projekte } from "../projekte";
import { inhaltHtml } from "./inhalte";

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
