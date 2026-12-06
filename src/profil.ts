/** Wer hinter dem Portfolio steht: für Begrüßung und Textliste. */
export type Profil = {
  name: string;
  rolle: string;
  leitsatz: string;
  /** 2–3 Sätze über mich. `null`, solange der Entwickler sie nicht geliefert hat: Dann entfällt der Absatz. */
  ueberMich: string | null;
};

export const PROFIL: Profil = {
  name: "Matthias Dornheim",
  rolle: "AI Engineer · Project Manager",
  leitsatz:
    "Ich baue KI-gestützte Software und führe Projekte strukturiert von der Idee bis zum Livegang.",
  ueberMich: null,
};
