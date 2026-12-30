import { maskiert } from "../html";
import { PROFIL } from "../profil";
import { projekte } from "../projekte";
import { merker } from "./anmeldung";
import {
  type Art,
  blendeEin,
  fliege,
  haltAn,
  laufeEin,
  ruhig,
} from "./bewegung";
import {
  app,
  type AppId,
  DESKTOP,
  HANDY_LEISTE,
  HANDY_RASTER,
  LEISTE,
} from "./apps";
import {
  aendereGroesse,
  type Kante,
  type Lage,
  LEER,
  maximiere,
  minimiere,
  nachVorn,
  oeffne,
  passeEin,
  schliesse,
  verschiebe,
  type Zustand,
} from "./fenster";
import {
  type Ansicht,
  ansichtVonBild,
  ansichtVonEntwurf,
  bildHtml,
  type Filter,
  galerieHtml,
  inhaltHtml,
  projektHtml,
  type Reiter,
  vorneHtml,
  vorschauHtml,
} from "./inhalte";
import { konsoleStarten } from "./konsole";
import { matbotStarten } from "./matbot";
import { zeigerSetzen, zeigeWarten } from "./mauszeiger";
import { menuesStarten } from "./menueleiste";
import type { Eintrag, Hintergrund, Lagebild } from "./menues";
import { dashboardStarten } from "./dashboard-fenster";
import { programm } from "./programme";
import { programmStarten } from "./programm-fenster";
import { KNOPF, symbol } from "./symbole";
import { gleicheAb, legeAuf } from "./verlauf";

/** Wann die Handy-Ansicht gilt. Dieselbe Grenze steht im Vorab-Skript in index.html. */
const SCHMAL = "(max-width: 899px), (hover: none) and (pointer: coarse)";

const anmeldung = merker(() => sessionStorage);

function finde<T extends Element>(wurzel: ParentNode, auswahl: string): T {
  const el = wurzel.querySelector<T>(auswahl);
  if (!el) throw new Error(`index.html: ${auswahl} fehlt`);
  return el;
}

/** Zeigt Uhrzeit und Datum auf der Anmeldung und in der Menüleiste und hält sie aktuell. */
function uhrStarten(wurzel: HTMLElement): void {
  const gross = finde(wurzel, ".sperr-zeit time");
  const datum = finde(wurzel, ".sperr-zeit span");
  const klein = finde(wurzel, ".uhr");
  const stelle = () => {
    const jetzt = new Date();
    const zeit = jetzt.toLocaleTimeString("de-DE", {
      hour: "2-digit",
      minute: "2-digit",
    });
    gross.textContent = zeit;
    datum.textContent = jetzt.toLocaleDateString("de-DE", {
      weekday: "long",
      day: "numeric",
      month: "long",
    });
    const tag = document.createElement("span");
    tag.textContent = jetzt.toLocaleDateString("de-DE", {
      weekday: "short",
      day: "numeric",
      month: "short",
    });
    klein.replaceChildren(tag, zeit);
  };
  stelle();
  setInterval(stelle, 1000);
}

/** Der einzige Name, der in keine Spalte am Handy passt, darf mit Trennstrich umbrechen. */
const trennbar = (name: string) =>
  name.replace("Sammelkarten", "Sammel&shy;karten&shy;");

const symbolHtml = (id: AppId) =>
  `<button type="button" class="symbol" data-id="${id}"><span class="bildchen">${symbol(id)}</span><span class="n">${trennbar(app(id).kurz ?? app(id).name)}</span></button>`;

const leistenKnopf = (id: AppId) =>
  `<button type="button" data-dock="${id}" aria-label="${app(id).name}">${symbol(id)}<span class="schildchen">${app(id).name}</span></button>`;

const KANTEN: readonly Kante[] = ["n", "s", "o", "w", "nw", "no", "sw", "so"];

function neuesFenster(id: AppId): HTMLElement {
  const el = document.createElement("section");
  el.className = "fenster";
  el.dataset.id = id;
  el.tabIndex = -1;
  el.setAttribute("role", "dialog");
  el.setAttribute("aria-label", app(id).name);
  const knopf = (tu: "mini" | "maxi" | "zu", text: string) =>
    `<button type="button" data-tu="${tu}" aria-label="${text}" title="${text}">${KNOPF[tu]}</button>`;
  el.innerHTML = `<div class="titel"><button type="button" class="zurueck" data-tu="zurueck">${KNOPF.zurueck}Zurück</button><h2>${symbol(id)}<span>${app(id).name}</span></h2><div class="kn">${knopf("mini", "Minimieren")}${knopf("maxi", "Maximieren")}${knopf("zu", "Schließen")}</div></div><div class="koerper">${inhaltHtml(id)}</div>${KANTEN.map((k) => `<i data-kante="${k}"></i>`).join("")}`;
  return el;
}

/** Meldet Mausbewegungen, bis die Taste losgelassen wird. Unter 5 px gilt es noch als Klick, erst dann beginnt es.
    Solange gezogen wird, trägt die Seite `klasse`: Sie hält den Mauszeiger fest. `haelt` gilt schon ab dem Drücken,
    sonst nähme ein eingebettetes Programm dem Desktop die Maus weg. */
function ziehe(
  start: PointerEvent,
  klasse: string,
  beginne: () => void,
  bewege: (dx: number, dy: number) => void,
  beende?: () => void,
): void {
  const ende = new AbortController();
  const { signal } = ende;
  let laeuft = false;
  document.body.classList.add("haelt");
  addEventListener(
    "pointermove",
    (e) => {
      const dx = e.clientX - start.clientX;
      const dy = e.clientY - start.clientY;
      if (!laeuft) {
        if (Math.hypot(dx, dy) < 5) return;
        laeuft = true;
        document.body.classList.add(klasse);
        beginne();
      }
      bewege(dx, dy);
    },
    { signal },
  );
  for (const art of ["pointerup", "pointercancel"])
    addEventListener(
      art,
      () => {
        ende.abort();
        document.body.classList.remove(klasse, "haelt");
        if (laeuft) beende?.();
      },
      { signal },
    );
}

/** Der Teil eines Auslösers, aus dem ein Fenster kommt: sein Bild, sonst er selbst. */
const bildVon = (el: HTMLElement | null | undefined) =>
  el?.isConnected
    ? (
        el.querySelector(".vorschaubild, .bildchen") ??
        el.closest(".karte")?.querySelector(".vorschaubild") ??
        el
      ).getBoundingClientRect()
    : null;

/** Fenster, Symbole und Leisten. Jede Handlung ändert den Zustand über fenster.ts, `zeichne` zeigt ihn an. Am Handy ist
    es derselbe Zustand, nur füllt jedes Fenster den Bildschirm (desktop.css) und der Verlauf des Browsers führt.
    `aufAnfang` schließt alles, `zeichne` gleicht nach dem Freigeben ab, was erreichbar ist. */
function fensterStarten(
  wurzel: HTMLElement,
  abmelden: () => void,
): { aufAnfang(): void; zeichne(): void; begruesse(): void } {
  const flaeche = finde<HTMLElement>(wurzel, ".flaeche");
  const symbole = finde<HTMLElement>(wurzel, "#symbole");
  const leiste = finde<HTMLElement>(wurzel, ".dock");
  const kopf = finde<HTMLElement>(wurzel, ".kopf-handy");
  const handyleiste = finde<HTMLElement>(wurzel, ".handyleiste");
  const robo = finde<HTMLElement>(wurzel, ".robo");
  /** Jedes Mal frisch gefragt: Beim Ereignis `resize` steht in einer gespeicherten Abfrage in Safari noch der alte Wert. */
  const schmal = () => matchMedia(SCHMAL).matches;
  let zustand: Zustand = LEER;
  const elemente = new Map<AppId, HTMLElement>();
  /** Womit eine App geöffnet wurde. Safari setzt beim Klick keinen Fokus, `document.activeElement` reicht nicht. */
  const ausloeser = new Map<AppId, HTMLElement>();
  /** Was das Fenster „Bild“ zeigt. Davon gibt es nur eines, das nächste Bild ersetzt das vorige. */
  let ansicht: Ansicht | null = null;
  let zuletztGeoeffnet = -Infinity;
  let gezogen = false;
  /** Ein Programm wird gerade geschlossen, siehe `verlasse`. */
  let verlaesst = false;
  let hintergrund: Hintergrund = "berg";
  /** Beim Laden, Abmelden und beim Wechsel zwischen PC und Handy stehen die Fenster sofort an ihrem Platz. */
  let bewegt = false;

  const pc = () => wurzel.classList.contains("pc");
  const chat = matbotStarten(wurzel, pc);
  /** Am Handy zählt die Lage nicht. Dort gilt ein üblicher Bildschirm, falls das Fenster später am PC zu sehen ist. */
  const mass = () =>
    pc()
      ? { w: flaeche.clientWidth, h: flaeche.clientHeight }
      : { w: 1280, h: 772 };
  const offen = () => zustand.fenster.map((f) => f.id);
  const fensterVon = (id: AppId) => zustand.fenster.find((f) => f.id === id);
  const titel = (id: AppId) =>
    id === "bild" && ansicht ? ansicht.titel : app(id).name;
  const gesperrt = () => wurzel.classList.contains("gesperrt");
  /** So viele Schritte im Verlauf gehören seit dem Anfang zu geöffneten Apps. */
  const tiefe = (): number => history.state?.tiefe ?? 0;
  const eintrag = (stapel: AppId[], tiefe: number) => ({
    stapel,
    ansicht,
    tiefe,
  });
  const leistenplatz = (id: AppId) =>
    leiste.querySelector<HTMLElement>(`[data-dock="${id}"]`);

  const bewege = async (el: HTMLElement, art: Art, von: DOMRect | null) => {
    if (bewegt) await fliege(el, art, von);
  };

  function zeichneLeiste(): void {
    const mitte = finde(leiste, ".offen");
    const weitere = offen().filter((id) => !LEISTE.includes(id));
    for (const b of mitte.querySelectorAll<HTMLElement>("[data-dock]"))
      if (!weitere.includes(b.dataset.dock as AppId)) b.remove();
    for (const id of weitere)
      if (!leistenplatz(id))
        mitte.insertAdjacentHTML("beforeend", leistenKnopf(id));
    for (const b of leiste.querySelectorAll<HTMLElement>("[data-dock]")) {
      const id = b.dataset.dock as AppId;
      const f = fensterVon(id);
      b.classList.toggle("laeuft", !!f);
      b.classList.toggle("vorn", !!f && zustand.aktiv === id);
      b.classList.toggle("weg", !!f?.minimiert);
      const stand = !f ? "" : f.minimiert ? ", minimiert" : ", geöffnet";
      b.setAttribute("aria-label", titel(id) + stand);
      finde(b, ".schildchen").textContent = titel(id);
    }
    const { aktiv } = zustand;
    finde(wurzel, ".appname").textContent = aktiv
      ? (app(aktiv).kurz ?? titel(aktiv))
      : "Desktop";
  }

  /** Gleicht das DOM mit dem Zustand ab. Vorhandene Fenster bleiben erhalten, samt Inhalt und Rollposition. */
  function zeichne(): void {
    for (const [id, el] of elemente)
      if (!fensterVon(id)) {
        elemente.delete(id);
        // Der Zustand gilt sofort, zu sehen ist das Fenster noch, bis es weggesunken ist
        el.inert = true;
        el.classList.remove("vorn");
        if (!pc()) el.style.zIndex = "900";
        void bewege(el, "zu", null).then(() => el.remove());
      }
    zustand.fenster.forEach((f, i) => {
      let el = elemente.get(f.id);
      const neu = !el;
      if (!el) {
        el = neuesFenster(f.id);
        elemente.set(f.id, el);
        if (f.id === "bild") fuelleBild(el);
        if (f.id === "terminal") {
          const konsole = finde<HTMLElement>(el, ".konsole");
          konsoleStarten(konsole, (ziel) =>
            auf(ziel.app, konsole, ziel.reiter),
          );
        }
        flaeche.append(el);
        if (f.id === "ueber") zeigeWahl();
        const g = programm(f.id);
        if (g?.art === "web") programmStarten(el, g);
        if (g?.art === "demo") dashboardStarten(el);
      }
      el.inert = f.minimiert || (!pc() && zustand.aktiv !== f.id);
      el.classList.toggle("vorn", zustand.aktiv === f.id);
      Object.assign(el.style, {
        left: `${f.lage.x}px`,
        top: `${f.lage.y}px`,
        width: `${f.lage.w}px`,
        height: `${f.lage.h}px`,
        zIndex: String(10 + i),
      });
      if (neu) void bewege(el, "auf", bildVon(ausloeser.get(f.id)));
      if (el.classList.contains("abgelegt") !== f.minimiert) {
        const fenster = el;
        const platz = bildVon(leistenplatz(f.id));
        fenster.classList.toggle("abgelegt", f.minimiert);
        if (f.minimiert)
          void bewege(fenster, "ab", platz).then(() => {
            // Inzwischen kann es schon wieder zurückgeholt sein
            fenster.hidden = fenster.classList.contains("abgelegt");
          });
        else {
          fenster.hidden = false;
          void bewege(fenster, "hoch", platz);
        }
      }
      const gross = f.vorher !== null;
      if (el.classList.toggle("gross", gross) !== (el.dataset.gross === "ja")) {
        el.dataset.gross = gross ? "ja" : "nein";
        const b = finde<HTMLElement>(el, "[data-tu=maxi]");
        b.innerHTML = gross ? KNOPF.klein : KNOPF.maxi;
        b.title = gross ? "Verkleinern" : "Maximieren";
        b.setAttribute("aria-label", b.title);
      }
    });
    // Am Handy verdeckt eine App alles dahinter, auch für Tastatur und Screenreader
    const verdeckt = gesperrt() || (!pc() && zustand.aktiv !== null);
    for (const el of [kopf, symbole, handyleiste]) el.inert = verdeckt;
    const chatVorn = !pc() && chat.offen();
    if (chatVorn) handyleiste.inert = true;
    for (const el of [flaeche, robo]) el.inert = gesperrt() || chatVorn;
    zeichneLeiste();
  }

  function setze(neu: Zustand): void {
    zustand = neu;
    zeichne();
  }

  /** Setzt den Fokus auf das aktive Fenster, sonst auf den ersten Ersatz, den es noch gibt. */
  function fokussiere(...ersatz: (HTMLElement | null | undefined)[]): void {
    const vorn = zustand.aktiv && elemente.get(zustand.aktiv);
    const aktiv = vorn && (vorn.querySelector("input") ?? vorn);
    const ziel = [aktiv, ...ersatz].find(
      (el) => el?.isConnected && !el.closest("[inert]"),
    );
    (ziel || flaeche).focus({ preventScroll: true });
  }

  /** Öffnet eine App. Bei Projekten auf Wunsch gleich einen Reiter und darin eine Station des Lernwegs. */
  function auf(
    id: AppId,
    von: HTMLElement,
    reiter?: Reiter,
    station?: number,
  ): void {
    zuletztGeoeffnet = performance.now();
    if (!fensterVon(id)) {
      ausloeser.set(id, von);
      if (pc()) zeigeWarten(wurzel);
    }
    if (!pc()) {
      // Die App liegt über dem Chat, Zurück führt wieder zu ihm
      chat.zeige(false);
      history.pushState(eintrag(legeAuf(offen(), id), tiefe() + 1), "");
    }
    setze(oeffne(zustand, id, mass()));
    const el = elemente.get(id)!;
    if (reiter) zeigeReiter(el, reiter);
    if (station !== undefined) springe(el, station, "instant");
    fokussiere();
  }

  /** Schließt am Handy ein Programm. Die eingebettete Seite kann eigene Schritte in den Verlauf gelegt haben.
      `navigation.back` überspringt sie. Ältere Browser kennen das nicht: Dort geht es so lange zurück, bis der eigene
      Eintrag erreicht ist. Nur dann meldet sich `popstate`, und `folgeVerlauf` schließt das Fenster. Der iframe bleibt
      bis dahin stehen: Ohne ihn überspringt Safari seine Schritte und verlässt die Seite. */
  async function verlasse(id: AppId): Promise<void> {
    if (window.navigation) return void navigation.back();
    if (verlaesst) return;
    verlaesst = true;
    const el = elemente.get(id)!;
    el.style.visibility = "hidden";
    for (let n = 0; n < 30 && fensterVon(id); n++)
      await new Promise<void>((weiter) => {
        const fertig = () => {
          clearTimeout(uhr);
          removeEventListener("popstate", fertig);
          weiter();
        };
        const uhr = setTimeout(fertig, 400);
        addEventListener("popstate", fertig);
        history.back();
      });
    if (fensterVon(id)) el.style.visibility = "";
    verlaesst = false;
  }

  function zu(id: AppId): void {
    // Am Handy geht auch Schließen über den Verlauf, sonst bliebe dort ein Eintrag ohne App zurück
    if (!pc()) return programm(id) ? void verlasse(id) : history.back();
    setze(schliesse(zustand, id));
    fokussiere(ausloeser.get(id), leistenplatz(id));
  }

  function chatAuf(): void {
    // Am Handy ist auch der Chat ein Schritt im Verlauf, Zurück schließt ihn
    if (!pc() && !chat.offen())
      history.pushState({ ...eintrag(offen(), tiefe() + 1), chat: true }, "");
    chat.zeige(true);
    zeichne();
    chat.fokussiere();
  }

  function chatZu(): void {
    if (!pc()) return history.back();
    chat.zeige(false);
    chat.fokussiere();
  }

  function ablegen(id: AppId): void {
    setze(minimiere(zustand, id));
    fokussiere(leistenplatz(id));
  }

  /** Bringt die offenen Apps auf den Stand, den sich der Verlauf gemerkt hat. */
  function folgeVerlauf(): void {
    const ziel: AppId[] = history.state?.stapel ?? [];
    ansicht = history.state?.ansicht ?? null;
    const bild = elemente.get("bild");
    if (bild && ansicht) fuelleBild(bild);
    const { schliessen, oeffnen } = gleicheAb(offen(), ziel);
    let neu = schliessen.reduce(schliesse, zustand);
    if (oeffnen) neu = oeffne(neu, oeffnen, mass());
    const warOffen = chat.offen();
    chat.zeige(!!history.state?.chat);
    setze(nachVorn(neu, ziel.at(-1) ?? null));
    if (chat.offen() || (warOffen && !oeffnen)) return chat.fokussiere();
    fokussiere(...schliessen.map((id) => ausloeser.get(id)));
  }

  function fuelleBild(el: HTMLElement): void {
    if (!ansicht) return;
    finde(el, ".koerper").innerHTML = bildHtml(ansicht);
    finde(el, ".titel h2 span").textContent = ansicht.titel;
    el.setAttribute("aria-label", ansicht.titel);
  }

  function zeigeBild(neu: Ansicht, von: HTMLElement): void {
    ansicht = neu;
    const el = elemente.get("bild");
    if (el) fuelleBild(el);
    auf("bild", von);
  }

  /** Wählt im Papierkorb einen Entwurf und zeigt rechts, warum er dort liegt. */
  function waehle(s: HTMLElement): void {
    const el = s.closest<HTMLElement>(".fenster")!;
    for (const b of el.querySelectorAll<HTMLElement>("[data-muell]")) {
      b.classList.toggle("an", b === s);
      b.setAttribute("aria-pressed", String(b === s));
    }
    finde(el, ".vorschau").innerHTML = vorschauHtml(Number(s.dataset.muell));
  }

  function zeigeReiter(el: HTMLElement, reiter: Reiter): void {
    const p = projekte.find((x) => x.id === el.dataset.id)!;
    finde(el, ".koerper").innerHTML = projektHtml(p, reiter);
  }

  function wechsleReiter(el: HTMLElement, reiter: Reiter): void {
    zeigeReiter(el, reiter);
    finde<HTMLElement>(el, "[aria-selected=true]").focus();
  }

  /** Rollt im Lernweg zu einer Station. */
  function springe(el: HTMLElement, nr: number, behavior: ScrollBehavior) {
    const rolle = finde<HTMLElement>(el, ".rolle");
    const ziel = el.querySelectorAll(".strahl > li")[nr];
    const weg =
      ziel.getBoundingClientRect().top - rolle.getBoundingClientRect().top;
    rolle.scrollBy({ top: weg - 16, behavior });
    return ziel as HTMLElement;
  }

  function filtere(el: HTMLElement, filter: Filter): void {
    for (const b of el.querySelectorAll<HTMLElement>("[data-filter]"))
      b.setAttribute("aria-pressed", String(b.dataset.filter === filter));
    const galerie = finde(el, ".galerie");
    galerie.innerHTML = galerieHtml(filter);
    galerie.scrollTop = 0;
  }

  const maximieren = (id: AppId) => {
    setze(maximiere(zustand, id, mass()));
  };

  /** Stellt die Symbole rechts oben untereinander, bei wenig Höhe in mehreren Spalten. */
  function ordne(): void {
    const { w, h } = mass();
    const zeilen = Math.max(1, Math.floor((h - 92) / 98));
    symbole.querySelectorAll<HTMLElement>(".symbol").forEach((s, i) => {
      s.style.left = `${w - 134 - Math.floor(i / zeilen) * 124}px`;
      s.style.top = `${20 + (i % zeilen) * 98}px`;
    });
  }

  function zeigeWahl(): void {
    for (const b of wurzel.querySelectorAll<HTMLElement>("[data-hintergrund]"))
      b.setAttribute(
        "aria-pressed",
        String(b.dataset.hintergrund === hintergrund),
      );
  }

  /** Gilt bis zum Neuladen. Die Stadt behält die hellen oder dunklen Fenster, die gerade zu sehen sind. */
  function waehleHintergrund(neu: Hintergrund): void {
    hintergrund = neu;
    wurzel.dataset.wand = neu;
    if (neu !== "stadt") {
      wurzel.classList.toggle("hell", neu === "hell");
      wurzel.classList.toggle("dunkel", neu !== "hell");
    }
    zeigeWahl();
  }

  /** Wählt Symbole auf dem Desktop aus. Mit `dazu` bleibt die übrige Auswahl bestehen. */
  function markiere(s: HTMLElement | null, dazu = false): void {
    if (!dazu)
      for (const x of symbole.querySelectorAll(".an")) x.classList.remove("an");
    s?.classList.toggle("an");
  }

  /** Die ausgewählten Symbole im vorderen Fenster, ohne Fenster die auf dem Desktop. */
  const auswahl = () => {
    const raum = zustand.aktiv ? elemente.get(zustand.aktiv)! : symbole;
    return [...raum.querySelectorAll<HTMLElement>(".symbol.an")];
  };

  const ablegbar = () => zustand.fenster.filter((f) => !f.minimiert);

  function lagebild(): Lagebild {
    const vorn = zustand.aktiv;
    const reiter = vorn
      ? elemente
          .get(vorn)!
          .querySelector<HTMLElement>("[role=tab][aria-selected=true]")
      : null;
    return {
      vorn,
      titel: vorn ? titel(vorn) : "",
      reiter: reiter?.dataset.reiter === "lernweg" ? "lernweg" : "ueberblick",
      maximiert: !!vorn && fensterVon(vorn)!.vorher !== null,
      sichtbar: ablegbar().length,
      auswahl: auswahl().length,
      hintergrund,
    };
  }

  /** Führt einen Eintrag eines Menüs aus. */
  function tue(e: Eintrag, knopf: HTMLElement | null): void {
    const vorn = zustand.aktiv;
    if (e.auf) return auf(e.auf, knopf ?? flaeche);
    if (e.tu === "abmelden") return abmelden();
    if (e.tu === "matbot") return chatAuf();
    if (e.tu === "oeffnen") {
      for (const s of auswahl())
        if (s.dataset.muell)
          zeigeBild(ansichtVonEntwurf(Number(s.dataset.muell)), s);
        else auf(s.dataset.id as AppId, s);
      return markiere(null);
    }
    if (vorn && e.tu === "zu") return zu(vorn);
    if (vorn && e.tu === "mini") return ablegen(vorn);
    if (vorn && e.reiter) return wechsleReiter(elemente.get(vorn)!, e.reiter);
    if (vorn && e.tu === "maxi") maximieren(vorn);
    else if (e.tu === "alleweg")
      setze(ablegbar().reduce((z, f) => minimiere(z, f.id), zustand));
    else if (e.tu === "ordnen") ordne();
    else if (e.hintergrund) waehleHintergrund(e.hintergrund);
    // Das Menü ist weg, der Fokus geht dorthin zurück, wo gearbeitet wird
    fokussiere(knopf);
  }

  function verschiebeFenster(e: PointerEvent, id: AppId): void {
    let start: Lage;
    ziehe(
      e,
      "zieht",
      () => {
        const anteil = e.clientX / flaeche.clientWidth;
        const warGross = fensterVon(id)!.vorher !== null;
        if (warGross) maximieren(id);
        start = fensterVon(id)!.lage;
        // Ein maximiertes Fenster springt beim Ziehen auf seine alte Größe und bleibt dabei unter der Maus
        if (warGross)
          start = { ...start, x: e.clientX - start.w * anteil, y: 0 };
      },
      (dx, dy) =>
        setze(verschiebe(zustand, id, start.x + dx, start.y + dy, mass())),
    );
  }

  /** Verschiebt ein Symbol, mit ihm alle anderen ausgewählten. */
  function verschiebeSymbole(e: PointerEvent, s: HTMLElement): void {
    const { w, h } = mass();
    let start: { el: HTMLElement; x: number; y: number }[] = [];
    ziehe(
      e,
      "zieht",
      () => {
        gezogen = true;
        if (!s.classList.contains("an")) markiere(s, mitTaste(e));
        start = [...symbole.querySelectorAll<HTMLElement>(".an")].map((el) => ({
          el,
          x: el.offsetLeft,
          y: el.offsetTop,
        }));
      },
      (dx, dy) => {
        for (const { el, x, y } of start) {
          el.style.left = `${Math.max(0, Math.min(w - el.offsetWidth, x + dx))}px`;
          el.style.top = `${Math.max(0, Math.min(h - el.offsetHeight, y + dy))}px`;
        }
      },
    );
  }

  /** Zieht auf dem leeren Desktop einen Rahmen auf und wählt aus, was er berührt. */
  function rahme(e: PointerEvent): void {
    const rahmen = document.createElement("div");
    rahmen.id = "lasso";
    const oben = flaeche.getBoundingClientRect().top;
    ziehe(
      e,
      "rahmt",
      () => flaeche.append(rahmen),
      (dx, dy) => {
        const l = Math.min(e.clientX, e.clientX + dx);
        const t = Math.min(e.clientY, e.clientY + dy);
        const r = l + Math.abs(dx);
        const b = t + Math.abs(dy);
        Object.assign(rahmen.style, {
          left: `${l}px`,
          top: `${t - oben}px`,
          width: `${r - l}px`,
          height: `${b - t}px`,
        });
        for (const s of symbole.querySelectorAll(".symbol")) {
          const q = s.getBoundingClientRect();
          // Rundherum ist etwas Luft um das Bild, sie zählt nicht
          const beruehrt =
            q.left + 20 < r &&
            q.right - 20 > l &&
            q.top < b &&
            q.bottom - 10 > t;
          s.classList.toggle("an", beruehrt);
        }
      },
      () => rahmen.remove(),
    );
  }

  flaeche.addEventListener("pointerdown", (e) => {
    gezogen = false;
    if (!pc()) return;
    const ziel = e.target as HTMLElement;
    const el = ziel.closest<HTMLElement>(".fenster");
    const id = el?.dataset.id as AppId | undefined;
    if (id && zustand.aktiv !== id) setze(nachVorn(zustand, id));
    if (e.button !== 0) return;
    const s = ziel.closest<HTMLElement>("#symbole .symbol");
    const kante = ziel.dataset.kante as Kante | undefined;
    if (id && kante) {
      e.preventDefault();
      const start = fensterVon(id)!.lage;
      ziehe(
        e,
        `g-${kante}`,
        () => {},
        (dx, dy) =>
          setze(aendereGroesse(zustand, id, kante, start, dx, dy, mass())),
      );
    } else if (id) {
      if (ziel.closest(".titel") && !ziel.closest("button"))
        verschiebeFenster(e, id);
    } else if (s) verschiebeSymbole(e, s);
    else {
      markiere(null);
      setze(nachVorn(zustand, null));
      rahme(e);
    }
  });

  wurzel.addEventListener("contextmenu", (e) => {
    const ziel = e.target as HTMLElement;
    // In Fenstern und im Chat bleibt das Menü des Browsers, dort will man Text kopieren oder Links öffnen
    if (!pc() || ziel.closest(".fenster, .sperre, .chatpanel")) return;
    e.preventDefault();
    if (!ziel.closest(".flaeche")) return;
    const s = ziel.closest<HTMLElement>(".symbol");
    if (!s?.classList.contains("an")) markiere(s);
    setze(nachVorn(zustand, null));
    // Mit der Kontextmenü-Taste kommt keine Mausposition, dann öffnet es am Symbol
    const { left, top } = ziel.getBoundingClientRect();
    const [x, y] =
      e.clientX || e.clientY ? [e.clientX, e.clientY] : [left, top];
    menues.kontext(s ? "symbol" : "desktop", x, y);
  });

  /** Mit gedrückter Umschalt-, Befehls- oder Strg-Taste kommt ein Symbol zur Auswahl dazu. */
  const mitTaste = (e: MouseEvent) => e.shiftKey || e.metaKey || e.ctrlKey;

  /** Der zweite Klick eines Doppelklicks träfe sonst etwas im gerade geöffneten Fenster oder legte es gleich ab. */
  const ausDoppelklick = (e: MouseEvent) =>
    e.detail > 1 && performance.now() - zuletztGeoeffnet < 500;

  // Vor allen anderen, denn Fenster wie die Dashboard-Demo hören selbst auf Klicks
  wurzel.addEventListener(
    "click",
    (e) => {
      if (!ausDoppelklick(e)) return;
      e.preventDefault();
      e.stopPropagation();
    },
    true,
  );

  wurzel.addEventListener("click", (e) => {
    const b = (e.target as Element).closest<HTMLElement | SVGElement>(
      "button, [data-sprung]",
    );
    if (!b) return;
    const el = b.closest<HTMLElement>(".fenster");
    const eigenes = el?.dataset.id as AppId | undefined;
    const { id, dock, auf: ziel, tu, zoom, filter, reiter, sprung } = b.dataset;
    const { station, muell, gross, bild } = b.dataset;
    const wand = b.dataset.hintergrund;
    if (!(b instanceof HTMLElement)) {
      if (el)
        springe(el, Number(sprung), ruhig() ? "instant" : "smooth").focus({
          preventScroll: true,
        });
    } else if (muell) {
      if (pc()) waehle(b);
      else zeigeBild(ansichtVonEntwurf(Number(muell)), b);
    } else if (gross) zeigeBild(ansichtVonEntwurf(Number(gross)), b);
    else if (bild) zeigeBild(ansichtVonBild(bild), b);
    else if (b.matches(".symbol")) {
      // Nach dem Ziehen kommt beim Loslassen auch ein Klick. Enter (detail 0) öffnet immer
      if (gezogen && e.detail) return;
      if (pc() && e.detail && mitTaste(e)) markiere(b, true);
      else {
        markiere(null);
        auf(id as AppId, b);
      }
    } else if (wand) waehleHintergrund(wand as Hintergrund);
    else if (tu === "abmelden") abmelden();
    else if (tu === "matbot-zu" || (tu === "matbot" && chat.offen())) chatZu();
    else if (tu === "matbot") chatAuf();
    else if (dock) {
      if (zustand.aktiv === dock) ablegen(dock);
      else auf(dock as AppId, b);
    } else if (ziel) {
      const nr = station === undefined ? undefined : Number(station);
      auf(ziel as AppId, b, reiter as Reiter | undefined, nr);
    } else if (eigenes && tu === "mini") ablegen(eigenes);
    else if (eigenes && tu === "maxi") maximieren(eigenes);
    else if (eigenes && (tu === "zu" || tu === "zurueck")) zu(eigenes);
    else if (el && reiter) wechsleReiter(el, reiter as Reiter);
    else if (el && filter) filtere(el, filter as Filter);
    else if (el && zoom) {
      const anzeige = finde(el, "output");
      const neu = parseInt(anzeige.textContent) + Number(zoom);
      const prozent = Math.max(70, Math.min(160, neu));
      anzeige.textContent = `${prozent} %`;
      finde<HTMLElement>(el, ".dokument").style.zoom = String(prozent / 100);
    }
  });

  flaeche.addEventListener("dblclick", (e) => {
    const ziel = e.target as HTMLElement;
    const el = ziel.closest<HTMLElement>(".fenster");
    if (!el || !pc() || ausDoppelklick(e)) return;
    const entwurf = ziel.closest<HTMLElement>("[data-muell]");
    if (entwurf)
      zeigeBild(ansichtVonEntwurf(Number(entwurf.dataset.muell)), entwurf);
    else if (ziel.closest(".titel") && !ziel.closest("button"))
      maximieren(el.dataset.id as AppId);
  });

  // Wer mit Tab in ein anderes Fenster springt, holt es nach vorn
  flaeche.addEventListener("focusin", (e) => {
    const el = (e.target as HTMLElement).closest<HTMLElement>(".fenster");
    const id = el?.dataset.id as AppId | undefined;
    if (id && zustand.aktiv !== id) setze(nachVorn(zustand, id));
  });

  wurzel.addEventListener("keydown", (e) => {
    if (gesperrt()) return;
    if (e.key === "Escape") {
      const oberstes = zustand.fenster.findLast((f) => !f.minimiert);
      const imChat = !!(e.target as Element).closest(".chatpanel, .robo");
      if (chat.offen() && (imChat || !oberstes || !pc())) chatZu();
      else if (oberstes) zu(oberstes.id);
      return;
    }
    const ziel = e.target as HTMLElement;
    // Stationen der Wegkarte sind SVG, für sie löst der Browser bei Enter keinen Klick aus
    if (ziel.dataset.sprung && (e.key === "Enter" || e.key === " ")) {
      e.preventDefault();
      ziel.dispatchEvent(new MouseEvent("click", { bubbles: true }));
      return;
    }
    const tab = ziel.closest<HTMLElement>("[role=tab]");
    if (tab && (e.key === "ArrowLeft" || e.key === "ArrowRight")) {
      // Es gibt genau zwei Reiter, beide Richtungen führen also zum anderen
      const anderer =
        tab.dataset.reiter === "lernweg" ? "ueberblick" : "lernweg";
      return wechsleReiter(tab.closest<HTMLElement>(".fenster")!, anderer);
    }
    const s = ziel.closest<HTMLElement>(".symbol");
    if (!s || !e.key.startsWith("Arrow")) return;
    e.preventDefault();
    const raum = s.closest(".ablage") ?? symbole;
    const n = naechstes(
      s,
      e.key,
      raum.querySelectorAll<HTMLElement>(".symbol"),
    );
    n?.focus();
    if (n?.dataset.muell && pc()) waehle(n);
  });

  /** Stellt die Symbole der jeweiligen Ansicht auf und passt am PC die Fenster ein. */
  function richteEin(): void {
    symbole.innerHTML = (pc() ? DESKTOP : HANDY_RASTER)
      .map(symbolHtml)
      .join("");
    if (pc()) {
      ordne();
      zustand = passeEin(zustand, mass());
    }
    zeichne();
  }

  /** Wechselt zwischen PC und Handy, z. B. beim Drehen eines Tablets. Das vorderste Fenster bleibt offen. */
  function wechsleAnsicht(): void {
    bewegt = false;
    menues.schliesse();
    chat.zeige(false);
    wurzel.classList.toggle("handy", schmal());
    wurzel.classList.toggle("pc", !schmal());
    if (!pc()) {
      const vorn = zustand.fenster.findLast((f) => !f.minimiert);
      const bleibt = vorn?.id ?? null;
      for (const id of offen())
        if (id !== bleibt) zustand = schliesse(zustand, id);
      zustand = nachVorn(zustand, bleibt);
      // Von einem früheren Wechsel kann schon ein Eintrag da sein, der nicht mehr stimmt
      if (history.state?.stapel)
        history.replaceState(eintrag(offen(), tiefe()), "");
      else if (bleibt) history.pushState(eintrag(offen(), tiefe() + 1), "");
    }
    richteEin();
    bewegt = true;
  }

  const pruefeAnsicht = () => {
    if (schmal() === pc()) wechsleAnsicht();
  };
  matchMedia(SCHMAL).addEventListener("change", pruefeAnsicht);
  addEventListener("resize", () => {
    pruefeAnsicht();
    if (!pc()) return;
    ordne();
    setze(passeEin(zustand, mass()));
  });
  addEventListener("popstate", () => {
    if (!pc() && !gesperrt()) folgeVerlauf();
  });

  zeigerSetzen(wurzel);
  const menues = menuesStarten(wurzel, lagebild, tue);
  const feste = LEISTE.filter((id) => id !== "papierkorb");
  leiste.innerHTML = `${feste.map(leistenKnopf).join("")}<div class="offen"></div><hr>${leistenKnopf("papierkorb")}`;
  handyleiste.innerHTML = HANDY_LEISTE.map(symbolHtml).join("");
  kopf.innerHTML = `<h1>${maskiert(PROFIL.name)}</h1><p>${maskiert(PROFIL.rolle)}</p>${vorneHtml()}`;
  richteEin();
  // Nach dem Neuladen liegt am Handy wieder dieselbe App oben
  if (!pc()) folgeVerlauf();
  bewegt = true;

  const aufAnfang = () => {
    bewegt = false;
    chat.neu();
    // Sonst öffneten Neuladen und die Zurück-Geste am Handy die alten Apps wieder
    if (!pc() && tiefe()) history.go(-tiefe());
    ansicht = null;
    zustand = LEER;
    richteEin();
    bewegt = true;
  };
  return { aufAnfang, zeichne, begruesse: chat.begruesse };
}

const RICHTUNG: Record<string, [number, number]> = {
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
};

/** Das nächste Element in Pfeilrichtung. Seitlicher Abstand zählt dreifach, damit die Reihe Vorrang hat. */
function naechstes(
  von: HTMLElement,
  taste: string,
  alle: Iterable<HTMLElement>,
): HTMLElement | null {
  const [rx, ry] = RICHTUNG[taste];
  const r = von.getBoundingClientRect();
  let bestes: HTMLElement | null = null;
  let kuerzester = Infinity;
  for (const el of alle) {
    const q = el.getBoundingClientRect();
    const dx = q.left - r.left;
    const dy = q.top - r.top;
    const voraus = dx * rx + dy * ry;
    const weg = voraus + 3 * Math.abs(dx * ry + dy * rx);
    if (voraus > 8 && weg < kuerzester) {
      kuerzester = weg;
      bestes = el;
    }
  }
  return bestes;
}

/** Startet den Desktop: erst die Anmeldung, danach (oder nach dem Neuladen im selben Tab) der Desktop selbst. */
export function desktopStarten(wurzel: HTMLElement): void {
  const sperre = finde<HTMLElement>(wurzel, ".sperre");
  const flaeche = finde<HTMLElement>(wurzel, ".flaeche");
  const bereiche = [
    flaeche,
    finde<HTMLElement>(wurzel, ".menuezeile"),
    finde<HTMLElement>(wurzel, ".dock"),
  ];
  const gesperrt = () => wurzel.classList.contains("gesperrt");

  /** Gibt den Desktop frei. Der Anmeldebildschirm ist damit gesperrt, aber noch zu sehen. */
  const freigeben = () => {
    wurzel.classList.remove("gesperrt", "meldet-an");
    for (const b of bereiche) b.inert = false;
    sperre.inert = true;
    zeichne();
  };
  const fokussiere = () => {
    const vorn = flaeche.querySelector<HTMLElement>(".fenster.vorn");
    (vorn ?? flaeche).focus({ preventScroll: true });
  };
  const anmelden = async () => {
    if (!gesperrt() || wurzel.classList.contains("meldet-an")) return;
    anmeldung.setze(true);
    if (!ruhig()) {
      wurzel.classList.add("meldet-an");
      await new Promise((weiter) => setTimeout(weiter, 500));
    }
    freigeben();
    fokussiere();
    if (!ruhig()) await laufeEin(wurzel, sperre);
    // Wer sich sofort wieder abmeldet, hat den Anmeldebildschirm schon zurück
    if (gesperrt()) return;
    sperre.hidden = true;
    haltAn(sperre);
    begruesse();
  };
  const abmelden = () => {
    anmeldung.setze(false);
    haltAn(sperre);
    wurzel.classList.add("gesperrt");
    for (const b of bereiche) b.inert = true;
    sperre.hidden = false;
    sperre.inert = false;
    aufAnfang();
    blendeEin(sperre);
    finde<HTMLElement>(sperre, ".rein").focus();
  };

  uhrStarten(wurzel);
  const { aufAnfang, zeichne, begruesse } = fensterStarten(wurzel, abmelden);
  if (!gesperrt()) {
    freigeben();
    sperre.hidden = true;
  }
  sperre.addEventListener("click", () => void anmelden());
  document.addEventListener("keydown", (e) => {
    if (!gesperrt() || e.repeat || (e.key !== "Enter" && e.key !== " ")) return;
    e.preventDefault();
    void anmelden();
  });
}
