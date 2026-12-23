# Baut docs/mocks/2026-12-21-flug-b6.html aus der UX-Seite vom 13.12. (Vorlage) und den Daten des neuen Flugs B6.
# Neu: Fahrtdaten B6 (1993 Videobilder), Randstrecken ohne Extra-Tempo (sie sind jetzt kuerzer gerendert),
# Text-Weg A: Fun-Fact-Banner und Kontakt-Leinwand als HTML ueber dem Video, perspektivisch auf die je Bild
# exportierten Ecken eingepasst.
# Aufruf: python3 -I build_b6.py
import glob, html as H, json, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from sim import dauer

PF = '/Users/matthias/claude-ecosystem/projects/portfolio'
MOCKS = PF + '/docs/mocks'
FLUG = PF + '/werkzeuge/stadt/ausgabe/flug_b6'
VORLAGE = MOCKS + '/2026-12-13-flug-trigger-ux.html'
NAME = '2026-12-21-flug-b6'

s = open(VORLAGE).read()
fahrt = json.load(open(FLUG + '/fahrt.json'))
VM, NV = fahrt['vm'], fahrt['nvideo']
D = {'frames': fahrt['frames'], 'stops': fahrt['stops'], 'focus': fahrt['focus']}
halte = [x for x in fahrt['stops'] if not x['id'].startswith('ch-')]
hv = {x['id']: (x['frame'] - 1) * VM + 1 for x in halte}   # Videobild (1-basiert) je Halt


def rep(a, b, n=1):
    global s
    assert s.count(a) == n, (a[:90], s.count(a))
    s = s.replace(a, b)


# ---------- Daten und Namen ----------
s, k = re.subn(r"const D = \{.*?\}, VM = 8, N = 2393, FPS = 60, DIR = '2026-12-13-flug-trigger/', NAME = '2026-12-13-flug-trigger';",
               lambda m: "const D = %s, VM = %d, N = %d, FPS = 60, DIR = '%s/', NAME = '%s';" % (json.dumps(D, separators=(',', ':')), VM, NV, NAME, NAME), s, flags=re.S)
assert k == 1

rep('url(2026-12-13-flug-trigger/f_0001.webp)', 'url(%s/f_0001.webp)' % NAME)

# ---------- Randstrecken: jetzt kuerzer gerendert, daher ohne Extra-Tempo (?strecke=an schaltet es wieder ein) ----------
rep("const STRECKE = Q.get('strecke') !== 'aus';", "const STRECKE = Q.get('strecke') === 'an';")

# ---------- Kopf ----------
rep('<title>Flug mit Orientierung: Liniennetz, nächster Halt, Durchsage</title>', '<title>Flug B6: ganzer Flug mit Lichtsäulen und Text als Overlay</title>')
rep('<p><b>Orientierung beim Flug · 13. Dezember 2026</b></p>', '<p><b>Flug B6 · 21. Dezember 2026</b></p>')
alt = s[s.index('Neu gegenüber der Trigger-Seite: eine Leiste'):]
alt = alt[:alt.index('</p>')]
rep(alt, 'Neu gegenüber der Seite vom 13. Dezember: der ganze Flug im Stil B6 (Miniatur mit zwei senkrechten Lichtsäulen je Projekthaus), kürzere Wege vom Tor zum ersten Haus und vom Kontakt zur Totale, ein neuer Anflug auf den Platz über das Stadion und weiche Übergänge der Unschärfe. Fun Facts und die Kontakt-Leinwand sind kein Teil des Videos mehr, sondern HTML darüber, das der Perspektive folgt.')

# ---------- Notizen ----------
a = s[s.index('<li><b>Lange Randstrecken schneller:</b>'):]
a = a[:a.index('</li>') + 5]
rep(a, '<li><b>Kürzere Randstrecken:</b> Tor → erstes Haus und Kontakt → Totale sind jetzt kürzer gerendert und laufen im normalen Tempo. <code>?strecke=an</code> beschleunigt lange Abschnitte zusätzlich wie bisher.</li>'
       '<li><b>Text als Overlay:</b> Fun-Fact-Banner und Kontakt-Leinwand sind im Video leer. Der Text liegt als HTML darüber; für jedes Videobild sind die vier Ecken der Fläche gespeichert, daraus entsteht eine perspektivische Verzerrung (<code>matrix3d</code>). Der Text bleibt dadurch scharf, lässt sich ändern, ohne neu zu rendern, und ist für Suchmaschinen und Screenreader lesbar. Rund um den Halt blendet er weich ein und aus.</li>')
f1 = lambda x: ('%.1f' % x).replace('.', ',')
nam = {'intro': 'Tor', 'quiz-poker': 'Quiz-Poker', 'musik-app': 'Musik-Bingo', 'karten-app': 'Sammelkartenspiel', 'launcher': 'Spiele-Launcher',
       'tages-dashboard': 'Tages-Dashboard', 'claude-ecosystem': 'KI-Werkstatt', 'sport-fantasy': 'Sport-Fantasy', 'football-sim-27': 'Football Sim 27',
       'kontakt': 'Kontakt', 'totale': 'Totale'}
L = [(b['frame'] - a['frame']) * VM for a, b in zip(halte, halte[1:])]
d2, d1 = [dauer(l, 2) for l in L], [dauer(l, 1) for l in L]
zeilen = ''.join('<tr><td>%s → %s</td><td class="n">%s s</td><td class="n">%s s</td></tr>' % (nam[a['id']], nam[b['id']], f1(x), f1(y))
                 for a, b, x, y in zip(halte, halte[1:], d2, d1))
zeilen += '<tr><td><b>ganzer Flug</b></td><td class="n"><b>%s s</b></td><td class="n">%s s</td></tr>' % (f1(sum(d2)), f1(sum(d1)))
a = s[s.index('<h3>Dauer der Abschnitte mit Anfahren und Bremsen</h3>'):]
a = a[:a.index('</table>') + 8]
rep(a, '<h3>Dauer der Abschnitte mit Anfahren und Bremsen</h3><table class="zahlen"><thead><tr><th>Abschnitt</th><th>Tempo 2</th><th>Tempo 1</th></tr></thead><tbody>' + zeilen + '</tbody></table>')
a = s[s.index('<table class="zahlen"><thead><tr><th>Messung (MacBook'):]
a = a[:a.index('</table>') + 8]
rep(a, '<p class="unter">Die Messung der Fahrten (<code>?mess</code>) steht für diesen Flug noch aus; die Zahlen der Seite vom 13. Dezember gelten für die alten Videos.</p>')

# ---------- Text-Overlay ----------
FUNFACT = {'quiz-poker': ('Darts-WM ist bei mir Pflichtprogramm.', []),
           'tages-dashboard': ('Sonntags läuft bei mir Formel 1.', []),
           'sport-fantasy': ('Mein Herz schlägt für den FC Arsenal und den FC Bayern München.', ['#cc080a', '#f2f2f2', '#cc080a', '#f2f2f2', '#0d4099']),
           'football-sim-27': ('In der NFL bin ich Fan der Seattle Seahawks.', ['#02122b', '#61bf26', '#80858c'])}
FENSTER = {'kontakt': 260}
ecken = {}
for p in sorted(glob.glob(FLUG + '/ecken_*.json')):
    ecken.update(json.load(open(p)))
ue = {}
for name in ['kontakt'] + ['banner_' + h['id'] for h in halte if h['id'] not in ('intro', 'kontakt', 'totale')]:
    hid = name[7:] if name.startswith('banner_') else 'kontakt'
    w = FENSTER.get(name, 200)
    i0, i1 = max(1, hv[hid] - w), min(NV, hv[hid] + w)
    flach = []
    for i in range(i0, i1 + 1):
        e = ecken.get(str(i), {}).get(name)
        flach.append([round(v) for pt in e for v in pt] if e else 0)
    ue[name] = {'k0': i0 - 1, 'halt': hv[hid] - 1, 'w': w, 'e': flach}
fehlend = sum(1 for v in ue.values() for e in v['e'] if e == 0)
banner_html = ''
for h in halte:
    if h['id'] in ('intro', 'kontakt', 'totale'):
        continue
    txt, farben = FUNFACT.get(h['id'], ('Platzhalter: Hier steht später ein Fun Fact.', []))
    streifen = ''.join('<i style="background:%s"></i>' % c for c in farben)
    banner_html += '<div class="ue-flaeche ue-banner" data-ue="banner_%s"><small>Fun Fact</small><p%s>%s</p>%s</div>' % (
        h['id'], ' class="platzhalter"' if h['id'] not in FUNFACT else '', H.escape(txt), ('<span class="vf">' + streifen + '</span>') if streifen else '')
kontakt_html = ('<div class="ue-flaeche ue-kontakt" data-ue="kontakt"><small>Letzter Halt</small><b>Kontakt</b>'
                '<p>Ich freue mich über eine Nachricht.</p><ul><li>E-Mail-Adresse (Platzhalter)</li><li>GitHub-Profil (Platzhalter)</li></ul></div>')
css = '''/* Text-Weg A: Text als HTML ueber den leeren Flaechen im Video */
.ueber{position:absolute;inset:0;z-index:2;pointer-events:none;overflow:hidden;transition:opacity .2s}
.ueber.aus{opacity:0}
.ue-flaeche{position:absolute;left:0;top:0;transform-origin:0 0;opacity:0;box-sizing:border-box;color:#eef2f4;font-family:inherit;will-change:transform,opacity}
.ue-banner{width:200px;height:400px;padding:22px 18px}
.ue-banner small{display:block;font:600 15px var(--mono,ui-monospace,monospace);letter-spacing:.08em;text-transform:uppercase;color:#e9a23b;margin-bottom:14px}
.ue-banner p{margin:0;font-size:25px;line-height:1.22;font-weight:550;letter-spacing:-.01em}
.ue-banner p.platzhalter{color:#9fb0b8;font-weight:450}
.ue-banner .vf{position:absolute;left:18px;right:18px;bottom:22px;height:24px;display:flex}
.ue-banner .vf i{flex:1}
.ue-kontakt{width:920px;height:520px;padding:60px 70px}
.ue-kontakt small{display:block;font:600 26px var(--mono,ui-monospace,monospace);letter-spacing:.08em;text-transform:uppercase;color:#e9a23b}
.ue-kontakt b{display:block;font-size:110px;line-height:1.05;font-weight:650;letter-spacing:-.035em;margin:10px 0 18px}
.ue-kontakt p{margin:0 0 26px;font-size:36px;color:#c9d3d8}
.ue-kontakt ul{list-style:none;margin:0;padding:0;font-size:40px;line-height:1.5}
.ue-kontakt li::before{content:"";display:inline-block;width:14px;height:14px;border-radius:2px;background:#e9a23b;margin:0 20px 6px 0}
/* Ladeanzeige */'''
rep('/* Ladeanzeige */', css)
rep('<img class="blende" alt="" aria-hidden="true">', '<img class="blende" alt="" aria-hidden="true"><div class="ueber" aria-hidden="true">' + banner_html + kontakt_html + '</div>')
js = '''// ---------- Text-Weg A: Overlay auf die Ecken je Videobild ----------
const UE = __UE__;
const ueber = stage.querySelector('.ueber');
const ueEl = [...ueber.querySelectorAll('[data-ue]')].map(el => ({ el, d: UE[el.dataset.ue], w: el.offsetWidth || parseFloat(getComputedStyle(el).width), h: el.offsetHeight || parseFloat(getComputedStyle(el).height) }));
function quadMatrix(w, h, q) {   // Rechteck w x h -> Viereck q = [lo, ro, ru, lu] (Bildschirm), als CSS matrix3d
  const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = q;
  const dx1 = x1 - x2, dx2 = x3 - x2, dx3 = x0 - x1 + x2 - x3, dy1 = y1 - y2, dy2 = y3 - y2, dy3 = y0 - y1 + y2 - y3;
  const den = dx1 * dy2 - dx2 * dy1, g = (dx3 * dy2 - dx2 * dy3) / den, hh = (dx1 * dy3 - dx3 * dy1) / den;
  const a = x1 - x0 + g * x1, b = x3 - x0 + hh * x3, d = y1 - y0 + g * y1, e = y3 - y0 + hh * y3;
  return 'matrix3d(' + [a / w, d / w, 0, g / w, b / h, e / h, 0, hh / h, 0, 0, 1, 0, x0, y0, 0, 1].map(v => +v.toFixed(6)).join(',') + ')';
}
function ueberZeige(k) {
  const W = stage.clientWidth, Hh = stage.clientHeight, sk = Math.max(W / IW, Hh / IH), dw = IW * sk, dh = IH * sk;
  const px = parseFloat((lastPos || '50%').split('%')[0]) / 100, ox = (W - dw) * px, oy = (Hh - dh) / 2;
  for (const u of ueEl) {
    const j = Math.round(k) - u.d.k0, e = u.d.e[j];
    const abst = Math.abs(k - u.d.halt), op = clamp(1 - (abst - u.d.w * 0.35) / (u.d.w * 0.6), 0, 1);
    if (!e || op <= 0) { u.el.style.opacity = 0; continue; }
    // Ecken aus Blender: lu, ru, ro, lo (Bild 1600 x 900); zeigt die Flaeche spiegelverkehrt, links und rechts tauschen
    let lu = [e[0], e[1]], ru = [e[2], e[3]], ro = [e[4], e[5]], lo = [e[6], e[7]];
    if (ru[0] + ro[0] < lu[0] + lo[0]) [lu, ru, ro, lo] = [ru, lu, lo, ro];
    const s2 = p => [ox + p[0] * sk, oy + p[1] * sk];
    u.el.style.transform = quadMatrix(u.w, u.h, [s2(lo), s2(ro), s2(ru), s2(lu)]);
    u.el.style.opacity = op.toFixed(3);
  }
}
const verlauf = k => {'''
rep('const verlauf = k => {', js.replace('__UE__', json.dumps(ue, separators=(',', ':'))))
rep("verlaufI.style.transform = 'scaleX(' + (k / (N - 1)).toFixed(4) + ')'; uxZug(k); };", "verlaufI.style.transform = 'scaleX(' + (k / (N - 1)).toFixed(4) + ')'; uxZug(k); ueberZeige(k); };")
rep("addEventListener('resize', () => { document.documentElement.style.setProperty('--kopf', kopfH() + 'px'); lastPos = ''; setzePos(posK); });", "addEventListener('resize', () => { document.documentElement.style.setProperty('--kopf', kopfH() + 'px'); lastPos = ''; setzePos(posK); ueberZeige(posK); });")
rep("function blendeZu(i) {\n  blendet = true; zeigeTafel(null); uxFahrt(ziel);", "function blendeZu(i) {\n  blendet = true; zeigeTafel(null); uxFahrt(ziel); ueber.classList.add('aus');")
rep("  zeigeTafel(hier); markiere(hier); verlauf(posK); uxAn(hier);\n", "  zeigeTafel(hier); markiere(hier); verlauf(posK); uxAn(hier); ueber.classList.remove('aus');\n")
# Standbild-Modus (?shot=): posK auf den gezeigten Punkt setzen, sonst blendet ein resize das Overlay mit posK = 0 aus
rep("setzePos(kz); markiere(i); verlauf(kz);", "posK = kz; setzePos(kz); markiere(i); verlauf(kz);")

assert '2026-12-13-flug-trigger' not in s, [m.start() for m in re.finditer('2026-12-13-flug-trigger', s)][:3]
out = MOCKS + '/' + NAME + '.html'
open(out, 'w').write(s)
print(out, len(s), 'Videobilder', NV, 'Halte', hv, 'Overlay-Bilder ohne Ecken', fehlend, 'Dauer Tempo 2', f1(sum(d2)))
