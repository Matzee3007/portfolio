import Phaser from "phaser";
import { inselHoertTasten } from "../ansicht";
import { INSEL_BREITE, INSEL_HOEHE, ganzzahligerZoom } from "../massstab";
import { type Ort, REICHWEITE_SCHILD, naechsterOrt } from "../naehe";
import { projekte } from "../projekte";
import { FIGUR_BILD, Spielfigur, aufSeite } from "./spielfigur";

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

/** Abstand in Pixeln, ab dem die Spielfigur auf einer Tür steht. */
const REICHWEITE_TUER = 6;

const BAUSTELLE = {
  name: "Baustelle",
  kurzinfo: "Hier entsteht bald ein weiteres Projekt.",
};

type Schildtasten = Record<"lesen" | "zu", Phaser.Input.Keyboard.Key[]>;

/**
 * Die begehbare Insel: Karte aus Tiled, Spielfigur, Schilder und Türen.
 * Die Schilder sind HTML über dem Spielfeld (`#schilder`, `#schild-box` in index.html), damit Text scharf bleibt.
 */
export class InselSzene extends Phaser.Scene {
  private figur!: Spielfigur;
  private tasten!: Schildtasten;
  private schilder: Ort[] = [];
  private tueren: Ort[] = [];
  private etiketten = new Map<string, HTMLElement>();
  private offenesSchild: string | null = null;
  private tuerVorher: string | null = null;
  /** Läuft gerade der Wechsel ins Haus? Dann ruhen Steuerung und Schilder. */
  private wechselt = false;
  /** Tür, durch die die Figur zuletzt hineinging: Dort kommt sie wieder heraus. */
  private letzteTuer: Ort | null = null;

  constructor() {
    super("insel");
  }

  preload(): void {
    this.load.tilemapTiledJSON("insel", "insel/insel.tmj");
    for (const name of KACHELSAETZE) this.load.image(name, `insel/${name}.png`);
    this.load.spritesheet(FIGUR_BILD, "insel/boy.png", {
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

    const steg = karte.findObject("orte", (o) => o.name === "steg")!;
    this.figur = new Spielfigur(this, steg.x!, steg.y!, hindernisse, {
      breite: INSEL_BREITE,
      hoehe: INSEL_HOEHE,
    });
    this.tasten = this.tastenAnlegen();
    this.orteAnlegen(karte);

    this.kameraAnpassen();
    this.scale.on("resize", this.kameraAnpassen, this);
    // Während die Textliste offen ist, ruht die Szene. Danach alte Tastenzustände vergessen, sonst läuft die
    // Figur mit einer Taste weiter, die längst losgelassen ist.
    this.events.on("pause", () => this.schildSchliessen());
    this.events.on("resume", () => this.input.keyboard!.resetKeys());
    this.events.on("sleep", () => {
      this.schildSchliessen();
      document.querySelector<HTMLElement>("#schilder")!.hidden = true;
    });
    this.events.on("wake", () => this.zurueckAusDemHaus());
    document.querySelector<HTMLElement>("#schilder")!.hidden = false;
    // Wurde die Textliste geöffnet, während die Insel noch lud, hat Phaser das Pausieren ignoriert: jetzt nachholen.
    if (!document.querySelector<HTMLElement>("#textliste")!.hidden)
      this.scene.pause();
  }

  update(): void {
    if (this.wechselt) return;
    const laeuft = this.figur.steuern();
    const fuesse = this.figur.fuesse();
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
    if (tuer && tuer !== this.tuerVorher)
      void this.hausBetreten(this.tueren.find((t) => t.id === tuer)!);
    this.tuerVorher = tuer;

    this.htmlPlatzieren();
  }

  private tastenAnlegen(): Schildtasten {
    const k = this.input.keyboard!;
    const C = Phaser.Input.Keyboard.KeyCodes;
    // `false`: Tasten nicht für die ganze Seite abfangen, sonst gingen Leertaste und Enter in der Textliste nicht.
    const taste = (code: number) => k.addKey(code, false);
    return { lesen: [taste(C.SPACE), taste(C.ENTER)], zu: [taste(C.ESC)] };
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
          if (this.wechselt) return;
          // Die Figur erscheint vor der Tür und geht hinein.
          this.figur.setzen(tuer.x, tuer.y + 16, "oben");
          void this.hausBetreten(tuer);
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

  /** Figur geht durch den Türbogen, das Bild blendet aus, dann öffnet sich das Hausinnere. */
  private async hausBetreten(tuer: Ort): Promise<void> {
    this.wechselt = true;
    this.letzteTuer = tuer;
    this.schildSchliessen();
    await this.figur.laufenNach(tuer.x, tuer.y - 6, "oben", 250);
    this.cameras.main.fadeOut(300);
    this.cameras.main.once("camerafadeoutcomplete", () =>
      this.scene.switch("haus", { projekt: tuer.id }),
    );
  }

  /** Beim Aufwecken: Figur eine Kachel vor die Tür, Blick nach unten, alte Tasten vergessen, einblenden. */
  private zurueckAusDemHaus(): void {
    if (this.letzteTuer)
      this.figur.setzen(this.letzteTuer.x, this.letzteTuer.y + 16, "unten");
    this.tuerVorher = null;
    this.wechselt = false;
    this.input.keyboard!.resetKeys();
    document.querySelector<HTMLElement>("#schilder")!.hidden = false;
    this.cameras.main.fadeIn(300);
  }

  /** Legt Etiketten und offenes Schild über die passenden Stellen der Insel, auch nach Größenänderung. */
  private htmlPlatzieren(): void {
    const aufBildschirm = (x: number, y: number) => aufSeite(this, x, y);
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
