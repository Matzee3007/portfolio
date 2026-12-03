/** Die Inseln der Welt. `start` ist die Startinsel ohne Häuser. */
export type InselId = "start" | "spieleabend" | "sport" | "ki-news";

/** Eine Insel mit Häusern. */
export type ThemenInsel = Exclude<InselId, "start">;
