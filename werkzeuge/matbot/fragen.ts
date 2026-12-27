import type { Quelle } from "../../src/matbot/vertrag";
import { mitCloudflare } from "./cloudflare";

/** Fragen, wie Besucher sie stellen, und woran man die richtige Quelle erkennt. */
const FRAGEN: readonly [string, RegExp][] = [
  ["Was ist dein bestes Projekt?", /Überblick/],
  ["Womit arbeitest du?", /Über Matthias|KI-Werkstatt|README/],
  ["Was hast du zuletzt gelernt?", /Lernweg/],
  ["Wie erreiche ich dich?", /Kontakt/],
  ["Welche Projekte gibt es?", /Überblick/],
  ["Ist das Portfolio eine Insel?", /Portfolio/],
  ["Warum nutzt Quiz-Poker Durable Objects?", /Quiz-Poker: ADR 0001/],
  ["Wie viele Leute können Quiz-Poker spielen?", /Quiz-Poker/],
  ["Woher kommen die Songs beim Musik-Bingo?", /Musik-Bingo/],
  ["Kann man Musik-Bingo online spielen?", /Musik-Bingo/],
  ["Wer schreibt die Spielberichte im Dashboard?", /Tages-Dashboard/],
  ["Woher kommen die Bundesliga-Ergebnisse?", /Tages-Dashboard: ADR/],
];

/** Stellt alle Fragen und zeigt, ob die richtige Quelle unter den ersten sechs Treffern liegt. */
export default async function fragen(): Promise<void> {
  await mitCloudflare(async (env, vektoren) => {
    const werte = await vektoren(FRAGEN.map(([frage]) => frage));
    const treffer = await Promise.all(
      werte.map((v) => env.TEXTE.query(v, { topK: 6, returnMetadata: "all" })),
    );
    let gut = 0;
    FRAGEN.forEach(([frage, erwartet], i) => {
      const titel = treffer[i].matches.map(
        (m) =>
          `${m.score.toFixed(2)} ${(JSON.parse(m.metadata.quelle) as Quelle).titel}`,
      );
      const ok = titel.some((t) => erwartet.test(t));
      if (ok) gut++;
      console.log(
        `${ok ? "gut   " : "FEHLT "} ${frage}\n       ${titel.join(" | ")}`,
      );
    });
    console.log(`${gut} von ${FRAGEN.length}`);
  });
}
