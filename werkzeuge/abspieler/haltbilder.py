# Haltbilder als WebP fuer die Ueberblendung: -- flugordner zielordner vm quellbild1 quellbild2 ...
# Name nach Quellbild (f_0029.webp), Inhalt = Videobild (quellbild - 1) * vm + 1. Blender schreibt WebP (ffmpeg hier ohne libwebp).
import bpy, os, sys
a = sys.argv[sys.argv.index('--') + 1:]
src, dst, vm = a[0], a[1], int(a[2]); os.makedirs(dst, exist_ok=True)
sc = bpy.context.scene; sc.render.image_settings.file_format = 'WEBP'; sc.render.image_settings.quality = 82
sc.render.image_settings.color_mode = 'RGB'
for f in map(int, a[3:]):
    im = bpy.data.images.load(os.path.join(src, 'f_%05d.png' % ((f - 1) * vm + 1)))
    im.save_render(os.path.join(dst, 'f_%04d.webp' % f), scene=sc)
    print('HALTBILD', f)
