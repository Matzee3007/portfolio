"""Rendert die Symbole des Desktops als 3D-Modelle mit transparentem Hintergrund und legt sie als WebP in
public/desktop/symbole/ ab (braucht cwebp).

Aufruf aus dem Projektordner, ohne Namen entstehen alle:
  blender -b --factory-startup -P werkzeuge/symbole/symbole.py -- [name ...]

Achsen: x nach rechts, z nach oben, y von der Kamera weg. Vorne ist also -y.
"""

import math
import subprocess
import sys
from pathlib import Path

import bmesh
import bpy
from mathutils import Vector, noise

HIER = Path(__file__).resolve().parent
WURZEL = HIER.parents[1]
AUSGABE = HIER / "ausgabe"
SEITE = WURZEL / "public/desktop/symbole"
GROESSE = 512


# --- Material -----------------------------------------------------------------
def linear(hexwert):
    werte = [int(hexwert[i : i + 2], 16) / 255 for i in (1, 3, 5)]
    return tuple(c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4 for c in werte) + (1,)


def material(farbe, rau=0.35, metall=0.0, lack=0.0, leuchten=0.0):
    m = bpy.data.materials.new("m")
    m.use_nodes = True
    p = next(n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    p.inputs["Base Color"].default_value = linear(farbe)
    p.inputs["Roughness"].default_value = rau
    p.inputs["Metallic"].default_value = metall
    p.inputs["Coat Weight"].default_value = lack
    p.inputs["Coat Roughness"].default_value = 0.08
    if leuchten:
        p.inputs["Emission Color"].default_value = linear(farbe)
        p.inputs["Emission Strength"].default_value = leuchten
    return m


def bildmaterial(pfad):
    """Leuchtendes Bild hinter Glas, für Bildschirme."""
    m = material("#000000", rau=0.12, lack=1)
    baum = m.node_tree
    p = next(n for n in baum.nodes if n.type == "BSDF_PRINCIPLED")
    bild = baum.nodes.new("ShaderNodeTexImage")
    bild.image = bpy.data.images.load(str(pfad))
    baum.links.new(bild.outputs["Color"], p.inputs["Emission Color"])
    p.inputs["Emission Strength"].default_value = 1.1
    return m


# --- Formen -------------------------------------------------------------------
def objekt(bm, mat, kante=0.0, glatt=True, stufen=5):
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    netz = bpy.data.meshes.new("n")
    bm.to_mesh(netz)
    bm.free()
    netz.materials.append(mat)
    o = bpy.data.objects.new("o", netz)
    bpy.context.collection.objects.link(o)
    if glatt:
        for f in netz.polygons:
            f.use_smooth = True
    if kante:
        b = o.modifiers.new("kante", "BEVEL")
        b.width, b.segments, b.limit_method = kante, stufen, "ANGLE"
        b.angle_limit = math.radians(40)
        o.modifiers.new("normalen", "WEIGHTED_NORMAL").keep_sharp = True
    return o


def rund(punkte, radius):
    """Vieleck mit runden Ecken. `radius` gilt für alle Ecken oder steht je Ecke in einer Liste."""
    n = len(punkte)
    radien = radius if isinstance(radius, (list, tuple)) else [radius] * n
    raus = []
    for i, r in enumerate(radien):
        p = Vector(punkte[i])
        a = Vector(punkte[i - 1]) - p
        b = Vector(punkte[(i + 1) % n]) - p
        if r <= 0:
            raus.append(tuple(p))
            continue
        winkel = a.angle(b)
        weg = min(r / math.tan(winkel / 2), a.length * 0.49, b.length * 0.49)
        s, e = p + a.normalized() * weg, p + b.normalized() * weg
        for k in range(13):
            t = k / 12
            raus.append(tuple((1 - t) ** 2 * s + 2 * t * (1 - t) * p + t * t * e))
    return raus


def platte(umriss, dicke, mat, kante=0.02, y=0.0):
    """Umriss in der Ebene x/z, nach hinten ausgezogen. Die Vorderseite liegt bei `y`."""
    bm = bmesh.new()
    vorn = [bm.verts.new((x, y, z)) for x, z in umriss]
    hinten = [bm.verts.new((x, y + dicke, z)) for x, z in umriss]
    bm.faces.new(vorn)
    bm.faces.new(hinten[::-1])
    for i in range(len(vorn)):
        j = (i + 1) % len(vorn)
        bm.faces.new((vorn[i], vorn[j], hinten[j], hinten[i]))
    return objekt(bm, mat, kante)


def rechteck(x, z, b, h, r):
    return rund([(x - b / 2, z - h / 2), (x + b / 2, z - h / 2), (x + b / 2, z + h / 2), (x - b / 2, z + h / 2)], r)


def drehteil(profil, mat, kante=0.0, teile=96):
    """Dreht ein Profil aus (Radius, Höhe) um die z-Achse."""
    bm = bmesh.new()
    ringe = []
    for r, z in profil:
        if r < 1e-5:
            ringe.append([bm.verts.new((0, 0, z))])
        else:
            ringe.append(
                [bm.verts.new((r * math.cos(t), r * math.sin(t), z)) for t in (2 * math.pi * k / teile for k in range(teile))]
            )
    for u, o in zip(ringe, ringe[1:]):
        for k in range(teile):
            j = (k + 1) % teile
            ecken = [u[k % len(u)], u[j % len(u)], o[j % len(o)], o[k % len(o)]]
            bm.faces.new(list(dict.fromkeys(ecken)))
    return objekt(bm, mat, kante)


def sektor(r0, r1, von, bis, dicke, mat, kante):
    """Stück eines Rings, flach in der Ebene x/z."""
    schritte = [von + (bis - von) * k / 12 for k in range(13)]
    aussen = [(r1 * math.cos(t), r1 * math.sin(t)) for t in schritte]
    innen = [(r0 * math.cos(t), r0 * math.sin(t)) for t in reversed(schritte)]
    return platte(aussen + innen, dicke, mat, kante, y=-dicke / 2)


def ring(radius, staerke, mat, y=0.0):
    bpy.ops.mesh.primitive_torus_add(
        major_radius=radius, minor_radius=staerke, major_segments=96, minor_segments=20, rotation=(math.pi / 2, 0, 0), location=(0, y, 0)
    )
    o = bpy.context.object
    bpy.ops.object.shade_smooth()
    o.data.materials.append(mat)
    return o


def rohr(punkte, staerke, mat, y=0.0):
    """Weiche Linie mit rundem Querschnitt durch die Punkte (x, z)."""
    k = bpy.data.curves.new("k", "CURVE")
    k.dimensions, k.bevel_depth, k.bevel_resolution, k.use_fill_caps = "3D", staerke, 8, True
    s = k.splines.new("BEZIER")
    s.bezier_points.add(len(punkte) - 1)
    for b, (x, z) in zip(s.bezier_points, punkte):
        b.co = (x, y, z)
        b.handle_left_type = b.handle_right_type = "AUTO"
    k.materials.append(mat)
    o = bpy.data.objects.new("k", k)
    bpy.context.collection.objects.link(o)
    return o


def kugel(radius, ort, mat, flach=1.0):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=radius, segments=64, ring_count=32, location=ort)
    o = bpy.context.object
    o.scale.y = flach
    bpy.ops.object.shade_smooth()
    o.data.materials.append(mat)
    return o


def gruppe(teile, ort=(0, 0, 0), drehung=(0, 0, 0), mass=1.0):
    """Fasst Teile zusammen, damit man sie gemeinsam drehen und versetzen kann. Drehung in Grad."""
    leer = bpy.data.objects.new("gruppe", None)
    bpy.context.collection.objects.link(leer)
    for t in teile:
        t.parent = leer
    leer.location = ort
    leer.rotation_euler = [math.radians(g) for g in drehung]
    leer.scale = (mass,) * 3
    return leer


def kreis(x, z, r, teile=64):
    return [(x + r * math.cos(2 * math.pi * k / teile), z + r * math.sin(2 * math.pi * k / teile)) for k in range(teile)]


def fotoflaeche(b, h, y):
    """Das Hintergrundbild des Desktops als Fläche, für Bildschirm und Bilderrahmen."""
    bm = bmesh.new()
    f = bm.faces.new([bm.verts.new((x * b / 2, y, z * h / 2)) for x, z in ((-1, -1), (1, -1), (1, 1), (-1, 1))])
    uv = bm.loops.layers.uv.new()
    for schleife, (u, v) in zip(f.loops, ((0.12, 0.05), (0.92, 0.05), (0.92, 0.95), (0.12, 0.95))):
        schleife[uv].uv = (u, v)
    return objekt(bm, bildmaterial(WURZEL / "public/desktop/bergkette.jpg"), glatt=False)


# --- Symbole ------------------------------------------------------------------
def quiz_poker():
    def chip(farbe, zeichen):
        grund, creme = material(farbe, 0.42, lack=0.25), material("#f6efe0", 0.45, lack=0.2)
        gold = material("#d9a441", 0.25, metall=1)
        w = 2 * math.pi / 16
        teile = [
            sektor(0.68, 1.0, k * w - w * (0.62 if k % 2 else 0.38), k * w + w * (0.62 if k % 2 else 0.38), 0.27, grund if k % 2 else creme, 0.025)
            for k in range(16)
        ]
        scheibe = [(0.7 * math.cos(2 * math.pi * k / 96), 0.7 * math.sin(2 * math.pi * k / 96)) for k in range(96)]
        teile.append(platte(scheibe, 0.2, creme, 0.02, y=-0.1))
        teile.append(ring(0.68, 0.028, gold, y=-0.125))
        if zeichen:
            teile.append(rohr([(-0.2, 0.17), (-0.13, 0.33), (0.03, 0.38), (0.2, 0.27), (0.17, 0.07), (0.02, -0.05), (0, -0.19)], 0.07, grund, y=-0.12))
            teile.append(kugel(0.088, (0, -0.12, -0.37), grund))
        return teile

    gruppe(chip("#12305a", False), (0.5, 0.55, 0.42), (-8, 16, 24), 0.92)
    gruppe(chip("#c4141b", True), (-0.14, 0, -0.14), (-6, -8, -20))


def projekte():
    hinten, vorn = material("#c95a00", 0.45, lack=0.15), material("#ff930a", 0.38, lack=0.35)
    papier, linie, tuerkis = material("#fbfaf6", 0.6), material("#a9b4ba", 0.6), material("#12a3ae", 0.5)
    umriss = [(-1.15, -0.85), (1.15, -0.85), (1.15, 0.72), (-0.12, 0.72), (-0.32, 0.92), (-1.15, 0.92)]
    platte(rund(umriss, [0.12, 0.12, 0.14, 0.12, 0.1, 0.14]), 0.09, hinten, 0.03, y=0.22)
    gruppe([platte(rechteck(0, 0, 1.85, 1.4, 0.05), 0.025, tuerkis, 0.008)], (0.1, 0.14, 0.24), (0, 3, 0))
    blatt = [platte(rechteck(0, 0, 1.85, 1.4, 0.05), 0.025, papier, 0.008)]
    blatt += [platte(rechteck(-0.75 + b / 2, 0.52 - i * 0.14, b, 0.05, 0.02), 0.01, linie, 0, y=-0.008) for i, b in enumerate((0.8, 1.4))]
    gruppe(blatt, (-0.05, 0.06, 0.12), (0, -2.5, 0))
    deckel = [platte(rechteck(0, 0.68, 2.36, 1.36, 0.14), 0.1, vorn, 0.04)]
    gruppe(deckel, (0, -0.06, -0.87), (13, 0, 0))


def launcher():
    weiss, rot = material("#f3f5f6", 0.28, lack=0.6), material("#cf151d", 0.3, lack=0.7)
    stahl, dunkel = material("#b9c3ca", 0.22, metall=1), material("#3a444b", 0.35, metall=0.9)
    glas = material("#1587c9", 0.08, lack=1)

    def radius(z):
        return 0.5 * math.sqrt(max(0.0, 1 - (max(z, -0.1) + 0.1) ** 2 / 1.72)) if z > -0.1 else 0.5 - 0.13 * ((-0.1 - z) / 0.75) ** 2

    hoehen = [-0.85 + 2.06 * k / 60 for k in range(61)]
    rumpf = [(radius(z), z) for z in hoehen]
    grenze = 42
    spitze = rumpf[grenze:] + [(0, 1.215)]
    teile = [drehteil([(0, -0.85)] + rumpf[: grenze + 1], weiss), drehteil(spitze, rot)]
    r = rumpf[grenze][0]
    z = rumpf[grenze][1]
    teile.append(drehteil([(r - 0.02, z - 0.035), (r + 0.018, z - 0.03), (r + 0.012, z + 0.03), (r - 0.02, z + 0.035)], stahl))
    teile.append(drehteil([(0, -0.84), (0.3, -0.84), (0.36, -1.03), (0.3, -1.03), (0, -0.95)], dunkel, 0.01))
    fenster = [ring(0.21, 0.05, stahl), kugel(0.2, (0, 0, 0), glas, 0.35)]
    teile.append(gruppe(fenster, (0, -0.475, 0.12)))
    finne = rund([(0.36, -0.2), (0.88, -0.72), (0.9, -1.12), (0.62, -0.95), (0.34, -0.82)], [0, 0.16, 0.07, 0.12, 0])
    for grad in (0, 180, 270):
        teile.append(gruppe([platte(finne, 0.1, rot, 0.035, y=-0.05)], drehung=(0, 0, grad)))
    for breite, laenge, farbe, kraft in ((0.27, 0.72, "#ff7a1a", 1.6), (0.17, 0.5, "#ffd84a", 2.4)):
        flamme = [(breite * math.sin(math.pi * (0.32 + 0.68 * k / 24)) ** 0.9, -0.98 - laenge * k / 24) for k in range(24)]
        vor = -0.12 if breite < 0.2 else 0
        teile.append(gruppe([drehteil([(0, -0.98)] + flamme + [(0, -0.98 - laenge)], material(farbe, 0.6, leuchten=kraft))], (0, vor, 0)))
    gruppe(teile, drehung=(0, 38, 0))


def portfolio():
    alu, dunkel = material("#c9d1d6", 0.28, metall=1), material("#11171a", 0.2, lack=0.8)
    platte(rechteck(0, 0.3, 2.5, 1.62, 0.13), 0.1, alu, 0.03)
    platte(rechteck(0, 0.3, 2.42, 1.54, 0.1), 0.02, dunkel, 0.006, y=-0.012)
    fotoflaeche(2.24, 1.36, 0).location = (0, -0.02, 0.3)
    hell, kopf, linie = material("#f7f9fa", 0.4, leuchten=0.45), material("#069eaa", 0.4, leuchten=0.4), material("#9fb0b8", 0.5, leuchten=0.2)
    platte(rechteck(0.38, 0.42, 1.05, 0.72, 0.06), 0.05, hell, 0.01, y=-0.09)
    platte(rund([(-0.145, 0.62), (0.905, 0.62), (0.905, 0.78), (-0.145, 0.78)], [0, 0, 0.06, 0.06]), 0.055, kopf, 0.006, y=-0.096)
    for i, b in enumerate((0.75, 0.55)):
        platte(rechteck(b / 2 - 0.02, 0.44 - i * 0.17, b, 0.07, 0.03), 0.02, linie, 0, y=-0.1)
    platte(rund([(-0.27, -1.0), (0.27, -1.0), (0.22, -0.45), (-0.22, -0.45)], 0.02), 0.06, alu, 0.02, y=0.12)
    gruppe([platte(rechteck(0, 0, 1.15, 0.72, 0.12), 0.06, alu, 0.025)], (0, 0.08, -1.0), (-90, 0, 0))


def claude_ecosystem():
    chip, kern = material("#1b2a35", 0.35, lack=0.5), material("#2c4252", 0.3, lack=0.6)
    gold, stahl = material("#e0a030", 0.22, metall=1), material("#e6ebee", 0.2, metall=0.55, lack=0.5)
    teile = [platte(rechteck(0, 0, 1.8, 1.8, 0.16), 0.22, chip, 0.04), platte(rechteck(0, 0, 1.25, 1.25, 0.1), 0.05, kern, 0.02, y=-0.04)]
    for i in range(4):
        for vz in (-1, 1):
            t = -0.6 + 0.4 * i
            teile.append(platte(rechteck(t, vz * 1.02, 0.17, 0.3, 0.05), 0.09, gold, 0.02, y=0.06))
            teile.append(platte(rechteck(vz * 1.02, t, 0.3, 0.17, 0.05), 0.09, gold, 0.02, y=0.06))
    kopf = [(0.42 * math.sin(math.radians(g)), 0.85 + 0.42 * math.cos(math.radians(g))) for g in range(27, 160, 11)]
    fuss = [(0.3 * math.sin(math.radians(g)), -0.95 + 0.3 * math.cos(math.radians(g))) for g in range(35, 175, 15)]
    rechts = [(0.17, 0.82)] + kopf + fuss
    umriss = rechts + [(-x, z) for x, z in reversed(rechts)]
    schluessel = [platte(umriss, 0.17, stahl, 0.025), platte(kreis(0, -0.95, 0.13), 0.01, chip, 0, y=-0.004)]
    gruppe(teile)
    gruppe(schluessel, (0, -0.3, 0), (0, 45, 0), 0.98)


def tages_dashboard():
    rahmen, glas = material("#3b474f", 0.25, metall=0.9), material("#10181c", 0.15, lack=1)
    orange, tuerkis = material("#ff8a14", 0.4, leuchten=0.25), material("#0798a5", 0.4, leuchten=0.25)
    weiss, linie, rot = material("#f5f7f8", 0.45, leuchten=0.25), material("#8fa1aa", 0.5), material("#e02f2f", 0.35, lack=0.5)
    gelb = material("#ffe27a", 0.4, leuchten=0.6)
    platte(rechteck(0, 0, 2.6, 2.1, 0.22), 0.16, rahmen, 0.05)
    platte(rechteck(0, 0, 2.42, 1.92, 0.15), 0.02, glas, 0.006, y=-0.012)
    platte(rechteck(-0.36, 0.42, 1.44, 0.86, 0.1), 0.07, orange, 0.02, y=-0.07)
    platte(rechteck(0.77, 0.42, 0.66, 0.86, 0.1), 0.07, tuerkis, 0.02, y=-0.07)
    platte(rechteck(0, -0.5, 2.2, 0.78, 0.1), 0.07, weiss, 0.02, y=-0.07)
    kugel(0.24, (-0.36, -0.08, 0.36), gelb, 0.5)
    for g in range(0, 360, 45):
        w = math.radians(g)
        rohr([(-0.36 + 0.31 * math.cos(w), 0.36 + 0.31 * math.sin(w)), (-0.36 + 0.38 * math.cos(w), 0.36 + 0.38 * math.sin(w))], 0.028, gelb, y=-0.09)
    for i, h in enumerate((0.26, 0.42, 0.6)):
        platte(rechteck(0.6 + 0.17 * i, 0.12 + h / 2, 0.11, h, 0.03), 0.05, weiss, 0.012, y=-0.11)
    for i, b in enumerate((1.25, 0.8)):
        platte(rechteck(-0.92 + b / 2, -0.4 - 0.22 * i, b, 0.1, 0.045), 0.03, linie, 0.008, y=-0.09)
    kugel(0.17, (0.75, -0.08, -0.5), rot, 0.4)


def musik_app():
    weiss, kopf = material("#f7f5fb", 0.45, lack=0.2), material("#7a35c4", 0.35, lack=0.5)
    gold, leer = material("#ffab10", 0.25, lack=0.7), material("#c9bfdc", 0.5)
    note = material("#9a4dff", 0.22, lack=0.8)
    karte = [platte(rechteck(0, 0, 1.9, 2.2, 0.16), 0.12, weiss, 0.03)]
    karte.append(platte(rund([(-0.95, 0.62), (0.95, 0.62), (0.95, 1.1), (-0.95, 1.1)], [0, 0, 0.16, 0.16]), 0.15, kopf, 0.03, y=-0.03))
    for i in range(9):
        treffer = i in (0, 1, 3, 5, 6)
        karte.append(kugel(0.21, (-0.58 + 0.58 * (i % 3), 0, 0.29 - 0.53 * (i // 3)), gold if treffer else leer, 0.4 if treffer else 0.15))
    gruppe(karte, (-0.2, 0.1, 0.12), (0, -9, 0))
    teile = [rohr([(-0.42, -0.6), (-0.42, 0.62)], 0.075, note), rohr([(0.5, -0.42), (0.5, 0.82)], 0.075, note)]
    teile.append(platte(rund([(-0.49, 0.42), (0.57, 0.62), (0.57, 0.92), (-0.49, 0.72)], 0.05), 0.16, note, 0.04, y=-0.08))
    for x, z in ((-0.62, -0.62), (0.3, -0.44)):
        kopfteil = kugel(0.29, (x, 0, z), note, 0.6)
        kopfteil.scale.z, kopfteil.rotation_euler.y = 0.78, math.radians(-20)
        teile.append(kopfteil)
    gruppe(teile, (0.5, -0.4, -0.42))


def karten_app():
    gold, blau = material("#d99a26", 0.25, metall=1), material("#1b2f78", 0.35, lack=0.6)
    papier, nacht = material("#f3ead6", 0.45, lack=0.2), material("#13243b", 0.3, lack=0.6)
    stein, linie = material("#0fc48f", 0.06, lack=1, leuchten=0.25), material("#b9a67f", 0.6)

    def karte(grund):
        return [platte(rechteck(0, 0, 1.4, 2.0, 0.13), 0.06, gold, 0.02), platte(rechteck(0, 0, 1.26, 1.86, 0.09), 0.02, grund, 0.005, y=-0.012)]

    for x, grad, y in ((-0.72, -20, 0.36), (-0.3, -6, 0.2)):
        gruppe(karte(blau) + [platte(kreis(0, 0, 0.3), 0.02, gold, 0.005, y=-0.02)], (x, y, 0), (0, grad, 0))
    vorn = karte(papier) + [platte(rechteck(0, 0.22, 1.08, 1.18, 0.06), 0.02, nacht, 0.005, y=-0.024)]
    vorn += [platte(rechteck(-0.5 + b / 2, -0.56 - 0.15 * i, b, 0.07, 0.03), 0.02, linie, 0, y=-0.024) for i, b in enumerate((1.0, 0.7))]
    bm = bmesh.new()
    tafel = [bm.verts.new((0.2 * math.cos(math.pi * k / 3), -0.24, 0.27 * math.sin(math.pi * k / 3))) for k in range(6)]
    rand = [bm.verts.new((0.4 * math.cos(math.pi * k / 3), -0.02, 0.52 * math.sin(math.pi * k / 3))) for k in range(6)]
    bm.faces.new(tafel)
    for k in range(6):
        bm.faces.new((tafel[k], tafel[(k + 1) % 6], rand[(k + 1) % 6], rand[k]))
    vorn.append(gruppe([objekt(bm, stein, 0.008, glatt=False)], (0, 0, 0.22)))
    gruppe(vorn, (0.32, 0, 0), (0, 10, 0))


def sport_fantasy():
    gold, sockel = material("#f2ae1c", 0.16, metall=1), material("#20282e", 0.25, lack=0.8)
    silber = material("#fff3d0", 0.3, metall=0.6, leuchten=0.25)
    kelch = [(0, -0.34), (0.12, -0.32), (0.34, -0.2), (0.55, 0.05), (0.66, 0.4), (0.7, 0.95), (0.75, 1.0), (0.72, 1.04), (0.64, 0.98), (0.6, 0.45), (0.3, -0.05), (0, -0.12)]
    drehteil(kelch, gold, 0.02)
    drehteil([(0, -0.86), (0.4, -0.86), (0.4, -0.78), (0.18, -0.68), (0.1, -0.55), (0.17, -0.46), (0.1, -0.38), (0.1, -0.3), (0, -0.3)], gold, 0.02)
    drehteil([(0, -1.24), (0.56, -1.24), (0.56, -1.16), (0.48, -1.12), (0.48, -0.86), (0, -0.86)], sockel, 0.03)
    for vz in (-1, 1):
        rohr([(vz * 0.66, 0.78), (vz * 0.98, 0.8), (vz * 1.06, 0.48), (vz * 0.84, 0.15), (vz * 0.52, 0.05)], 0.07, gold)
    stern = [(r * math.sin(math.pi * k / 5), r * math.cos(math.pi * k / 5)) for k in range(10) for r in [0.29 if k % 2 == 0 else 0.13]]
    gruppe([platte(stern, 0.1, silber, 0.015)], (0, -0.76, 0.5), (8, 0, 0))


def football_sim_27():
    weiss, schwarz = material("#f4f6f7", 0.3, lack=0.5), material("#15191c", 0.3, lack=0.5)
    ball = bmesh.new()
    bmesh.ops.create_icosphere(ball, subdivisions=1, radius=1)
    bmesh.ops.bevel(ball, geom=list(ball.verts), offset=100 / 3, offset_type="PERCENT", segments=1, affect="VERTICES")
    felder = [[v.co.normalized() for v in f.verts] for f in ball.faces]
    ball.free()
    teile = []
    for ecken in felder:
        bm = bmesh.new()
        f = bm.faces.new([bm.verts.new(e) for e in ecken])
        bmesh.ops.poke(bm, faces=[f])
        bmesh.ops.subdivide_edges(bm, edges=list(bm.edges), cuts=9, use_grid_fill=True)
        for v in bm.verts:
            v.co = v.co.normalized() * (0.955 if v.is_boundary else 1)
        teile.append(objekt(bm, schwarz if len(ecken) == 5 else weiss))
    gruppe(teile, (0, -0.1, 0.98), (14, 24, 10), 1.12)
    rasen, streifen = material("#3c9a22", 0.8), material("#58b530", 0.8)
    erde, kreide = material("#7a4a26", 0.8), material("#ffffff", 0.7)
    feld = [platte(rechteck(0, 0, 2.6, 2.6, 0.12), 0.32, erde, 0.03, y=0.13), platte(rechteck(0, 0, 2.62, 2.62, 0.12), 0.14, rasen, 0.03)]
    feld += [platte(rechteck(x, 0, 0.52, 2.52, 0.02), 0.01, streifen, 0, y=-0.004) for x in (-1.0, 0.04, 1.02)]
    for x, z, b, h in ((0, 1.12, 2.3, 0.07), (0, -1.12, 2.3, 0.07), (1.12, 0, 0.07, 2.3), (-1.12, 0, 0.07, 2.3), (0, 0, 2.3, 0.07)):
        feld.append(platte(rechteck(x, z, b, h, 0), 0.01, kreide, 0, y=-0.01))
    flach = gruppe(feld, (0, 0, -0.2), (-68, 0, 0))
    halter = bpy.data.objects.new("dreh", None)
    bpy.context.collection.objects.link(halter)
    halter.rotation_euler.z = math.radians(38)
    flach.parent = halter


def ich():
    karte, band = material("#f7f9fa", 0.35, lack=0.5), material("#078d99", 0.5)
    stahl, foto = material("#c4ccd1", 0.2, metall=1), material("#7d88ea", 0.5)
    haut, haar, hemd = material("#e9a878", 0.5), material("#3a2418", 0.5), material("#067f8a", 0.5)
    linie, dunkel = material("#9aabb4", 0.5), material("#27343b", 0.5)
    platte(rechteck(0, -0.25, 1.75, 2.1, 0.17), 0.09, karte, 0.03)
    platte(rechteck(0, 0.62, 0.46, 0.1, 0.05), 0.01, dunkel, 0, y=-0.004)
    for vz in (-1, 1):
        gruppe([platte(rechteck(0, 0.42, 0.26, 0.84, 0.0), 0.03, band, 0.005)], (vz * 0.03, 0.03 + 0.02 * vz, 0.86), (0, vz * 24, 0))
    platte(rechteck(0, 0.79, 0.3, 0.36, 0.07), 0.12, stahl, 0.03, y=-0.05)
    platte(rechteck(0, -0.13, 1.14, 1.1, 0.1), 0.03, foto, 0.01, y=-0.02)
    kugel(0.25, (0, -0.06, 0.03), haut, 0.6)
    kopfhaar = kugel(0.27, (0, 0.0, 0.1), haar, 0.6)
    kopfhaar.scale.z = 0.9
    schulter = [(0.44 * math.cos(math.radians(g)), -0.66 + 0.4 * math.sin(math.radians(g))) for g in range(0, 181, 6)]
    platte(schulter, 0.1, hemd, 0.04, y=-0.09)
    for i, (b, m) in enumerate(((1.05, dunkel), (0.7, linie))):
        platte(rechteck(0, -0.86 - 0.19 * i, b, 0.1, 0.045), 0.02, m, 0.005, y=-0.014)


def lernweg():
    holz, brett = material("#8a5426", 0.6), material("#f0d9ac", 0.5, lack=0.2)
    pink, gras = material("#db2f86", 0.35, lack=0.5), material("#4a9c28", 0.8)
    weiss = material("#ffffff", 0.5)
    drehteil([(0, -1.25), (0.1, -1.25), (0.1, 1.12), (0.06, 1.2), (0, 1.22)], holz, 0.01)
    huegel = [(0.75 * math.cos(math.radians(g)), -1.3 + 0.26 * math.sin(math.radians(g))) for g in range(0, 91, 6)]
    drehteil([(0, -1.3)] + huegel[:-1] + [(0, -1.04)], gras)
    pfeil = rund([(-0.85, -0.25), (0.62, -0.25), (0.98, 0), (0.62, 0.25), (-0.85, 0.25)], 0.05)
    strich = [platte(rechteck(-0.1, 0, 0.95, 0.09, 0.04), 0.02, weiss, 0.005, y=-0.014)]
    gruppe([platte(pfeil, 0.12, pink, 0.03)] + strich, (0.05, -0.2, 0.68), (0, -3, -6))
    strich = [platte(rechteck(0.1, 0, 0.95, 0.09, 0.04), 0.02, holz, 0.005, y=-0.014)]
    gruppe([platte([(-x, z) for x, z in reversed(pfeil)], 0.12, brett, 0.03)] + strich, (-0.05, -0.2, 0.02), (0, -3, 5))


def terminal():
    gehaeuse, dunkel = material("#d9d6c9", 0.45, lack=0.15), material("#46505a", 0.5)
    schirm = material("#07211a", 0.1, lack=1)
    gruen, gelb = material("#35f09a", 0.4, leuchten=1.3), material("#ffc53d", 0.4, leuchten=1.2)
    platte(rechteck(0, 0.42, 2.2, 1.75, 0.2), 0.7, gehaeuse, 0.06)
    platte(rechteck(0, 0.52, 1.86, 1.26, 0.16), 0.03, dunkel, 0.01, y=-0.014)
    platte(rechteck(0, 0.52, 1.72, 1.12, 0.12), 0.03, schirm, 0.01, y=-0.028)
    rohr([(-0.6, 0.8), (-0.28, 0.53)], 0.06, gruen, y=-0.05)
    rohr([(-0.28, 0.53), (-0.6, 0.26)], 0.06, gruen, y=-0.05)
    platte(rechteck(0.13, 0.27, 0.5, 0.12, 0.03), 0.03, gelb, 0.008, y=-0.05)
    platte(rechteck(0.82, -0.29, 0.16, 0.08, 0.03), 0.03, gruen, 0.005, y=-0.02)
    platte(rechteck(0, -0.56, 1.3, 0.3, 0.05), 0.5, dunkel, 0.02, y=0.12)
    tasten = [platte(rechteck(0, 0, 2.4, 0.86, 0.1), 0.12, gehaeuse, 0.04)]
    for z in range(3):
        for x in range(9):
            tasten.append(platte(rechteck(-1.0 + 0.25 * x, 0.25 - 0.25 * z, 0.19, 0.19, 0.03), 0.07, dunkel, 0.015, y=-0.05))
    gruppe(tasten, (0, -0.5, -0.95), (-62, 0, 0))


def kontakt():
    innen, vorn = material("#0b7a3f", 0.5), material("#1fae5f", 0.4, lack=0.35)
    seite, papier = material("#17984f", 0.42, lack=0.3), material("#fbfaf6", 0.55)
    linie, kopf = material("#a9b4ba", 0.6), material("#17984f", 0.5)
    platte(rechteck(0, -0.35, 2.4, 1.5, 0.1), 0.05, innen, 0.015, y=0.2)
    platte(rund([(-1.18, 0.36), (1.18, 0.36), (0.1, 1.28), (-0.1, 1.28)], [0, 0, 0.12, 0.12]), 0.04, innen, 0.012, y=0.22)
    platte(rechteck(0, 0.18, 1.95, 1.75, 0.06), 0.03, papier, 0.01, y=0.1)
    platte(rechteck(-0.5, 0.78, 0.65, 0.11, 0.04), 0.01, kopf, 0, y=0.094)
    for i, b in enumerate((1.5, 1.2)):
        platte(rechteck(-0.82 + b / 2, 0.55 - 0.2 * i, b, 0.07, 0.03), 0.01, linie, 0, y=0.094)
    for vz in (-1, 1):
        drei = rund([(vz * 1.2, -1.1), (vz * 1.2, 0.4), (0, -0.42)], [0.1, 0.08, 0.05])
        platte(drei if vz > 0 else drei[::-1], 0.05, seite, 0.015, y=0.03)
    platte(rund([(-1.2, -1.1), (1.2, -1.1), (0, -0.12)], [0.1, 0.1, 0.12]), 0.06, vorn, 0.02, y=-0.04)


def papierkorb():
    stahl, rand = material("#8f9ca5", 0.3, metall=0.95), material("#d3dadf", 0.18, metall=1)
    papier, gelb = material("#f6f4ee", 0.7), material("#ffc24a", 0.65)
    bm = bmesh.new()
    teile, ringe = 240, []
    for r, z in ((0.62, -1.1), (0.88, 0.62), (0.84, 0.62), (0.58, -1.05)):
        # Rillen rundherum
        ringe.append([bm.verts.new((q * math.cos(t), q * math.sin(t), z)) for k in range(teile) for t in [2 * math.pi * k / teile] for q in [r * (1 + 0.022 * math.cos(20 * t))]])
    for u, o in zip(ringe, ringe[1:]):
        for k in range(teile):
            j = (k + 1) % teile
            bm.faces.new((u[k], u[j], o[j], o[k]))
    bm.faces.new(ringe[-1])
    objekt(bm, stahl)
    for r, z, s in ((0.88, 0.62, 0.06), (0.64, -1.08, 0.045)):
        ringteil = ring(r, s, rand)
        ringteil.rotation_euler, ringteil.location = (0, 0, 0), (0, 0, z)
    for i, (x, y, z, r, m) in enumerate(((-0.34, -0.1, 0.72, 0.42, papier), (0.38, -0.05, 0.7, 0.38, gelb), (0.02, 0.25, 0.88, 0.4, papier))):
        bm = bmesh.new()
        bmesh.ops.create_icosphere(bm, subdivisions=4, radius=1)
        for v in bm.verts:
            v.co *= r * (0.9 + 0.38 * abs(noise.noise(v.co * 1.9 + Vector((7 * i, 3, 1)))) + 0.12 * noise.noise(v.co * 4.5))
        gruppe([objekt(bm, m, glatt=False)], (x, y, z))


def ueber():
    tuerkis, stahl = material("#048e9b", 0.22, lack=1), material("#cfd7dc", 0.18, metall=1)
    weiss = material("#ffffff", 0.35, lack=0.5)
    platte(kreis(0, 0, 1.0, 128), 0.22, tuerkis, 0.05)
    ring(1.0, 0.085, stahl, y=0.06)
    kugel(0.15, (0, -0.02, 0.48), weiss, 0.6)
    platte(rund([(-0.27, -0.58), (0.27, -0.58), (0.27, -0.4), (0.12, -0.4), (0.12, 0.2), (-0.24, 0.2), (-0.24, 0.02), (-0.12, 0.02), (-0.12, -0.4), (-0.27, -0.4)], 0.03), 0.12, weiss, 0.03, y=-0.08)


def bild():
    holz, passe = material("#9a5a28", 0.4, lack=0.4), material("#f6f3ea", 0.7)
    for x, z, b, h in ((0, 0.93, 2.5, 0.2), (0, -0.93, 2.5, 0.2), (1.15, 0, 0.2, 2.06), (-1.15, 0, 0.2, 2.06)):
        platte(rechteck(x, z, b, h, 0.02), 0.2, holz, 0.04, y=-0.1)
    platte(rechteck(0, 0, 2.2, 1.76, 0), 0.04, passe, 0)
    fotoflaeche(1.75, 1.3, -0.01)


SYMBOLE = {
    f.__name__.replace("_", "-"): f
    for f in (
        *(portfolio, claude_ecosystem, tages_dashboard, quiz_poker, musik_app, karten_app, launcher, sport_fantasy, football_sim_27),
        *(ich, projekte, lernweg, terminal, kontakt, papierkorb, ueber, bild),
    )
}


# --- Licht, Kamera, Rendern ---------------------------------------------------
def flaechenlicht(ort, groesse, watt, farbe="#ffffff"):
    licht = bpy.data.lights.new("l", "AREA")
    licht.energy, licht.size, licht.color = watt, groesse, linear(farbe)[:3]
    o = bpy.data.objects.new("l", licht)
    o.location = ort
    o.rotation_euler = (-Vector(ort)).to_track_quat("-Z", "Y").to_euler()
    bpy.context.collection.objects.link(o)


def buehne():
    """Leere Szene mit einem Licht für alle Symbole: Hauptlicht oben links, Aufhellung rechts, Kante von hinten."""
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    welt = sc.world = bpy.data.worlds.new("w")
    welt.use_nodes = True
    grund = next(n for n in welt.node_tree.nodes if n.type == "BACKGROUND")
    grund.inputs["Color"].default_value = linear("#dfe8ee")
    grund.inputs["Strength"].default_value = 0.32
    flaechenlicht((-3.5, -5, 5.5), 3, 420, "#fff6ea")
    flaechenlicht((5, -4.5, 1), 4, 110, "#e4f0ff")
    flaechenlicht((1.5, 4, 5), 3, 300)
    sc.render.engine = "CYCLES"
    grafik = bpy.context.preferences.addons["cycles"].preferences
    grafik.compute_device_type = "METAL"
    grafik.get_devices()
    for d in grafik.devices:
        d.use = d.type == "METAL"
    sc.cycles.device, sc.cycles.samples, sc.cycles.use_denoising = "GPU", 64, True
    sc.render.film_transparent = True
    sc.render.resolution_x = sc.render.resolution_y = GROESSE
    sc.render.image_settings.file_format, sc.render.image_settings.color_mode = "PNG", "RGBA"
    sc.view_settings.view_transform = "Standard"
    return sc


def kamera(sc):
    """Blickt leicht von oben auf das Modell und füllt das Bild mit etwas Rand."""
    k = bpy.data.cameras.new("k")
    k.type = "ORTHO"
    o = bpy.data.objects.new("k", k)
    bpy.context.collection.objects.link(o)
    o.rotation_euler = (math.radians(78), 0, math.radians(-7))
    bpy.context.view_layer.update()
    dreh = o.rotation_euler.to_matrix()
    tiefe = bpy.context.evaluated_depsgraph_get()
    punkte = []
    for x in sc.objects:
        if x.type in ("MESH", "CURVE"):
            e = x.evaluated_get(tiefe)
            netz = e.to_mesh()
            punkte += [dreh.transposed() @ (e.matrix_world @ v.co) for v in netz.vertices]
            e.to_mesh_clear()
    xs, ys = [p.x for p in punkte], [p.y for p in punkte]
    mitte = Vector(((min(xs) + max(xs)) / 2, (min(ys) + max(ys)) / 2, 12))
    k.ortho_scale = max(max(xs) - min(xs), max(ys) - min(ys)) * 1.04
    o.location = dreh @ mitte
    sc.camera = o


namen = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else []
for name in namen or SYMBOLE:
    szene = buehne()
    SYMBOLE[name]()
    kamera(szene)
    szene.render.filepath = str(AUSGABE / f"{name}.png")
    bpy.ops.render.render(write_still=True)
    ziel = SEITE / f"{name}.webp"
    ziel.parent.mkdir(exist_ok=True)
    subprocess.run(["cwebp", "-quiet", "-q", "88", "-resize", "256", "256", szene.render.filepath, "-o", str(ziel)], check=True)
