import { describe, expect, it } from "vitest";
import {
  ANFANG,
  brauchtNeuesBild,
  dashboardHtml,
  klick,
  naechsteMinute,
  type Stand,
} from "./dashboard";

const nach = (minute: number): Stand => ({ ...ANFANG, minute });
const sport = klick(ANFANG, "liga:muster");

describe("Demo des Tages-Dashboards", () => {
  it("öffnet einen Wettbewerb und führt zurück zur Liste", () => {
    const s = klick(ANFANG, "liga:pokal");
    expect(s).toMatchObject({ bereich: "sport", liga: "pokal", detail: true });
    expect(dashboardHtml(s)).toContain("Beispiel-Viertelfinale");
    expect(klick(s, "liste").detail).toBe(false);
  });

  it("beginnt „Sport“ über den Reiter mit der Liste", () => {
    expect(klick(sport, "bereich:sport").detail).toBe(false);
  });

  it("klappt auf und wieder zu, ohne den alten Stand zu ändern", () => {
    const auf = klick(sport, "falte:muster-1-bericht");
    const bericht = "Beispielbericht: Probe 04 ging früh in Führung";
    expect(dashboardHtml(sport)).not.toContain(bericht);
    expect(dashboardHtml(auf)).toContain(bericht);
    expect(klick(auf, "falte:muster-1-bericht").offen.size).toBe(0);
    expect(sport.offen.size).toBe(0);
  });

  it("öffnet eine Meldung aus „Heute“ aufgeklappt", () => {
    const s = klick(ANFANG, "meldung:0-0");
    expect(s.bereich).toBe("ki-news");
    expect(dashboardHtml(s)).toContain(
      "Beispieltext: Hier stehen in der echten App",
    );
  });

  it("lässt in Minute 72 das 2:1 fallen und pfeift bei 90 ab", () => {
    expect(dashboardHtml(nach(71))).toContain("1:1");
    expect(dashboardHtml(nach(72))).toContain("2:1");
    expect(dashboardHtml(nach(89))).toContain("live");
    expect(dashboardHtml(nach(90))).not.toContain("live");
    expect(naechsteMinute(ANFANG).minute).toBe(62);
    expect(naechsteMinute(nach(90)).minute).toBe(90);
    expect([61, 71, 72, 73, 89, 90].filter(brauchtNeuesBild)).toEqual([72, 90]);
  });

  it("nennt den neuen Torschützen erst nach dem Tor", () => {
    const tore = klick(sport, "falte:muster-0-tore");
    expect(dashboardHtml(tore)).toContain("12. Muster A");
    expect(dashboardHtml(tore)).not.toContain("72. Muster B");
    expect(dashboardHtml({ ...tore, minute: 72 })).toContain("72. Muster B");
  });

  it("zählt die neuen Meldungen", () => {
    const neu = dashboardHtml(klick(ANFANG, "bereich:ki-news")).match(
      /<em>Neu<\/em>/g,
    );
    expect(neu).toHaveLength(4);
    expect(dashboardHtml(ANFANG)).toContain('<i class="zahl2">4</i>');
    expect(dashboardHtml(ANFANG)).toContain("<em>4 neu</em>");
  });

  it("nennt weder echte Adressen noch Knöpfe, die der Desktop auswertet", () => {
    for (const b of ["heute", "sport", "ki-news"]) {
      const html = dashboardHtml(klick(ANFANG, `bereich:${b}`));
      expect(html).not.toMatch(/https?:|data-(auf|reiter|station|tu)=/);
      expect(html).not.toMatch(/<button(?! type="button")/);
    }
  });
});
