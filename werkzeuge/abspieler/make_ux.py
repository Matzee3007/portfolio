# Erzeugt src_ux.html aus src.html: Liniennetz-Leiste, "Nächster Halt", Durchsage vor Ankunft
s = open('src.html').read()
def rep(a, b):
    global s
    assert s.count(a) == 1, (a[:80], s.count(a)); s = s.replace(a, b)
rep('<title>Flug als Fahrt zwischen Halten: Tech-Stadt, Scroll-Trigger</title>', '<title>Flug mit Orientierung: Liniennetz, nächster Halt, Durchsage</title>')
rep('<p><b>Flug mit Scroll-Trigger · 13. Dezember 2026</b></p>', '<p><b>Orientierung beim Flug · 13. Dezember 2026</b></p>')
rep('Dieselben 2393 Bilder wie im Endflug, nichts neu gerendert.</p>',
    'Neu gegenüber der Trigger-Seite: eine Leiste wie ein U-Bahn-Liniennetz mit allen Halten, während der Fahrt „Nächster Halt“, kurz vor der Ankunft der Projektname groß wie eine Durchsage.</p>')
rep('/* Ladeanzeige */', '''/* Orientierung: Liniennetz, nächster Halt, Durchsage */
.linie{position:absolute;left:0;right:0;top:56px;height:58px;z-index:6;background:linear-gradient(to bottom,rgba(9,14,17,.72),rgba(9,14,17,0));pointer-events:none}
.linie ol{list-style:none;margin:0;padding:0 44px;position:relative;display:flex;justify-content:space-between;height:100%}
.linie ol::before{content:"";position:absolute;left:50px;right:50px;top:16px;height:4px;border-radius:2px;background:linear-gradient(90deg,#e9a23b 0 calc(var(--k1)*100%),#5fb3d9 calc(var(--k1)*100%) calc(var(--k2)*100%),#79c27b calc(var(--k2)*100%) calc(var(--k3)*100%),#c9ced1 calc(var(--k3)*100%))}
.linie li{position:relative;width:12px;display:flex;flex-direction:column;align-items:center}
.linie li i{display:block;width:12px;height:12px;margin-top:12px;border-radius:50%;background:#0b1115;border:2.5px solid #dfe6e9;box-sizing:border-box;transition:transform .25s,background .25s}
.linie li span{position:absolute;top:30px;white-space:nowrap;font-size:11.5px;color:#c3ced3;text-shadow:0 1px 6px rgba(0,0,0,.8)}
.linie li.an i{background:#fff;transform:scale(1.45);border-color:#fff}
.linie li.an span{color:#fff;font-weight:600}
.linie li.ziel i{border-color:#fff;background:#fff}
.linie .zug{position:absolute;top:13px;width:10px;height:10px;margin-left:-5px;border-radius:2px;background:#fff;box-shadow:0 0 0 3px rgba(255,255,255,.28);left:50px;opacity:0;transition:opacity .2s}
.linie.faehrt .zug{opacity:1}
.naechst{position:absolute;left:28px;top:128px;z-index:6;padding:12px 16px 13px;min-width:240px;background:rgba(11,17,21,.84);border:1px solid var(--linie);border-left:3px solid var(--kf,#e9a23b);border-radius:4px;opacity:0;transform:translateY(-6px);transition:opacity .25s,transform .25s;pointer-events:none}
.naechst.an{opacity:1;transform:none}
.naechst small{display:block;font:500 11.5px var(--mono);letter-spacing:.06em;text-transform:uppercase;color:var(--mut);margin-bottom:3px}
.naechst b{display:block;font-size:24px;line-height:1.15;font-weight:600;letter-spacing:-.015em}
.naechst span{display:block;font-size:13.5px;color:var(--ink2);margin-top:3px}
.durchsage{position:absolute;left:0;right:0;top:44%;z-index:5;text-align:center;pointer-events:none;opacity:0;transform:scale(.97);transition:opacity .3s,transform .45s cubic-bezier(.2,.7,.2,1)}
.durchsage.an{opacity:1;transform:none}
.durchsage::before{content:"";position:absolute;left:50%;top:50%;width:min(900px,120%);height:260px;transform:translate(-50%,-50%);background:radial-gradient(closest-side,rgba(5,8,10,.55),rgba(5,8,10,0));z-index:-1}
.shot .durchsage,.shot .naechst,.shot .linie li i{transition:none!important}
.durchsage small{display:block;font:500 13px var(--mono);letter-spacing:.08em;text-transform:uppercase;color:#e6ecee;text-shadow:0 1px 12px rgba(0,0,0,.6);margin-bottom:6px}
.durchsage b{display:block;font-size:clamp(44px,7vw,92px);line-height:1;font-weight:650;letter-spacing:-.035em;color:#fff;text-shadow:0 2px 30px rgba(0,0,0,.55),0 1px 3px rgba(0,0,0,.5)}

/* Ladeanzeige */''')
rep('.laden{position:absolute;left:28px;top:72px;', '.laden{position:absolute;left:28px;top:128px;')
rep('  .laden{left:12px;top:62px}', '''  .laden{left:12px;top:108px}
  .linie{top:50px;height:52px}
  .linie ol{padding:0 16px}
  .linie ol::before{left:20px;right:20px}
  .linie li span{display:none}
  .linie li.an span{display:block;font-size:12.5px}
  .linie li:first-child span{left:0}
  .linie li:last-child span{right:0}
  .linie .zug{left:20px}
  .naechst{left:10px;right:10px;top:104px;min-width:0;padding:10px 14px 11px}
  .naechst b{font-size:21px}
  .durchsage{top:34%}
  .durchsage b{font-size:44px;padding:0 12px}''')
rep('<div class="laden" role="status"', '<div class="linie" aria-hidden="true"><ol></ol><i class="zug"></i></div>\n<div class="naechst" aria-live="polite"><small>Nächster Halt</small><b></b><span></span></div>\n<div class="durchsage" aria-hidden="true"><small></small><b></b></div>\n<div class="laden" role="status"')
# JS
rep("const verlauf = k => { verlaufI.style.transform = 'scaleX(' + (k / (N - 1)).toFixed(4) + ')'; };", """const verlauf = k => { verlaufI.style.transform = 'scaleX(' + (k / (N - 1)).toFixed(4) + ')'; uxZug(k); };
// ---------- Orientierung ----------
const UXN = { intro: ['Tor', 'Start', '#c9ced1'], 'quiz-poker': ['Quiz-Poker', 'Spieleabend · 01 / 08', '#e9a23b'], 'musik-app': ['Musik-Bingo', 'Spieleabend · 02 / 08', '#e9a23b'],
  'karten-app': ['Sammelkartenspiel', 'Spieleabend · 03 / 08', '#e9a23b'], launcher: ['Spiele-Launcher', 'Spieleabend · 04 / 08', '#e9a23b'],
  'tages-dashboard': ['Tages-Dashboard', 'KI & News · 05 / 08', '#5fb3d9'], 'claude-ecosystem': ['KI-Werkstatt', 'KI & News · 06 / 08', '#5fb3d9'],
  'sport-fantasy': ['Sport-Fantasy', 'Sport · 07 / 08', '#79c27b'], 'football-sim-27': ['Football Sim 27', 'Sport · 08 / 08', '#79c27b'],
  kontakt: ['Kontakt', 'Letzter Halt', '#c9ced1'], totale: ['Die ganze Stadt', 'Überblick', '#c9ced1'] };
const linie = stage.querySelector('.linie'), linieOl = linie.querySelector('ol'), zug = linie.querySelector('.zug');
const naechst = stage.querySelector('.naechst'), durchsage = stage.querySelector('.durchsage');
linieOl.innerHTML = H.map(h => '<li><i></i><span>' + UXN[h.id][0] + '</span></li>').join('');
const nL = H.length - 1, anteil = id => idx[id] / nL;
linieOl.style.setProperty('--k1', anteil('quiz-poker')); linieOl.style.setProperty('--k2', anteil('tages-dashboard'));
linieOl.style.setProperty('--k3', anteil('kontakt'));
const lis = [...linieOl.children];
function uxZug(k) {   // Zug-Marke zwischen den Punkten, schematisch gleich verteilt wie ein Liniennetz
  let i = 0; while (i < nL - 1 && H[i + 1].k <= k) i++;
  const t = clamp((k - H[i].k) / (H[i + 1].k - H[i].k), 0, 1);
  const a = lis[0].offsetLeft + 6, b = lis[nL].offsetLeft + 6;
  zug.style.left = (a + (b - a) * (i + t) / nL).toFixed(1) + 'px';
}
let baldGezeigt = false;
function uxFahrt(z) {
  lis.forEach((l, j) => { l.classList.remove('an'); l.classList.toggle('ziel', j === z); });
  linie.classList.add('faehrt'); baldGezeigt = false; durchsage.classList.remove('an');
  const n = UXN[H[z].id];
  naechst.querySelector('b').textContent = n[0]; naechst.querySelector('span').textContent = n[1]; naechst.style.setProperty('--kf', n[2]);
  naechst.classList.add('an');
}
function uxBald(z) {
  if (baldGezeigt) return; baldGezeigt = true;
  durchsage.querySelector('small').textContent = H[z].id === 'kontakt' || H[z].id === 'totale' ? UXN[H[z].id][1] : 'Nächster Halt · ' + UXN[H[z].id][1].split(' · ')[0];
  durchsage.querySelector('b').textContent = UXN[H[z].id][0];
  durchsage.classList.add('an');
}
function uxAn(i) {
  linie.classList.remove('faehrt'); naechst.classList.remove('an');
  lis.forEach((l, j) => { l.classList.toggle('an', j === i); l.classList.remove('ziel'); });
  setTimeout(() => { if (!fahrt) durchsage.classList.remove('an'); }, baldGezeigt ? 650 : 0);
}""")
rep("function blendeZu(i) {\n  blendet = true; zeigeTafel(null);", "function blendeZu(i) {\n  blendet = true; zeigeTafel(null); uxFahrt(ziel);")
rep("    oben(v); zeigeTafel(null);\n", "    oben(v); zeigeTafel(null); uxFahrt(ziel);\n")
rep("  if (rest < 0) { umkehr(); return; }\n  pruefeTempo(k);", "  if (rest < 0) { umkehr(); return; }\n  pruefeTempo(k);\n  if (rest / FPS / Math.max(0.3, f.eff) < 1.1 && halteVoraus(k, f.dir) <= 1) uxBald(ziel);   // gut eine Sekunde vor Ankunft")
rep("  zeigeTafel(hier); markiere(hier); verlauf(posK);\n", "  zeigeTafel(hier); markiere(hier); verlauf(posK); uxAn(hier);\n")
# Aufnahme-Modus: ?shot=<id>&zeige=fahrt|durchsage zeigt den Zustand unterwegs zu <id>
rep("  stage.style.backgroundImage = 'url(' + webp(i) + ')'; setzePos(H[i].k); zeigeTafel(i); markiere(i); verlauf(H[i].k);\n  laden.hidden = true;",
    """  const zeige = Q.get('zeige');
  const j = zeige ? Math.max(0, i - 1) : i, kz = zeige === 'fahrt' ? Math.round(H[j].k + (H[i].k - H[j].k) * 0.45) : zeige ? H[i].k - 30 : H[i].k;
  stage.style.backgroundImage = 'url(' + webp(zeige === 'durchsage' ? i : j) + ')'; setzePos(kz); markiere(i); verlauf(kz);
  if (zeige) { uxFahrt(i); if (zeige === 'durchsage') uxBald(i); } else { zeigeTafel(i); uxAn(i); }
  laden.hidden = true;""")
open('src_ux.html', 'w').write(s)
print('ok')
