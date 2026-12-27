import { merker } from "./anmeldung";
import { app, type AppId, DESKTOP, LEISTE } from "./apps";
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
import { inhaltHtml } from "./inhalte";
import { KNOPF, symbol, symbolVorrat } from "./symbole";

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

const symbolHtml = (id: AppId) =>
  `<button type="button" class="symbol" data-id="${id}"><span class="bildchen">${symbol(id)}</span><span class="n">${app(id).kurz ?? app(id).name}</span></button>`;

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
  // „Willkommen“ ist eine Begrüßung ohne Größe und Platz in der Leiste, dort gibt es nur Schließen
  const voll = id !== "willkommen";
  const knopf = (tu: "mini" | "maxi" | "zu", text: string) =>
    `<button type="button" data-tu="${tu}" aria-label="${text}" title="${text}">${KNOPF[tu]}</button>`;
  el.innerHTML = `<div class="titel"><h2>${symbol(id)}<span>${app(id).name}</span></h2><div class="kn">${voll ? knopf("mini", "Minimieren") + knopf("maxi", "Maximieren") : ""}${knopf("zu", "Schließen")}</div></div><div class="koerper">${inhaltHtml(id)}</div>${voll ? KANTEN.map((k) => `<i data-kante="${k}"></i>`).join("") : ""}`;
  return el;
}

/** Meldet Mausbewegungen, bis die Taste losgelassen wird. Unter 5 px gilt es noch als Klick, erst dann beginnt es. */
function ziehe(
  start: PointerEvent,
  beginne: () => void,
  bewege: (dx: number, dy: number) => void,
): void {
  const ende = new AbortController();
  const { signal } = ende;
  let laeuft = false;
  addEventListener(
    "pointermove",
    (e) => {
      const dx = e.clientX - start.clientX;
      const dy = e.clientY - start.clientY;
      if (!laeuft) {
        if (Math.hypot(dx, dy) < 5) return;
        laeuft = true;
        beginne();
      }
      bewege(dx, dy);
    },
    { signal },
  );
  for (const art of ["pointerup", "pointercancel"])
    addEventListener(art, () => ende.abort(), { signal });
}

/** Fenster, Symbole und App-Leiste am PC. Jede Handlung ändert den Zustand über fenster.ts, `zeichne` zeigt ihn an. */
function fensterStarten(wurzel: HTMLElement): void {
  const flaeche = finde<HTMLElement>(wurzel, ".flaeche");
  const symbole = finde<HTMLElement>(wurzel, "#symbole");
  const leiste = finde<HTMLElement>(wurzel, ".dock");
  let zustand: Zustand = LEER;
  const elemente = new Map<AppId, HTMLElement>();
  /** Womit eine App geöffnet wurde. Safari setzt beim Klick keinen Fokus, `document.activeElement` reicht nicht. */
  const ausloeser = new Map<AppId, HTMLElement>();
  let zuletztGeoeffnet = -Infinity;
  let gezogen = false;

  const mass = () => ({ w: flaeche.clientWidth, h: flaeche.clientHeight });
  const fensterVon = (id: AppId) => zustand.fenster.find((f) => f.id === id);
  const leistenplatz = (id: AppId) =>
    leiste.querySelector<HTMLElement>(`[data-dock="${id}"]`);

  function zeichneLeiste(): void {
    const mitte = finde(leiste, ".offen");
    const weitere = zustand.fenster
      .map((f) => f.id)
      .filter((id) => id !== "willkommen" && !LEISTE.includes(id));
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
      b.setAttribute("aria-label", app(id).name + stand);
    }
  }

  /** Gleicht das DOM mit dem Zustand ab. Vorhandene Fenster bleiben erhalten, samt Inhalt und Rollposition. */
  function zeichne(): void {
    for (const [id, el] of elemente)
      if (!fensterVon(id)) {
        el.remove();
        elemente.delete(id);
      }
    zustand.fenster.forEach((f, i) => {
      let el = elemente.get(f.id);
      if (!el) {
        el = neuesFenster(f.id);
        elemente.set(f.id, el);
        flaeche.append(el);
      }
      el.hidden = f.minimiert;
      el.classList.toggle("vorn", zustand.aktiv === f.id);
      Object.assign(el.style, {
        left: `${f.lage.x}px`,
        top: `${f.lage.y}px`,
        width: `${f.lage.w}px`,
        height: `${f.lage.h}px`,
        zIndex: String(10 + i),
      });
      const gross = f.vorher !== null;
      if (el.classList.toggle("gross", gross) !== (el.dataset.gross === "ja")) {
        el.dataset.gross = gross ? "ja" : "nein";
        const b = finde<HTMLElement>(el, "[data-tu=maxi]");
        b.innerHTML = gross ? KNOPF.klein : KNOPF.maxi;
        b.title = gross ? "Verkleinern" : "Maximieren";
        b.setAttribute("aria-label", b.title);
      }
    });
    zeichneLeiste();
  }

  function setze(neu: Zustand): void {
    zustand = neu;
    zeichne();
  }

  /** Setzt den Fokus auf das aktive Fenster, sonst auf den ersten Ersatz, den es noch gibt. */
  function fokussiere(...ersatz: (HTMLElement | null | undefined)[]): void {
    const aktiv = zustand.aktiv && elemente.get(zustand.aktiv);
    const ziel = [aktiv, ...ersatz].find((el) => el && el.isConnected);
    (ziel || flaeche).focus({ preventScroll: true });
  }

  function auf(id: AppId, von: HTMLElement): void {
    zuletztGeoeffnet = performance.now();
    if (!fensterVon(id)) ausloeser.set(id, von);
    setze(oeffne(zustand, id, mass()));
    fokussiere();
  }

  function zu(id: AppId): void {
    setze(schliesse(zustand, id));
    fokussiere(ausloeser.get(id), leistenplatz(id));
  }

  function ablegen(id: AppId): void {
    setze(minimiere(zustand, id));
    fokussiere(leistenplatz(id));
  }

  const maximieren = (id: AppId) => {
    if (id !== "willkommen") setze(maximiere(zustand, id, mass()));
  };

  /** Stellt die Symbole rechts oben untereinander, bei wenig Höhe in mehreren Spalten. */
  function ordne(): void {
    const { w, h } = mass();
    const zeilen = Math.max(1, Math.floor((h - 112) / 112));
    symbole.querySelectorAll<HTMLElement>(".symbol").forEach((s, i) => {
      s.style.left = `${w - 122 - Math.floor(i / zeilen) * 112}px`;
      s.style.top = `${20 + (i % zeilen) * 112}px`;
    });
  }

  function verschiebeFenster(e: PointerEvent, id: AppId): void {
    let start: Lage;
    ziehe(
      e,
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

  function verschiebeSymbol(e: PointerEvent, s: HTMLElement): void {
    const x = s.offsetLeft;
    const y = s.offsetTop;
    const { w, h } = mass();
    ziehe(
      e,
      () => (gezogen = true),
      (dx, dy) => {
        s.style.left = `${Math.max(0, Math.min(w - s.offsetWidth, x + dx))}px`;
        s.style.top = `${Math.max(0, Math.min(h - s.offsetHeight, y + dy))}px`;
      },
    );
  }

  flaeche.addEventListener("pointerdown", (e) => {
    gezogen = false;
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
        () => {},
        (dx, dy) => setze(aendereGroesse(zustand, id, kante, start, dx, dy)),
      );
    } else if (id) {
      if (ziel.closest(".titel") && !ziel.closest("button"))
        verschiebeFenster(e, id);
    } else if (s) verschiebeSymbol(e, s);
    else setze(nachVorn(zustand, null));
  });

  /** Der zweite Klick eines Doppelklicks träfe sonst etwas im gerade geöffneten Fenster oder legte es gleich ab. */
  const ausDoppelklick = (e: MouseEvent) =>
    e.detail > 1 && performance.now() - zuletztGeoeffnet < 500;

  wurzel.addEventListener("click", (e) => {
    if (ausDoppelklick(e)) return e.preventDefault();
    const b = (e.target as HTMLElement).closest<HTMLElement>("button");
    if (!b) return;
    const el = b.closest<HTMLElement>(".fenster");
    const eigenes = el?.dataset.id as AppId | undefined;
    const { id, dock, auf: ziel, tu, zoom } = b.dataset;
    if (b.matches(".symbol")) {
      // Nach dem Ziehen kommt beim Loslassen auch ein Klick. Enter (detail 0) öffnet immer
      if (!(gezogen && e.detail)) auf(id as AppId, b);
    } else if (dock) {
      if (zustand.aktiv === dock) ablegen(dock);
      else auf(dock as AppId, b);
    } else if (ziel) auf(ziel as AppId, b);
    else if (eigenes && tu === "mini") ablegen(eigenes);
    else if (eigenes && tu === "maxi") maximieren(eigenes);
    else if (eigenes && tu === "zu") zu(eigenes);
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
    if (!el || ausDoppelklick(e)) return;
    if (ziel.closest(".titel") && !ziel.closest("button"))
      maximieren(el.dataset.id as AppId);
  });

  // Wer mit Tab in ein anderes Fenster springt, holt es nach vorn
  flaeche.addEventListener("focusin", (e) => {
    const el = (e.target as HTMLElement).closest<HTMLElement>(".fenster");
    const id = el?.dataset.id as AppId | undefined;
    if (id && zustand.aktiv !== id) setze(nachVorn(zustand, id));
  });

  wurzel.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      const oberstes = zustand.fenster.findLast((f) => !f.minimiert);
      if (oberstes) zu(oberstes.id);
      return;
    }
    const s = (e.target as HTMLElement).closest<HTMLElement>(".symbol");
    if (!s || !e.key.startsWith("Arrow")) return;
    e.preventDefault();
    naechstes(
      s,
      e.key,
      symbole.querySelectorAll<HTMLElement>(".symbol"),
    )?.focus();
  });

  addEventListener("resize", () => {
    ordne();
    setze(passeEin(zustand, mass()));
  });

  const feste = LEISTE.filter((id) => id !== "papierkorb");
  symbole.innerHTML = DESKTOP.map(symbolHtml).join("");
  leiste.innerHTML = `${feste.map(leistenKnopf).join("")}<div class="offen"></div><hr>${leistenKnopf("papierkorb")}`;
  ordne();
  zeichne();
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

  const freigeben = () => {
    wurzel.classList.remove("gesperrt");
    sperre.hidden = true;
    for (const b of bereiche) b.inert = false;
  };
  const anmelden = () => {
    if (!gesperrt()) return;
    anmeldung.setze(true);
    freigeben();
    flaeche.focus({ preventScroll: true });
  };

  wurzel.insertAdjacentHTML("afterbegin", symbolVorrat());
  uhrStarten(wurzel);
  if (wurzel.classList.contains("pc")) fensterStarten(wurzel);
  if (!gesperrt()) freigeben();
  sperre.addEventListener("click", anmelden);
  document.addEventListener("keydown", (e) => {
    if (!gesperrt() || e.repeat || (e.key !== "Enter" && e.key !== " ")) return;
    e.preventDefault();
    anmelden();
  });
}
