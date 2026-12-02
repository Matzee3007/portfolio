import Phaser from "phaser";
import { inselHoertTasten } from "../ansicht";
import { type Blick, TEMPO, blickrichtung, geschwindigkeit } from "../bewegung";
import {
  INSEL_BREITE,
  INSEL_HOEHE,
  ganzzahligerZoom,
  weltZuBildschirm,
} from "../massstab";
import { type Ort, REICHWEITE_SCHILD, naechsterOrt } from "../naehe";
import { projekte } from "../projekte";

/** Kachelsätze der Karte, Namen wie in Tiled und wie die Dateien in public/insel/. */
const KACHELSAETZE = [
  "TilesetWater",
  "TilesetFloor",
  "TilesetFloorDetail",
  "TilesetNature",
  "TilesetHouse",
  "TilesetElement",
  "TilesetField",
];

/** Spalte im Spritesheet der Spielfigur je Blickrichtung. Die Zeilen 0–3 sind die Laufbilder. */
const SPALTE: Record<Blick, number> = {
  unten: 0,
  oben: 1,
  links: 2,
  rechts: 3,
};

/** Abstand in Pixeln, ab dem die Spielfigur auf einer Tür steht. */
const REICHWEITE_TUER = 6;

const BAUSTELLE = {
  name: "Baustelle",
  kurzinfo: "Hier entsteht bald ein weiteres Projekt.",
};

type Steuertasten = Record<
  "hoch" | "runter" | "links" | "rechts" | "lesen" | "zu",
  Phaser.Input.Keyboard.Key[]
>;

/**
 * Die begehbare Insel: Karte aus Tiled, Spielfigur, Schilder und Türen.
 * Die Schilder sind HTML über dem Spielfeld (`#schilder`, `#schild-box` in index.html), damit Text scharf bleibt.
 */
export class InselSzene extends Phaser.Scene {
  private figur!: Phaser.Types.Physics.Arcade.SpriteWithDynamicBody;
  private tasten!: Steuertasten;
  private blick: Blick = "unten";
  private schilder: Ort[] = [];
  private tueren: Ort[] = [];
  private etiketten = new Map<string, HTMLElement>();
  private offenesSchild: string | null = null;
  private tuerVorher: string | null = null;

  constructor() {
    super("insel");
  }

  preload(): void {
    this.load.tilemapTiledJSON("insel", "insel/insel.tmj");
    for (const name of KACHELSAETZE) this.load.image(name, `insel/${name}.png`);
    this.load.spritesheet("boy", "insel/boy.png", {
      frameWidth: 16,
      frameHeight: 16,
    });
  }

  create(): void {
    const karte = this.make.tilemap({ key: "insel" });
    const saetze = KACHELSAETZE.map((name) =>
      karte.addTilesetImage(name, name)!,
    );
    for (const ebene of ["boden", "weg", "deko"])
      karte.createLayer(ebene, saetze);
    const hindernisse = karte
      .createLayer("hindernisse", saetze)!
      .setVisible(false);
    hindernisse.setCollisionByExclusion([-1]);
    karte.createLayer("oben", saetze)!.setDepth(10);

    this.figurAnlegen(karte, hindernisse);
    this.tasten = this.tastenAnlegen();
    this.orteAnlegen(karte);

    this.kameraAnpassen();
    this.scale.on("resize", this.kameraAnpassen, this);
    // Während die Textliste offen ist, ruht die Szene. Danach alte Tastenzustände vergessen, sonst läuft die
    // Figur mit einer Taste weiter, die längst losgelassen ist.
    this.events.on("pause", () => this.schildSchliessen());
    this.events.on("resume", () => this.input.keyboard!.resetKeys());
    // Wurde die Textliste geöffnet, während die Insel noch lud, hat Phaser das Pausieren ignoriert: jetzt nachholen.
    if (!document.querySelector<HTMLElement>("#textliste")!.hidden)
      this.scene.pause();
  }

  update(): void {
    const gedrueckt = {
      hoch: this.tasten.hoch.some((t) => t.isDown),
      runter: this.tasten.runter.some((t) => t.isDown),
      links: this.tasten.links.some((t) => t.isDown),
      rechts: this.tasten.rechts.some((t) => t.isDown),
    };
    const v = geschwindigkeit(gedrueckt, TEMPO);
    const laeuft = v.x !== 0 || v.y !== 0;
    this.figur.setVelocity(v.x, v.y);
    this.blick = blickrichtung(gedrueckt, this.blick);
    if (laeuft) this.figur.anims.play(`lauf-${this.blick}`, true);
    else {
      this.figur.anims.stop();
      this.figur.setFrame(SPALTE[this.blick]);
    }

    const fuesse = this.figur.body.center;
    // JustDown immer abfragen, damit kein alter Tastendruck liegen bleibt; auswerten nur ohne Fokus auf Knopf/Link.
    const hoert = inselHoertTasten(document.activeElement?.tagName);
    const lesen =
      this.tasten.lesen.some((t) => Phaser.Input.Keyboard.JustDown(t)) && hoert;
    const zu =
      this.tasten.zu.some((t) => Phaser.Input.Keyboard.JustDown(t)) && hoert;
    if (lesen) {
      if (this.offenesSchild) this.schildSchliessen();
      else {
        const nah = naechsterOrt(fuesse, this.schilder, REICHWEITE_SCHILD);
        if (nah) this.schildOeffnen(nah);
      }
    }
    if (zu) this.schildSchliessen();
    // Wer wegläuft, klappt das Schild zu. Ein per Klick von weitem geöffnetes Schild bleibt offen, bis man läuft.
    if (this.offenesSchild && laeuft) {
      const offen = this.schilder.filter((s) => s.id === this.offenesSchild);
      if (!naechsterOrt(fuesse, offen, REICHWEITE_SCHILD))
        this.schildSchliessen();
    }

    // Eine Tür zählt nur beim Betreten, nicht solange die Figur noch darauf steht.
    const tuer = naechsterOrt(fuesse, this.tueren, REICHWEITE_TUER);
    if (tuer && tuer !== this.tuerVorher) this.hausBetreten(tuer);
    this.tuerVorher = tuer;

    this.htmlPlatzieren();
  }

  private figurAnlegen(
    karte: Phaser.Tilemaps.Tilemap,
    hindernisse: Phaser.Tilemaps.TilemapLayer | Phaser.Tilemaps.TilemapGPULayer,
  ): void {
    for (const [blick, spalte] of Object.entries(SPALTE)) {
      this.anims.create({
        key: `lauf-${blick}`,
        frames: this.anims.generateFrameNumbers("boy", {
          frames: [0, 1, 2, 3].map((z) => z * 4 + spalte),
        }),
        frameRate: 8,
        repeat: -1,
      });
    }
    const steg = karte.findObject("orte", (o) => o.name === "steg")!;
    // Der Punkt `steg` meint die Füße: Die Figur steht mit ihrer unteren Hälfte darauf.
    this.figur = this.physics.add
      .sprite(steg.x!, steg.y! - 4, "boy", SPALTE.unten)
      .setDepth(5);
    // Nur die Füße stoßen an, so kann die Figur dicht vor Häusern und Bäumen stehen.
    this.figur.body.setSize(10, 8).setOffset(3, 8);
    this.figur.setCollideWorldBounds(true);
    this.physics.world.setBounds(0, 0, INSEL_BREITE, INSEL_HOEHE);
    this.physics.add.collider(this.figur, hindernisse);
  }

  private tastenAnlegen(): Steuertasten {
    const k = this.input.keyboard!;
    const C = Phaser.Input.Keyboard.KeyCodes;
    // `false`: Tasten nicht für die ganze Seite abfangen, sonst gingen Leertaste und Enter in der Textliste nicht.
    const taste = (code: number) => k.addKey(code, false);
    return {
      hoch: [taste(C.UP), taste(C.W)],
      runter: [taste(C.DOWN), taste(C.S)],
      links: [taste(C.LEFT), taste(C.A)],
      rechts: [taste(C.RIGHT), taste(C.D)],
      lesen: [taste(C.SPACE), taste(C.ENTER)],
      zu: [taste(C.ESC)],
    };
  }

  private orteAnlegen(karte: Phaser.Tilemaps.Tilemap): void {
    const projektVon = (o: Phaser.Types.Tilemaps.TiledObject): string =>
      (o.properties as { name: string; value: string }[]).find(
        (p) => p.name === "projekt",
      )!.value;
    for (const o of karte.getObjectLayer("orte")!.objects) {
      if (o.name === "schild")
        this.schilder.push({ id: projektVon(o), x: o.x!, y: o.y! });
      if (o.name === "tuer")
        this.tueren.push({ id: projektVon(o), x: o.x!, y: o.y! });
    }

    const ebene = document.querySelector<HTMLElement>("#schilder")!;
    for (const schild of this.schilder) {
      const etikett = document.createElement("button");
      etikett.type = "button";
      etikett.className = "schild-etikett";
      etikett.textContent = this.angabenZu(schild.id).name;
      etikett.addEventListener("click", (e) => {
        this.schildUmschalten(schild.id);
        // Nach einem Mausklick (detail > 0) den Fokus abgeben, sonst löst die Leertaste später dieses Etikett aus.
        // Mit der Tastatur bleibt der Fokus, damit man mit Tab weiterkommt.
        if (e.detail > 0) etikett.blur();
      });
      ebene.append(etikett);
      this.etiketten.set(schild.id, etikett);
      // Klick auf das Schild selbst (2 Kacheln hoch, der Punkt liegt auf der unteren).
      this.add
        .zone(schild.x, schild.y - 8, 16, 32)
        .setInteractive({ cursor: "pointer" })
        .on("pointerdown", () => this.schildUmschalten(schild.id));
    }
    for (const tuer of this.tueren) {
      this.add
        .zone(tuer.x, tuer.y - 8, 16, 32)
        .setInteractive({ cursor: "pointer" })
        .on("pointerdown", () => {
          // Bis zum Hausinneren (Plan 2) führt die Tür zur Textliste. Die Figur wartet vor der Tür.
          this.figur.setPosition(tuer.x, tuer.y + 16 - 4);
          this.tuerVorher = null;
          this.hausBetreten(tuer.id);
        });
    }
    document
      .querySelector<HTMLElement>("#schild-zu")!
      .addEventListener("click", () => this.schildSchliessen());
  }

  private angabenZu(id: string): { name: string; kurzinfo: string } {
    return projekte.find((p) => p.id === id) ?? BAUSTELLE;
  }

  private schildUmschalten(id: string): void {
    if (this.offenesSchild === id) this.schildSchliessen();
    else this.schildOeffnen(id);
  }

  private schildOeffnen(id: string): void {
    const { name, kurzinfo } = this.angabenZu(id);
    document.querySelector("#schild-name")!.textContent = name;
    document.querySelector("#schild-text")!.textContent = kurzinfo;
    document.querySelector<HTMLElement>("#schild-tuer")!.hidden =
      id === "baustelle";
    document.querySelector<HTMLElement>("#schild-box")!.hidden = false;
    this.offenesSchild = id;
    this.htmlPlatzieren();
  }

  private schildSchliessen(): void {
    document.querySelector<HTMLElement>("#schild-box")!.hidden = true;
    this.offenesSchild = null;
  }

  private hausBetreten(id: string): void {
    location.hash = `#liste-${id}`;
  }

  /** Legt Etiketten und offenes Schild über die passenden Stellen der Insel, auch nach Größenänderung. */
  private htmlPlatzieren(): void {
    const kamera = this.cameras.main;
    const rand = this.game.canvas.getBoundingClientRect();
    const aufBildschirm = (x: number, y: number) => {
      const p = weltZuBildschirm(
        { x, y },
        {
          scrollX: kamera.worldView.x,
          scrollY: kamera.worldView.y,
          zoom: kamera.zoom,
        },
      );
      return { x: rand.left + p.x, y: rand.top + p.y };
    };
    for (const schild of this.schilder) {
      // Etikett über dem Schildkopf (der liegt eine Kachel über dem Punkt).
      const p = aufBildschirm(schild.x, schild.y - 34);
      const etikett = this.etiketten.get(schild.id)!;
      etikett.style.left = `${p.x}px`;
      etikett.style.top = `${p.y}px`;
    }
    const offen = this.schilder.find((s) => s.id === this.offenesSchild);
    if (offen) {
      const box = document.querySelector<HTMLElement>("#schild-box")!;
      const p = aufBildschirm(offen.x, offen.y - 30);
      const halb = box.offsetWidth / 2;
      box.style.left = `${Math.min(Math.max(p.x, halb + 8), innerWidth - halb - 8)}px`;
      // Nicht über den oberen Rand und nicht unter die Hinweisleiste rutschen.
      const leiste = document
        .querySelector("#insel-leiste")!
        .getBoundingClientRect().bottom;
      box.style.top = `${Math.max(p.y, leiste + 8 + box.offsetHeight)}px`;
    }
  }

  private kameraAnpassen(): void {
    const { width, height } = this.scale;
    this.cameras.main
      .setZoom(ganzzahligerZoom(width, height))
      .centerOn(INSEL_BREITE / 2, INSEL_HOEHE / 2);
  }
}
