/** Angaben zu einem Projekt. Insel und Textliste lesen beide aus dieser einen Quelle. */
export type Projekt = {
  id: "quiz-poker" | "musik-app" | "tages-dashboard";
  name: string;
  hausthema: string;
  /** Ein Satz für das ausgeklappte Schild. */
  kurzinfo: string;
  wasEsKann: string;
  stack: string[];
  wieMitKi: string;
  repo: string;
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
    live: "https://quiz-poker.matzee3007.workers.dev",
    liveHinweis: "Beispiel-Quiz ohne Anmeldung",
    bild: true,
  },
  {
    id: "musik-app",
    name: "musik-app",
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
    live: "https://musik-bingo.vercel.app",
    liveHinweis: "„Demo starten“ ohne Spotify-Konto",
    bild: true,
  },
  {
    id: "tages-dashboard",
    name: "tages-dashboard",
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
    live: null,
    liveHinweis: "Live-Seite privat (mit Anmeldung)",
    bild: false,
  },
];
