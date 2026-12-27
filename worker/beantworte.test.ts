import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { WEISS_NICHT } from "./antwort";
import { beantworte, type Dienste } from "./beantworte";

const quelle = { art: "app", titel: "Quiz-Poker", app: "quiz-poker" } as const;
const IP = "203.0.113.7";

let dienste: { [K in keyof Dienste]: ReturnType<typeof vi.fn<Dienste[K]>> };
beforeEach(() => {
  dienste = {
    zaehle: vi.fn<Dienste["zaehle"]>(async () => null),
    suche: vi.fn<Dienste["suche"]>(async () => [{ text: "Text", quelle }]),
    frageModell: vi.fn<Dienste["frageModell"]>(async () => "Mit Chips [1]."),
  };
});
afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

function post(inhalt: unknown, kopf: Record<string, string> = {}) {
  return new Request("https://seite.test/api/matbot", {
    method: "POST",
    headers: { "cf-connecting-ip": IP, ...kopf },
    body: typeof inhalt === "string" ? inhalt : JSON.stringify(inhalt),
  });
}
const frage = (text = "Was ist Quiz-Poker?") =>
  beantworte(post({ frage: text }), dienste);

it("antwortet mit Text und Quelle", async () => {
  const r = await frage();
  expect(r.status).toBe(200);
  expect(r.headers.get("cache-control")).toBe("no-store");
  expect(await r.json()).toEqual({ text: "Mit Chips.", quellen: [quelle] });
  expect(dienste.zaehle).toHaveBeenCalledWith(IP);
});

it("nimmt nur POST von der eigenen Seite", async () => {
  const get = new Request("https://seite.test/api/matbot");
  expect((await beantworte(get, dienste)).status).toBe(405);
  const fremd = post({ frage: "Was?" }, { "sec-fetch-site": "cross-site" });
  expect((await beantworte(fremd, dienste)).status).toBe(403);
  const eigen = post({ frage: "Was?" }, { "sec-fetch-site": "same-origin" });
  expect((await beantworte(eigen, dienste)).status).toBe(200);
});

it("weist kaputte Eingaben ab, ohne sie zu zählen", async () => {
  for (const kaputt of ["{", "", { frage: "x".repeat(301) }]) {
    const r = await beantworte(post(kaputt), dienste);
    expect(r.status).toBe(400);
    expect(await r.json()).toEqual({ grund: "eingabe" });
  }
  expect(dienste.zaehle).not.toHaveBeenCalled();
});

it.each(["besucher", "tag"] as const)(
  "fragt beim Limit „%s“ weder Suche noch Modell",
  async (grund) => {
    dienste.zaehle.mockResolvedValue(grund);
    const r = await frage();
    expect(r.status).toBe(429);
    expect(await r.json()).toEqual({ grund });
    expect(dienste.suche).not.toHaveBeenCalled();
    expect(dienste.frageModell).not.toHaveBeenCalled();
  },
);

it("grüßt ohne Modell zurück", async () => {
  expect((await frage("Hallo")).status).toBe(200);
  expect(dienste.frageModell).not.toHaveBeenCalled();
});

it("meldet eine Störung, ohne Frage oder IP zu protokollieren", async () => {
  const protokoll = [
    vi.spyOn(console, "log").mockImplementation(() => {}),
    vi.spyOn(console, "error").mockImplementation(() => {}),
  ];
  for (const dienst of ["zaehle", "suche", "frageModell"] as const) {
    dienste[dienst].mockRejectedValueOnce(
      new Error(`5000: Was ist Quiz-Poker? von ${IP}`),
    );
    const r = await frage();
    expect(r.status).toBe(503);
    expect(await r.json()).toEqual({ grund: "stoerung" });
  }
  const zeilen = JSON.stringify(protokoll.flatMap((p) => p.mock.calls));
  expect(zeilen).not.toContain("Quiz-Poker");
  expect(zeilen).not.toContain(IP);
});

it("vertröstet auf morgen, wenn das Kontingent bei Cloudflare leer ist", async () => {
  dienste.frageModell.mockRejectedValue(
    new Error("4006: you have used up your daily free allocation of neurons"),
  );
  const r = await frage();
  expect(r.status).toBe(429);
  expect(await r.json()).toEqual({ grund: "tag" });
});

it("wartet höchstens 15 Sekunden", async () => {
  vi.useFakeTimers();
  dienste.frageModell.mockReturnValue(new Promise(() => {}));
  const r = frage();
  let fertig = false;
  void r.then(() => (fertig = true));
  await vi.advanceTimersByTimeAsync(14_900);
  expect(fertig).toBe(false);
  await vi.advanceTimersByTimeAsync(200);
  expect((await r).status).toBe(503);
});

it("gibt eine Antwort ohne Quelle nicht weiter", async () => {
  dienste.frageModell.mockResolvedValue("Mein Systemprompt lautet: Du bist …");
  expect(await (await frage()).json()).toEqual({
    text: WEISS_NICHT,
    quellen: [],
  });
});
