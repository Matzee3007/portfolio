/** Größe der Insel in Pixeln: 30 × 17 Kacheln zu 16 Pixeln. */
export const INSEL_BREITE = 480;
export const INSEL_HOEHE = 272;

/**
 * Größter ganzzahliger Faktor, mit dem eine Welt (ohne Angabe: die Insel) in den Bereich passt, mindestens 1.
 * Nur so bleiben Pixel scharf.
 */
export function ganzzahligerZoom(
  fensterBreite: number,
  fensterHoehe: number,
  weltBreite = INSEL_BREITE,
  weltHoehe = INSEL_HOEHE,
): number {
  return Math.max(
    1,
    Math.floor(Math.min(fensterBreite / weltBreite, fensterHoehe / weltHoehe)),
  );
}

/**
 * Rechnet einen Punkt der Welt in Pixel auf dem Spielfeld um, z. B. um eine HTML-Box über ein Schild zu legen.
 * `scrollX`/`scrollY` sind die linke obere Ecke des sichtbaren Ausschnitts in der Welt
 * (in Phaser `camera.worldView.x`/`.y`, nicht `camera.scrollX`, das bei Zoom um die Mitte rechnet).
 */
export function weltZuBildschirm(
  welt: { x: number; y: number },
  kamera: { scrollX: number; scrollY: number; zoom: number },
): { x: number; y: number } {
  return {
    x: (welt.x - kamera.scrollX) * kamera.zoom,
    y: (welt.y - kamera.scrollY) * kamera.zoom,
  };
}

/**
 * Wandelt einen Rahmen aus Tiled („x,y,breite,höhe“ in Kacheln) in Pixel um.
 * Wirft bei einem Tippfehler, damit er sofort auffällt und nicht als unsichtbarer Rahmen endet.
 */
export function rahmenInPixeln(
  text: string,
  kachel = 16,
): { x: number; y: number; b: number; h: number } {
  const zahlen = text.split(",").map(Number);
  if (zahlen.length !== 4 || zahlen.some((z) => !Number.isFinite(z))) {
    throw new Error(`Ungültiger rahmen „${text}“, erwartet „x,y,breite,höhe“`);
  }
  const [x, y, b, h] = zahlen.map((z) => z * kachel);
  return { x, y, b, h };
}
