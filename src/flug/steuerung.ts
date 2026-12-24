import type { Halt } from "./daten";
import { type Fahrtempo, naechstesTempo, TEMPO_START } from "./tempo";

/** Was der Abspieler tun soll. Die Steuerung selbst kennt weder DOM noch Video. */
export type Befehl =
  /** Video der Richtung auf Bild `ab` stellen und mit `tempo` abspielen, danach jedes Bild an `bild()` melden. */
  | { art: "fahren"; richtung: 1 | -1; ab: number; tempo: number }
  | { art: "tempo"; tempo: number }
  /** Pausieren, genau auf Bild `k` stellen, danach `angehalten(k)` melden. */
  | { art: "anhalten"; k: number }
  /** Haltbild des Halts überblenden, danach `geblendet()` melden. */
  | { art: "blenden"; halt: number }
  /** Tafel des Halts zeigen, `null` blendet alle aus. */
  | { art: "tafel"; halt: number | null }
  /** Durchsage „Nächster Halt“ gut eine Sekunde vor Ankunft. */
  | { art: "durchsage"; halt: number }
  /** Die laufende Fahrt hat ein neues Ziel: Anzeige „Nächster Halt“ auf diesen Halt stellen. */
  | { art: "ziel"; halt: number };

/** Ab so vielen Halten Abstand wird übergeblendet statt gefahren (beim Start, während einer Fahrt einer mehr). */
const WEIT = 4;
const FPS = 60;

/**
 * Sekunde im Video der Richtung, an der Bild `k` (ab 0, im Vorwärts-Video gezählt) steht, auf die Bildmitte gezielt.
 * Das Rückwärts-Video enthält dieselben `n` Bilder in umgekehrter Folge.
 */
export function zeitImVideo(richtung: 1 | -1, k: number, n: number): number {
  return ((richtung > 0 ? k : n - 1 - k) + 0.5) / FPS;
}

/** Bild (ab 0, im Vorwärts-Video gezählt), das das Video der Richtung zur Sekunde `t` zeigt. */
export function bildBeiZeit(richtung: 1 | -1, t: number, n: number): number {
  const j = Math.floor(t * FPS + 1e-3);
  return richtung > 0 ? j : n - 1 - j;
}

type Zustand = "steht" | "faehrt" | "haelt" | "blendet";

/**
 * Zustandsmaschine der Fahrt durch die Stadt (Logik des Mocks B6). Ein neues Ziel, während die Steuerung auf den
 * Abspieler wartet (`haelt`, `blendet`), wird nur gemerkt. Erst `angehalten` oder `geblendet` entscheidet, ob die
 * Tafel kommt oder die Fahrt weitergeht. So zeigt sie nie die Tafel eines Hauses, an dem das Bild nicht steht.
 */
export class Steuerung {
  private zustand: Zustand = "steht";
  private pos = 0;
  private hierI: number | null = 0;
  private zielI = 0;
  private bereit = false;
  private blendZiel = 0;
  private fahrt:
    | (Fahrtempo & { richtung: 1 | -1; tempo: number; durchsage: boolean })
    | null = null;

  private readonly halte: readonly Halt[];
  private readonly o: { tempo: number; reduziert: boolean };

  constructor(
    halte: readonly Halt[],
    o: { tempo: number; reduziert: boolean },
  ) {
    this.halte = halte;
    this.o = o;
  }

  /** Halt, an dem die Fahrt steht, sonst `null`. */
  get hier(): number | null {
    return this.hierI;
  }

  /** Halt, zu dem die Fahrt gerade geht oder an dem sie steht. */
  get zielHalt(): number {
    return this.zielI;
  }

  /** Beide Videos sind geladen: Ab jetzt wird gefahren statt nur übergeblendet. */
  videosBereit(): void {
    this.bereit = true;
  }

  /** Der Browser spielt die Videos nicht ab: ab jetzt nur Überblendung, eine laufende Fahrt blendet zum Ziel. */
  videosAus(): Befehl[] {
    this.bereit = false;
    if (this.zustand !== "faehrt") return [];
    this.fahrt = null;
    return this.blende(this.zielI);
  }

  /** Neues Ziel aus Scrollen, Tasten oder Liniennetz. */
  ziel(i: number): Befehl[] {
    if (i === this.zielI && this.zustand !== "steht") return [];
    this.zielI = i;
    if (this.zustand === "haelt" || this.zustand === "blendet") return [];
    if (this.zustand === "faehrt") return this.zielWaehrendFahrt();
    return this.starte();
  }

  /** Das Video zeigt Bild `k`. */
  bild(k: number): Befehl[] {
    const f = this.fahrt;
    if (this.zustand !== "faehrt" || !f) return [];
    this.pos = k;
    const zielK = this.halte[this.zielI].k;
    const rest = (zielK - k) * f.richtung;
    if (rest < 0) return this.anhalten(k);
    const b: Befehl[] = [];
    const alt = f.tempo;
    Object.assign(f, this.tempo(k, f));
    if (Math.abs(f.tempo - alt) > 0.01)
      b.push({ art: "tempo", tempo: f.tempo });
    if (
      !f.durchsage &&
      rest / FPS / Math.max(0.3, f.tempo) < 1.1 &&
      this.halteVoraus(k, f.richtung) <= 1
    ) {
      f.durchsage = true;
      b.push({ art: "durchsage", halt: this.zielI });
    }
    // Das nächste Bild ist das Ziel: anhalten, während es angezeigt wird
    if (rest <= 1) b.push(...this.anhalten(zielK));
    return b;
  }

  /** Das Video steht genau auf Bild `k`. */
  angehalten(k: number): Befehl[] {
    if (this.zustand !== "haelt") return [];
    this.zustand = "steht";
    this.fahrt = null;
    this.pos = k;
    const i = this.halte.findIndex((h) => h.k === k);
    this.hierI = i < 0 ? null : i;
    return i === this.zielI ? this.ankunft() : this.starte();
  }

  /** Die Überblendung ist fertig, das Haltbild steht. */
  geblendet(): Befehl[] {
    if (this.zustand !== "blendet") return [];
    this.zustand = "steht";
    this.hierI = this.blendZiel;
    this.pos = this.halte[this.blendZiel].k;
    return this.zielI === this.blendZiel ? this.ankunft() : this.starte();
  }

  private starte(): Befehl[] {
    const richtung = Math.sign(this.halte[this.zielI].k - this.pos) as
      1 | -1 | 0;
    if (richtung === 0) return this.ankunft();
    if (this.o.reduziert || !this.bereit) return this.blende(this.zielI);
    if (this.halteVoraus(this.pos, richtung) >= WEIT)
      return this.blende(this.zielI - richtung);
    const f = {
      richtung,
      rate: TEMPO_START,
      schnell: false,
      tempo: TEMPO_START,
      durchsage: false,
    };
    Object.assign(f, this.tempo(this.pos, f));
    this.fahrt = f;
    this.zustand = "faehrt";
    this.hierI = null;
    return [
      { art: "tafel", halt: null },
      { art: "fahren", richtung, ab: this.pos, tempo: f.tempo },
    ];
  }

  private zielWaehrendFahrt(): Befehl[] {
    const f = this.fahrt!;
    const hinten = (this.halte[this.zielI].k - this.pos) * f.richtung <= 0;
    if (hinten || this.halteVoraus(this.pos, f.richtung) > WEIT)
      return this.anhalten(this.pos);
    f.durchsage = false;
    return [{ art: "ziel", halt: this.zielI }];
  }

  private anhalten(k: number): Befehl[] {
    this.zustand = "haelt";
    return [{ art: "anhalten", k }];
  }

  private blende(i: number): Befehl[] {
    this.zustand = "blendet";
    this.blendZiel = i;
    this.hierI = null;
    return [
      { art: "tafel", halt: null },
      { art: "blenden", halt: i },
    ];
  }

  private ankunft(): Befehl[] {
    this.hierI = this.zielI;
    this.pos = this.halte[this.zielI].k;
    return [{ art: "tafel", halt: this.zielI }];
  }

  /** Halte zwischen Bild `k` und dem Ziel, ohne den, an dem `k` gerade steht. */
  private halteVoraus(k: number, richtung: number): number {
    const zielK = this.halte[this.zielI].k;
    return this.halte.filter(
      (h) => (h.k - k) * richtung > 0 && (zielK - h.k) * richtung >= 0,
    ).length;
  }

  private tempo(k: number, f: Fahrtempo & { richtung: 1 | -1 }) {
    const vor = this.halte[this.zielI - f.richtung] ?? this.halte[this.zielI];
    return naechstesTempo(f, {
      k,
      richtung: f.richtung,
      zielK: this.halte[this.zielI].k,
      vorZielK: vor.k,
      halteVoraus: this.halteVoraus(k, f.richtung),
      grund: this.o.tempo,
    });
  }
}
