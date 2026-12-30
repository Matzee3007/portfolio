import { skalierung, type WebProgramm } from "./programme";

const GEDULD_MS = 12_000;

/** Begleitet ein geöffnetes Programmfenster: zeigt die Seite, sobald sie geladen ist, hilft weiter, wenn das zu lange
    dauert, und passt sie der Größe des Fensters an. */
export function programmStarten(fenster: HTMLElement, g: WebProgramm): void {
  const buehne = fenster.querySelector<HTMLElement>(".buehne")!;
  const seite = fenster.querySelector("iframe")!;
  const uhr = setTimeout(() => {
    fenster.querySelector(".laden p")!.textContent =
      "Das dauert länger als sonst. Über „In neuem Tab öffnen“ geht es auch ohne Fenster.";
  }, GEDULD_MS);
  seite.addEventListener(
    "load",
    () => {
      clearTimeout(uhr);
      buehne.classList.add("da");
    },
    { once: true },
  );
  const beobachter = new ResizeObserver(() => {
    if (!buehne.isConnected) {
      clearTimeout(uhr);
      return beobachter.disconnect();
    }
    // Minimiert hat die Bühne keine Größe
    if (!buehne.clientWidth) return;
    const { w, h, k } = skalierung(g, {
      w: buehne.clientWidth,
      h: buehne.clientHeight,
    });
    Object.assign(seite.style, {
      width: `${w}px`,
      height: `${h}px`,
      transform: k < 1 ? `scale(${k})` : "",
    });
  });
  beobachter.observe(buehne);
}
