import type { ThemenInsel } from "./welt";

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
  name: string;
  hausthema: string;
  /** Die Themeninsel, auf der das Haus steht. */
  insel: ThemenInsel;
  /** Noch nicht fertig: Schild, Wegweiser, Buch und Textliste zeigen „in Arbeit“. */
  inArbeit: boolean;
  /** Ein Satz für das ausgeklappte Schild. */
  kurzinfo: string;
  wasEsKann: string;
  stack: string[];
  wieMitKi: string;
  /** Adresse des Repos, `null`, wenn es privat ist oder noch nicht steht. */
  repo: string | null;
  /** Steht an Stelle des Repo-Links, wenn `repo` fehlt („Code privat“, „Repo folgt“), sonst leer. */
  codeHinweis: string;
  /** Adresse der Live-Seite, `null`, wenn sie nicht öffentlich ist. */
  live: string | null;
  /** Steht neben dem Live-Link oder an seiner Stelle. */
  liveHinweis: string;
  /** Gibt es ein Bild unter `public/haus/bilder/<id>.png`? */
  bild: boolean;
};

export const projekte: readonly Projekt[] = [
  {
    id: "quiz-poker",
    name: "quiz-poker",
    insel: "spieleabend",
    inArbeit: false,
    hausthema: "Spielsalon",
    kurzinfo:
      "Quiz für Spieleabende: Alle setzen Pokerchips auf ihr Wissen, bevor die Frage kommt.",
    wasEsKann:
      "Ein Quiz-Master eröffnet einen Spielraum, alle treten mit Raumcode am eigenen Gerät bei. Jede Runde: geheim Chips setzen, Frage beantworten, Auflösung für alle. Eigene Quizze entstehen im Editor.",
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
    wieMitKi:
      "Gebaut mit Claude Code als KI-Werkzeug: Plan, Entscheidungen und Prüfung lagen bei mir. Die Spielregeln entstanden testgetrieben als reines TypeScript, Tests und CI prüfen jede Änderung. Die Entscheidungen stehen als ADRs im Repo.",
    repo: "https://github.com/Matzee3007/quiz-poker",
    codeHinweis: "",
    live: "https://quiz-poker.matzee3007.workers.dev",
    liveHinweis: "Beispiel-Quiz ohne Anmeldung",
    bild: true,
  },
  {
    id: "musik-app",
    name: "musik-app",
    insel: "spieleabend",
    inArbeit: false,
    hausthema: "Musikhaus",
    kurzinfo:
      "Musik-Bingo für Spieleabende: Ein Rad wählt die Kategorie, ein Song läuft, wer richtig liegt, hakt ein Feld ab.",
    wasEsKann:
      "Der Laptop ist der Tisch mit Rad und Musik aus einer Spotify-Playlist. Die Mitspieler treten per QR-Code bei und spielen ihre 5×5-Karte am Handy. Online überträgt der DJ den Ton per WebRTC an alle.",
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
    wieMitKi:
      "Gebaut mit Claude Code, Plan und Entscheidungen lagen bei mir. Als der erste Ansatz beim Test mit echten Handys an einem Limit von Supabase scheiterte, zeigte ein WebSocket-Mitschnitt die Ursache; der Umbau steht als ADR im Repo. Tests mit Bots im Browser prüfen jede Änderung.",
    repo: "https://github.com/Matzee3007/musik-app",
    codeHinweis: "",
    live: "https://musik-bingo.vercel.app",
    liveHinweis: "„Demo starten“ ohne Spotify-Konto",
    bild: true,
  },
  {
    id: "karten-app",
    name: "karten-app",
    insel: "spieleabend",
    inArbeit: true,
    hausthema: "Kartenstube",
    kurzinfo:
      "Ein Sammelkartenspiel für den Desktop mit eigenen Karten und eigenem Regelwerk.",
    wasEsKann:
      "Zuerst spielt man gegen einen Computergegner, später online gegen Freunde. Regelwerk und Karten entstehen als Daten, getrennt von der Grafik, damit sich jede Regel testen lässt. Langfristiges Ziel ist eine Veröffentlichung auf Steam.",
    stack: ["Godot 4", "GDScript", "GdUnit4", "gdtoolkit"],
    wieMitKi:
      "Mit Claude Code als KI-Werkzeug geplant: Projektvision, Spielregeln und Roadmap entstanden in Befragungsrunden, Entscheidungen stehen als ADRs im Repo. Die Spiellogik entsteht testgetrieben.",
    repo: null,
    codeHinweis: "Code privat",
    live: null,
    liveHinweis: "Noch nicht veröffentlicht",
    bild: false,
  },
  {
    id: "launcher",
    name: "launcher",
    insel: "spieleabend",
    inArbeit: true,
    hausthema: "Startrampe",
    kurzinfo:
      "Eine Mac-App, die meine selbst gebauten Spiele auf einer Startfläche zeigt und per Klick startet.",
    wasEsKann:
      "Web-Spiele wie quiz-poker und musik-app öffnet sie über ihre Adresse und zeigt, ob sie gerade online sind. Später installiert und aktualisiert sie auch Desktop-Spiele wie die Karten-App und lässt sich von einer Download-Seite laden.",
    stack: ["Tauri 2", "Rust", "Svelte 5", "TypeScript", "Vite", "Vitest"],
    wieMitKi:
      "Gebaut mit Claude Code, Plan und Entscheidungen lagen bei mir. Der Rust-Teil tut echte Arbeit auf dem Rechner (Status abfragen, Dateien schreiben) und ist mit eigenen Tests abgesichert, Entscheidungen stehen als ADRs im Repo.",
    repo: null,
    codeHinweis: "Code privat",
    live: null,
    liveHinweis: "Läuft bisher nur auf meinem Mac",
    bild: false,
  },
  {
    id: "sport-fantasy",
    name: "sport-fantasy",
    insel: "sport",
    inArbeit: true,
    hausthema: "Stadionkiosk",
    kurzinfo:
      "Fantasy-Sport für Bundesliga, Premier League, NFL und Formel 1: eigene Teams aufstellen, Punkte aus echten Spielen sammeln.",
    wasEsKann:
      "Gebaut wird API-first: Eine FastAPI-Schnittstelle liefert Wettbewerbe aus einer Postgres-Datenbank. Als Nächstes kommen Deployment, das Abholen echter Spieldaten und der Fantasy-Kern mit Ligen, Aufstellungen und Punkten.",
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
    wieMitKi:
      "Mein erstes Projekt mit Claude Code: Hier entstand die Arbeitsweise mit Projektvision, Phasen, ADRs und Lernjournal, die alle weiteren Projekte übernommen haben.",
    repo: null,
    codeHinweis: "Code privat",
    live: null,
    liveHinweis: "Noch nicht online",
    bild: false,
  },
  {
    id: "football-sim-27",
    name: "football-sim-27",
    insel: "sport",
    inArbeit: true,
    hausthema: "Vereinsheim",
    kurzinfo:
      "Ein 3D-Aufbau- und Managementspiel: einen erfundenen Fußballclub aufbauen und zu Titeln führen.",
    wasEsKann:
      "Man baut Gelände, Gebäude, Teams und Personal auf und führt den Club durch simulierte Ligen und Wettbewerbe. Ziel ist eine marktfähige Veröffentlichung auf Steam.",
    stack: ["Godot 4", "GDScript", "GdUnit4", "gdtoolkit"],
    wieMitKi:
      "Mit Claude Code als KI-Werkzeug: Das Projekt soll von Anforderungen über Tests und Sicherheit bis zur Veröffentlichung vollständig und professionell entstehen. Leitplanken und Entscheidungen stehen von Anfang an im Repo.",
    repo: null,
    codeHinweis: "Code privat",
    live: null,
    liveHinweis: "Noch nicht veröffentlicht, Ziel ist Steam",
    bild: false,
  },
  {
    id: "tages-dashboard",
    name: "tages-dashboard",
    insel: "ki-news",
    inArbeit: false,
    hausthema: "Nachrichtenzentrum",
    kurzinfo:
      "Mein persönliches Live-Dashboard: KI-News, Sport live und meine Schritte auf einen Blick.",
    wasEsKann:
      "Jeder Bereich ist eine eigene Kachel mit eigener Datenquelle; neue Kacheln kommen dazu, ohne die anderen zu ändern. Läuft als Web-App auf iPhone und iPad und als eigene Mac-App.",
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
    wieMitKi:
      "Mit Claude Code als KI-Werkzeug entwickelt, Plan, Entscheidungen und Prüfung lagen bei mir. Sicherheitsentscheidungen wie „Login nur auf dem Server“ sind als ADRs festgehalten, Tests und CI prüfen jede Änderung.",
    repo: "https://github.com/Matzee3007/tages-dashboard",
    codeHinweis: "",
    live: null,
    liveHinweis: "Live-Seite privat (mit Anmeldung)",
    bild: false,
  },
  {
    id: "claude-ecosystem",
    name: "claude-ecosystem",
    insel: "ki-news",
    inArbeit: false,
    hausthema: "Werkstatt",
    kurzinfo:
      "Mein Werkzeugkasten für die Arbeit mit Claude Code: Skills, Agents, Hooks und Regeln für alle Projekte.",
    wasEsKann:
      "Jedes neue Projekt entsteht aus einer gemeinsamen Vorlage und bekommt dieselben Regeln. Skills führen durch feste Abläufe, Agents übernehmen Teilaufgaben wie Mocks oder Prüfungen, Hooks schützen z. B. Geheimnisse.",
    stack: [
      "Claude Code",
      "Skills",
      "Agents",
      "Hooks",
      "Obsidian",
      "Bash",
      "Python",
    ],
    wieMitKi:
      "Der Ablauf jeder Aufgabe: erst befragt mich Claude zum Plan (grill-with-docs), dann entsteht ein Umsetzungsplan, gebaut wird testgetrieben, vor dem Merge prüft ein Code-Review. Entscheidungen landen als ADRs, Gelerntes im Lernjournal.",
    repo: null,
    codeHinweis: "Repo folgt",
    live: null,
    liveHinweis: "Ein öffentlicher Auszug ist in Arbeit",
    bild: false,
  },
];
