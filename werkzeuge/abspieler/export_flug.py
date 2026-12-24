# Schreibt die Daten des Flugs B6 fuer die Seite nach src/flug/flug.json (Plan docs/plaene/2026-12-23-stadt-in-src.md).
# Quelle: werkzeuge/stadt/ausgabe/flug_b6/ (fahrt.json, ecken_*.json). Rechnung wie build_b6.py.
# Aufruf: python3 -I export_flug.py
import glob, json

PF = '/Users/matthias/claude-ecosystem/projects/portfolio'
FLUG = PF + '/werkzeuge/stadt/ausgabe/flug_b6'
ZIEL = PF + '/src/flug/flug.json'
OHNE_BANNER = ('intro', 'kontakt', 'totale')
FENSTER = {'kontakt': 260}   # Bilder vor und nach dem Halt, in denen eine Flaeche erscheinen kann (sonst 200)

fahrt = json.load(open(FLUG + '/fahrt.json'))
vm, n = fahrt['vm'], fahrt['nvideo']
stops = [s for s in fahrt['stops'] if not s['id'].startswith('ch-')]   # Kapitelmarken sind keine Halte
halte = [{'id': s['id'], 'k': (s['frame'] - 1) * vm} for s in stops]
k_von = {h['id']: h['k'] for h in halte}

ecken = {}
for p in sorted(glob.glob(FLUG + '/ecken_*.json')):
    ecken.update(json.load(open(p)))

flaechen = {}
for name in ['kontakt'] + ['banner_' + h['id'] for h in halte if h['id'] not in OHNE_BANNER]:
    hid = name[len('banner_'):] if name.startswith('banner_') else name
    w = FENSTER.get(name, 200)
    i0, i1 = max(1, k_von[hid] + 1 - w), min(n, k_von[hid] + 1 + w)   # Videobilder ab 1 wie in ecken_*.json
    e = []
    for i in range(i0, i1 + 1):
        q = ecken.get(str(i), {}).get(name)
        e.append([round(v) for pt in q for v in pt] if q else 0)
    flaechen[name] = {'k0': i0 - 1, 'halt': k_von[hid], 'w': w, 'e': e}

daten = {'n': n, 'vm': vm, 'halte': halte, 'fokus': [round(f, 4) for f in fahrt['focus']], 'flaechen': flaechen}
with open(ZIEL, 'w') as f:
    json.dump(daten, f, separators=(',', ':'))
    f.write('\n')
print(ZIEL, 'Halte', len(halte), 'Flaechen', len(flaechen))
