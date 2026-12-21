# Findet Bilder mit ausgefallenem Entrauschen: Median, Mittel und 90-%-Wert des Laplace-Betrags; Ausreisser nach oben = Rauschen.
# Aufruf: blender -b --factory-startup --python rauschtest.py -- bild1.png bild2.png ...
import bpy, sys, numpy as np
for p in sys.argv[sys.argv.index('--') + 1:]:
    im = bpy.data.images.load(p); w, h = im.size
    g = np.array(im.pixels[:], dtype=np.float32).reshape(h, w, 4)[:, :, :3].mean(axis=2) * 255
    lap = np.abs(4 * g[1:-1, 1:-1] - g[:-2, 1:-1] - g[2:, 1:-1] - g[1:-1, :-2] - g[1:-1, 2:])
    print('RAUSCH %s %.2f %.2f %.2f' % (p.split('/')[-1], np.median(lap), lap.mean(), np.percentile(lap, 90)))
    bpy.data.images.remove(im)
