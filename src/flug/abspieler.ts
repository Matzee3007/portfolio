import { PROFIL } from "../profil";
import { type Projekt, projekte } from "../projekte";
import { bildlage } from "./ausschnitt";
import { FLUG } from "./daten";
import { type Bildlage, flaecheZeigen } from "./overlay";
import {
  bannerHtml,
  haltText,
  introHtml,
  kontaktTafelHtml,
  leinwandHtml,
  leisteHtml,
  tafelHtml,
  totaleHtml,
} from "./stadt-html";
import { type Befehl, bildBeiZeit, Steuerung, zeitImVideo } from "./steuerung";

/** Dauer der Überblendung zwischen zwei Haltbildern, wie `transition` in `stadt.css`. */
const BLENDE_MS = 350;
const FPS = 60;
const FARBE = {
  spieleabend: "#e9a23b",
  "ki-news": "#5fb3d9",
  sport: "#79c27b",
  rand: "#c9ced1",
};

/** Ein Video mit dem Bild, auf dem es steht (`k`), und einer Marke gegen überholte Rückrufe (`tok`). */
type Video = HTMLVideoElement & { k?: number | null; tok?: number };

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

/** Lädt eine Datei ganz und meldet den Fortschritt (0 bis 1). Videos laufen als Blob, weil Cloudflare keine Range-Anfragen beantwortet (ADR 0011). */
async function ganzLaden(
  adresse: string,
  fortschritt: (anteil: number) => void,
): Promise<Blob> {
  const antwort = await fetch(adresse);
  if (!antwort.ok || !antwort.body)
    throw new Error(`${adresse}: ${antwort.status}`);
  const gesamt = Number(antwort.headers.get("content-length")) || 0;
  const leser = antwort.body.getReader();
  const teile: Uint8Array<ArrayBuffer>[] = [];
  let da = 0;
  for (;;) {
    const { done, value } = await leser.read();
    if (done) break;
    teile.push(value);
    da += value.length;
    if (gesamt) fortschritt(da / gesamt);
  }
  return new Blob(teile, { type: "video/mp4" });
}

/**
 * Startet den Flug durch die Stadt in `wurzel` (enthält `.fahrt` und `.halte` aus `index.html`): Tafeln, Banner,
 * Leiste und Halte-Abschnitte einsetzen, Videos laden, Scrollen und Klicks an die `Steuerung` geben und ihre Befehle
 * an Videos und Anzeige ausführen.
 */
export function stadtStarten(wurzel: HTMLElement): void {
  const H = FLUG.halte;
  const N = FLUG.n;
  const reduziert = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fahrtEl = wurzel.querySelector<HTMLElement>(".fahrt")!;
  const halteEl = wurzel.querySelector<HTMLElement>(".halte")!;
  const buehne = fahrtEl.querySelector<HTMLElement>(".buehne")!;
  const vor = buehne.querySelector<HTMLVideoElement>("video.vor")! as Video;
  const rueck = buehne.querySelector<HTMLVideoElement>("video.rueck")! as Video;
  const blende = buehne.querySelector<HTMLImageElement>(".blende")!;
  const ueber = buehne.querySelector<HTMLElement>(".ueber")!;
  const naechst = buehne.querySelector<HTMLElement>(".naechst")!;
  const durchsage = buehne.querySelector<HTMLElement>(".durchsage")!;
  const laden = buehne.querySelector<HTMLElement>(".laden")!;
  const spalte = buehne.querySelector<HTMLElement>(".spalte")!;

  // ---------- Inhalte einsetzen ----------
  const haeuser = H.map((h) => projekte.find((p) => p.id === h.id)).filter(
    (p): p is Projekt => p !== undefined,
  );
  spalte.innerHTML = H.map((h) => {
    if (h.id === "intro") return introHtml(PROFIL, haeuser.length);
    if (h.id === "kontakt") return kontaktTafelHtml();
    if (h.id === "totale") return totaleHtml(haeuser.length);
    const i = haeuser.findIndex((p) => p.id === h.id);
    return tafelHtml(haeuser[i], i + 1, haeuser.length);
  }).join("");
  ueber.innerHTML = haeuser.map(bannerHtml).join("") + leinwandHtml();
  naechst.insertAdjacentHTML("beforebegin", leisteHtml(H, projekte));
  halteEl.innerHTML = H.map(
    (h, i) => `<div class="halt" data-i="${i}" id="halt-${h.id}"></div>`,
  ).join("");
  for (const el of [fahrtEl, halteEl])
    el.style.setProperty("--n", String(H.length));
  document.documentElement.classList.add("rastet");

  const tafeln = [...spalte.querySelectorAll<HTMLElement>("[data-stop]")];
  const halte = [...halteEl.querySelectorAll<HTMLElement>(".halt")];
  const knoepfe = [
    ...buehne.querySelectorAll<HTMLButtonElement>(".kapitel-nav button"),
  ];
  const linie = buehne.querySelector<HTMLElement>(".linie")!;
  const punkte = [...linie.querySelectorAll<HTMLElement>("li")];
  const zug = linie.querySelector<HTMLElement>(".zug")!;
  const verlaufI = buehne.querySelector<HTMLElement>(".verlauf i")!;
  const ladenText = laden.querySelector<HTMLElement>(".ltext")!;
  const ladenBalken = laden.querySelector<HTMLElement>(".balken i")!;
  const flaechen = [...ueber.querySelectorAll<HTMLElement>("[data-ue]")].map(
    (el) => ({
      el,
      f: FLUG.flaechen[el.dataset.ue!],
      groesse: { w: el.offsetWidth, h: el.offsetHeight },
    }),
  );
  const index = (id: string) => H.findIndex((h) => h.id === id);
  const farbe = (i: number) =>
    FARBE[haeuser.find((p) => p.id === H[i].id)?.viertel ?? "rand"];

  // Liniennetz: Farbe je Viertel vom ersten Haus bis zum ersten Haus des nächsten Viertels, danach grau
  const kapitelZiele = knoepfe.map((b) => index(b.dataset.ziel!));
  kapitelZiele
    .slice(1)
    .forEach((z, j) =>
      linie
        .querySelector("ol")!
        .style.setProperty(`--k${j + 1}`, String(z / (H.length - 1))),
    );

  // ---------- Anzeige ----------
  let posK = 0;
  let lage: Bildlage = { versatzX: 0, versatzY: 0, massstab: 1 };
  let letztePos = "";

  function setzePos(k: number): void {
    const b = bildlage(
      buehne.clientWidth,
      buehne.clientHeight,
      FLUG.fokus,
      FLUG.vm,
      k,
    );
    lage = b.lage;
    if (b.objectPosition === letztePos) return;
    letztePos = b.objectPosition;
    for (const el of [vor, rueck, blende])
      el.style.objectPosition = b.objectPosition;
    buehne.style.backgroundPosition = b.objectPosition;
  }

  function ueberZeige(k: number): void {
    for (const { el, f, groesse } of flaechen) {
      const z = flaecheZeigen(f, k, groesse, lage);
      el.style.opacity = z ? z.deckkraft.toFixed(3) : "0";
      if (z) el.style.transform = z.transform;
    }
  }

  function zugZeigen(k: number): void {
    const n = H.length - 1;
    let i = 0;
    while (i < n - 1 && H[i + 1].k <= k) i++;
    const t = clamp((k - H[i].k) / (H[i + 1].k - H[i].k), 0, 1);
    const a = punkte[0].offsetLeft + 6;
    const b = punkte[n].offsetLeft + 6;
    zug.style.left = `${(a + ((b - a) * (i + t)) / n).toFixed(1)}px`;
  }

  /** Alles, was vom Videobild abhängt: Ausschnitt, Verlauf, Zug im Liniennetz, Overlay. */
  function zeige(k: number): void {
    posK = k;
    setzePos(k);
    verlaufI.style.transform = `scaleX(${(k / (N - 1)).toFixed(4)})`;
    zugZeigen(k);
    ueberZeige(k);
  }

  function zeigeTafel(i: number | null): void {
    for (const t of tafeln)
      t.classList.toggle("an", i !== null && t.dataset.stop === H[i].id);
  }

  /** Kapitel der Leiste, in dem Halt `i` liegt. An der Totale ist keines hervorgehoben. */
  function markiere(i: number): void {
    let aktuell: HTMLButtonElement | null = null;
    knoepfe.forEach((b, j) => {
      if (kapitelZiele[j] <= i) aktuell = b;
    });
    if (i === H.length - 1) aktuell = null;
    for (const b of knoepfe) b.toggleAttribute("aria-current", b === aktuell);
  }

  let durchsageGezeigt = false;
  function fahrtAnzeigen(z: number): void {
    punkte.forEach((p, j) => {
      p.classList.remove("an");
      p.classList.toggle("ziel", j === z);
    });
    linie.classList.add("faehrt");
    durchsageGezeigt = false;
    durchsage.classList.remove("an");
    const t = haltText(H[z].id, projekte);
    naechst.querySelector("b")!.textContent = t.name;
    naechst.querySelector("span")!.textContent = t.unter;
    naechst.style.setProperty("--kf", farbe(z));
    naechst.classList.add("an");
    markiere(z);
  }

  function durchsageZeigen(z: number): void {
    durchsageGezeigt = true;
    const t = haltText(H[z].id, projekte);
    const rand = H[z].id === "kontakt" || H[z].id === "totale";
    durchsage.querySelector("small")!.textContent = rand
      ? t.unter
      : `Nächster Halt · ${t.unter.split(" · ")[0]}`;
    durchsage.querySelector("b")!.textContent = t.name;
    durchsage.classList.add("an");
  }

  function ankunftAnzeigen(i: number): void {
    linie.classList.remove("faehrt");
    naechst.classList.remove("an");
    punkte.forEach((p, j) => {
      p.classList.toggle("an", j === i);
      p.classList.remove("ziel");
    });
    setTimeout(
      () => {
        if (steuerung.hier === i) durchsage.classList.remove("an");
      },
      durchsageGezeigt ? 650 : 0,
    );
    markiere(i);
  }

  // ---------- Videos ----------
  let aktiv: Video = vor;
  let bereit = false;
  /** Zählt Fahrten hoch: Rückrufe einer abgelösten Fahrt laufen ins Leere. */
  let fahrtNr = 0;
  const richtung = (v: Video) => (v === vor ? 1 : -1);
  const andere = (v: Video) => (v === vor ? rueck : vor);

  /** Video `v` pausiert auf Bild `k` stellen, `fertig`, sobald das Bild angezeigt wird. */
  function stelle(v: Video, k: number, fertig?: () => void): void {
    if (v.k === k && !v.seeking) {
      fertig?.();
      return;
    }
    const tok = (v.tok = (v.tok ?? 0) + 1);
    let erledigt = false;
    const ok = () => {
      if (erledigt || v.tok !== tok) return;
      erledigt = true;
      v.k = k;
      fertig?.();
    };
    v.requestVideoFrameCallback(ok);
    v.addEventListener(
      "seeked",
      () => requestAnimationFrame(() => requestAnimationFrame(ok)),
      { once: true },
    );
    v.currentTime = zeitImVideo(richtung(v), k, N);
  }

  function oben(v: Video): void {
    aktiv = v;
    v.classList.add("oben");
    andere(v).classList.remove("oben");
  }

  function fahren(b: Extract<Befehl, { art: "fahren" }>): void {
    const v = b.richtung > 0 ? vor : rueck;
    const nr = ++fahrtNr;
    fahrtAnzeigen(steuerung.zielHalt);
    stelle(v, b.ab, () => {
      if (nr !== fahrtNr) return;
      oben(v);
      // Nach einer Überblendung ohne Videos (Laden lief noch) das Video sichtbar machen
      buehne.classList.add("bereit");
      blende.classList.remove("an");
      v.k = null;
      v.playbackRate = b.tempo;
      const schritt: VideoFrameRequestCallback = (_jetzt, meta) => {
        if (nr !== fahrtNr) return;
        const k = bildBeiZeit(b.richtung, meta.mediaTime, N);
        zeige(k);
        ausfuehren(steuerung.bild(k));
        if (nr === fahrtNr) v.requestVideoFrameCallback(schritt);
      };
      v.requestVideoFrameCallback(schritt);
      // Lehnt der Browser das Abspielen ab (z. B. iPhone im Stromsparmodus), bleibt es bei Überblendungen
      v.play().catch((e: unknown) => {
        if (nr !== fahrtNr) return;
        if (e instanceof DOMException && e.name === "AbortError") return;
        ++fahrtNr;
        bereit = false;
        v.pause();
        ausfuehren(steuerung.videosAus());
      });
    });
  }

  /** Anhalten, genau auf Bild `k` stellen. Läuft das Video, steht das Ziel als nächstes Bild an: es erst zeigen lassen. */
  function anhalten(k: number): void {
    const v = aktiv;
    const nr = ++fahrtNr;
    const warte = v.paused ? 0 : 1000 / FPS / v.playbackRate;
    setTimeout(() => {
      if (nr !== fahrtNr) return;
      v.pause();
      v.k = null;
      stelle(v, k, () => {
        if (nr !== fahrtNr) return;
        zeige(k);
        ausfuehren(steuerung.angehalten(k));
      });
    }, warte);
  }

  /** Überblendung über das Haltbild von Halt `i` (weite Sprünge, reduzierte Bewegung, Videos noch nicht da). */
  function blendeZu(i: number): void {
    const nr = ++fahrtNr;
    ueber.classList.add("aus");
    fahrtAnzeigen(steuerung.zielHalt);
    if (blende.classList.contains("an")) {
      // Liegt schon ein Haltbild oben, wird es zum Hintergrund, und das neue blendet darüber
      buehne.style.backgroundImage = `url(${blende.getAttribute("src")})`;
      buehne.classList.remove("bereit");
      blende.style.transition = "none";
      blende.classList.remove("an");
      void blende.offsetWidth;
      blende.style.transition = "";
    }
    letztePos = "";
    setzePos(H[i].k);
    const geladen = () => {
      blende.onload = blende.onerror = null;
      requestAnimationFrame(() => blende.classList.add("an"));
      setTimeout(() => {
        if (nr !== fahrtNr) return;
        zeige(H[i].k);
        const weiter = () => ausfuehren(steuerung.geblendet());
        if (!bereit || reduziert) {
          weiter();
          return;
        }
        buehne.classList.add("bereit");
        stelle(vor, H[i].k, () => {
          oben(vor);
          stelle(rueck, H[i].k);
          blende.classList.remove("an");
          weiter();
        });
      }, BLENDE_MS + 30);
    };
    const adresse = `/flug/halt/${H[i].id}.webp`;
    if (blende.getAttribute("src") === adresse && blende.complete) geladen();
    else {
      blende.onload = blende.onerror = geladen;
      blende.src = adresse;
    }
  }

  // ---------- Befehle der Steuerung ausführen ----------
  function ausfuehren(befehle: Befehl[]): void {
    for (const b of befehle) {
      if (b.art === "tafel") {
        zeigeTafel(b.halt);
        if (b.halt === null) continue;
        zeige(H[b.halt].k);
        ankunftAnzeigen(b.halt);
        ueber.classList.remove("aus");
        // Das andere Video wartet am selben Bild, damit eine Fahrt zurück sofort startet
        if (bereit && !reduziert) stelle(andere(aktiv), H[b.halt].k);
      } else if (b.art === "fahren") fahren(b);
      else if (b.art === "tempo") aktiv.playbackRate = b.tempo;
      else if (b.art === "anhalten") anhalten(b.k);
      else if (b.art === "blenden") blendeZu(b.halt);
      else if (b.art === "ziel") fahrtAnzeigen(b.halt);
      else durchsageZeigen(b.halt);
    }
  }

  const steuerung = new Steuerung(H, { tempo: 2, reduziert });

  // ---------- Scrollen, Kapitel, Größe ----------
  const beobachter = new IntersectionObserver(
    (eintraege) => {
      for (const e of eintraege)
        if (e.isIntersecting)
          ausfuehren(
            steuerung.ziel(Number((e.target as HTMLElement).dataset.i)),
          );
    },
    { rootMargin: "-50% 0px -50% 0px" },
  );
  for (const h of halte) beobachter.observe(h);
  knoepfe.forEach((b, j) =>
    b.addEventListener("click", () =>
      halte[kapitelZiele[j]].scrollIntoView({
        behavior: "instant",
        block: "start",
      }),
    ),
  );
  // Klick auf einen Punkt des Liniennetzes fährt zu diesem Halt (ADR 0007)
  for (const p of punkte)
    p.addEventListener("click", () =>
      halte[index(p.dataset.halt!)].scrollIntoView({
        behavior: "instant",
        block: "start",
      }),
    );
  addEventListener("resize", () => {
    letztePos = "";
    zeige(posK);
  });
  ausfuehren(steuerung.ziel(0));

  // ---------- Videos laden ----------
  // Ohne requestVideoFrameCallback (Firefox vor 132, Safari vor 15.4) lässt sich das Videobild nicht verfolgen
  if (
    reduziert ||
    !("requestVideoFrameCallback" in HTMLVideoElement.prototype)
  ) {
    laden.hidden = true;
    return;
  }
  const klein = innerWidth < 900 || matchMedia("(pointer: coarse)").matches;
  const endung = klein ? "-1280" : "";
  const anteil = [0, 0];
  const balken = () =>
    (ladenBalken.style.width = `${(50 * (anteil[0] + anteil[1])).toFixed(0)}%`);
  const bereitMachen = (v: Video, blob: Blob) =>
    new Promise<void>((fertig, fehler) => {
      v.addEventListener("canplaythrough", () => fertig(), { once: true });
      v.addEventListener("error", () => fehler(v.error), { once: true });
      v.preload = "auto";
      v.src = URL.createObjectURL(blob);
    });
  Promise.all(
    [vor, rueck].map((v, j) =>
      ganzLaden(`/flug/${v === vor ? "vor" : "rueck"}${endung}.mp4`, (a) => {
        anteil[j] = a;
        balken();
      }).then((blob) => bereitMachen(v, blob)),
    ),
  ).then(
    () => {
      ladenText.textContent = "Flug bereit";
      ladenBalken.style.width = "100%";
      setTimeout(() => laden.classList.add("weg"), 600);
      // Erst fahren, wenn das Video am aktuellen Bild steht. Kommt in der Zwischenzeit eine Überblendung, übernimmt sie.
      const nr = fahrtNr;
      const fertig = () => {
        bereit = true;
        steuerung.videosBereit();
      };
      if (steuerung.hier === null) {
        fertig();
        return;
      }
      stelle(vor, posK, () => {
        if (nr === fahrtNr) {
          buehne.classList.add("bereit");
          oben(vor);
          stelle(rueck, posK);
          blende.classList.remove("an");
        }
        fertig();
      });
    },
    () => {
      ladenText.textContent = "Flug nur als Bilder";
      setTimeout(() => laden.classList.add("weg"), 3000);
    },
  );
}
