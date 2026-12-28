import { KONTAKT } from "../kontakt";
import type { Anfrage, Antwort, Grund, Quelle } from "../matbot/vertrag";
import { ruhig } from "./bewegung";
import { KNOPF, symbol } from "./symbole";

/* Mat-Bot: der Roboter unten rechts und sein Chat. Die Antworten kommen vom Worker (ADR 0014). Fremder Text steht nur
   über `textContent` auf der Seite, nie als HTML. */

const GRUSS =
  "Hallo, ich bin Mat-Bot. Frag mich etwas über Matthias, seine Projekte oder wie er arbeitet.";
export const HINWEIS =
  "KI-Antworten können Fehler enthalten. Deine Fragen gehen zur Beantwortung an ein KI-Modell bei Cloudflare und werden nicht gespeichert.";
export const VORSCHLAEGE: readonly string[] = [
  "Was ist dein bestes Projekt?",
  "Womit arbeitest du?",
  "Was hast du zuletzt gelernt?",
  "Wie erreiche ich dich?",
];

const FEHLER: Record<Grund, string> = {
  eingabe:
    "Damit kann ich nichts anfangen. Stell mir bitte eine Frage mit höchstens 300 Zeichen.",
  besucher:
    "Für heute hast du alle Fragen gestellt, die ich dir beantworten kann. Ab morgen geht es weiter.",
  tag: "Heute haben mich schon so viele Leute gefragt, dass mein Kontingent leer ist. Ab morgen antworte ich wieder.",
  stoerung: `Ich komme gerade nicht an mein Gedächtnis. Versuch es gleich noch einmal oder schreib an ${KONTAKT.email}`,
};
export const fehlerText = (grund: Grund): string => FEHLER[grund];

/** Teilt einen Text so, dass die eigene E-Mail-Adresse ein Link werden kann. Andere Adressen bleiben Text, denn das
    Modell könnte sie erfunden haben. */
export function mitAdresse(text: string): { text: string; href?: string }[] {
  return text
    .split(KONTAKT.email)
    .flatMap((teil, i) => [
      ...(i ? [{ text: KONTAKT.email, href: `mailto:${KONTAKT.email}` }] : []),
      ...(teil ? [{ text: teil }] : []),
    ]);
}

/** Der Worker gibt nach 15 Sekunden auf, dazu kommt der Weg hin und zurück. */
const FRIST = 20_000;
/** So lange steht jedes Wort allein, bevor das nächste kommt. */
const WORT_MS = 38;

// Der Verlauf braucht je Zeichnung eine eigene Kennung: Ist eine davon ausgeblendet, fehlte er sonst auch der anderen
const verlauf = (id: string) =>
  `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#fff"/><stop offset="1" stop-color="#dde6e9"/></linearGradient></defs>`;
const kopf = (id: string) =>
  `<path d="M40 14V8" stroke="#8ea1a8" stroke-width="2.4" stroke-linecap="round"/><circle class="licht" cx="40" cy="6" r="3.2" fill="#2b9db0"/><rect x="9.5" y="25" width="7" height="13" rx="3.5" fill="#0f6473"/><rect x="63.5" y="25" width="7" height="13" rx="3.5" fill="#0f6473"/><rect x="13.5" y="13" width="53" height="37" rx="16" fill="url(#${id})" stroke="#b4c4ca"/><rect x="20" y="19.5" width="40" height="24" rx="11" fill="#12343c"/><g class="blick" fill="#a6e6ed"><rect class="auge" x="28.5" y="25.5" width="5.6" height="8.4" rx="2.8"/><rect class="auge" x="45.9" y="25.5" width="5.6" height="8.4" rx="2.8"/><path d="M36.6 36q3.4 2.6 6.8 0" fill="none" stroke="#a6e6ed" stroke-width="1.8" stroke-linecap="round"/></g>`;
const arm = (x: number) =>
  `<rect x="${x}" y="52" width="7.5" height="17" rx="3.75" fill="url(#robo-huelle)" stroke="#b4c4ca"/>`;
// Verschachtelte Gruppen, damit sich die Bewegungen addieren: .heben (Überfahren) > .schweben > .kopf
const ROBOTER = `<svg viewBox="4 0 72 88" aria-hidden="true">${verlauf("robo-huelle")}<ellipse class="boden" cx="40" cy="85" rx="15" ry="2.4" fill="#0b2830" opacity=".17"/><g class="heben"><g class="schweben"><g class="figur"><g transform="rotate(12 18.5 54)">${arm(14.5)}</g><g transform="rotate(-12 61.5 54)"><g class="arm">${arm(58)}</g></g><rect x="34" y="47" width="12" height="8" fill="#8ea1a8"/><path d="M26 56q0-3 3-3h22q3 0 3 3v8q0 11-11 11h-6q-11 0-11-11z" fill="url(#robo-huelle)" stroke="#b4c4ca"/><rect x="34.5" y="60.5" width="11" height="3.4" rx="1.7" fill="#0f6473"/><g class="kopf">${kopf("robo-huelle")}</g></g></g></g></svg>`;
const PANEL = `<div class="chatkopf"><svg viewBox="4 0 72 56" aria-hidden="true">${verlauf("chat-huelle")}${kopf("chat-huelle")}</svg><div><b>Mat-Bot</b><span class="wer-ist-das">KI-Assistent</span></div><button type="button" data-tu="matbot-zu" aria-label="Chat schließen" title="Schließen">${KNOPF.zu}</button></div><div class="chatverlauf" tabindex="0" role="log" aria-live="off" aria-label="Gespräch"></div><div class="nur-vorlesen" aria-live="polite"></div><div class="chatfuss"><form><input autocomplete="off" enterkeyhint="send" maxlength="300" placeholder="Frag etwas über Matthias" aria-label="Deine Frage" aria-describedby="chat-hinweis"><button class="haupt" aria-label="Senden" title="Senden"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 16.5V4M4.5 9.5L10 4l5.5 5.5"/></svg></button></form><p id="chat-hinweis">${HINWEIS}</p></div>`;

async function frageWorker(anfrage: Anfrage): Promise<Antwort> {
  try {
    const r = await fetch("/api/matbot", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(anfrage),
      signal: AbortSignal.timeout(FRIST),
    });
    if (r.ok) return await r.json();
    const { grund } = (await r.json()) as { grund: Grund };
    return { text: FEHLER[grund] ?? FEHLER.stoerung, quellen: [] };
  } catch {
    return { text: FEHLER.stoerung, quellen: [] };
  }
}

function quelleKnopf(q: Quelle): HTMLElement {
  if (q.art === "link") {
    const a = document.createElement("a");
    a.href = q.url;
    a.target = "_blank";
    a.rel = "noopener";
    a.textContent = q.titel;
    return a;
  }
  // `data-auf` und `data-reiter` versteht der Desktop schon, siehe desktop.ts
  const b = document.createElement("button");
  b.type = "button";
  b.dataset.auf = q.app;
  if (q.reiter) b.dataset.reiter = q.reiter;
  b.innerHTML = symbol(q.app);
  b.append(q.titel);
  return b;
}

const blase = (von: "du" | "bot"): HTMLElement => {
  const el = document.createElement("div");
  el.className = `nachricht ${von}`;
  return el;
};

export type Chat = {
  offen(): boolean;
  /** Nur anzeigen oder verbergen. Den Verlauf des Browsers am Handy führt der Desktop. */
  zeige(an: boolean): void;
  fokussiere(): void;
  /** Winkt und lädt mit einer Sprechblase ein, einmal nach der Anmeldung. */
  begruesse(): void;
  /** Schließt den Chat und vergisst das Gespräch. */
  neu(): void;
};

/** Füllt Roboter und Chat aus index.html. */
export function matbotStarten(wurzel: HTMLElement, pc: () => boolean): Chat {
  const finde = <T extends HTMLElement>(auswahl: string) =>
    wurzel.querySelector<T>(auswahl)!;
  const robo = finde(".robo");
  const hallo = finde(".hallo");
  const panel = finde(".chatpanel");
  robo.innerHTML = ROBOTER;
  panel.innerHTML = PANEL;
  const verlaufEl = finde(".chatverlauf");
  const eingabe = finde<HTMLInputElement>(".chatfuss input");
  const senden = finde(".chatfuss button");
  const vorlesen = finde(".nur-vorlesen");

  let an = false;
  let denkt = false;
  let gefragt: string[] = [];
  /** Zählt die Gespräche. Kommt eine Antwort erst nach dem Abmelden, gehört sie zu keinem mehr. */
  let gespraech = 0;
  let halloUhr: ReturnType<typeof setTimeout> | undefined;

  /** Wo das letzte eigene Rollen endete. Steht der Chat woanders, hat der Besucher selbst gerollt. */
  let gerollt = 0;
  /** Rollt ans Ende, aber nie über die letzte Frage hinaus: Der Anfang der Antwort soll zu sehen bleiben. Wer selbst
      gerollt hat, bleibt mit `sanft` dort, wo er liest. */
  const nachUnten = (sanft = false) => {
    if (sanft && Math.abs(verlaufEl.scrollTop - gerollt) > 2) return;
    const letzte = [...verlaufEl.querySelectorAll(".du")].at(-1);
    const bis = letzte
      ? letzte.getBoundingClientRect().top -
        verlaufEl.getBoundingClientRect().top -
        12
      : Infinity;
    verlaufEl.scrollTop = Math.min(
      verlaufEl.scrollHeight,
      verlaufEl.scrollTop + bis,
    );
    gerollt = verlaufEl.scrollTop;
  };

  function setzeDenkt(neu: boolean): void {
    denkt = neu;
    robo.classList.toggle("denkt", neu);
    senden.setAttribute("aria-disabled", String(neu));
  }

  function zeigeVorschlaege(): void {
    verlaufEl.querySelector(".vorschlaege")?.remove();
    const rest = VORSCHLAEGE.filter((v) => !gefragt.includes(v));
    if (denkt || !rest.length) return;
    const gruppe = document.createElement("div");
    gruppe.className = "vorschlaege";
    gruppe.setAttribute("role", "group");
    gruppe.setAttribute("aria-label", "Vorschläge");
    for (const v of rest) {
      const b = document.createElement("button");
      b.type = "button";
      b.dataset.frage = v;
      b.textContent = v;
      gruppe.append(b);
    }
    verlaufEl.append(gruppe);
  }

  /** Schreibt eine Antwort Wort für Wort, bei reduzierter Bewegung auf einmal. */
  async function schreibe(el: HTMLElement, { text, quellen }: Antwort) {
    const meins = gespraech;
    const absatz = document.createElement("p");
    el.replaceChildren(absatz);
    for (const teil of mitAdresse(text)) {
      const ziel = teil.href ? document.createElement("a") : absatz;
      if (ziel instanceof HTMLAnchorElement) {
        ziel.href = teil.href!;
        absatz.append(ziel);
      }
      for (const wort of teil.text.split(/(?<=\s)/)) {
        ziel.append(wort);
        if (ruhig() || !an) continue;
        nachUnten(true);
        await new Promise((weiter) => setTimeout(weiter, WORT_MS));
        if (meins !== gespraech) return;
      }
    }
    if (!quellen.length) return;
    const liste = document.createElement("div");
    liste.className = "wohin";
    liste.setAttribute("role", "group");
    liste.setAttribute("aria-label", "Quellen");
    liste.append(...quellen.map(quelleKnopf));
    el.append(liste);
  }

  async function frage(roh: string): Promise<void> {
    const text = roh.trim();
    if (!text || denkt) return;
    const meins = gespraech;
    const vorher = gefragt.at(-1);
    gefragt.push(text);
    eingabe.value = "";
    setzeDenkt(true);
    zeigeVorschlaege();
    const du = blase("du");
    du.textContent = text;
    const bot = blase("bot");
    bot.innerHTML =
      '<div class="tippt" role="img" aria-label="Mat-Bot schreibt"><i></i><i></i><i></i></div>';
    verlaufEl.append(du, bot);
    nachUnten();
    // Der angeklickte Vorschlag ist weg, am PC geht es im Eingabefeld weiter. Am Handy ginge die Tastatur auf
    if (pc()) eingabe.focus();
    else panel.focus({ preventScroll: true });

    const antwort = await frageWorker(
      vorher ? { frage: text, vorher } : { frage: text },
    );
    if (meins !== gespraech) return;
    vorlesen.textContent = antwort.text;
    await schreibe(bot, antwort);
    if (meins !== gespraech) return;
    setzeDenkt(false);
    zeigeVorschlaege();
    nachUnten(true);
  }

  function zeige(neu: boolean): void {
    clearTimeout(halloUhr);
    hallo.classList.add("weg");
    if (neu === an) return;
    an = neu;
    robo.setAttribute("aria-expanded", String(an));
    robo.setAttribute("aria-label", an ? "Chat schließen" : "Mat-Bot fragen");
    panel.inert = !an;
    for (const a of panel.getAnimations()) a.cancel();
    const klein = { transform: "scale(.12)", opacity: 0 };
    const gross = { transform: "none", opacity: 1 };
    if (an) {
      panel.hidden = false;
      nachUnten();
      if (!ruhig())
        panel.animate([klein, { opacity: 1, offset: 0.5 }, gross], {
          duration: 280,
          easing: "cubic-bezier(.2,.85,.25,1)",
        });
    } else if (ruhig()) panel.hidden = true;
    else
      panel.animate([gross, klein], {
        duration: 170,
        easing: "ease-in",
      }).onfinish = () => {
        panel.hidden = true;
      };
  }

  function neu(): void {
    gespraech++;
    gefragt = [];
    zeige(false);
    panel.hidden = true;
    clearTimeout(halloUhr);
    hallo.classList.add("weg");
    setzeDenkt(false);
    eingabe.value = "";
    vorlesen.textContent = "";
    const gruss = blase("bot");
    gruss.textContent = GRUSS;
    verlaufEl.replaceChildren(gruss);
    zeigeVorschlaege();
  }

  finde<HTMLFormElement>(".chatfuss form").addEventListener("submit", (e) => {
    e.preventDefault();
    void frage(eingabe.value);
  });
  verlaufEl.addEventListener("click", (e) => {
    const b = (e.target as Element).closest<HTMLElement>("[data-frage]");
    if (b) void frage(b.dataset.frage!);
  });

  // Die Augen folgen der Maus, höchstens ein paar Einheiten weit
  addEventListener("pointermove", (e) => {
    if (!pc() || ruhig() || e.pointerType === "touch") return;
    const r = robo.getBoundingClientRect();
    const dx = e.clientX - r.left - r.width / 2;
    const dy = e.clientY - r.top - r.height * 0.36;
    const weg = Math.max(90, Math.hypot(dx, dy));
    robo.style.setProperty("--ax", `${((dx / weg) * 3.6).toFixed(2)}px`);
    robo.style.setProperty("--ay", `${((dy / weg) * 2.8).toFixed(2)}px`);
  });
  const blinzle = () => {
    setTimeout(
      () => {
        if (!ruhig()) {
          robo.classList.add("blinzelt");
          setTimeout(() => robo.classList.remove("blinzelt"), 130);
        }
        blinzle();
      },
      2000 + Math.random() * 4500,
    );
  };
  blinzle();

  // Safari schiebt die Tastatur über die Seite, statt sie zu verkleinern. Der Chat weicht ihr aus
  const sicht = window.visualViewport;
  const weicheAus = () => {
    if (!sicht) return;
    const gezoomt = sicht.scale > 1.01;
    const unten = innerHeight - sicht.height - sicht.offsetTop;
    panel.style.setProperty("--oben", `${gezoomt ? 0 : sicht.offsetTop}px`);
    panel.style.setProperty(
      "--tastatur",
      `${gezoomt ? 0 : Math.max(0, unten)}px`,
    );
    if (an && !pc()) nachUnten(true);
  };
  sicht?.addEventListener("resize", weicheAus);
  sicht?.addEventListener("scroll", weicheAus);

  neu();
  return {
    offen: () => an,
    zeige,
    fokussiere: () =>
      (an ? (pc() ? eingabe : panel) : robo).focus({ preventScroll: true }),
    begruesse() {
      hallo.classList.remove("weg");
      halloUhr = setTimeout(() => hallo.classList.add("weg"), 6000);
      if (ruhig()) return;
      robo.classList.add("winkt");
      setTimeout(() => robo.classList.remove("winkt"), 1300);
    },
    neu,
  };
}
