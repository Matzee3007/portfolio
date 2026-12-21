# Baut den Trigger-Abspieler: ein Abschnitt je Halt, Fahrt mit play(), Rückwärts-Video. Videos liegen schon in docs/mocks.
# Aufruf: python3 -I build.py   (Messtabelle aus mess.json, falls vorhanden)
import base64, json, os, sys, html as H
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from sim import dauer as sim_dauer
from PIL import Image

D = os.path.dirname(os.path.abspath(__file__))
R = '/Users/matthias/claude-ecosystem/projects/portfolio/werkzeuge/stadt/ausgabe/flug_b6'
MOCKS = '/Users/matthias/claude-ecosystem/projects/portfolio/docs/mocks'
NAME = '2026-12-13-flug-trigger'
VM, FPS = 8, 60
FR = R + '/final8_ee/f_%05d.png'
data = json.load(open(R + '/fahrt_final.json'))
N = (data['frames'] - 1) * VM + 1
halte = [s for s in data['stops'] if not s['id'].startswith('ch-')]

out_dir = os.path.join(MOCKS, NAME); os.makedirs(out_dir, exist_ok=True)
for s in halte:
    p = os.path.join(out_dir, 'f_%04d.webp' % s['frame'])
    if not os.path.exists(p):
        Image.open(FR % ((s['frame'] - 1) * VM + 1)).convert('RGB').save(p, 'WEBP', quality=82, method=6)

namen = {'intro': 'Tor', 'quiz-poker': 'Quiz-Poker', 'musik-app': 'Musik-Bingo', 'karten-app': 'Sammelkartenspiel', 'launcher': 'Spiele-Launcher',
         'tages-dashboard': 'Tages-Dashboard', 'claude-ecosystem': 'KI-Werkstatt', 'sport-fantasy': 'Sport-Fantasy', 'football-sim-27': 'Football Sim 27',
         'kontakt': 'Kontakt', 'totale': 'Totale'}
f1 = lambda x: ('%.1f' % x).replace('.', ',')
_L = [(b['frame'] - a['frame']) * VM for a, b in zip(halte, halte[1:])]
_m = sorted(_L)[len(_L) // 2]
_F = [min(2.0, max(1.0, l / _m)) for l in _L]
_d2 = [sim_dauer(l, 2) for l in _L]; _d2s = [sim_dauer(l, min(4, 2 * f)) for l, f in zip(_L, _F)]; _d1 = [sim_dauer(l, 1) for l in _L]
dauer = ''.join('<tr><td>%s → %s</td><td class="n">%s s</td><td class="n">%s</td><td class="n">%s s</td></tr>' % (
    namen[a['id']], namen[b['id']], f1(d2), ('<b>%s s</b>' % f1(d2s)) if f > 1.01 else f1(d2s) + ' s', f1(d1))
    for a, b, d2, d2s, d1, f in zip(halte, halte[1:], _d2, _d2s, _d1, _F))
dauer += '<tr><td><b>ganzer Flug</b></td><td class="n">%s s</td><td class="n"><b>%s s</b></td><td class="n">%s s</td></tr>' % (f1(sum(_d2)), f1(sum(_d2s)), f1(sum(_d1)))
wie = ''.join('<li>%s</li>' % x for x in [
    '<b>Ein Schritt, ein Halt:</b> Jeder Halt ist ein Abschnitt in Fensterhöhe, der beim Scrollen einrastet (<code>scroll-snap</code>). Wird ein anderer Abschnitt aktiv, spielt das Video in doppeltem Tempo (einstellbar mit <code>?tempo=</code>) bis zum Haus, bremst auf den letzten Bildern gleichmäßig ab und hält bildgenau an.',
    '<b>Zurück:</b> Ein zweites Video enthält dieselben Bilder in umgekehrter Folge. Es liegt unter dem ersten und kommt nach oben, wenn es zurückgeht; beide zeigen in dem Moment dasselbe Bild.',
    '<b>Mehrere Schritte:</b> Liegt das Ziel drei Halte entfernt, fährt die Kamera anderthalbmal so schnell wie eingestellt und wird vor dem letzten Abschnitt wieder langsamer. Ab vier Halten (z. B. über die Kapitel-Leiste) blendet das Bild zum Halt vor dem Ziel über, nur der letzte Abschnitt wird gefahren.',
    '<b>Lange Randstrecken schneller:</b> Ist ein Abschnitt länger als der mittlere (Tor → erstes Haus, Kontakt → Totale), fährt er entsprechend schneller, höchstens doppelt so schnell wie eingestellt (Tempo 4), und bremst vor dem Halt wieder weich ab. <code>?strecke=aus</code> zeigt die bisherige Fahrt. Beim nächsten Render sollen diese Wege zusätzlich kürzer werden (siehe Bericht).',
    '<b>Tafeln:</b> während der Fahrt ausgeblendet, bei Ankunft in 0,3 s eingeblendet.',
    '<b>Laden und weniger Bewegung:</b> Bis die Videos bereit sind, wechseln die Haltbilder per Überblendung. Mit „Bewegung reduzieren“ im System bleibt es bei dieser Überblendung.',
])
mess = ''
mp = os.path.join(D, 'mess.json')
if os.path.exists(mp):
    for z in json.load(open(mp)):
        mess += '<tr><td>%s</td>%s</tr>' % (H.escape(z[0]), ''.join('<td class="n">%s</td>' % H.escape(str(c)) for c in z[1:]))
b64 = lambda n: base64.b64encode(open(os.path.join(D, n), 'rb').read()).decode()
halt_html = ''.join('<div class="halt" data-i="%d" id="halt-%s"></div>' % (i, s['id']) for i, s in enumerate(halte))
html = open(os.path.join(D, 'src.html')).read()
for k, v in {'__DATA__': json.dumps(data, separators=(',', ':')), '__FONT_SANS__': b64('geist-sans-variable.woff2'),
             '__FONT_MONO__': b64('geist-mono-variable.woff2'), '__VM__': str(VM), '__NVIDEO__': str(N), '__NAME__': NAME,
             '__DIR__': NAME + '/', '__HALTE__': halt_html, '__NHALTE__': str(len(halte)), '__WIE__': wie, '__DAUER__': dauer, '__MESS__': mess}.items():
    html = html.replace(k, v)
assert '__' not in html.replace('__proto__', ''), [l[:80] for l in html.split('\n') if '__' in l]
out = os.path.join(MOCKS, NAME + '.html')
open(out, 'w').write(html)
print(out, len(html), 'Halte', [s['frame'] for s in halte], 'Videobilder', N)
