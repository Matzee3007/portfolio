import { expect, it } from "vitest";
import { LERNWEGE } from "../../src/desktop/lernwege";
import { KONTAKT } from "../../src/kontakt";
import { PROFIL } from "../../src/profil";
import { projekte, vorzeigeprojekte } from "../../src/projekte";
import {
  giltNoch,
  holeRepo,
  repoStuecke,
  seitenStuecke,
  zerlege,
} from "./stuecke";

const ohneLuecken = (s: string) => s.replace(/\s+/g, "");
const satz = "Ein Satz mit genau so vielen Wörtern wie nötig. ";

it("trennt an Überschriften und lässt das Frontmatter weg", () => {
  const text = `---\ntitel: x\n---\n\n# Titel\n\n${satz.repeat(6)}\n\n## Kontext\n\n${satz.repeat(6)}\n\n## Entscheidung\n\nKurz.`;
  const teile = zerlege(text);
  expect(teile).toHaveLength(3);
  expect(teile[0]).toMatch(/^# Titel/);
  expect(teile[1]).toMatch(/^## Kontext/);
  expect(teile[2]).toBe("## Entscheidung\n\nKurz.");
});

it("hängt kurze Abschnitte an den nächsten", () => {
  expect(zerlege("# Titel\n\n## Kontext\n\nKurz.")).toEqual([
    "# Titel\n\n## Kontext\n\nKurz.",
  ]);
});

it("hält die Höchstlänge ein und verliert keinen Text", () => {
  for (const text of [
    satz.repeat(100),
    `${satz}\n`.repeat(100),
    "x".repeat(5000),
  ]) {
    const teile = zerlege(text);
    for (const t of teile) expect(t.length).toBeLessThanOrEqual(1200);
    expect(ohneLuecken(teile.join(""))).toBe(ohneLuecken(text));
  }
  expect(zerlege("  \n")).toEqual([]);
});

it.each([
  ["akzeptiert", true],
  ["ersetzt", false],
  ["ersetzt durch ADR 0007", false],
  ["abgelöst durch ADR 0015", false],
  ["veraltet", false],
])("ADR mit Status „%s“ gilt noch: %s", (status, gilt) => {
  expect(giltNoch(`---\ntitel: x\nstatus: ${status}\n---\n# x`)).toBe(gilt);
});

it("nennt im Überblick alle Projekte in einem Stück, getrennt nach Stand", () => {
  const ueberblick = seitenStuecke().filter((s) =>
    s.text.startsWith("Überblick"),
  );
  expect(ueberblick).toHaveLength(1);
  const [fertig, arbeit] = ueberblick[0].text.split("In Arbeit:");
  for (const p of projekte)
    expect(p.inArbeit ? arbeit : fertig).toContain(p.name);
});

it("nennt im Überblick zuerst die Vorzeigeprojekte", () => {
  const { text } = seitenStuecke().find((s) => s.text.startsWith("Überblick"))!;
  const zeile = text.split("\n").find((z) => z.includes("besten Projekte"))!;
  for (const p of vorzeigeprojekte(projekte)) expect(zeile).toContain(p.name);
});

it("sagt bei Rückblicken, von wann sie sind und was heute gilt", () => {
  const heute = projekte.find((p) => p.id === "portfolio")!.kurzinfo;
  const station = seitenStuecke().find((s) =>
    s.text.includes("dann eine Insel"),
  )!;
  expect(station.text).toContain("Stand vom 1. Dez. 2026");
  expect(station.text).toContain(heute);
  const text = "---\nstatus: akzeptiert\nerstellt: 2026-12-01\n---\n\nInsel";
  const [adr] = repoStuecke([
    { repo: "portfolio", pfad: "docs/adr/0001-stack.md", text },
  ]);
  expect(adr.text).toContain("Stand vom 2026-12-01");
  expect(adr.text).toContain(heute);
});

it("kennt Person und Kontakt", () => {
  const texte = seitenStuecke().map((s) => s.text);
  const person = texte.find((t) => t.includes(PROFIL.leitsatz))!;
  expect(person).toContain(PROFIL.name);
  expect(person).toContain(PROFIL.rolle);
  const kontakt = texte.find((t) => t.includes(KONTAKT.email))!;
  expect(kontakt).toContain(KONTAKT.github);
});

it("enthält jede Station der Lernwege mit Verweis darauf", () => {
  const alle = seitenStuecke();
  for (const p of projekte)
    for (const s of LERNWEGE[p.id].stationen) {
      const treffer = alle.find((x) => x.text.includes(s.text));
      expect(treffer?.quelle).toMatchObject({
        art: "app",
        app: p.id,
        reiter: "lernweg",
      });
    }
});

it("verweist bei Repo-Texten auf die Datei bei GitHub", () => {
  const adr = `---\ntitel: "ADR 0002: Sammlung mit D1"\nstatus: akzeptiert\n---\n\n## Kontext\n\n${satz.repeat(40)}`;
  const dateien = [
    { repo: "quiz-poker", pfad: "docs/adr/0002-sammlung.md", text: adr },
    { repo: "quiz-poker", pfad: "README.md", text: "# Quiz-Poker\n\nText" },
  ];
  const stuecke = repoStuecke(dateien);
  expect(stuecke[0].quelle).toEqual({
    art: "link",
    titel: "Quiz-Poker: ADR 0002: Sammlung mit D1",
    url: "https://github.com/Matzee3007/quiz-poker/blob/main/docs/adr/0002-sammlung.md",
  });
  expect(stuecke.at(-1)!.quelle.titel).toBe("Quiz-Poker: README");
  for (const s of stuecke) expect(s.text.startsWith(s.quelle.titel)).toBe(true);

  const ids = stuecke.map((s) => s.id);
  expect(new Set(ids).size).toBe(ids.length);
  for (const id of ids) expect(id.length).toBeLessThanOrEqual(64);
  expect(repoStuecke(dateien).map((s) => s.id)).toEqual(ids);
});

it("nimmt überholte ADRs nicht auf", () => {
  const text = "---\nstatus: ersetzt durch ADR 0007\n---\n\nInsel";
  expect(
    repoStuecke([{ repo: "portfolio", pfad: "docs/adr/0006-inseln.md", text }]),
  ).toEqual([]);
});

it("lässt ausgeschlossene ADRs weg, auch Stücke, die auf sie verweisen", () => {
  const kopf = "---\nstatus: akzeptiert\n---\n\n";
  const adr = (pfad: string, text: string) => ({
    repo: "musik-app",
    pfad: `docs/adr/${pfad}.md`,
    text: kopf + text,
  });
  const texte = repoStuecke([
    adr("0009-spotify-regeln-bewusst-privat", "Geheimnis"),
    adr(
      "0008-online-modus",
      `## Kontext\n\n${satz.repeat(6)}\n\n## Folgen\n\nSiehe [[0009-spotify-regeln-bewusst-privat|ADR 0009]].`,
    ),
  ]).map((s) => s.text);
  expect(texte).toHaveLength(1);
  expect(texte[0]).toContain("## Kontext");
  const text = `${kopf}Das widerspricht ADR 0009 der \`musik-app\`.`;
  expect(
    repoStuecke([{ repo: "portfolio", pfad: "docs/adr/0012-x.md", text }]),
  ).toEqual([]);
});

/** Ersatz für GitHub: Dateiliste und Inhalte, ohne Netz. */
function github(pfade: string[], fehlt?: string) {
  const anfragen: Request[] = [];
  const hole: typeof fetch = async (ziel, init) => {
    const r = new Request(ziel as string, init);
    anfragen.push(r);
    if (new URL(r.url).host === "api.github.com")
      return Response.json({ tree: pfade.map((path) => ({ path })) });
    return fehlt && r.url.endsWith(fehlt)
      ? new Response("404: Not Found", { status: 404 })
      : new Response(`Inhalt von ${r.url}`);
  };
  return { hole, anfragen };
}

it("holt nur README und ADRs, und das ohne Anmeldung", async () => {
  const { hole, anfragen } = github([
    "README.md",
    "docs/adr/0001-stack.md",
    "docs/adr/bild.png",
    "docs/journal/Tag 1.md",
    "src/README.md",
  ]);
  const dateien = await holeRepo("quiz-poker", hole);
  expect(dateien.map((d) => d.pfad)).toEqual([
    "README.md",
    "docs/adr/0001-stack.md",
  ]);
  for (const r of anfragen) expect(r.headers.has("authorization")).toBe(false);
});

it("bricht ab, wenn eine Datei nicht öffentlich abrufbar ist", async () => {
  const { hole } = github(["README.md", "docs/adr/0001-stack.md"], "stack.md");
  await expect(holeRepo("quiz-poker", hole)).rejects.toThrow("0001-stack.md");
});
