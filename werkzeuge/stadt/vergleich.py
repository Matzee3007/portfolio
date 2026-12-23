# Mittlere Abweichung zweier Bilder (0-255) je Kanal. Aufruf: blender -b --factory-startup --python vergleich.py -- a b [a b ...]
import bpy, sys, numpy as np
a = sys.argv[sys.argv.index('--') + 1:]
def lade(p):
    im = bpy.data.images.load(p); w, h = im.size
    px = np.array(im.pixels[:], dtype=np.float32).reshape(h, w, 4)[:, :, :3]
    return px
for x, y in zip(a[::2], a[1::2]):
    p, q = lade(x), lade(y)
    d = np.abs(p - q) * 255
    print('VERGLEICH %s: mittel %.1f, Anteil >30: %.1f %%' % (x.split('/')[-1], d.mean(), 100 * (d.max(axis=2) > 30).mean()))
