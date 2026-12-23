# Startet die Seite mit ?mess… in einem sichtbaren Chrome-Fenster (eigenes Profil) und gibt die Messwerte aus.
import json, os, subprocess, sys, time, re
CH = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
URL = 'file:///Users/matthias/claude-ecosystem/projects/portfolio/docs/mocks/2026-12-13-flug-trigger.html'
D = '/Users/matthias/claude-ecosystem/projects/portfolio/werkzeuge/abspieler'
q = sys.argv[1] if len(sys.argv) > 1 else 'mess'
size = sys.argv[2] if len(sys.argv) > 2 else '1440,900'
prof = os.path.join(D, 'prof-%d' % time.time_ns()); os.makedirs(prof)
p = subprocess.Popen([CH, '--user-data-dir=' + prof, '--no-first-run', '--no-default-browser-check', '--enable-logging', '--v=0', '--autoplay-policy=no-user-gesture-required', '--disable-backgrounding-occluded-windows', '--disable-renderer-backgrounding', '--disable-background-timer-throttling',
                      '--window-position=0,0', '--window-size=' + size, URL + '?' + q], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
res = None; t0 = time.time()
while time.time() - t0 < 240 and res is None:
    time.sleep(2)
    try:
        log = open(os.path.join(prof, 'chrome_debug.log'), errors='ignore').read()
        m = re.search(r'MESS (\{.*\})', log)
        if m: res = json.loads(m.group(1))
    except FileNotFoundError:
        pass
p.terminate(); p.wait(); time.sleep(1)
log = open(os.path.join(prof, 'chrome_debug.log'), errors='ignore').read()
for l in re.findall(r'"(?:FAHRT|Uncaught)[^\n]*', log): print(l[:400])
print(json.dumps(res, ensure_ascii=False, indent=1) if res else 'KEIN ERGEBNIS')
json.dump(res, open(os.path.join(D, 'mess-%s.json' % re.sub(r'\W', '_', q + size)), 'w'), ensure_ascii=False)
