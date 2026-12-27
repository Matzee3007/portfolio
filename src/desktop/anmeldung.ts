const SCHLUESSEL = "angemeldet";

/**
 * Merkt sich pro Tab, ob sich der Besucher angemeldet hat. `speicher` ist eine Funktion, weil schon der Zugriff auf
 * `sessionStorage` wirft, wenn der Browser Speicher sperrt. Dann erscheint die Anmeldung bei jedem Laden.
 */
export function merker(speicher: () => Storage): {
  istAngemeldet(): boolean;
  setze(an: boolean): void;
} {
  return {
    istAngemeldet() {
      try {
        return speicher().getItem(SCHLUESSEL) !== null;
      } catch {
        return false;
      }
    },
    setze(an) {
      try {
        if (an) speicher().setItem(SCHLUESSEL, "1");
        else speicher().removeItem(SCHLUESSEL);
      } catch {
        // Ohne Speicher gilt die Anmeldung nur bis zum Neuladen.
      }
    },
  };
}
