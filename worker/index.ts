import { DurableObject } from "cloudflare:workers";
import { EINBETTUNG, MODELL, type Nachricht, type Treffer } from "./antwort";
import { beantworte, type Dienste } from "./beantworte";
import { anschluss, type Stand, zaehle } from "./limit";

const TREFFER = 6;
const ANTWORT_TOKEN = 400;

type Env = {
  AI: {
    run(
      modell: typeof EINBETTUNG,
      eingabe: { text: string[] },
    ): Promise<{ data: number[][] }>;
    run(
      modell: typeof MODELL,
      eingabe: {
        messages: Nachricht[];
        max_completion_tokens: number;
        chat_template_kwargs: { enable_thinking: boolean };
      },
    ): Promise<{ choices: { message: { content: string | null } }[] }>;
  };
  TEXTE: {
    query(
      vektor: number[],
      wahl: { topK: number; returnMetadata: "all" },
    ): Promise<{ matches: { metadata: { text: string; quelle: string } }[] }>;
  };
  ZAEHLER: { getByName(name: string): Pick<Zaehler, "frage"> };
  /** Nur beim Entwickeln gesetzt: Dann antwortet ein lokales Modell über Ollama. */
  OLLAMA_MODELL?: string;
};

async function pruefsumme(text: string): Promise<string> {
  const bytes = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(text),
  );
  return Array.from(new Uint8Array(bytes), (b) =>
    b.toString(16).padStart(2, "0"),
  ).join("");
}

/** Zählt die Fragen des Tages an einer einzigen Stelle, damit gleichzeitige Anfragen das Limit nicht umgehen. */
export class Zaehler extends DurableObject {
  /** Ein Zufallswert je Tag. Ohne ihn ließe sich aus der Prüfsumme durch Probieren die IP-Adresse finden. */
  private async salz(tag: string): Promise<string> {
    const alt = await this.ctx.storage.get<{ tag: string; wert: string }>(
      "salz",
    );
    if (alt?.tag === tag) return alt.wert;
    const wert = crypto.randomUUID();
    await this.ctx.storage.put("salz", { tag, wert });
    await this.ctx.storage.setAlarm(Date.parse(tag) + 24 * 60 * 60 * 1000);
    return wert;
  }

  async frage(ip: string): Promise<"besucher" | "tag" | null> {
    const tag = new Date().toISOString().slice(0, 10);
    const besucher = await pruefsumme((await this.salz(tag)) + anschluss(ip));
    // Zwischen Lesen und Schreiben darf nichts anderes warten, sonst zählen zwei Anfragen vom selben Stand aus
    const stand = await this.ctx.storage.get<Stand>("stand");
    const neu = zaehle(
      stand ?? { tag, gesamt: 0, besucher: {} },
      besucher,
      tag,
    );
    if (!neu.grund) await this.ctx.storage.put("stand", neu.stand);
    return neu.grund;
  }

  async alarm(): Promise<void> {
    await this.ctx.storage.deleteAll();
  }
}

async function frageOllama(
  model: string,
  messages: Nachricht[],
): Promise<string> {
  const r = await fetch("http://localhost:11434/api/chat", {
    method: "POST",
    body: JSON.stringify({ model, messages, stream: false, think: false }),
  });
  const { message } = (await r.json()) as { message: { content: string } };
  return message.content;
}

function dienste(env: Env): Dienste {
  return {
    zaehle: (ip) => env.ZAEHLER.getByName("alle").frage(ip),
    async suche(text): Promise<Treffer[]> {
      const { data } = await env.AI.run(EINBETTUNG, { text: [text] });
      const { matches } = await env.TEXTE.query(data[0], {
        topK: TREFFER,
        returnMetadata: "all",
      });
      return matches.map(({ metadata }) => ({
        text: metadata.text,
        quelle: JSON.parse(metadata.quelle),
      }));
    },
    async frageModell(messages) {
      if (env.OLLAMA_MODELL) return frageOllama(env.OLLAMA_MODELL, messages);
      const { choices } = await env.AI.run(MODELL, {
        messages,
        max_completion_tokens: ANTWORT_TOKEN,
        chat_template_kwargs: { enable_thinking: false },
      });
      return choices[0].message.content ?? "";
    },
  };
}

export default {
  fetch(request: Request, env: Env): Promise<Response> | Response {
    return new URL(request.url).pathname === "/api/matbot"
      ? beantworte(request, dienste(env))
      : new Response(null, { status: 404 });
  },
};
