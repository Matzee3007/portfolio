import { getPlatformProxy } from "wrangler";
import { EINBETTUNG } from "../../worker/antwort";

export type Vektor = {
  id: string;
  values: number[];
  metadata: { text: string; quelle: string };
};
type Bindungen = {
  AI: {
    run(
      modell: string,
      eingabe: { text: string[] },
    ): Promise<{ data: number[][] }>;
  };
  TEXTE: {
    upsert(vektoren: Vektor[]): Promise<unknown>;
    deleteByIds(ids: string[]): Promise<unknown>;
    query(
      vektor: number[],
      wahl: { topK: number; returnMetadata: "all" },
    ): Promise<{ matches: (Vektor & { score: number })[] }>;
  };
};

/** Verbindet mit Modellen und Index bei Cloudflare, mit der Anmeldung von Wrangler statt einem Schlüssel. */
export async function mitCloudflare(
  tu: (
    env: Bindungen,
    vektoren: (texte: string[]) => Promise<number[][]>,
  ) => Promise<void>,
): Promise<void> {
  const { env, dispose } = await getPlatformProxy<Bindungen>({ envFiles: [] });
  try {
    await tu(
      env,
      async (texte) => (await env.AI.run(EINBETTUNG, { text: texte })).data,
    );
  } finally {
    await dispose();
  }
}
