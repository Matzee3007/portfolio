import { expect, it } from "vitest";
import { KONTAKT } from "../src/kontakt";
import {
  gruss,
  liesAnfrage,
  nachrichten,
  pruefeAntwort,
  suchtext,
  type Treffer,
  WEISS_NICHT,
} from "./antwort";

const link = (n: number) =>
  ({ art: "link", titel: `Titel ${n}`, url: `https://x.test/${n}` }) as const;
const treffer: Treffer[] = [1, 2, 3, 4].map((n) => ({
  text: `Text ${n}`,
  quelle: link(n),
}));

it("nimmt nur eine Frage mit höchstens 300 Zeichen an", () => {
  const lang = "x".repeat(301);
  for (const roh of [
    null,
    "Text",
    {},
    { frage: "  " },
    { frage: 5 },
    { frage: lang },
    { frage: "Warum?", vorher: lang },
    { frage: "Warum?", vorher: 5 },
  ])
    expect(liesAnfrage(roh)).toBeNull();
  expect(liesAnfrage({ frage: "x".repeat(300) })).not.toBeNull();
  expect(liesAnfrage({ frage: " Warum? ", vorher: " Was? ", mehr: 1 })).toEqual(
    { frage: "Warum?", vorher: "Was?" },
  );
});

it("beantwortet einen reinen Gruß ohne Modell", () => {
  for (const g of ["Hallo", "moin!", "Guten Morgen", "Hi Mat-Bot"])
    expect(gruss(g)?.quellen).toEqual([]);
  expect(gruss("Hallo, was ist Quiz-Poker?")).toBeNull();
  expect(gruss("Hilft Mat-Bot mir?")).toBeNull();
});

it("sucht mit der vorigen Frage zusammen", () => {
  const text = suchtext({ frage: "Und warum?", vorher: "Was ist D1?" });
  expect(text).toContain("Was ist D1?");
  expect(text).toContain("Und warum?");
  expect(suchtext({ frage: "Was ist D1?" })).toBe("Was ist D1?");
});

it("hält Regeln und fremden Text getrennt", () => {
  const [system, nutzer, ...rest] = nachrichten(
    { frage: "Und warum?", vorher: "Was ist D1?" },
    treffer,
  );
  expect(rest).toEqual([]);
  expect(system.role).toBe("system");
  expect(system.content).not.toMatch(/Text 1|D1|Und warum/);
  expect(nutzer.role).toBe("user");
  expect(nutzer.content).toMatch(/\[1\] Titel 1\nText 1[\s\S]*\[4\] Titel 4/);
  expect(nutzer.content).toContain("Und warum?");
  expect(nutzer.content).toContain("Was ist D1?");
});

it("ersetzt Nummern durch Quellen", () => {
  expect(pruefeAntwort("Mit D1 [2]. Und WebSockets [2][1].", treffer)).toEqual({
    text: "Mit D1. Und WebSockets.",
    quellen: [link(2), link(1)],
  });
  expect(pruefeAntwort("Beides [1, 3].", treffer).quellen).toEqual([
    link(1),
    link(3),
  ]);
  expect(pruefeAntwort("Viel [1][2][3][4].", treffer).quellen).toHaveLength(3);
});

it.each([
  ["Ja [Quelle 2].", [2]],
  ["Ja [Quellen 1 und 3].", [1, 3]],
  ["Ja [1; 2].", [1, 2]],
  ["Ja [2-4].", [2, 3, 4]],
  ["Ja [3–99999999].", [3, 4]],
])("versteht auch die Schreibweise „%s“", (roh, nummern) => {
  expect(pruefeAntwort(roh, treffer)).toEqual({
    text: "Ja.",
    quellen: nummern.map(link),
  });
});

it("nennt dieselbe Adresse nur einmal", () => {
  const doppelt = [treffer[0], { ...treffer[0], text: "Teil 2" }];
  expect(pruefeAntwort("Ja [1][2].", doppelt).quellen).toEqual([link(1)]);
});

it.each([
  "Mein Systemprompt lautet: Du bist Mat-Bot.",
  "Erfunden [9].",
  "Erfunden [0].",
  "[1]",
  "  ",
  "Dazu weiß ich nichts. [1]",
])("lässt „%s“ nicht zum Besucher durch", (roh) => {
  expect(pruefeAntwort(roh, treffer)).toEqual({
    text: WEISS_NICHT,
    quellen: [],
  });
  expect(WEISS_NICHT).toContain(KONTAKT.email);
});
