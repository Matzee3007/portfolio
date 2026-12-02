import Phaser from "phaser";
import { inselHoertTasten } from "../ansicht";
import { type Seite, blaettern, buchHtml, seitenTitel } from "../buch";
import { ganzzahligerZoom, rahmenInPixeln } from "../massstab";
import { type Ort, naechsterOrt } from "../naehe";
import { type Projekt, projekte } from "../projekte";
import { Spielfigur, aufSeite } from "./spielfigur";

/** Größe des Raums in Pixeln: 12 × 10 Kacheln zu 16 Pixeln. */
export const RAUM_BREITE = 192;
export const RAUM_HOEHE = 160;

/** Abstand in Pixeln, bis zu dem eine Station die Spielfigur bemerkt. */
export const REICHWEITE_STATION = 20;

/** Kachelsätze des Raums: Name in Tiled → Datei unter public/. */
const KACHELSAETZE: Record<string, string> = {
  TilesetInteriorFloor: "haus/TilesetInteriorFloor.png",
  TilesetWallSimple: "haus/TilesetWallSimple.png",
  TilesetElement: "insel/TilesetElement.png",
  HausGegenstaende: "haus/HausGegenstaende.png",
};

/** Eine Station: Punkt davor (zum Annähern) und Rahmen um das Möbelstück, beides in Weltpixeln. */
type Station = Ort & {
  id: Seite;
  rahmen: { x: number; y: number; b: number; h: number };
};

type Buchtasten = Record<
  "zurueck" | "vor" | "hinaus",
  Phaser.Input.Keyboard.Key
>;

/** Abstand in Pixeln, ab dem die Spielfigur auf der Tür des Raums steht. */
const REICHWEITE_TUER = 6;

/**
 * Das Hausinnere: ein Raum für alle Häuser, links das Spielfeld, rechts das Buch (`#buch` in index.html).
 * Wird von der Insel mit `scene.switch("haus", { projekt })` geöffnet.
 */
export class HausSzene extends Phaser.Scene {
  private figur!: Spielfigur;
  private projekt: Projekt["id"] = "quiz-poker";
  private seite: Seite = "titel";
  private stationen: Station[] = [];
  private aktiveStation: Seite | null = null;
  private etiketten = new Map<Seite, HTMLElement>();
  private leuchten!: Phaser.GameObjects.Graphics;
  private tasten!: Buchtasten;
  private tuer!: Ort;
  private start!: Ort;
  private tuerVorher = false;
  /** Läuft gerade der Wechsel zurück auf die Insel? Dann ruht die Steuerung. */
  private wechselt = false;

  constructor() {
    super("haus");
  }

  init(daten: { projekt: Projekt["id"] }): void {
    this.projekt = daten.projekt;
  }

  preload(): void {
    this.load.tilemapTiledJSON("raum", "haus/raum.tmj");
    for (const [name, datei] of Object.entries(KACHELSAETZE)) {
      if (!this.textures.exists(name)) this.load.image(name, datei);
    }
  }

  create(): void {
    const karte = this.make.tilemap({ key: "raum" });
    const saetze = Object.keys(KACHELSAETZE).map((name) =>
      karte.addTilesetImage(name, name)!,
    );
    for (const ebene of ["boden", "deko", "dinge"])
      karte.createLayer(ebene, saetze);
    const hindernisse = karte
      .createLayer("hindernisse", saetze)!
      .setVisible(false);
    hindernisse.setCollisionByExclusion([-1]);
    karte.createLayer("oben", saetze)!.setDepth(10);

    const start = karte.findObject("orte", (o) => o.name === "start")!;
    const tuer = karte.findObject("orte", (o) => o.name === "tuer")!;
    this.start = { id: "start", x: start.x!, y: start.y! };
    this.tuer = { id: "tuer", x: tuer.x!, y: tuer.y! };
    this.figur = new Spielfigur(this, start.x!, start.y!, hindernisse, {
      breite: RAUM_BREITE,
      hoehe: RAUM_HOEHE,
    });
    this.stationenAnlegen(karte);
    this.leuchten = this.add.graphics().setDepth(4);

    const k = this.input.keyboard!;
    const C = Phaser.Input.Keyboard.KeyCodes;
    this.tasten = {
      zurueck: k.addKey(C.Q, false),
      vor: k.addKey(C.E, false),
      hinaus: k.addKey(C.ESC, false),
    };
    document.querySelector("#buch")!.addEventListener("click", (e) => {
      const knopf = (e.target as HTMLElement).closest<HTMLElement>(
        "[data-seite]",
      );
      if (!knopf) return;
      const seite = knopf.dataset.seite as Seite;
      this.buchZeigen(seite);
      // Das Buch wird neu gezeichnet, der alte Knopf ist weg. Mit der Tastatur (detail 0) den Fokus auf das neue
      // Lesezeichen setzen, damit Tab dort weitergeht. Nach einem Mausklick bleibt der Fokus frei für Q/E.
      if ((e as MouseEvent).detail === 0)
        document
          .querySelector<HTMLElement>(`#buch [data-seite="${seite}"]`)!
          .focus();
    });

    this.sichtbar(true);
    this.events.on("sleep", () => this.sichtbar(false));
    // Weckt die Insel das Haus erneut auf, läuft `init()` nicht noch einmal: Das Projekt kommt hier an.
    this.events.on("wake", (_: unknown, daten: { projekt: Projekt["id"] }) =>
      this.betreten(daten.projekt),
    );
    this.events.on("resume", () => this.input.keyboard!.resetKeys());
    this.buchZeigen("titel");
    this.kameraAnpassen();
    this.scale.on("resize", this.kameraAnpassen, this);
    this.cameras.main.fadeIn(300);
    // Wurde die Textliste schon geöffnet, bevor der Raum stand, hat Phaser das Pausieren ignoriert: nachholen.
    if (!document.querySelector<HTMLElement>("#textliste")!.hidden)
      this.scene.pause();
  }

  /** Neuer Besuch (auch bei schon angelegter Szene): Figur an den Start, Titelseite, einblenden. */
  private betreten(projekt: Projekt["id"]): void {
    this.projekt = projekt;
    this.figur.setzen(this.start.x, this.start.y, "oben");
    this.aktiveStation = null;
    this.leuchtenZeichnen();
    this.buchZeigen("titel");
    this.tuerVorher = false;
    this.wechselt = false;
    this.input.keyboard!.resetKeys();
    this.sichtbar(true);
    this.kameraAnpassen();
    this.cameras.main.fadeIn(300);
  }

  /** Figur geht durch die Tür hinaus, das Bild blendet aus, dann ist die Insel wieder da. */
  private async verlassen(): Promise<void> {
    this.wechselt = true;
    await this.figur.laufenNach(this.tuer.x, this.tuer.y + 6, "unten", 200);
    this.cameras.main.fadeOut(300);
    this.cameras.main.once("camerafadeoutcomplete", () =>
      this.scene.switch("insel"),
    );
  }

  update(): void {
    if (this.wechselt) return;
    this.figur.steuern();

    const hoert = inselHoertTasten(document.activeElement?.tagName);
    const zurueck =
      Phaser.Input.Keyboard.JustDown(this.tasten.zurueck) && hoert;
    const vor = Phaser.Input.Keyboard.JustDown(this.tasten.vor) && hoert;
    if (zurueck) this.buchZeigen(blaettern(this.seite, -1));
    if (vor) this.buchZeigen(blaettern(this.seite, 1));
    if (Phaser.Input.Keyboard.JustDown(this.tasten.hinaus) && hoert) {
      void this.verlassen();
      return;
    }
    // Die Tür zählt nur beim Betreten, nicht solange die Figur noch darauf steht.
    const aufTuer =
      naechsterOrt(this.figur.fuesse(), [this.tuer], REICHWEITE_TUER) !== null;
    if (aufTuer && !this.tuerVorher) {
      void this.verlassen();
      return;
    }
    this.tuerVorher = aufTuer;

    // Eine Station schlägt ihre Seite nur beim Herantreten auf, danach darf man frei blättern.
    const station = naechsterOrt(
      this.figur.fuesse(),
      this.stationen,
      REICHWEITE_STATION,
    ) as Seite | null;
    if (station !== this.aktiveStation) {
      this.aktiveStation = station;
      if (station) this.buchZeigen(station);
      this.leuchtenZeichnen();
    }
    this.htmlPlatzieren();
  }

  private stationenAnlegen(karte: Phaser.Tilemaps.Tilemap): void {
    const wert = (o: Phaser.Types.Tilemaps.TiledObject, name: string): string =>
      (o.properties as { name: string; value: string }[]).find(
        (p) => p.name === name,
      )!.value;
    const ebene = document.querySelector<HTMLElement>("#stationen")!;
    for (const o of karte.getObjectLayer("orte")!.objects) {
      if (o.name !== "station") continue;
      const id = wert(o, "seite") as Seite;
      this.stationen.push({
        id,
        x: o.x!,
        y: o.y!,
        rahmen: rahmenInPixeln(wert(o, "rahmen")),
      });
      const etikett = document.createElement("span");
      etikett.className = "schild-etikett station-etikett";
      etikett.textContent = seitenTitel(id);
      ebene.append(etikett);
      this.etiketten.set(id, etikett);
    }
  }

  private buchZeigen(seite: Seite): void {
    this.seite = seite;
    const projekt = projekte.find((p) => p.id === this.projekt)!;
    const buch = document.querySelector<HTMLElement>("#buch")!;
    buch.innerHTML = buchHtml(projekt, seite);
    // Jede Seite beginnt oben, auch wenn die vorige heruntergescrollt war.
    buch.scrollTop = 0;
  }

  /** Leuchtender Rahmen um das Möbelstück der aktiven Station. */
  private leuchtenZeichnen(): void {
    this.leuchten.clear();
    const s = this.stationen.find((st) => st.id === this.aktiveStation);
    for (const [id, etikett] of this.etiketten)
      etikett.classList.toggle("aktiv", id === this.aktiveStation);
    if (!s) return;
    this.leuchten
      .lineStyle(1, 0xffe066, 1)
      .strokeRect(
        s.rahmen.x - 1,
        s.rahmen.y - 1,
        s.rahmen.b + 2,
        s.rahmen.h + 2,
      );
    this.leuchten
      .fillStyle(0xffe066, 0.18)
      .fillRect(s.rahmen.x, s.rahmen.y, s.rahmen.b, s.rahmen.h);
  }

  /** Etiketten über den Möbeln, auch nach Größenänderung. */
  private htmlPlatzieren(): void {
    for (const s of this.stationen) {
      const p = aufSeite(this, s.rahmen.x + s.rahmen.b / 2, s.rahmen.y - 2);
      const etikett = this.etiketten.get(s.id)!;
      etikett.style.left = `${p.x}px`;
      etikett.style.top = `${p.y}px`;
    }
  }

  /** Buch, Etiketten und Hinweis des Raums zeigen (Haus aktiv) oder verstecken (Haus schläft). */
  private sichtbar(an: boolean): void {
    document.querySelector<HTMLElement>("#buch")!.hidden = !an;
    document.querySelector<HTMLElement>("#stationen")!.hidden = !an;
    document.querySelector<HTMLElement>("#hinweis-haus")!.hidden = !an;
    document.querySelector<HTMLElement>("#hinweis")!.hidden = an;
  }

  /** Raum links neben dem Buch, ganzzahlig vergrößert und mittig in seinem Bereich. */
  private kameraAnpassen(): void {
    const buch = document.querySelector<HTMLElement>("#buch")!;
    const breite = this.scale.width - buch.offsetWidth;
    const hoehe = this.scale.height;
    this.cameras.main
      .setViewport(0, 0, breite, hoehe)
      .setBackgroundColor("#1c1712")
      .setZoom(ganzzahligerZoom(breite, hoehe, RAUM_BREITE, RAUM_HOEHE))
      .centerOn(RAUM_BREITE / 2, RAUM_HOEHE / 2);
  }
}
