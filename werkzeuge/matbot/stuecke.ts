import { createHash } from "node:crypto";
import { LERNWEGE } from "../../src/desktop/lernwege";
import { KONTAKT } from "../../src/kontakt";
import type { Quelle } from "../../src/matbot/vertrag";
import { PROFIL } from "../../src/profil";
import { type Projekt, projekte, vorzeigeprojekte } from "../../src/projekte";

/* Zerlegt die öffentlichen Texte in Stücke, die Mat-Bot einzeln finden und als Quelle nennen kann (ADR 0014). */

/** Ein Textstück mit seiner Quelle. Der Text beginnt mit dem Titel, damit die Suche den Zusammenhang kennt. */
export type Stueck = { id: string; text: string; quelle: Quelle };
export type Datei = { repo: string; pfad: string; text: string };

/** Kürzere Abschnitte sagen allein zu wenig aus und kommen zum nächsten. */
const KURZ = 200;

/** Schneidet an der letzten Zeile, sonst am letzten Wort, sonst hart. */
function schneide(text: string, max: number): string[] {
  const teile: string[] = [];
  let rest = text.trim();
  while (rest.length > max) {
    const zeile = rest.lastIndexOf("\n", max);
    const wort = rest.lastIndexOf(" ", max);
    const ende = zeile > KURZ ? zeile : wort > KURZ ? wort : max;
    teile.push(rest.slice(0, ende).trim());
    rest = rest.slice(ende).trim();
  }
  return rest ? [...teile, rest] : teile;
}

const FRONTMATTER = /^---\n[\s\S]*?\n---\n/;

/** Zerlegt Markdown an den Überschriften in Stücke von höchstens `max` Zeichen. */
export function zerlege(text: string, max = 1200): string[] {
  const abschnitte: string[] = [];
  for (const roh of text.replace(FRONTMATTER, "").split(/\n(?=## )/)) {
    const abschnitt = roh.trim();
    const vorher = abschnitte.at(-1);
    if (vorher !== undefined && vorher.length < KURZ)
      abschnitte[abschnitte.length - 1] = `${vorher}\n\n${abschnitt}`.trim();
    else abschnitte.push(abschnitt);
  }
  return abschnitte.flatMap((a) => schneide(a, max));
}

/** Überholte ADRs beschreiben, was es nicht mehr gibt. Sie kommen nicht in den Index. */
export const giltNoch = (adr: string): boolean =>
  /^status:\s*akzeptiert/m.test(adr.match(FRONTMATTER)?.[0] ?? "");

/** Zerlegt einen Text. Jedes Stück beginnt mit Titel und `vorspann`. */
function stuecke(quelle: Quelle, text: string, vorspann = ""): Stueck[] {
  return zerlege(text).map((teil) => {
    const ganz = `${quelle.titel}\n${vorspann}${teil}`;
    const id = createHash("sha256")
      .update(JSON.stringify(quelle) + ganz)
      .digest("hex")
      .slice(0, 32);
    return { id, text: ganz, quelle };
  });
}

/** Lernweg und ADRs erzählen von früher. Ohne diese Zeile hielte das Modell alte Stände für heutige. */
const rueckblick = (datum: string, p?: Projekt): string =>
  `(Stand vom ${datum}.${p ? ` Heute gilt: ${p.name}: ${p.kurzinfo}` : ""})\n`;

function projektText(p: Projekt): string {
  return [
    `${p.name} (${p.inArbeit ? "in Arbeit" : "fertig"}): ${p.kurzinfo}`,
    p.problemUndLoesung,
    `Technik: ${p.stack.join(", ")}.`,
    `Was Matthias dabei gelernt hat: ${p.gelernt}`,
    `Code: ${p.repo ?? p.codeHinweis}. Ausprobieren: ${[p.live, p.liveHinweis].filter(Boolean).join(", ")}.`,
    p.funFact ?? "",
  ].join("\n");
}

/** Alles, was auf der Seite selbst steht. */
export function seitenStuecke(): Stueck[] {
  const namen = (inArbeit: boolean) =>
    projekte
      .filter((p) => p.inArbeit === inArbeit)
      .map((p) => `${p.name}: ${p.kurzinfo}`)
      .join("\n");
  return [
    ...stuecke(
      { art: "app", titel: "Überblick über alle Projekte", app: "projekte" },
      `Die besten Projekte zum Ansehen: ${vorzeigeprojekte(projekte)
        .map((p) => p.name)
        .join(
          ", ",
        )}.\n\nFertig:\n${namen(false)}\n\nIn Arbeit:\n${namen(true)}`,
    ),
    ...stuecke(
      { art: "app", titel: "Über Matthias", app: "ich" },
      [PROFIL.name, PROFIL.rolle, PROFIL.leitsatz, PROFIL.ueberMich]
        .filter(Boolean)
        .join("\n"),
    ),
    ...stuecke(
      { art: "app", titel: "Kontakt", app: "kontakt" },
      `So erreichst du Matthias: per E-Mail an ${KONTAKT.email}. Sein Code liegt auf GitHub: ${KONTAKT.github}`,
    ),
    ...projekte.flatMap((p) => [
      ...stuecke({ art: "app", titel: p.name, app: p.id }, projektText(p)),
      ...LERNWEGE[p.id].stationen.flatMap((s) =>
        stuecke(
          {
            art: "app",
            titel: `${p.name}: Lernweg`,
            app: p.id,
            reiter: "lernweg",
          },
          `${s.titel}\n${s.text}${s.gelernt ? `\nGelernt: ${s.gelernt}` : ""}`,
          rueckblick(s.datum, p),
        ),
      ),
    ]),
  ];
}

/** ADRs, die ohne ihren Zusammenhang missverständlich wären. Im Repo bleiben sie öffentlich. */
const AUSGESCHLOSSEN = [
  /0009-spotify-regeln-bewusst-privat/,
  /ADR 0009 der `?musik-app/,
];
const ausgeschlossen = (text: string) =>
  AUSGESCHLOSSEN.some((muster) => muster.test(text));

const istAdr = (pfad: string) => /^docs\/adr\/[^/]+\.md$/.test(pfad);

/** READMEs und gültige ADRs aus den Repos. */
export function repoStuecke(dateien: readonly Datei[]): Stueck[] {
  return dateien
    .filter((d) => !istAdr(d.pfad) || giltNoch(d.text))
    .filter((d) => !ausgeschlossen(d.pfad))
    .flatMap(({ repo, pfad, text }) => {
      const projekt = projekte.find((p) => p.id === repo);
      const titel = istAdr(pfad)
        ? (text.match(/^titel:\s*"?(.+?)"?\s*$/m)?.[1] ?? pfad)
        : "README";
      const url = `${KONTAKT.github}/${repo}/blob/main/${pfad}`;
      const datum = text.match(/^erstellt:\s*(\S+)/m)?.[1];
      return stuecke(
        { art: "link", titel: `${projekt?.name ?? repo}: ${titel}`, url },
        text,
        datum && rueckblick(datum, projekt),
      ).filter((s) => !ausgeschlossen(s.text));
    });
}

/** Holt README und ADRs eines Repos ohne Anmeldung. Was nicht öffentlich ist, lässt den Lauf abbrechen. */
export async function holeRepo(
  repo: string,
  hole: typeof fetch,
): Promise<Datei[]> {
  const besitzer = new URL(KONTAKT.github).pathname.slice(1);
  const lade = async (url: string) => {
    const antwort = await hole(url, { signal: AbortSignal.timeout(10_000) });
    if (!antwort.ok) throw new Error(`${antwort.status} bei ${url}`);
    return antwort;
  };
  const liste = await lade(
    `https://api.github.com/repos/${besitzer}/${repo}/git/trees/main?recursive=1`,
  );
  const { tree } = (await liste.json()) as { tree: { path: string }[] };
  return Promise.all(
    tree
      .map((t) => t.path)
      .filter((pfad) => pfad === "README.md" || istAdr(pfad))
      .map(async (pfad) => {
        const url = `https://raw.githubusercontent.com/${besitzer}/${repo}/main/${pfad}`;
        return { repo, pfad, text: await (await lade(url)).text() };
      }),
  );
}
