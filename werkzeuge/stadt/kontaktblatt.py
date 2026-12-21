# Kontaktblatt: -- ausgang spalten breite bild1 bild2 ...   (Bilder verkleinert im Raster, Reihenfolge wie angegeben)
import bpy, sys, numpy as np
a = sys.argv[sys.argv.index('--') + 1:]
out, cols, bw = a[0], int(a[1]), int(a[2]); files = a[3:]
bh = bw * 9 // 16; rows = (len(files) + cols - 1) // cols
sheet = np.zeros((rows * (bh + 6), cols * (bw + 6), 4), dtype=np.float32); sheet[:, :, 3] = 1
for k, p in enumerate(files):
    im = bpy.data.images.load(p); im.scale(bw, bh)
    px = np.array(im.pixels[:], dtype=np.float32).reshape(bh, bw, 4)[::-1]
    r, c = divmod(k, cols)
    sheet[r * (bh + 6):r * (bh + 6) + bh, c * (bw + 6):c * (bw + 6) + bw] = px
    bpy.data.images.remove(im)
img = bpy.data.images.new('blatt', sheet.shape[1], sheet.shape[0])
img.pixels[:] = sheet[::-1].ravel(); img.filepath_raw = out; img.file_format = 'JPEG'; img.save()
