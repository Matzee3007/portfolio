import { describe, expect, it } from "vitest";
import { eintraege, type Lagebild, menueHtml, type MenueName } from "./menues";

const LEER: Lagebild = {
  vorn: null,
  titel: "",
  reiter: "ueberblick",
  maximiert: false,
  sichtbar: 0,
  auswahl: 0,
  hintergrund: "berg",
};
const mit = (vorn: Lagebild["vorn"], titel = "T"): Lagebild => ({
  ...LEER,
  vorn,
  titel,
  sichtbar: 1,
});
const finde = (menue: MenueName, l: Lagebild, text: string) =>
  eintraege(menue, l).find((e) => e.text === text);
const links = (l: Lagebild) =>
  eintraege("ablage", l).flatMap((e) => e.link ?? []);

describe("Menü „Ablage“", () => {
  it("führt bei Quiz-Poker zur Live-Seite und zum Code", () => {
    expect(links(mit("quiz-poker"))).toEqual([
      "https://quiz-poker.matzee3007.workers.dev",
      "https://github.com/Matzee3007/quiz-poker",
    ]);
  });

  it("startet Quiz-Poker, Musik-Bingo öffnet nur die Live-Seite", () => {
    const texte = (l: Lagebild) => eintraege("ablage", l).map((e) => e.text);
    expect(texte(mit("quiz-poker")).slice(0, 3)).toEqual([
      "Starten",
      "In neuem Tab öffnen",
      "Code auf GitHub",
    ]);
    expect(finde("ablage", mit("quiz-poker"), "Starten")!.auf).toBe(
      "start-quiz-poker",
    );
    expect(texte(mit("musik-app"))[0]).toBe("Live ausprobieren");
  });

  it("startet beim Tages-Dashboard die Demo", () => {
    const texte = eintraege("ablage", mit("tages-dashboard")).map(
      (e) => e.text,
    );
    expect(texte.slice(0, 2)).toEqual(["Demo starten", "Code auf GitHub"]);
    expect(finde("ablage", mit("tages-dashboard"), "Demo starten")!.auf).toBe(
      "start-tages-dashboard",
    );
  });

  it("zeigt bei privaten Projekten und anderen Apps keinen Link", () => {
    expect(links(mit("karten-app"))).toEqual([]);
    expect(links(mit("kontakt"))).toEqual([]);
    expect(links(LEER)).toEqual([]);
  });

  it("öffnet nur, wenn Symbole ausgewählt sind", () => {
    expect(finde("ablage", LEER, "Auswahl öffnen")!.aus).toBe(true);
    expect(
      finde("ablage", { ...LEER, auswahl: 2 }, "Auswahl öffnen")!.aus,
    ).toBe(false);
  });
});

describe("Menü „Ansicht“", () => {
  it("wechselt nur bei Projekten den Reiter und hakt den offenen ab", () => {
    const l: Lagebild = { ...mit("quiz-poker"), reiter: "lernweg" };
    expect(finde("ansicht", l, "Lernweg")!.gewaehlt).toBe(true);
    expect(finde("ansicht", l, "Überblick")!.gewaehlt).toBe(false);
    expect(finde("ansicht", mit("kontakt"), "Lernweg")).toBeUndefined();
  });

  it("nennt beim maximierten Fenster den Weg zurück", () => {
    const l = { ...mit("ich"), maximiert: true };
    expect(finde("ansicht", l, "Fenster verkleinern")!.tu).toBe("maxi");
    expect(finde("ansicht", l, "Fenster maximieren")).toBeUndefined();
  });
});

it("graut ohne vorderes Fenster aus, was ein Fenster braucht", () => {
  expect(finde("ablage", LEER, "Fenster schließen")!.aus).toBe(true);
  expect(finde("ansicht", LEER, "Fenster maximieren")!.aus).toBe(true);
  expect(finde("ansicht", LEER, "Alle Fenster minimieren")!.aus).toBe(true);
  // Nach einem Klick auf den Desktop liegt keines vorn, minimieren geht trotzdem
  const l = { ...LEER, sichtbar: 2 };
  expect(finde("ansicht", l, "Alle Fenster minimieren")!.aus).toBe(false);
});

it("nennt im App-Menü das vordere Fenster", () => {
  const texte = eintraege("app", mit("bild", "stadt-b5.jpg")).map(
    (e) => e.text,
  );
  expect(texte).toEqual(["stadt-b5.jpg minimieren", "stadt-b5.jpg schließen"]);
});

it("hakt im Systemmenü den Hintergrund ab", () => {
  const l: Lagebild = { ...LEER, hintergrund: "hell" };
  const wahl = eintraege("sys", l).filter((e) => e.hintergrund);
  expect(wahl.map((e) => [e.text, e.gewaehlt])).toEqual([
    ["Bergkette", false],
    ["Hell", true],
    ["3D-Stadt", false],
  ]);
});

it("öffnet Mat-Bot über das Hilfe-Menü", () => {
  expect(eintraege("hilfe", LEER)).toContainEqual({
    text: "Mat-Bot fragen",
    tu: "matbot",
  });
});

describe("menueHtml", () => {
  it("macht aus Einträgen Knöpfe, Links und Auswahlpunkte", () => {
    const html = menueHtml([
      { text: "<b>", tu: "zu", kuerzel: "Esc", aus: true },
      { text: "Code", link: "https://example.org", gruppe: "" },
      { text: "Hell", hintergrund: "hell", gewaehlt: true, gruppe: "Farbe" },
    ]);
    expect(html).toContain("&lt;b&gt;");
    expect(html).toMatch(/<button[^>]*data-nr="0"[^>]*disabled/);
    expect(html).toMatch(/<a role="menuitem" href="https:\/\/example.org"/);
    expect(html).toMatch(/role="menuitemradio" aria-checked="true"/);
    expect(html).toContain("Farbe</p>");
  });
});
