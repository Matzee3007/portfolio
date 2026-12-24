/** Die Viertel der Stadt, in denen die Projekthäuser stehen. */
export type Viertel = "spieleabend" | "ki-news" | "sport";

export const VIERTEL_NAME: Record<Viertel, string> = {
  spieleabend: "Spieleabend",
  "ki-news": "KI & News",
  sport: "Sport",
};

/** Angaben zu einem Projekt. Insel und Textliste lesen beide aus dieser einen Quelle. */
export type Projekt = {
  id:
    | "quiz-poker"
    | "musik-app"
    | "karten-app"
    | "launcher"
    | "sport-fantasy"
    | "football-sim-27"
    | "tages-dashboard"
    | "claude-ecosystem";
  /** Anzeigename für Besucher. Der Repo-Name steht nur klein beim GitHub-Link. */
  name: string;
  hausthema: string;
  /** Das Viertel der Stadt, in dem das Haus steht. */
  viertel: Viertel;
  /** Noch nicht fertig: Schild, Wegweiser, Buch und Textliste zeigen „in Arbeit“. */
  inArbeit: boolean;
  /** Ein Satz für das ausgeklappte Schild. */
  kurzinfo: string;
  /** Problem und Lösung: wofür es da ist und was es kann (Station Regal). */
  problemUndLoesung: string;
  stack: string[];
  /** Was ich gelernt habe, mit dem eigenen KI-Teil des Projekts (Station Schreibtisch). */
  gelernt: string;
  /** Adresse des Repos, `null`, wenn es privat ist oder noch nicht steht. */
  repo: string | null;
  /** Steht an Stelle des Repo-Links, wenn `repo` fehlt („Code privat“, „Repo folgt“), sonst leer. */
  codeHinweis: string;
  /** Adresse der Live-Seite, `null`, wenn sie nicht öffentlich ist. */
  live: string | null;
  /** Steht neben dem Live-Link oder an seiner Stelle. */
  liveHinweis: string;
  /** Gibt es ein Bild unter `public/haus/bilder/<id>.jpg`? */
  bild: boolean;
  /**
   * Fun Fact auf dem Banner am Haus (ADR 0009), `null`, solange der Entwickler keinen geliefert hat. `farben` zeigt
   * Vereinsfarben als Streifen, keine Logos.
   */
  funFact: { text: string; farben: string[] } | null;
};

export const projekte: readonly Projekt[] = [
  {
    id: "quiz-poker",
    name: "Quiz-Poker",
    viertel: "spieleabend",
    inArbeit: false,
    hausthema: "Spielsalon",
    kurzinfo:
      "Quiz für Spieleabende: Alle setzen Pokerchips auf ihr Wissen, bevor die Frage kommt.",
    problemUndLoesung:
      "Bei Quizabenden gewinnt meist, wer am meisten weiß. Mit Quiz-Poker zählt auch, wie gut man sich selbst einschätzt: Wer vor der Frage viel setzt, gewinnt oder verliert viel. Ein Quiz-Master eröffnet einen Spielraum, alle spielen am eigenen Gerät mit, und eigene Quizze entstehen im Editor.",
    stack: [
      "Svelte 5",
      "TypeScript",
      "Vite",
      "Cloudflare Workers",
      "Durable Objects",
      "WebSockets",
      "Cloudflare D1",
      "Better Auth",
      "Vitest",
      "GitHub Actions",
    ],
    gelernt:
      "Echtzeit-Spiele brauchen eine Stelle, die die Wahrheit hält. Bei Quiz-Poker ist das der Server: Jedes Gerät bekommt nur, was seine Rolle gerade sehen darf, Lösungen und fremde Einsätze erst bei der Auflösung. Ein Fehler, der nur in 6 von 40 Testläufen auftrat, kam ans Licht, weil ein Prüf-Agent die Tests immer wieder laufen ließ. Ursache war gemeinsam genutzter Zufall zwischen zwei Tests.",
    repo: "https://github.com/Matzee3007/quiz-poker",
    codeHinweis: "",
    live: "https://quiz-poker.matzee3007.workers.dev",
    liveHinweis: "Beispiel-Quiz ohne Anmeldung",
    bild: true,
    funFact: { text: "Darts-WM ist bei mir Pflichtprogramm.", farben: [] },
  },
  {
    id: "musik-app",
    name: "Musik-Bingo",
    viertel: "spieleabend",
    inArbeit: false,
    hausthema: "Musikhaus",
    kurzinfo:
      "Musik-Bingo für Spieleabende: Ein Rad wählt die Kategorie, ein Song läuft, wer richtig liegt, hakt ein Feld ab.",
    problemUndLoesung:
      "Musik-Quiz am Spieleabend heißt meist: Einer spielt Songs, alle rufen durcheinander. Bei Musik-Bingo ist der Laptop der Tisch mit Rad und Musik aus einer Spotify-Playlist, die Mitspieler treten per QR-Code bei und spielen ihre Karte am Handy. Online überträgt der DJ den Ton direkt an alle.",
    stack: [
      "Next.js",
      "React",
      "TypeScript",
      "Tailwind CSS",
      "Supabase Realtime",
      "Spotify Web API",
      "MusicBrainz",
      "WebRTC",
      "Vercel",
      "Vitest",
      "Playwright",
    ],
    gelernt:
      "Erst der Test mit echten Handys zeigte, dass der erste Ansatz an einem Limit des Echtzeit-Dienstes scheiterte (5 Änderungen in 30 Sekunden). Ein Mitschnitt der Verbindung zeigte die Ursache, danach habe ich den Spielstand umgebaut. Seitdem spielen Bots im Browser Tisch und Spieler bei jeder Änderung durch. Spotify erlaubt einer privaten App nur fünf Konten, deshalb meldet sich nur der DJ an.",
    repo: "https://github.com/Matzee3007/musik-app",
    codeHinweis: "",
    live: "https://musik-bingo.vercel.app",
    liveHinweis: "„Demo starten“ ohne Spotify-Konto",
    bild: true,
    funFact: null,
  },
  {
    id: "karten-app",
    name: "Sammelkartenspiel",
    viertel: "spieleabend",
    inArbeit: true,
    hausthema: "Kartenstube",
    kurzinfo:
      "Ein Sammelkartenspiel für den Desktop mit eigenen Karten und eigenem Regelwerk.",
    problemUndLoesung:
      "Bei Sammelkartenspielen stecken die Fehler meist in seltenen Sonderfällen der Regeln, die beim Spielen kaum auffallen. Hier spielt man erst gegen einen Computergegner, später online gegen Freunde. Regelwerk und Karten sind Daten, getrennt von der Grafik, damit sich jede Regel testen lässt. Ziel ist eine Veröffentlichung auf Steam.",
    stack: ["Godot 4", "GDScript", "GdUnit4", "gdtoolkit"],
    gelernt:
      "Bevor Code entstand, hat ein KI-Agent mich in Befragungsrunden zum Regelwerk ausgefragt, bis jede Regel eindeutig war. So wurden Lücken sichtbar, bevor sie zu Fehlern im Code wurden.",
    repo: null,
    codeHinweis: "Code privat",
    live: null,
    liveHinweis: "Noch nicht veröffentlicht",
    bild: false,
    funFact: null,
  },
  {
    id: "launcher",
    name: "Spiele-Launcher",
    viertel: "spieleabend",
    inArbeit: true,
    hausthema: "Startrampe",
    kurzinfo:
      "Eine Mac-App, die meine Spiele auf einer Startfläche zeigt und per Klick startet.",
    problemUndLoesung:
      "Meine Spiele laufen an verschiedenen Orten, manche im Browser, manche auf dem Desktop. Der Launcher sammelt sie an einer Stelle und zeigt, ob die Web-Spiele gerade online sind. Später installiert und aktualisiert er auch Desktop-Spiele.",
    stack: ["Tauri 2", "Rust", "Svelte 5", "TypeScript", "Vite", "Vitest"],
    gelernt:
      "Ein Teil in Rust erledigt die echte Arbeit auf dem Rechner (Status abfragen, Dateien schreiben). Das war meine erste Sprache mit strengem Compiler, deshalb ist dieser Teil mit eigenen Tests abgesichert.",
    repo: null,
    codeHinweis: "Code privat",
    live: null,
    liveHinweis: "Läuft bisher nur auf meinem Mac",
    bild: false,
    funFact: null,
  },
  {
    id: "sport-fantasy",
    name: "Sport-Fantasy",
    viertel: "sport",
    inArbeit: true,
    hausthema: "Stadionkiosk",
    kurzinfo:
      "Fantasy-Sport für Bundesliga, Premier League, NFL und Formel 1: eigene Teams aufstellen, Punkte aus echten Spielen sammeln.",
    problemUndLoesung:
      "Fantasy-Spiele gibt es meist nur für eine Liga. Sport-Fantasy bringt mehrere Sportarten in eine App. Gebaut wird zuerst die Schnittstelle (API), danach kommen echte Spieldaten und der Fantasy-Kern.",
    stack: [
      "Python",
      "FastAPI",
      "Pydantic",
      "Supabase",
      "Postgres",
      "psycopg",
      "uv",
      "ruff",
      "pytest",
    ],
    gelernt:
      "Mein erstes Projekt mit Claude Code. Hier entstand die Arbeitsweise mit Projektvision, Phasen, ADRs und Lernjournal, die alle späteren Projekte übernommen haben.",
    repo: null,
    codeHinweis: "Code privat",
    live: null,
    liveHinweis: "Noch nicht online",
    bild: false,
    funFact: {
      text: "Mein Herz schlägt für den FC Arsenal und den FC Bayern München.",
      farben: ["#cc080a", "#f2f2f2", "#cc080a", "#f2f2f2", "#0d4099"],
    },
  },
  {
    id: "football-sim-27",
    name: "Football Sim 27",
    viertel: "sport",
    inArbeit: true,
    hausthema: "Vereinsheim",
    kurzinfo:
      "Ein 3D-Aufbau- und Managementspiel: einen erfundenen Fußballclub aufbauen und zu Titeln führen.",
    problemUndLoesung:
      "Ich wollte ein Managerspiel, in dem der Aufbau des Vereinsgeländes und die sportliche Führung zusammengehören. Man baut Gelände, Gebäude, Team und Personal auf und führt den Club durch simulierte Ligen. Ziel ist eine marktfähige Veröffentlichung auf Steam.",
    stack: ["Godot 4", "GDScript", "GdUnit4", "gdtoolkit"],
    gelernt:
      "Das erste Projekt, das von Anfang an wie ein Produkt geplant ist: Anforderungen, Tests, Sicherheit und Veröffentlichung stehen als Leitplanken im Repo, bevor die erste Spielszene entsteht.",
    repo: null,
    codeHinweis: "Code privat",
    live: null,
    liveHinweis: "Noch nicht veröffentlicht, Ziel ist Steam",
    bild: false,
    funFact: {
      text: "In der NFL bin ich Fan der Seattle Seahawks.",
      farben: ["#02122b", "#61bf26", "#80858c"],
    },
  },
  {
    id: "tages-dashboard",
    name: "Tages-Dashboard",
    viertel: "ki-news",
    inArbeit: false,
    hausthema: "Nachrichtenzentrum",
    kurzinfo:
      "Mein Live-Dashboard für KI-News, Sport und Schritte, mit Zusammenfassungen von einem lokalen Sprachmodell.",
    problemUndLoesung:
      "Nachrichten, Spielstände und Gesundheitsdaten lagen in vielen Apps verteilt. Das Dashboard zeigt alles auf einer Seite, als Web-App auf iPhone und iPad und als Mac-App. Jeder Bereich ist eine eigene Kachel mit eigener Datenquelle. Ein Sprachmodell läuft lokal auf dem Mac, fasst neue KI-Artikel zusammen und schreibt Spielberichte zu beendeten Partien.",
    stack: [
      "Next.js",
      "TypeScript",
      "Tailwind CSS",
      "Supabase Auth",
      "Postgres",
      "PWA",
      "Tauri",
      "Vercel",
      "Vitest",
      "GitHub Actions",
    ],
    gelernt:
      "KI im Produkt braucht Prüfung wie jeder andere Code. Jeder Spielbericht wird automatisch geprüft (Länge, Sprache, Endstand, alle Torschützen) und verworfen, wenn er durchfällt. Vor dem Betrieb habe ich das Modell an zehn schwierigen echten Partien bewertet und danach gewechselt. Weil das Modell lokal läuft, kostet es nichts pro Aufruf, und die Website ruft nie selbst ein Modell auf. Login und Schlüssel bleiben ganz auf dem Server.",
    repo: "https://github.com/Matzee3007/tages-dashboard",
    codeHinweis: "",
    live: null,
    liveHinweis: "Live-Seite privat (mit Anmeldung)",
    bild: true,
    funFact: { text: "Sonntags läuft bei mir Formel 1.", farben: [] },
  },
  {
    id: "claude-ecosystem",
    name: "KI-Werkstatt",
    viertel: "ki-news",
    inArbeit: false,
    hausthema: "Werkstatt",
    kurzinfo:
      "Mein Betriebssystem für die Arbeit mit KI-Agents: Regeln, Abläufe und Prüfungen, die jedes meiner Projekte nutzt.",
    problemUndLoesung:
      "KI-Agents schreiben schnell Code, vergessen aber Absprachen, raten bei Unklarem und melden „fertig“, ohne zu prüfen. Die Werkstatt gibt ihnen einen festen Rahmen: Jedes Projekt startet aus derselben Vorlage, Skills führen durch feste Abläufe (befragen → planen → testgetrieben bauen → Review), spezialisierte Agents übernehmen Teilaufgaben wie Mocks, Plan-Prüfung oder das Lesen fremder Quellen, und Hooks blockieren riskante Aktionen, bevor sie passieren.",
    stack: [
      "Claude Code",
      "Skills",
      "Agents",
      "Hooks",
      "Obsidian",
      "Bash",
      "Python",
    ],
    gelernt:
      "Ein Agent ist so gut wie der Prozess um ihn herum. Die wirksamsten Regeln sind die, die sich automatisch prüfen lassen: Ein Skript läuft vor jedem Commit, ein zweiter Agent prüft mit frischem Kontext gegen den Plan. Fremde Inhalte wie Webseiten liest nur ein Agent ohne Schreibrechte, als Schutz gegen versteckte Anweisungen (Prompt Injection). Entscheidungen landen als ADRs, damit auch die nächste Sitzung sie kennt.",
    repo: null,
    codeHinweis: "Repo folgt",
    live: null,
    liveHinweis: "Ein öffentlicher Auszug ist in Arbeit",
    bild: false,
    funFact: null,
  },
];

/** Die fertigen Projekte, die Begrüßung und Textliste hervorheben, in dieser Reihenfolge. */
export const VORZEIGE: readonly Projekt["id"][] = [
  "claude-ecosystem",
  "tages-dashboard",
  "quiz-poker",
  "musik-app",
];

/** Die Vorzeigeprojekte in der Reihenfolge von `VORZEIGE`. */
export function vorzeigeprojekte(alle: readonly Projekt[]): Projekt[] {
  return VORZEIGE.map((id) => alle.find((p) => p.id === id)).filter(
    (p): p is Projekt => p !== undefined,
  );
}

/** Alle übrigen Projekte, in der Reihenfolge von `alle`. */
export function weitereProjekte(alle: readonly Projekt[]): Projekt[] {
  return alle.filter((p) => !VORZEIGE.includes(p.id));
}

/** Adresse des Bildes eines Projekts (nur sinnvoll, wenn `bild` wahr ist). */
export function bildPfad(p: Pick<Projekt, "id">): string {
  return `/haus/bilder/${p.id}.jpg`;
}
