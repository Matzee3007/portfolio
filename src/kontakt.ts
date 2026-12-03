import { link, maskiert } from "./html";

/** Wege, mich zu erreichen. Die E-Mail-Adresse trägt der Entwickler selbst ein. */
export const KONTAKT = {
  github: "https://github.com/Matzee3007",
  email: "matthias.dornheim@gmx.net",
};

/** HTML der Kontaktwege für Kontaktboot und Textliste. */
export function kontaktHtml(): string {
  const email = maskiert(KONTAKT.email);
  return `<dl class="kontakt"><dt>GitHub</dt><dd>${link(KONTAKT.github, "github.com/Matzee3007")}</dd><dt>E-Mail</dt><dd><a href="mailto:${email}">${email}</a></dd></dl>`;
}
