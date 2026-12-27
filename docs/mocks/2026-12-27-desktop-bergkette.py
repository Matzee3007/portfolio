"""Hintergrund „Bergkette“ für den Desktop-Mock: erfundenes Gebirge im Abendlicht, komplett aus Formeln, ohne fremde Dateien.

Aufruf (Blender 5.3, Cycles):
    blender -b --factory-startup -P 2026-12-27-desktop-bergkette.py -- <ausgabeordner> [quer|hoch] [breite] [samples] [gitter 0.3-1]

Ablauf: 1. Höhenfeld mit numpy (Grate aus gefaltetem Rauschen, Rinnen folgen dem Gefälle), 2. Cycles rechnet Fels, Sonne und
Schatten, 3. ein zweiter Durchgang liefert die Lage jedes Bildpunkts, 4. numpy mischt Himmel, Dunst und Talnebel dazu.
Einheiten: 1 Blender-Einheit = 1 km, Kamera im Ursprung, Blick nach +y.
Ergebnis: <ausgabeordner>/bergkette-<format>.png, danach mit sips oder Pillow als JPEG sichern.
"""
import math
import os
import sys
import time

import bpy
import numpy as np

ARG = sys.argv[sys.argv.index("--") + 1:]
AUS = ARG[0]
FORMAT = ARG[1] if len(ARG) > 1 else "quer"
BREITE = int(ARG[2]) if len(ARG) > 2 else 2560
SAMPLES = int(ARG[3]) if len(ARG) > 3 else 128
GITTER = float(ARG[4]) if len(ARG) > 4 else 1.0
HOEHE = round(BREITE * (1600 / 2560 if FORMAT == "quer" else 2340 / 1080))
KAMERA_Z = 2.15
SONNE = (math.radians(-17), math.radians(1.5))  # Lichtschein am Himmel: Azimut, Höhe
F = np.float32
os.makedirs(AUS, exist_ok=True)
t0 = time.time()


# ---------- Rauschen
def zufall(ix, iy, s):
    h = (ix.astype(np.int64) * 374761393 + iy.astype(np.int64) * 668265263 + s * 974711) & 0xFFFFFFFF
    h = ((h ^ (h >> 13)) * 1274126177) & 0xFFFFFFFF
    return ((h ^ (h >> 16)) & 0xFFFFFF).astype(F) / F(0xFFFFFF)


def rauschen(x, y, s=0):
    """Gradientenrauschen, etwa -1 bis 1."""
    ix, iy = np.floor(x), np.floor(y)
    fx, fy = (x - ix).astype(F), (y - iy).astype(F)
    u, v = fx**3 * (fx * (fx * 6 - 15) + 10), fy**3 * (fy * (fy * 6 - 15) + 10)

    def ecke(a, b):
        w = zufall(ix + a, iy + b, s) * F(2 * math.pi)
        return np.cos(w) * (fx - a) + np.sin(w) * (fy - b)

    oben = ecke(0, 0) * (1 - u) + ecke(1, 0) * u
    unten = ecke(0, 1) * (1 - u) + ecke(1, 1) * u
    return (oben * (1 - v) + unten * v) * F(1.5)


def fbm(x, y, okt, s=0):
    w, a = 0, 0.5
    for i in range(okt):
        w = w + a * rauschen(x * 2**i + 17.3 * i, y * 2**i - 9.1 * i, s + i)
        a *= 0.5
    return w


def stufe(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


# ---------- Gelände
def grundform(x, y):
    """Große Formen: gefaltete Grate, Höhe je nach Entfernung und Seite (Bildaufbau)."""
    wx = x + 0.9 * fbm(x / 6, y / 6, 2, 40)
    wy = y + 0.9 * fbm(x / 6 + 5, y / 6, 2, 50)
    g, a, gewicht = 0, 0.56, 1.0
    for i in range(4):
        n = (1.04 - np.sqrt(rauschen(wx / 8.5 * 2**i + 3.7 * i, wy / 8.5 * 2**i, 7 + i) ** 2 + 0.0016)) ** 2  # Wurzel rundet den Grat leicht
        g = g + a * n * gewicht
        gewicht = np.clip(n * 1.5, 0, 1)
        a *= 0.46
    winkel = np.degrees(np.arctan2(x, y))
    r = np.hypot(x, y)
    # Höhe der Ketten: vorn niedrig, damit der Blick darüber geht, hinten hoch
    hoch = np.interp(r, [0, 2, 4, 7, 10, 16, 24, 40, 80], [0.5, 0.7, 1.1, 1.5, 2.05, 2.5, 2.85, 3.3, 4.0])
    # links öffnet sich das Tal zum Licht, rechts der Mitte steht das höchste Massiv
    seite = 1 - 0.30 * np.exp(-(((winkel + 15) / 8) ** 2)) * stufe(5, 12, r) + 0.20 * np.exp(-(((winkel - 9) / 7) ** 2)) * stufe(7, 12, r) * (1 - stufe(20, 30, r))
    vorn = 0.75 * np.exp(-(((r - 3.0) / 1.3) ** 2)) * (stufe(4, 24, winkel) * 0.42 + stufe(-6, -26, winkel) * 0.9)
    return (g * hoch * seite + vorn).astype(F)


def rinnen(x, y, dx, dy):
    """Rinnen quer zum Hang: Wellen, deren Kämme dem Gefälle folgen. Liefert Höhe und Ableitungen."""
    ix, iy = np.floor(x), np.floor(y)
    fx, fy = (x - ix).astype(F), (y - iy).astype(F)
    h = np.zeros_like(fx); hx = np.zeros_like(fx); hy = np.zeros_like(fx); wt = np.zeros_like(fx)
    for i in range(-2, 2):
        for j in range(-2, 2):
            px = fx + i - zufall(ix - i, iy - j, 91) * F(0.5)
            py = fy + j - zufall(ix - i, iy - j, 92) * F(0.5)
            w = np.exp(-(px * px + py * py) * F(2))
            m = (px * dx + py * dy) * F(2 * math.pi)
            s = np.sin(m)
            h += np.cos(m) * w; hx -= s * dx * w; hy -= s * dy * w; wt += w
    return h / wt, hx / wt, hy / wt


def gelaende(x, y):
    e = F(0.02)
    b = grundform(x, y)
    gx, gy = (grundform(x + e, y) - b) / e, (grundform(x, y + e) - b) / e
    steil = np.hypot(gx, gy)
    h = np.zeros_like(b); hx = np.zeros_like(b); hy = np.zeros_like(b)
    a, f, kachel = 0.5, 1.0, 1.5
    staerke = stufe(0.05, 0.75, steil)
    for _ in range(7):
        rx, ry = (gy + hy * 0.75) * F(1.15), -(gx + hx * 0.75) * F(1.15)
        lang = np.maximum(np.hypot(rx, ry), 1e-4)
        k = np.minimum(1.0, 1.1 / lang)
        q, qx, qy = rinnen(x * f / kachel, y * f / kachel, rx * k, ry * k)
        h += q * a; hx += qx * a * f ** 0.35; hy += qy * a * f ** 0.35
        a *= 0.47; f *= 2.05
    fein = fbm(x * 9, y * 9, 4, 77) * 0.035 * (0.3 + staerke)
    return b + (h - 0.35) * 0.33 * staerke + fein


def netz():
    nw, nr = int(3000 * GITTER), int(2300 * GITTER)
    w = np.radians(np.linspace(-44, 36, nw, dtype=F))
    r = np.exp(np.linspace(math.log(1.0), math.log(75), nr, dtype=F))
    z = np.empty((nr, nw), F)
    for i in range(0, nr, 200):
        R, W = np.meshgrid(r[i:i + 200], w, indexing="ij")
        z[i:i + 200] = gelaende(R * np.sin(W), R * np.cos(W))
    R, W = np.meshgrid(r, w, indexing="ij")
    z -= (R**2 / (2 * 6371)).astype(F)  # Erdkrümmung
    co = np.stack([R * np.sin(W), R * np.cos(W), z], -1).reshape(-1, 3).astype(F)
    i = (np.arange(nr - 1)[:, None] * nw + np.arange(nw - 1)[None]).ravel()
    q = np.stack([i, i + 1, i + nw + 1, i + nw], 1).astype(np.int32)
    me = bpy.data.meshes.new("berge")
    me.vertices.add(len(co)); me.vertices.foreach_set("co", co.ravel())
    me.loops.add(q.size); me.loops.foreach_set("vertex_index", q.ravel())
    me.polygons.add(len(q)); me.polygons.foreach_set("loop_start", np.arange(0, q.size, 4, dtype=np.int32))
    me.update(calc_edges=True); me.shade_smooth()
    ob = bpy.data.objects.new("berge", me); bpy.context.scene.collection.objects.link(ob)
    print("NETZ", len(co), f"{time.time() - t0:.0f}s", flush=True)
    return ob


# ---------- Material: Fels an steilen Stellen, dunkle Matten und Geröll an flachen, wenig alter Schnee in hohen Rinnen
def knoten(nt, art, **werte):
    n = nt.nodes.new(art)
    for k, v in werte.items():
        if k in n.inputs: n.inputs[k].default_value = v
        else: setattr(n, k, v)
    return n


def fels():
    m = bpy.data.materials.new("fels"); m.use_nodes = True
    nt = m.node_tree; nt.nodes.clear(); L = nt.links.new
    geo = knoten(nt, "ShaderNodeNewGeometry")
    nrm = knoten(nt, "ShaderNodeSeparateXYZ"); L(geo.outputs["Normal"], nrm.inputs[0])
    pos = knoten(nt, "ShaderNodeSeparateXYZ"); L(geo.outputs["Position"], pos.inputs[0])

    def rausch(skala, detail, rau=0.6, dehn=None):
        n = knoten(nt, "ShaderNodeTexNoise", Scale=skala, Detail=detail, Roughness=rau)
        if dehn:
            v = knoten(nt, "ShaderNodeVectorMath", operation="MULTIPLY"); v.inputs[1].default_value = dehn
            L(geo.outputs["Position"], v.inputs[0]); L(v.outputs[0], n.inputs["Vector"])
        else: L(geo.outputs["Position"], n.inputs["Vector"])
        return n.outputs[0]

    def rampe(quelle, *stufen):
        n = knoten(nt, "ShaderNodeValToRGB"); e = n.color_ramp.elements
        while len(e) < len(stufen): e.new(0.5)
        for el, (p, c) in zip(e, stufen): el.position = p; el.color = (*c, 1)
        L(quelle, n.inputs[0]); return n.outputs[0]

    def misch(fak, a, b):
        n = knoten(nt, "ShaderNodeMix", data_type="RGBA"); L(fak, n.inputs[0]); L(a, n.inputs[6]); L(b, n.inputs[7]); return n.outputs[2]

    def rechne(op, a, b):
        n = knoten(nt, "ShaderNodeMath", operation=op)
        for i, v in enumerate((a, b)):
            if isinstance(v, (int, float)): n.inputs[i].default_value = v
            else: L(v, n.inputs[i])
        return n.outputs[0]

    stein = rampe(rausch(3.0, 8, 0.65, (1, 1, 5)), (0.28, (0.075, 0.066, 0.060)), (0.5, (0.155, 0.135, 0.120)), (0.74, (0.27, 0.235, 0.205)))
    matte = rampe(rausch(7.0, 8, 0.65), (0.3, (0.020, 0.028, 0.018)), (0.7, (0.062, 0.062, 0.038)))
    flach = rechne("ADD", nrm.outputs[2], rechne("MULTIPLY", rechne("SUBTRACT", rausch(5.0, 8, 0.7), 0.5), 0.5))
    tief = rechne("SUBTRACT", flach, rechne("MULTIPLY", rechne("SUBTRACT", pos.outputs[2], 1.0), 0.20))
    farbe = misch(rampe(tief, (0.62, (0, 0, 0)), (0.78, (1, 1, 1))), stein, matte)
    schnee = rechne("ADD", rechne("MULTIPLY", rechne("SUBTRACT", pos.outputs[2], 2.05), 0.55), rechne("SUBTRACT", flach, 0.72))
    sn = knoten(nt, "ShaderNodeRGB"); sn.outputs[0].default_value = (0.42, 0.44, 0.48, 1)
    farbe = misch(rampe(schnee, (0.02, (0, 0, 0)), (0.16, (0.8, 0.8, 0.8))), farbe, sn.outputs[0])
    b1 = knoten(nt, "ShaderNodeBump", Strength=0.9, Distance=0.026); L(rausch(28.0, 12, 0.68, (1, 1, 2.2)), b1.inputs["Height"])
    sh = knoten(nt, "ShaderNodeBsdfDiffuse", Roughness=0.8); L(farbe, sh.inputs["Color"]); L(b1.outputs[0], sh.inputs["Normal"])
    L(sh.outputs[0], knoten(nt, "ShaderNodeOutputMaterial").inputs[0])
    return m


def lage():
    m = bpy.data.materials.new("lage"); m.use_nodes = True
    nt = m.node_tree; nt.nodes.clear()
    geo, em, out = (knoten(nt, a) for a in ("ShaderNodeNewGeometry", "ShaderNodeEmission", "ShaderNodeOutputMaterial"))
    nt.links.new(geo.outputs["Position"], em.inputs[0]); nt.links.new(em.outputs[0], out.inputs[0])
    return m


# ---------- Szene
def rendere(name, samples):
    sc = bpy.context.scene; r = sc.render
    r.filepath = os.path.join(AUS, name + ".exr"); sc.cycles.samples = samples
    bpy.ops.render.render(write_still=True)
    im = bpy.data.images.load(r.filepath); im.colorspace_settings.name = "Non-Color"
    a = np.empty(BREITE * HOEHE * 4, F); im.pixels.foreach_get(a)
    print(name, f"{time.time() - t0:.0f}s", flush=True)
    return a.reshape(HOEHE, BREITE, 4)[::-1]


for o in list(bpy.data.objects): bpy.data.objects.remove(o)
sc = bpy.context.scene; r = sc.render
r.engine = "CYCLES"; r.resolution_x, r.resolution_y, r.resolution_percentage = BREITE, HOEHE, 100
r.film_transparent = True; r.image_settings.file_format = "OPEN_EXR"; r.image_settings.color_depth = "32"
sc.view_settings.view_transform = "Raw" if "Raw" in sc.view_settings.bl_rna.properties["view_transform"].enum_items else "Standard"
sc.cycles.use_denoising = True; sc.cycles.max_bounces = 3
pr = bpy.context.preferences.addons["cycles"].preferences; pr.compute_device_type = "METAL"; pr.get_devices()
for d in pr.devices: d.use = True
sc.cycles.device = "GPU"

ob = netz(); ob.data.materials.append(fels())
cam = bpy.data.cameras.new("k"); cam.clip_end = 500; cam.sensor_fit = "HORIZONTAL"; cam.sensor_width = 36
co = bpy.data.objects.new("k", cam); sc.collection.objects.link(co); sc.camera = co; co.location = (0, 0, KAMERA_Z)
if FORMAT == "quer": cam.lens = 40; drehung, neigung = 0.0, -2.2
else: cam.lens = 70; drehung, neigung = 6.0, -3.0
co.rotation_euler = (math.radians(90 + neigung), 0, math.radians(drehung))
li = bpy.data.lights.new("sonne", "SUN"); li.energy = 9.0; li.color = (1.0, 0.60, 0.34); li.angle = math.radians(1.6)
lo = bpy.data.objects.new("sonne", li); sc.collection.objects.link(lo)
az, hz = math.radians(-72), math.radians(19)
from mathutils import Vector
lo.rotation_euler = Vector((math.sin(az) * math.cos(hz), math.cos(az) * math.cos(hz), math.sin(hz))).to_track_quat("Z", "Y").to_euler()
we = bpy.data.worlds.new("w"); sc.world = we; we.use_nodes = True
bg = next(n for n in we.node_tree.nodes if n.type == "BACKGROUND"); bg.inputs[0].default_value = (0.36, 0.52, 0.72, 1); bg.inputs[1].default_value = 0.42

bild = rendere("licht", SAMPLES)
ob.data.materials[0] = lage(); sc.cycles.use_denoising = False
ort = rendere("lage", 1)
np.savez(os.path.join(AUS, f"roh-{FORMAT}.npz"), bild=bild, ort=ort, m=np.array(co.matrix_world), lens=cam.lens)

# ---------- Himmel, Dunst, Farben


def luft(bild, ort, matrix, lens):
    H, B = bild.shape[:2]
    px = (np.arange(B, dtype=F) + 0.5 - B / 2) / B * 36 / lens
    py = -(np.arange(H, dtype=F) + 0.5 - H / 2) / B * 36 / lens
    X, Y = np.meshgrid(px, py)
    v = np.stack([X, Y, -np.ones_like(X)], -1) @ np.asarray(matrix, F)[:3, :3].T
    v /= np.linalg.norm(v, axis=-1, keepdims=True)
    hoehe = np.degrees(np.arcsin(v[..., 2])); azimut = np.arctan2(v[..., 0], v[..., 1])
    s = np.array([math.sin(SONNE[0]) * math.cos(SONNE[1]), math.cos(SONNE[0]) * math.cos(SONNE[1]), math.sin(SONNE[1])], F)
    nah = np.degrees(np.arccos(np.clip(v @ s, -1, 1)))

    # Himmel: Verlauf über die Höhe, Schein um die Sonne, dünne Schleierwolken, links wärmer
    st = np.array([-3, 0, 2.5, 6, 11, 18, 30], F)
    warm = np.array([[.80, .43, .24], [.84, .46, .25], [.66, .40, .26], [.40, .32, .27], [.20, .235, .25], [.080, .155, .19], [.030, .085, .118]], F)
    kuehl = np.array([[.30, .22, .19], [.30, .225, .20], [.225, .20, .195], [.14, .165, .18], [.072, .130, .160], [.036, .092, .122], [.017, .055, .082]], F)
    ww = np.exp(-(nah / 21) ** 1.6)[..., None]
    himmel = sum(np.stack([np.interp(hoehe, st, t[:, k]) for k in range(3)], -1) * g for t, g in ((warm, ww), (kuehl, 1 - ww)))
    himmel += (0.34 * np.exp(-(nah / 5.5)) + 0.22 * np.exp(-(nah / 14)))[..., None] * np.array([1, .62, .34], F)
    e = 1 / np.maximum(np.tan(np.radians(np.maximum(hoehe, 0.4) + 2.5)), 0.03)  # Wolkendecke perspektivisch
    cx, cy = np.sin(azimut) * e, np.cos(azimut) * e
    w = fbm(cx * 0.9 + 1.6 * fbm(cx * .5, cy * .6, 3, 5) + cy * .35, cy * 1.25 + 0.9 * fbm(cx * .8, cy * .8 + 7, 4, 31) + 3, 7, 11)
    wolke = stufe(0.0, 0.5, w) * stufe(-0.25, 0.3, fbm(cx * .35, cy * .3, 3, 61)) * stufe(1.0, 6, hoehe) * (1 - stufe(17, 27, hoehe))
    himmel += (wolke * (0.03 + 0.20 * np.exp(-(nah / 17))))[..., None] * np.array([1, .60, .40], F)

    # Dunst: Dichte nimmt mit der Höhe ab, dazu Nebel in den Tälern mit weichen Schwaden
    a = np.clip(bild[..., 3:4], 0, 1); licht = bild[..., :3]
    P = ort[..., :3]; d = np.linalg.norm(P - np.array([0, 0, KAMERA_Z], F), axis=-1)
    z = P[..., 2] + d**2 / (2 * 6371)

    def saeule(rho, h):
        u = np.clip((KAMERA_Z - np.maximum(z, -0.2)) / h, -20, 20)
        u = np.where(np.abs(u) < 1e-3, 1e-3, u)
        return rho * d * math.exp(-KAMERA_Z / h) * np.expm1(u) / u

    schwade = 1 + 0.9 * fbm(P[..., 0] / 3.2, P[..., 1] / 3.2, 4, 23)
    tau = saeule(0.036, 2.6) + saeule(1.25, 0.36) * np.clip(schwade, 0.15, 2)
    durch = np.exp(-tau[..., None] * np.array([0.86, 1.0, 1.16], F))
    ds = np.exp(-(nah / 19) ** 1.5)[..., None]
    dunst = np.array([.80, .42, .235], F) * ds + np.array([.135, .225, .262], F) * (1 - ds)
    fern = stufe(18, 60, d)[..., None]
    horizont = sum(np.stack([np.interp(1.0, st, t[:, k]) for k in range(3)]).astype(F) * g for t, g in ((warm, ww), (kuehl, 1 - ww)))
    dunst = dunst * (1 - fern * 0.7) + horizont * 0.92 * fern * 0.7
    licht = licht * (0.42 + 0.58 * stufe(1.8, 5.5, d))[..., None]  # Vordergrund im Wolkenschatten, dort stehen Leiste und Roboter
    berg = licht * durch + dunst * (1 - durch)
    c = himmel * (1 - a) + berg * a

    # Entwicklung: sanfte Tonkurve, Vignette, feines Korn gegen Farbstufen
    ry = np.linspace(-1, 1, H, dtype=F)[:, None]; rx = np.linspace(-1, 1, B, dtype=F)[None]
    c = c * (1 - 0.20 * np.clip(rx * rx * .6 + ry * ry * .55, 0, 1) ** 1.5)[..., None] * 0.70
    c = np.clip((c * (2.51 * c + .03)) / (c * (2.43 * c + .59) + .14), 0, 1)
    c = np.where(c <= .0031308, c * 12.92, 1.055 * np.maximum(c, 1e-6) ** (1 / 2.4) - .055)
    korn = np.random.default_rng(3).normal(0, 1, (H, B, 1)).astype(F)
    return np.clip(c + korn * 0.0055, 0, 1)


fertig = luft(bild, ort, co.matrix_world, cam.lens)
im = bpy.data.images.new("fertig", BREITE, HOEHE); im.colorspace_settings.name = "sRGB"
im.pixels.foreach_set(np.concatenate([fertig, np.ones((HOEHE, BREITE, 1), F)], -1)[::-1].astype(F).ravel())
im.filepath_raw = os.path.join(AUS, f"bergkette-{FORMAT}.png"); im.file_format = "PNG"; im.save()
print("FERTIG", im.filepath_raw, f"{time.time() - t0:.0f}s", flush=True)
