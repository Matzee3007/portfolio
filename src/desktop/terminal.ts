import { KONTAKT } from "../kontakt";
import { PROFIL } from "../profil";
import { projekte, vorzeigeprojekte, weitereProjekte } from "../projekte";
import type { AppId } from "./apps";
import { PROGRAMME, programmVon } from "./programme";

/** Was der Desktop nach einem Befehl tun soll. */
export type Aktion =
  { art: "oeffne"; app: AppId; reiter?: "lernweg" } | { art: "leere" };
export type Antwort = { text: string; aktion?: Aktion };

const HILFE = `whoami             wer ich bin
projekte           öffnet alle Projekte
lernweg <projekt>  z. B. lernweg quiz-poker
start <projekt>    startet ein Programm
kontakt            E-Mail und GitHub
clear              Ausgabe leeren
help               diese Übersicht`;

/** Findet ein Projekt über Kennung oder Namen, sonst über einen Teil davon. */
function finde(suche: string) {
  const namen = projekte.map((p) => ({ p, von: [p.id, p.name.toLowerCase()] }));
  return (
    namen.find(({ von }) => von.includes(suche)) ??
    namen.find(({ von }) => von.some((n) => n.includes(suche)))
  )?.p;
}

const keinProjekt = (suche: string): Antwort => ({
  text: `Kein Projekt „${suche}“. Der Befehl projekte zeigt alle Namen.`,
});

function lernweg(suche: string): Antwort {
  if (!suche)
    return {
      text: "Alle Lernwege sind offen. Für einen einzelnen: lernweg quiz-poker",
      aktion: { art: "oeffne", app: "lernweg" },
    };
  const p = finde(suche);
  return p
    ? {
        text: `Öffne den Lernweg von ${p.name}.`,
        aktion: { art: "oeffne", app: p.id, reiter: "lernweg" },
      }
    : keinProjekt(suche);
}

function start(suche: string): Antwort {
  if (!suche)
    return {
      text: `Starten lässt sich: ${PROGRAMME.map((g) => g.projekt).join(", ")}`,
    };
  const p = finde(suche);
  if (!p) return keinProjekt(suche);
  const g = programmVon(p.id);
  return g
    ? { text: `Starte ${p.name}.`, aktion: { art: "oeffne", app: g.id } }
    : { text: `${p.name} läuft nicht im Desktop.` };
}

function liste(): string {
  return [...vorzeigeprojekte(projekte), ...weitereProjekte(projekte)]
    .map((p) => p.id.padEnd(19) + p.name + (p.inArbeit ? " (in Arbeit)" : ""))
    .join("\n");
}

/** Führt eine Zeile aus dem Terminal aus. */
export function fuehreAus(eingabe: string): Antwort {
  const [befehl, ...rest] = eingabe.trim().toLowerCase().split(/\s+/);
  switch (befehl) {
    case "help":
      return { text: HILFE };
    case "whoami":
      return { text: `${PROFIL.name}\n${PROFIL.rolle}\n${PROFIL.leitsatz}` };
    case "projekte":
      return { text: liste(), aktion: { art: "oeffne", app: "projekte" } };
    case "lernweg":
      return lernweg(rest.join(" "));
    case "start":
      return start(rest.join(" "));
    case "kontakt":
      return {
        text: `${KONTAKT.email}\n${KONTAKT.github}`,
        aktion: { art: "oeffne", app: "kontakt" },
      };
    case "clear":
      return { text: "", aktion: { art: "leere" } };
    default:
      return {
        text: `Den Befehl „${befehl}“ gibt es nicht. help zeigt alle.`,
      };
  }
}
