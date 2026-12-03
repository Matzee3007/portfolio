import Phaser from "phaser";
import { inselHoertTasten } from "../ansicht";
import { INSEL_BREITE, INSEL_HOEHE, ganzzahligerZoom } from "../massstab";
import {
  type Ort,
  REICHWEITE_SCHILD,
  REICHWEITE_STRASSE,
  naechsterOrt,
} from "../naehe";
import { maskiert } from "../html";
import { kontaktHtml } from "../kontakt";
import { projekte } from "../projekte";
import {
  type InselId,
  type Kartenort,
  ankunft,
  inselName,
  marke,
  wegweiserHtml,
} from "../welt";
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

/** Kontaktboot und Infotafel laufen als besondere Schilder mit diesen IDs (keine davon ist eine Projekt-ID). */
const KONTAKT = "kontakt";
const INFOTAFEL = "infotafel";

/** Das Boot liegt rechts neben dem Punkt `kontakt` am Ende des Stegs, sein Etikett darunter auf dem Ufer. */
const BOOT_VERSATZ = { x: 56, y: -4 };

type Schildtasten = Record<"lesen" | "zu", Phaser.Input.Keyboard.Key[]>;

type Eigenschaft = { name: string; value: string };

/** Wert einer Eigenschaft eines Punkts aus Tiled, z. B. `projekt` oder `ziel`. */
function eigenschaft(
  o: Phaser.Types.Tilemaps.TiledObject,
  name: string,
): string {
  return (o.properties as Eigenschaft[]).find((p) => p.name === name)!.value;
}

/**
 * Eine Insel der Welt: Karte aus Tiled, Spielfigur, Schilder, Türen und Straßen zu anderen Inseln.
 * Ein Inselwechsel startet die Szene mit der Zielinsel neu (`scene.restart`), deshalb setzt `init` allen Zustand
 * zurück und `aufraeumen` entfernt HTML und Listener der alten Insel.
 * Die Schilder sind HTML über dem Spielfeld (`#schilder`, `#schild-box` in index.html), damit Text scharf bleibt.
 */
export class InselSzene extends Phaser.Scene {
  private insel: InselId = "start";
  /** Insel, von der die Spielfigur kommt, `null` beim ersten Start. */
  private von: InselId | null = null;
  private figur!: Spielfigur;
  private tasten!: Schildtasten;
  private schilder: Ort[] = [];
  private tueren: Ort[] = [];
  /** Enden der Straßen, `id` ist die Zielinsel. */
  private strassen: Ort[] = [];
  /** Wegweiser mit dauerhaft sichtbarem Etikett, `id` ist der Schlüssel in `etiketten`. */
  private wegweiser: Ort[] = [];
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

  init(daten: { insel?: InselId; von?: InselId }): void {
    this.insel = daten.insel ?? "start";
    this.von = daten.von ?? null;
    this.schilder = [];
    this.tueren = [];
    this.strassen = [];
    this.wegweiser = [];
    this.etiketten = new Map();
    this.offenesSchild = null;
    this.tuerVorher = null;
    this.wechselt = false;
    this.letzteTuer = null;
  }

  preload(): void {
    this.load.tilemapTiledJSON(
      `karte-${this.insel}`,
      `insel/${this.insel}.tmj`,
    );
    for (const name of KACHELSAETZE) this.load.image(name, `insel/${name}.png`);
    this.load.image("boot", "insel/boat.png");
    this.load.spritesheet(FIGUR_BILD, "insel/boy.png", {
      frameWidth: 16,
      frameHeight: 16,
    });
  }

  create(): void {
    const karte = this.make.tilemap({ key: `karte-${this.insel}` });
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

    const start = ankunft(this.kartenorte(karte), this.von);
    this.figur = new Spielfigur(this, start.x, start.y, hindernisse, {
      breite: INSEL_BREITE,
      hoehe: INSEL_HOEHE,
    });
    this.tasten = this.tastenAnlegen();
    this.orteAnlegen(karte);

    this.kameraAnpassen();
    this.scale.on("resize", this.kameraAnpassen, this);
    // Während die Textliste offen ist, ruht die Szene. Danach alte Tastenzustände vergessen, sonst läuft die
    // Figur mit einer Taste weiter, die längst losgelassen ist.
    // Die Ereignisse der Szene überleben `scene.restart`, deshalb meldet `aufraeumen` sie wieder ab.
    this.events.on("pause", this.schildSchliessen, this);
    this.events.on("resume", this.tastenVergessen, this);
    this.events.on("sleep", this.einschlafen, this);
    this.events.on("wake", this.zurueckAusDemHaus, this);
    this.events.once("shutdown", this.aufraeumen, this);
    document.querySelector<HTMLElement>("#schilder")!.hidden = false;
    document.querySelector("#insel-name")!.textContent = inselName(this.insel);
    this.cameras.main.fadeIn(300);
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

    const strasse = naechsterOrt(fuesse, this.strassen, REICHWEITE_STRASSE);
    if (strasse) {
      this.inselWechseln(strasse as InselId);
      return;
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
      eigenschaft(o, "projekt");
    for (const o of karte.getObjectLayer("orte")!.objects) {
      // Mehrere Baustellen auf einer Insel brauchen eigene IDs, sonst teilen sie sich ein Etikett.
      if (o.name === "schild") {
        const projekt = projektVon(o);
        const id =
          projekt === "baustelle"
            ? `baustelle-${this.schilder.length}`
            : projekt;
        this.schilder.push({ id, x: o.x!, y: o.y! });
      }
      if (o.name === KONTAKT) {
        this.schilder.push({ id: KONTAKT, x: o.x!, y: o.y! });
        this.add.image(o.x! + BOOT_VERSATZ.x, o.y! + BOOT_VERSATZ.y, "boot");
      }
      if (o.name === INFOTAFEL)
        this.schilder.push({ id: INFOTAFEL, x: o.x!, y: o.y! });
      if (o.name === "tuer")
        this.tueren.push({ id: projektVon(o), x: o.x!, y: o.y! });
      if (o.name === "strasse")
        this.strassen.push({ id: eigenschaft(o, "ziel"), x: o.x!, y: o.y! });
      if (o.name === "wegweiser") {
        const id = `wegweiser-${this.wegweiser.length}`;
        this.wegweiser.push({ id, x: o.x!, y: o.y! });
        const etikett = document.createElement("div");
        etikett.className = "wegweiser";
        etikett.innerHTML = wegweiserHtml(
          eigenschaft(o, "ziel") as InselId,
          eigenschaft(o, "pfeil"),
          projekte,
        );
        document.querySelector("#schilder")!.append(etikett);
        this.etiketten.set(id, etikett);
      }
    }

    const ebene = document.querySelector<HTMLElement>("#schilder")!;
    for (const schild of this.schilder) {
      const etikett = document.createElement("button");
      etikett.type = "button";
      etikett.className = "schild-etikett";
      etikett.innerHTML = this.titelHtml(schild.id);
      etikett.addEventListener("click", (e) => {
        this.schildUmschalten(schild.id);
        // Nach einem Mausklick (detail > 0) den Fokus abgeben, sonst löst die Leertaste später dieses Etikett aus.
        // Mit der Tastatur bleibt der Fokus, damit man mit Tab weiterkommt.
        if (e.detail > 0) etikett.blur();
      });
      ebene.append(etikett);
      this.etiketten.set(schild.id, etikett);
      // Klick auf das Schild selbst (2 Kacheln hoch, der Punkt liegt auf der unteren), beim Kontakt auf das Boot.
      const boot = schild.id === KONTAKT;
      this.add
        .zone(
          boot ? schild.x + BOOT_VERSATZ.x : schild.x,
          boot ? schild.y + BOOT_VERSATZ.y : schild.y - 8,
          boot ? 80 : 16,
          32,
        )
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
      .addEventListener("click", this.schildZuKlick);
  }

  /** Als Feld gebunden, damit `aufraeumen` genau diesen Listener wieder entfernen kann. */
  private schildZuKlick = (): void => this.schildSchliessen();

  /** Punkte der Objektebene `orte` mit der Eigenschaft `von`, für `ankunft`. */
  private kartenorte(karte: Phaser.Tilemaps.Tilemap): Kartenort[] {
    return karte.getObjectLayer("orte")!.objects.map((o) => ({
      name: o.name,
      x: o.x!,
      y: o.y!,
      von: (o.properties as Eigenschaft[] | undefined)?.find(
        (p) => p.name === "von",
      )?.value as InselId | undefined,
    }));
  }

  /** Bild ausblenden, dann die Szene mit der Zielinsel neu starten. */
  private inselWechseln(ziel: InselId): void {
    this.wechselt = true;
    this.schildSchliessen();
    // Stehen bleiben, sonst rutscht die Figur beim Ausblenden mit der letzten Geschwindigkeit weiter.
    this.figur.sprite.setVelocity(0, 0).anims.pause();
    this.cameras.main.fadeOut(300);
    this.cameras.main.once("camerafadeoutcomplete", () =>
      this.scene.restart({ insel: ziel, von: this.insel }),
    );
  }

  /** Entfernt beim Neustart oder Beenden alles, was die Szene außerhalb von Phaser angelegt hat. */
  private aufraeumen(): void {
    this.schildSchliessen();
    for (const etikett of this.etiketten.values()) etikett.remove();
    this.scale.off("resize", this.kameraAnpassen, this);
    document
      .querySelector<HTMLElement>("#schild-zu")!
      .removeEventListener("click", this.schildZuKlick);
    this.events.off("pause", this.schildSchliessen, this);
    this.events.off("resume", this.tastenVergessen, this);
    this.events.off("sleep", this.einschlafen, this);
    this.events.off("wake", this.zurueckAusDemHaus, this);
  }

  private tastenVergessen(): void {
    this.input.keyboard!.resetKeys();
  }

  private einschlafen(): void {
    this.schildSchliessen();
    document.querySelector<HTMLElement>("#schilder")!.hidden = true;
  }

  private angabenZu(id: string): { name: string; kurzinfo: string } {
    return projekte.find((p) => p.id === id) ?? BAUSTELLE;
  }

  /** Name für Etikett und Schild, bei Projekten in Arbeit mit Marke. */
  private titelHtml(id: string): string {
    if (id === KONTAKT) return "Kontakt · GitHub";
    if (id === INFOTAFEL) return "Infotafel: alle Projekte als Text";
    const p = projekte.find((x) => x.id === id);
    return p ? maskiert(p.name) + marke(p) : maskiert(BAUSTELLE.name);
  }

  private schildUmschalten(id: string): void {
    if (this.offenesSchild === id) this.schildSchliessen();
    else this.schildOeffnen(id);
  }

  private schildOeffnen(id: string): void {
    // Die Infotafel öffnet kein Schild, sondern gleich die Textliste.
    if (id === INFOTAFEL) {
      location.hash = "#liste";
      return;
    }
    const text = document.querySelector("#schild-text")!;
    if (id === KONTAKT) {
      document.querySelector("#schild-name")!.textContent = "Kontakt";
      text.innerHTML = kontaktHtml();
    } else {
      document.querySelector("#schild-name")!.innerHTML = this.titelHtml(id);
      text.textContent = this.angabenZu(id).kurzinfo;
    }
    document.querySelector<HTMLElement>("#schild-tuer")!.hidden =
      id.startsWith("baustelle") || id === KONTAKT;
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
      // Etikett über dem Schildkopf (der liegt eine Kachel über dem Punkt), beim Boot darunter auf dem Ufer.
      const p =
        schild.id === KONTAKT
          ? aufBildschirm(schild.x + BOOT_VERSATZ.x, schild.y + 36)
          : aufBildschirm(schild.x, schild.y - 34);
      const etikett = this.etiketten.get(schild.id)!;
      etikett.style.left = `${p.x}px`;
      etikett.style.top = `${p.y}px`;
    }
    for (const w of this.wegweiser) {
      const p = aufBildschirm(w.x, w.y - 18);
      const etikett = this.etiketten.get(w.id)!;
      etikett.style.left = `${p.x}px`;
      etikett.style.top = `${p.y}px`;
    }
    const offen = this.schilder.find((s) => s.id === this.offenesSchild);
    if (offen) {
      const box = document.querySelector<HTMLElement>("#schild-box")!;
      // Das Kontakt-Schild klappt über dem Boot auf, nicht über dem Punkt am Steg.
      const p =
        offen.id === KONTAKT
          ? aufBildschirm(offen.x + BOOT_VERSATZ.x, offen.y + BOOT_VERSATZ.y)
          : aufBildschirm(offen.x, offen.y - 30);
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
