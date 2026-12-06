import { maskiert } from "./html";
import type { Profil } from "./profil";
import { bildPfad, type Projekt } from "./projekte";

function kachel(p: Projekt): string {
  const bild = p.bild
    ? `<img src="${bildPfad(p)}" alt="" />`
    : `<span class="bild-folgt" aria-hidden="true">${maskiert(p.name)}</span>`;
  return `<li><a href="#liste-${p.id}">${bild}<strong>${maskiert(p.name)}</strong></a></li>`;
}

/** HTML der Begrüßung: Holzschild mit Profil, Vorzeigeprojekten und den zwei Wegen Insel oder Liste. */
export function begruessungHtml(
  profil: Profil,
  vorzeige: readonly Projekt[],
): string {
  const ueberMich = profil.ueberMich
    ? `<p class="ueber-mich">${maskiert(profil.ueberMich)}</p>`
    : "";
  return `<div class="schild" role="dialog" aria-modal="true" aria-labelledby="begruessung-name">
<div class="brett">
<span class="nagel lo"></span><span class="nagel ro"></span><span class="nagel lu"></span><span class="nagel ru"></span>
<button type="button" id="begruessung-zu" class="zu" aria-label="Schließen">✕</button>
<h2 id="begruessung-name">${maskiert(profil.name)}</h2>
<p class="rolle">${maskiert(profil.rolle)}</p>
<p class="leitsatz">${maskiert(profil.leitsatz)}</p>
${ueberMich}
<h3>Vorzeigeprojekte</h3>
<ul class="kacheln">${vorzeige.map(kachel).join("")}</ul>
<div class="wege">
<button type="button" id="begruessung-insel" class="weg haupt">Insel erkunden</button>
<a id="begruessung-liste" class="weg" href="#liste">Projekte als Liste</a>
</div>
</div>
<span class="pfosten l"></span><span class="pfosten r"></span>
</div>`;
}
