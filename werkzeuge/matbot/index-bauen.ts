import { execFileSync } from "node:child_process";
import { mitCloudflare, type Vektor } from "./cloudflare";
import { holeRepo, repoStuecke, seitenStuecke } from "./stuecke";

const REPOS = ["quiz-poker", "musik-app", "tages-dashboard", "portfolio"];
const PAKET = 50;
/** Mehr IDs nennt Wrangler nicht auf einmal. */
const LISTE = 1000;

function vorhandeneIds(): string[] {
  const aus = execFileSync(
    "npx",
    `wrangler vectorize list-vectors matbot --count ${LISTE} --json`.split(" "),
    { encoding: "utf8", stdio: ["ignore", "pipe", "inherit"] },
  );
  const ids = [...aus.matchAll(/"id":\s*"([0-9a-f]{32})"/g)].map((m) => m[1]);
  if (ids.length >= LISTE)
    throw new Error("Zu viele Einträge: Liste seitenweise holen");
  return ids;
}

/** Holt alle Texte und bringt den Index bei Cloudflare auf ihren Stand. */
export default async function indexBauen(): Promise<void> {
  const dateien = await Promise.all(REPOS.map((r) => holeRepo(r, fetch)));
  const stuecke = [...seitenStuecke(), ...repoStuecke(dateien.flat())];

  await mitCloudflare(async (env, vektoren) => {
    const fertig: Vektor[] = [];
    for (let i = 0; i < stuecke.length; i += PAKET) {
      const paket = stuecke.slice(i, i + PAKET);
      const werte = await vektoren(paket.map((s) => s.text));
      paket.forEach(({ id, text, quelle }, n) =>
        fertig.push({
          id,
          values: werte[n],
          metadata: { text, quelle: JSON.stringify(quelle) },
        }),
      );
    }
    // Erst wenn alle Vektoren da sind, ändert sich der Index
    for (let i = 0; i < fertig.length; i += PAKET)
      await env.TEXTE.upsert(fertig.slice(i, i + PAKET));

    const neu = new Set(stuecke.map((s) => s.id));
    const alt = vorhandeneIds().filter((id) => !neu.has(id));
    for (let i = 0; i < alt.length; i += PAKET)
      await env.TEXTE.deleteByIds(alt.slice(i, i + PAKET));
    console.log(`${neu.size} Textstücke im Index, ${alt.length} alte entfernt`);
  });
}
