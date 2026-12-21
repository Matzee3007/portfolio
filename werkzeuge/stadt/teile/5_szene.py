
# ------------------------------------------------------------------ weitere Geometrie-Hilfen
def tube(name, pts, radii, mat, nseg=8):
    """Rohr entlang Punkten mit wechselndem Radius (Wasserstrahlen)."""
    verts, faces = [], []
    up = Vector((0, 0, 1))
    for i, p in enumerate(pts):
        t = (pts[min(i + 1, len(pts) - 1)] - pts[max(i - 1, 0)]).normalized()
        a = t.cross(up if abs(t.z) < 0.95 else Vector((1, 0, 0))).normalized()
        c = t.cross(a).normalized()
        for k in range(nseg):
            ang = 2 * math.pi * k / nseg
            verts.append(tuple(p + (a * math.cos(ang) + c * math.sin(ang)) * radii[i]))
    for i in range(len(pts) - 1):
        for k in range(nseg):
            k2 = (k + 1) % nseg
            faces.append((i * nseg + k, i * nseg + k2, (i + 1) * nseg + k2, (i + 1) * nseg + k))
    me = mesh(name, verts, faces, None, None, [True] * len(faces))
    return obj(name, me, [mat])


def bm_box(bm, sx, sy, sz, cx, cy, cz, mi, bevel=0.0):
    r = bmesh.ops.create_cube(bm, size=1.0, matrix=Matrix.Translation((cx, cy, cz)) @ Matrix.Diagonal((sx, sy, sz, 1)))
    for f in {f for v in r['verts'] for f in v.link_faces}:
        f.material_index = mi
    return r


def bm_to_mesh(name, bm, mats, smooth=False):
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me); bm.free()
    for p in me.polygons:
        p.use_smooth = smooth
    for m_ in mats:
        me.materials.append(m_)
    return me


def inst(name, me, loc, rotz=0.0, scale=1.0):
    o = bpy.data.objects.new(name, me)
    o.location = loc
    o.rotation_euler = (0, 0, rotz)
    o.scale = (scale, scale, scale) if not isinstance(scale, tuple) else scale
    COL.objects.link(o)
    return o


def tri_prof(r, cr, seg=8):
    """Abgerundetes Dreieck."""
    pts = []
    for i in range(3):
        a0 = math.radians(90 + 120 * i)
        cx, cy = (r - cr) * math.cos(a0), (r - cr) * math.sin(a0)
        for k in range(seg + 1):
            a = a0 - math.radians(60) + math.radians(120) * k / seg
            pts.append((cx + cr * math.cos(a), cy + cr * math.sin(a)))
    return pts


# ------------------------------------------------------------------ Welt, Licht, Dunst
w = bpy.data.worlds.new('himmel')
sc.world = w
w.use_nodes = True
nt = w.node_tree
sky = nt.nodes.new('ShaderNodeTexSky')
sky.sky_type = 'MULTIPLE_SCATTERING'
sky.sun_elevation = SUN_EL
sky.sun_rotation = SUN_AZ
sky.sun_disc = False
sky.altitude = 120.0
sky.air_density = ENV('AIR', '1.0')
sky.aerosol_density = ENV('AERO', '1.2')
sky.ozone_density = ENV('OZ', '3.0')
bg = nt.nodes['Background']
bg.inputs['Strength'].default_value = ENV('SKY', '0.1')
nt.links.new(sky.outputs[0], bg.inputs[0])

sun = bpy.data.lights.new('sonne', 'SUN')
sun.energy = ENV('SUN', '5.0')
sun.color = (1.0, 0.9, 0.78)   # spaeter Nachmittag: warm, aber nicht orange
sun.angle = math.radians(0.55)   # harte Schatten
so = bpy.data.objects.new('sonne', sun)
so.rotation_euler = (-SUN_DIR).to_track_quat('-Z', 'Y').to_euler()
COL.objects.link(so)

dist = 5200
sd = sphere('sonnenscheibe', 40, emissive('sonnendisk', (1.0, 0.95, 0.85), 60.0), tuple(SUN_DIR * dist), sub=3)
sd.visible_shadow = False

# Hohe Schleierwolken: leuchten zur Sonne hin warm, sonst kuehl
if ENV('WOLKEN', '0') > 0:   # Look 2: klarer Himmel
    b = NB('wolken')
    geo = b.n('ShaderNodeNewGeometry')
    mp = b.n('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (0.00016, 0.0006, 1.0)
    mp.inputs['Rotation'].default_value = (0, 0, math.radians(-25))
    b.L(geo.outputs['Position'], mp.inputs['Vector'])
    nz = b.n('ShaderNodeTexNoise', Scale=1.0, Detail=8.0, Roughness=0.62, Distortion=0.35)
    b.L(mp.outputs[0], nz.inputs['Vector'])
    alpha = b.math('MULTIPLY', b.math('MULTIPLY', b.math('SUBTRACT', nz.outputs['Fac'], 0.49), 2.6, clamp=True), ENV('WOLKEN', '0.5') * 0.75)
    nrm = b.n('ShaderNodeVectorMath', operation='NORMALIZE'); b.L(geo.outputs['Position'], nrm.inputs[0])
    dt = b.n('ShaderNodeVectorMath', operation='DOT_PRODUCT'); b.L(nrm.outputs[0], dt.inputs[0])
    dt.inputs[1].default_value = tuple(SUN_DIR)
    ramp = b.n('ShaderNodeValToRGB')
    ramp.color_ramp.elements[0].position = 0.3
    ramp.color_ramp.elements[0].color = (0.8, 0.82, 0.86, 1)   # Look 2: neutrale Schleierwolken
    ramp.color_ramp.elements[1].color = (0.95, 0.93, 0.9, 1)
    b.L(dt.outputs['Value'], ramp.inputs[0])
    e = b.n('ShaderNodeEmission'); b.L(ramp.outputs[0], e.inputs['Color']); b.set(e.inputs['Strength'], ENV('WOLKEN_E', '2.2'))
    M['wolken'] = b.done(b.mix(alpha, b.n('ShaderNodeBsdfTransparent').outputs[0], e.outputs[0]))
    wo = flat('wolken', [(-30000, -30000), (30000, -30000), (30000, 30000), (-30000, 30000)], 0, M['wolken'], (0, 3000, 2600))
    wo.visible_shadow = False
    wo.visible_diffuse = False

# Dunst: dicht am Boden, nach oben duenner -> Tiefenstaffelung bleibt erhalten
b = NB('dunst')
geo = b.n('ShaderNodeNewGeometry')
sp = b.n('ShaderNodeSeparateXYZ'); b.L(geo.outputs['Position'], sp.inputs[0])
dens = b.math('ADD', b.math('MULTIPLY', b.math('EXPONENT', b.math('DIVIDE', b.math('MAXIMUM', sp.outputs[2], 0.0), -ENV('HZH', '140'))),
                            ENV('HZ', '0.00007')), ENV('HZ2', '0.000012'))
vol = b.n('ShaderNodeVolumePrincipled', Anisotropy=0.5, Color=(0.85, 0.88, 0.92))
b.L(dens, vol.inputs['Density'])
M['dunst'] = b.done(vol=vol.outputs[0])
dv = box('dunst', 17000, 17000, 900, M['dunst'], (0, 900, -5))   # Rest 2: bis ueber das ferne Land
dv.visible_shadow = False

# ------------------------------------------------------------------ Boden
box('boden', 9000, 9000, 0.1, M['ground'], (0, 600, -0.1))
flat('park', rrect(600, 540, 40, 6), 0.02, M['grass'], (0, -290, 0))
LAKE_C, LAKE_A, LAKE_B = Vector((0, -190, 0)), 118, 72
lake = ellipse(LAKE_A, LAKE_B, 96)
ringflat('ufer', ellipse(LAKE_A + 4, LAKE_B + 4, 96), lake, 0.25, M['stone'], tuple(LAKE_C))
flat('see', lake, 0.04, M['water'], tuple(LAKE_C))
ringflat('rundweg', ellipse(LAKE_A + 26, LAKE_B + 26, 96), ellipse(LAKE_A + 19, LAKE_B + 19, 96), 0.05, M['stone'], tuple(LAKE_C))
flat('parkweg_n', rrect(14, 82, 1, 1), 0.045, M['stone'], (0, -55, 0))
flat('parkweg_s', rrect(14, 260, 1, 1), 0.045, M['stone'], (0, -418, 0))
# Allee mit Wasserachse
flat('promenade', rrect(96, 800, 1, 1), 0.03, M['stone'], (0, 395, 0))
flat('kanal', rrect(16, 720, 1, 1), 0.07, M['water'], (0, 385, 0))
for sx in (-1, 1):   # Look 3: Uferpromenade aus Holz an beiden Kanalseiten
    flat('uferdeck', rrect(3.4, 700, 0.2), 0.09, M['holzdeck'], (sx * 9.9, 385, 0))
for sx in (-1, 1):
    box('kante%d' % sx, 0.25, 720, 0.22, M['cyan'], (sx * 8.25, 385, 0.0))
    box('kante_w%d' % sx, 0.9, 720, 0.4, M['white'], (sx * 8.9, 385, 0.0))
bm = bmesh.new()
bmesh.ops.create_cone(bm, cap_ends=True, segments=6, radius1=0.12, radius2=0.08, depth=6.5, matrix=Matrix.Translation((0, 0, 3.25)))
LAMP_POLE = bm_to_mesh('mast', bm, [M['frame']])
bm = bmesh.new()
bmesh.ops.create_icosphere(bm, subdivisions=1, radius=0.32, matrix=Matrix.Translation((0, 0, 6.6)))
LAMP_HEAD = bm_to_mesh('lampe', bm, [M['warm']], True)


def lamp(x, y, s=1.0):
    inst('mast', LAMP_POLE, (x, y, 0), scale=s)
    inst('lampe', LAMP_HEAD, (x, y, 0), scale=s)


for yy in range(20, 760, 18):
    for sx in (-1, 1):
        lamp(sx * 11.5, yy)
# Lampen am Seeufer: warme Lichter im Wasser
for k in range(56):
    a = 2 * math.pi * k / 56
    lamp(LAKE_C.x + (LAKE_A + 17) * math.cos(a), LAKE_C.y + (LAKE_B + 17) * math.sin(a), 0.7)

# ------------------------------------------------------------------ Rest 1: Park vor dem Tor
BLOCK = []   # (x, y, r): hier keine Parkbaeume


def strip(name, pts, w, mat, z=0.06, step=4.0):
    path = catmull([tuple(p) + (0,) if len(p) == 2 else p for p in pts], 12)
    sweep(name, [Vector((p.x, p.y, 0)) for p in path], [(-w / 2, 0), (w / 2, 0), (w / 2, z), (-w / 2, z)], mat, smooth=False)
    for p in path[::2]:
        BLOCK.append((p.x, p.y, w / 2 + 3.5))
    return path


def lake_pt(a, r):
    return Vector((LAKE_C.x + (LAKE_A + r) * math.cos(a), LAKE_C.y + (LAKE_B + r) * math.sin(a), 0))


WEGE = []
for sx in (-1, 1):
    p0 = lake_pt(math.radians(270 - sx * 50), 22.5)
    WEGE.append(strip('weg_s', [p0.xy, (sx * 150, -300), (sx * 215, -322), (sx * 296, -318)], 5.0, M['kies']))
    p0 = lake_pt(math.radians(90 + sx * 55), 22.5)
    WEGE.append(strip('weg_n', [p0.xy, (sx * 140, -95), (sx * 215, -70), (sx * 296, -66)], 5.0, M['kies']))
    WEGE.append(strip('weg_q', [(sx * 5, -420), (sx * 70, -405), (sx * 150, -440), (sx * 230, -420), (sx * 296, -430)], 4.0, M['kies']))
for wp in WEGE:
    for p in wp[3::6]:
        lamp(p.x + 3.4, p.y, 0.6)
# Beete und Hecken aussen am Rundweg (Suedseite, im Bild vom Tor vorn)
GAPS = ((214, 228), (262, 280), (312, 326))   # Durchlaesse fuer Wege
for k in range(14):
    if any(g0 <= 200 + 10 * k + 3.5 <= g1 for g0, g1 in GAPS):
        continue
    a0 = math.radians(200 + 10 * k)
    a1 = a0 + math.radians(7)
    outer = [lake_pt(a0 + (a1 - a0) * t / 8, 33).xy for t in range(9)]
    inner = [lake_pt(a1 - (a1 - a0) * t / 8, 28.5).xy for t in range(9)]
    pr = [(p.x, p.y) for p in outer + inner]
    flat('beet_rund', pr, 0.35 if k % 2 else 0.2, M['blumen'] if k % 3 != 2 else M['hecke'])
    pm = lake_pt((a0 + a1) / 2, 31)
    BLOCK.append((pm.x, pm.y, 8))
for h0, h1 in ((198, 214), (228, 262), (280, 312), (326, 342)):
    hk = [lake_pt(math.radians(h0 + (h1 - h0) * t / 16), 36) for t in range(17)]
    sweep('hecke_ring', hk, [(-0.7, 0), (0.7, 0), (0.6, 1.2), (-0.6, 1.2)], M['hecke'], smooth=False)
    for p in hk[::2]:
        BLOCK.append((p.x, p.y, 4))
# Beete am Suedweg und ein runder Schmuckplatz an der Kreuzung
for yy in range(-300, -545, -24):
    for sx in (-1, 1):
        flat('beet_weg', rrect(4.0, 15, 1.5), 0.3, M['blumen'], (sx * 11, yy, 0))
        box('hecke_weg', 1.1, 15, 1.0, M['hecke'], (sx * 15, yy, 0))
        BLOCK.append((sx * 13, yy, 9))
flat('rondell', ellipse(16, 16, 48), 0.05, M['kies'], (0, -420, 0))
flat('rondell_beet', ellipse(10, 10, 48), 0.3, M['blumen'], (0, -420, 0))
sweep('rondell_hecke', [Vector((10.6 * math.cos(a), -420 + 10.6 * math.sin(a), 0)) for a in [2 * math.pi * k / 48 for k in range(49)]],
      [(-0.5, 0), (0.5, 0), (0.45, 0.9), (-0.45, 0.9)], M['hecke'], smooth=False)
BLOCK.append((0, -420, 20))
# Uferlichter: niedrige Leuchten direkt am Wasser
for k in range(120):
    a = 2 * math.pi * k / 120
    p = lake_pt(a, 2.0)
    cyl('uferlicht', 0.16, 0.55, M['ufer_licht'], (p.x, p.y, 0.25), n=6)

# ------------------------------------------------------------------ Baeume: Blattkarten in Klumpen
def crown_mesh(name, rx, rz, zc, seed, n_leaf=1400, blobs=7):
    rr = random.Random(seed)
    bm = bmesh.new()
    cl = []
    for _ in range(blobs):
        d = Vector((rr.gauss(0, 1), rr.gauss(0, 1), rr.gauss(0, 0.8))).normalized()
        c = Vector((d.x * rx * 0.45, d.y * rx * 0.45, zc + d.z * rz * 0.4))
        cl.append((c, rr.uniform(0.5, 0.66)))
    cl.append((Vector((0, 0, zc + rz * 0.15)), 0.62))
    for c, s in cl:
        r = bmesh.ops.create_icosphere(bm, subdivisions=1, radius=1.0,
                                       matrix=Matrix.Translation(c) @ Matrix.Diagonal((rx * s * 0.8, rx * s * 0.8, rz * s * 0.8, 1)))
        for f in {f for v in r['verts'] for f in v.link_faces}:
            f.material_index = 1
    for i in range(n_leaf):
        c, s = cl[rr.randrange(len(cl))]
        d = Vector((rr.gauss(0, 1), rr.gauss(0, 1), rr.gauss(0, 1))).normalized()
        rad = s * rr.uniform(0.82, 1.05)
        p = c + Vector((d.x * rx * rad, d.y * rx * rad, d.z * rz * rad))
        a = Vector((rr.gauss(0, 1), rr.gauss(0, 1), rr.gauss(0, 1))).normalized()
        bv = a.cross(d).normalized()
        a2 = bv.cross(a).normalized()
        L = rr.uniform(0.32, 0.55)
        vs = [bm.verts.new(p + a * L * x + a2 * L * 0.6 * y) for x, y in ((-1, 0), (0, -1), (1, 0), (0, 1))]
        bm.faces.new(vs)
    return bm_to_mesh(name, bm, [M['crown'], M['crown_core']], True)


TREE_MESHES = [crown_mesh('krone%d' % k, 3.3, 3.0, 7.4, k) for k in range(5)]
COLUMN_MESHES = [crown_mesh('saeule%d' % k, 1.9, 3.6, 6.6, 50 + k, 1000, 5) for k in range(3)]
bm = bmesh.new()
bmesh.ops.create_cone(bm, cap_ends=True, segments=6, radius1=0.32, radius2=0.14, depth=7.5, matrix=Matrix.Translation((0, 0, 3.75)))
for k in range(3):
    a = 2 * math.pi * k / 3 + 0.4
    m4 = Matrix.Translation((0.9 * math.cos(a), 0.9 * math.sin(a), 5.6)) @ Matrix.Rotation(0.7, 4, Vector((-math.sin(a), math.cos(a), 0)))
    bmesh.ops.create_cone(bm, cap_ends=True, segments=5, radius1=0.12, radius2=0.05, depth=2.6, matrix=m4)
TRUNK = bm_to_mesh('stamm', bm, [M['trunk']])


def tree(x, y, s=1.0, column=False):
    me = R.choice(COLUMN_MESHES if column else TREE_MESHES)
    o = inst('baum', me, (x, y, 0), R.uniform(0, 6.3), (s, s, s * R.uniform(0.9, 1.15)))
    inst('stamm', TRUNK, (x, y, 0), R.uniform(0, 6.3), s)


n_park = 0
while n_park < 620:
    x, y = R.uniform(-290, 290), R.uniform(-550, -30)
    ex = ((x - LAKE_C.x) / (LAKE_A + 14)) ** 2 + ((y - LAKE_C.y) / (LAKE_B + 14)) ** 2
    if ex < 1.0 or abs(x) < 10:
        continue
    ring = ((x - LAKE_C.x) / (LAKE_A + 22.5)) ** 2 + ((y - LAKE_C.y) / (LAKE_B + 22.5)) ** 2
    if 0.88 < ring < 1.12:
        continue
    if abs(x) > 250 and abs(y + 290) > 220:
        continue
    # Lichtungen, damit der Park nicht wie ein Teppich aussieht
    if math.sin(x * 0.021 + 1.3) * math.sin(y * 0.026) > 0.55:
        continue
    if any((x - bx) ** 2 + (y - by) ** 2 < br * br for bx, by, br in BLOCK):
        # gleiche Zufallszahlen verbrauchen wie ein gesetzter Baum, damit die Stadt dahinter gleich bleibt
        R.uniform(0.75, 1.35); R.choice(TREE_MESHES); R.uniform(0, 6.3); R.uniform(0.9, 1.15); R.uniform(0, 6.3)
        n_park += 1
        continue
    tree(x, y, R.uniform(0.75, 1.35)); n_park += 1
for yy in range(28, 740, 15):
    for sx in (-1, 1):
        tree(sx * 17, yy + R.uniform(-2, 2), R.uniform(0.72, 0.9))
        tree(sx * 30, yy + 7 + R.uniform(-2, 2), R.uniform(0.78, 0.95))

# ------------------------------------------------------------------ Fontaenen: Strahlen, Tropfen, Gischt
DROPS = bmesh.new()


def drops(p, n, spread, rmin=0.07, rmax=0.2, rr=R):
    for _ in range(n):
        q = p + Vector((rr.gauss(0, spread), rr.gauss(0, spread), rr.gauss(0, spread * 0.8)))
        if q.z < 0.3:
            continue
        bmesh.ops.create_icosphere(DROPS, subdivisions=1, radius=rr.uniform(rmin, rmax), matrix=Matrix.Translation(q))


def arc(p0, p1, hmax, n=18):
    pts = []
    for k in range(n + 1):
        t = k / n
        q = p0.lerp(p1, t)
        q.z = p0.z + (p1.z - p0.z) * t + 4 * hmax * t * (1 - t)
        pts.append(q)
    return pts


c = LAKE_C + Vector((0, 0, 0.05))
# Mittelstrahl mit Krone
col_pts = [c + Vector((0, 0, z)) for z in (0, 4, 10, 18, 26, 31, 33.5)]
tube('fontaene', col_pts, [1.5, 1.2, 0.95, 0.75, 0.6, 0.5, 0.15], M['spray'], 12)
for k in range(4):
    a = 2 * math.pi * k / 4 + 0.4
    off = Vector((0.7 * math.cos(a), 0.7 * math.sin(a), 0))
    tube('fontaene_b', [c + off + Vector((0, 0, z)) for z in (0, 8, 16, 24, 29)], [0.5, 0.42, 0.35, 0.25, 0.08], M['spray'], 8)
for k in range(14):
    a = 2 * math.pi * k / 14
    d = Vector((math.cos(a), math.sin(a), 0))
    pts = arc(c + Vector((0, 0, 31)), c + d * 11 + Vector((0, 0, 0.3)), 2.5)
    tube('krone', pts, [0.22 - 0.14 * i / len(pts) for i in range(len(pts))], M['spray'], 6)
    tube('krone_n', pts, [0.5 + 0.9 * i / len(pts) for i in range(len(pts))], M['nebel'], 8)
    for i, q in enumerate(pts[3:]):
        drops(q, 6 + i * 2, 0.25 + 0.08 * i, 0.05, 0.16)
for k in range(260):
    a = R.uniform(0, 6.3); rr_ = R.uniform(0, 13)
    drops(c + Vector((rr_ * math.cos(a), rr_ * math.sin(a), R.uniform(0.5, 4))), 1, 0.3, 0.1, 0.28)
sphere('gischt', 12, M['gischt'], (c.x, c.y, 0.5), scale=(1, 1, 0.45), sub=2)
# Ring aus 12 Boegen nach innen
for k in range(12):
    a = 2 * math.pi * k / 12
    p0 = c + Vector((26 * math.cos(a), 19 * math.sin(a), 0.1))
    p1 = c + Vector((9 * math.cos(a), 6.5 * math.sin(a), 0.2))
    pts = arc(p0, p1, 13)
    tube('bogen', pts, [0.26 - 0.16 * i / len(pts) for i in range(len(pts))], M['spray'], 7)
    tube('bogen_n', pts, [0.6 + 0.8 * i / len(pts) for i in range(len(pts))], M['nebel'], 8)
    for i, q in enumerate(pts[4:]):
        drops(q, 5 + i * 2, 0.2 + 0.07 * i, 0.05, 0.16)
# Reihe kleiner Strahlen am Suedufer
for k in range(9):
    p = Vector((-60 + 15 * k, c.y - 52, 0.05))
    tube('strahl', [p + Vector((0, 0, z)) for z in (0, 3, 6, 9, 11)], [0.16, 0.14, 0.11, 0.08, 0.03], M['spray'], 7)
    tube('strahl_n', [p + Vector((0, 0, z)) for z in (0, 3, 6, 9, 11.5)], [0.5, 0.6, 0.7, 0.9, 0.3], M['nebel'], 8)
    drops(p + Vector((0, 0, 10)), 40, 0.8, 0.04, 0.12)
    drops(p + Vector((0, 0, 5)), 30, 1.0, 0.04, 0.12)
me = bm_to_mesh('tropfen', DROPS, [M['tropfen']], True)
obj('tropfen', me, [])

# ------------------------------------------------------------------ Tor
for sx in (-1, 1):
    prism('tor_pylon', rrect(7, 12, 0.6), 92, [M['w_beton'], M['roof'], M['frame']], (sx * 36, 0, 0))
    box('tor_linie', 0.3, 0.3, 70, M['cyan'], (sx * 32.3, -6.2, 0))
prism('tor_balken', rrect(82, 9, 0.6), 6, [M['g_blau'], M['roof'], M['frame']], (0, 0, 0), z0=70)
box('tor_lichtband', 64, 0.3, 0.35, M['cyan'], (0, -4.7, 69.6))
box('tor_lichtband2', 70, 0.3, 0.35, M['cyan'], (0, -4.7, 76.2))

# ------------------------------------------------------------------ Hochbahn
HB = [(-760, 170, 20), (-380, 250, 20), (-150, 335, 19), (0, 395, 18), (150, 452, 18), (360, 535, 20), (760, 650, 22)]
hb = catmull(HB, 24)
sweep('bahn_trasse', hb, [(-4.2, -1.2), (4.2, -1.2), (4.2, 0.4), (-4.2, 0.4)], M['white'], smooth=False)
sweep('bahn_licht_l', hb, [(-4.25, 0.35), (-4.1, 0.35), (-4.1, 0.6), (-4.25, 0.6)], M['cyan'])
sweep('bahn_licht_r', hb, [(4.1, 0.35), (4.25, 0.35), (4.25, 0.6), (4.1, 0.6)], M['cyan'])
sweep('bahn_unten', hb, [(-1.5, -1.25), (1.5, -1.25), (1.5, -1.15), (-1.5, -1.15)], M['cyan_soft'], smooth=False)
for i in range(0, len(hb), 4):
    p = hb[i]
    if abs(p.x) > 14:
        cyl('stuetze', 1.3, p.z - 1.2, M['white'], (p.x, p.y, 0), n=12)
CAR = [(-1.6, 0.4), (1.6, 0.4), (1.7, 2.4), (1.2, 3.4), (-1.2, 3.4), (-1.7, 2.4)]
for start in (26, 120):
    for car in range(4):
        seg = hb[start + car * 3: start + car * 3 + 3]
        if len(seg) >= 2:
            sweep('zug', seg, CAR, M['white'])
PL = Vector((0, 812, 0))
# Look 2: kein Ringsteg mehr, dort entsteht der Platz mit den LED-Waenden

# ------------------------------------------------------------------ Projekthaeuser (Lage wie Fassung 1)
HOUSES = []
HOLO = []
GM = lambda key: [M[key], M['roof'], M['frame']]
FONT_PATH = os.path.join(os.path.dirname(bpy.app.binary_path), '..', 'Resources', '%d.%d' % bpy.app.version[:2], 'datafiles', 'fonts', 'Inter.woff2')
FONT = bpy.data.fonts.load(os.path.normpath(FONT_PATH)) if os.path.exists(os.path.normpath(FONT_PATH)) else None
print('SCHRIFT', FONT)
CHAP = {'qp': 'SPIELE', 'mb': 'SPIELE', 'kk': 'SPIELE', 'la': 'SPIELE', 'td': 'KI', 'ke': 'KI', 'sf': 'SPORT', 'fs': 'SPORT',
        'kt': 'LETZTER HALT'}


def text(name, body, size, mat, loc, face_dir, align='CENTER', bold=0.0):
    cu = bpy.data.curves.new(name, 'FONT')
    if FONT:
        cu.font = FONT
    cu.body = body
    cu.size = size
    cu.align_x = align
    cu.align_y = 'CENTER'
    cu.offset = bold * size
    cu.resolution_u = 6
    o = bpy.data.objects.new(name, cu)
    o.data.materials.append(mat)
    o.location = loc
    o.rotation_euler = (math.pi / 2, 0, math.atan2(face_dir[0], -face_dir[1]))
    COL.objects.link(o)
    return o


def holo(hid, title, num, anchor, face):
    W, H = 30.0, 14.0
    quad('holo_' + hid, W, H, M['holo'], anchor, face)
    f = Vector((face[0], face[1], 0)).normalized()
    rz = math.atan2(face[0], -face[1])
    xa = Vector((math.cos(rz), math.sin(rz), 0))
    a = Vector(anchor) + f * 0.2
    L = -W / 2 + 2.0
    label = (num + '  ·  ' if num else '') + CHAP[hid]
    text('holo_n_' + hid, label, 1.6, M['holo_bar'], tuple(a + xa * L + Vector((0, 0, 4.4))), face, 'LEFT', 0.0)
    size = min(4.3, 26.0 / (0.58 * len(title)))
    text('holo_t_' + hid, title, size, M['holo_text'], tuple(a + xa * L + Vector((0, 0, 1.0))), face, 'LEFT', 0.0)
    quad('holo_strich', 5.0, 0.25, M['holo_bar'], tuple(a + xa * (L + 2.5) + Vector((0, 0, -2.4))), face)
    rr = random.Random(hid)
    for k in range(2):
        Lb = rr.uniform(9, 17)
        quad('holo_b', Lb, 0.28, M['cyan_soft'], tuple(a + xa * (L + Lb / 2) + Vector((0, 0, -3.9 - 1.3 * k))), face)


def face_to(p, q):
    d = Vector(q) - Vector(p)
    return (d.x, d.y)


def cam_for(hx, hy, side):
    return Vector((hx - side * 96, hy - 88, 42))


PLAZA = []   # Vorplaetze ueber dem Strassenraster
# 01 Quiz-Poker
hx, hy = -60, 130
for k in range(10):
    rr = R.uniform
    prism('qp_chip', ellipse(17, 17, 64), 5.0, [M['chip'], M['roof'], M['frame']], (hx + rr(-2.2, 2.2), hy + rr(-2.2, 2.2), 0), z0=k * 5.6, chamfer=0.5)
    cyl('qp_fuge', 15.2, 0.6, M['cyan_soft'] if k % 3 else M['cyan'], (hx, hy, k * 5.6 + 5.0), n=48)
HOUSES.append(('quiz-poker', Vector((hx, hy, 30)), -1))
HOLO.append(('qp', 'Quiz-Poker', '01'))
PLAZA.append((hx, hy, 58, 62))
# 02 Musik-Bingo
hx, hy = 60, 200
prism('mb_kern', rrect(28, 34, 4), 62, GM('g_graphit'), (hx + 4, hy, 0))
for k in range(13):
    h = 30 + 42 * abs(math.sin(k * 0.55 + 0.4)) + 8 * math.sin(k * 1.7)
    yy = hy - 17 + k * 2.8
    box('mb_lamelle', 6, 1.4, h, M['white'], (hx - 13, yy, 0))
    box('mb_spitze', 6.1, 1.5, 0.5, M['cyan'], (hx - 13, yy, h))
HOUSES.append(('musik-app', Vector((hx, hy, 34)), 1))
HOLO.append(('mb', 'Musik-Bingo', '02'))
PLAZA.append((hx, hy, 52, 56))
# 03 Sammelkartenspiel
hx, hy = -60, 270
for k, (ang, key) in enumerate(((-22, 'g_blau'), (0, 'g_spiegel'), (22, 'g_petrol'))):
    a = math.radians(ang)
    o = prism('kk_karte', rrect(32, 7, 1.5), 64 + 6 * k, GM(key), (hx + 14 * math.sin(a), hy - 14 * math.cos(a) + 14, 0), rotz=a + math.pi / 2)
    box('kk_kante', 0.35, 32, 0.35, M['cyan'], (hx + 14 * math.sin(a), hy - 14 * math.cos(a) + 14, 64 + 6 * k + 0.45), rotz=a)
HOUSES.append(('karten-app', Vector((hx, hy, 34)), -1))
HOLO.append(('kk', 'Sammelkartenspiel', '03'))
PLAZA.append((hx, hy, 60, 60))
# 04 Spiele-Launcher
hx, hy = 62, 340
prism('la_bau', rrect(40, 44, 3), 50, GM('g_graphit'), (hx, hy, 0))
for i in range(4):
    for j in range(2):
        q = quad('la_kachel', 8.6, 8.6, TILES[i + 4 * j], (hx - 20.3, hy - 15 + i * 10, 33 - j * 10.5), (-1, 0))
box('la_rahmen', 0.4, 44, 0.4, M['cyan'], (hx - 20.4, hy, 50.4))
HOUSES.append(('launcher', Vector((hx, hy, 28)), 1))
HOLO.append(('la', 'Spiele-Launcher', '04'))
PLAZA.append((hx, hy, 56, 60))
# 05 Tages-Dashboard
hx, hy = -62, 470
prism('td_turm', ellipse(16, 16, 72), 98, GM('g_petrol'), (hx, hy, 0))
for zb in (34, 58, 82):
    prism('td_band', ellipse(16.6, 16.6, 72), 3.2, [M['ticker'], M['roof'], M['frame']], (hx, hy, 0), z0=zb, chamfer=0.01)
cyl('td_antenne', 0.4, 26, M['frame'], (hx, hy, 98.5), n=6)
sphere('td_licht', 0.7, M['red'], (hx, hy, 124.5), sub=1)
HOUSES.append(('tages-dashboard', Vector((hx, hy, 50)), -1))
HOLO.append(('td', 'Tages-Dashboard', '05'))
PLAZA.append((hx, hy, 52, 56))
# 06 KI-Werkstatt
hx, hy = 70, 545
HW, HL, HH = 50, 72, 15
M['shed'] = plain('shed', (0.03, 0.034, 0.04), 0.65, 0.0)
b = NB('shed_glas')   # Oberlichter: dunkles Glas mit schwachem warmem Schein statt heller Flaeche
M['shed_glas'] = b.done(b.add(b.bsdf(**{'Base Color': (0.02, 0.035, 0.045), 'Roughness': 0.4, 'Metallic': 0.0, 'Specular IOR Level': 0.2}).outputs[0], b.emit(WARM, 0.0).outputs[0]))
prism('ke_halle', rrect(HW, HL, 1.0), HH, GM('g_bands'), (hx, hy, 0), chamfer=0.1)
teeth = 6
for k in range(teeth):
    y0 = hy - HL / 2 + k * HL / teeth
    y1 = y0 + HL / teeth
    v = [(-HW / 2, y0, HH), (HW / 2, y0, HH), (HW / 2, y1, HH), (-HW / 2, y1, HH), (-HW / 2, y0, HH + 7), (HW / 2, y0, HH + 7)]
    me = mesh('ke_shed', [(x, y - hy, z) for x, y, z in v], [(0, 1, 5, 4), (4, 5, 2, 3), (0, 4, 3), (1, 2, 5)], None, [1, 0, 0, 0], None)
    obj('ke_shed', me, [M['shed'], M['shed_glas']], (hx, hy, 0))   # Rest 4: Blech statt Weiss
    box('ke_first', HW, 0.3, 0.3, M['cyan'], (hx, y0, HH + 7))
HOUSES.append(('claude-ecosystem', Vector((hx, hy, 14)), 1))
HOLO.append(('ke', 'KI-Werkstatt', '06'))
PLAZA.append((hx, hy, 66, 90))
# 07 Sport-Fantasy
hx, hy = -60, 640
prism('sf_bau', rrect(36, 42, 3), 66, GM('g_blau'), (hx, hy, 0))
o = quad('sf_tabelle', 34, 40, M['table'], (hx + 18.4, hy, 38), (1, 0))
box('sf_kante', 0.4, 42, 0.4, M['cyan'], (hx + 18.4, hy, 66.4))
HOUSES.append(('sport-fantasy', Vector((hx, hy, 38)), -1))
HOLO.append(('sf', 'Sport-Fantasy', '07'))
PLAZA.append((hx, hy, 54, 58))
# 08 Football Sim 27
hx, hy = 118, 712
A_, B_ = 68, 54
n = 72
outer = ellipse(A_, B_, n)
verts, faces = [], []
rings = [(1.0, 0), (1.0, 24), (0.83, 26), (0.66, 4)]
for s, z in rings:
    verts += [(x * s, y * s, z) for x, y in outer]
for j in range(3):
    for i in range(n):
        i2 = (i + 1) % n
        faces.append((j * n + i, j * n + i2, (j + 1) * n + i2, (j + 1) * n + i))
clo = [0.0]
for i in range(n):
    clo.append(clo[-1] + math.hypot(outer[(i + 1) % n][0] - outer[i][0], outer[(i + 1) % n][1] - outer[i][1]))
fuv = [[(clo[i], 0), (clo[i + 1], 0), (clo[i + 1], 24), (clo[i], 24)] for i in range(n)] + [[(0, 0), (1, 0), (1, 1), (0, 1)]] * (2 * n)
me = mesh('fs_schuessel', verts, faces, fuv, [0] * n + [1] * n + [2] * n, None)
obj('fs_schuessel', me, [M['lamelle'], M['white'], plain('tribuene', (0.2, 0.24, 0.3), 0.6)], (hx, hy, 0))
flat('fs_rasen', ellipse(A_ * 0.66, B_ * 0.66, n), 0.2, M['pitch'], (hx, hy, 4))
ringflat('fs_dachlicht', ellipse(A_ * 0.845, B_ * 0.845, n), ellipse(A_ * 0.835, B_ * 0.835, n), 26.1, M['cyan'], (hx, hy, 0))
for sx in (-1, 1):
    for sy in (-1, 1):
        p = (hx + sx * A_ * 0.78, hy + sy * B_ * 0.78)
        cyl('fs_mast', 0.35, 40, M['frame'], (p[0], p[1], 0), n=8)
        fl = box('fs_flutlicht', 3.2, 0.5, 1.4, M['flood'], (p[0], p[1], 40), rotz=math.atan2(sy, sx) + math.pi / 2)
        fl.rotation_euler[0] = 0.5
ringflat('fs_dach', ellipse(A_ * 1.06, B_ * 1.06, n), ellipse(A_ * 0.84, B_ * 0.84, n), 26.0, M['white'], (hx, hy, 0))
flat('fs_vorplatz', ellipse(A_ + 14, B_ + 14, n), 0.03, M['stone'], (hx, hy, 0))
HOUSES.append(('football-sim-27', Vector((hx, hy, 10)), 1))
HOLO.append(('fs', 'Football Sim 27', '08'))
for (px, py, pw, pd) in PLAZA:
    flat('vorplatz', rrect(pw, pd, 6, 3), 0.028, M['stone'], (px, py, 0))

# Menschen
bm = bmesh.new()
bmesh.ops.create_cone(bm, cap_ends=True, segments=8, radius1=0.2, radius2=0.25, depth=1.45, matrix=Matrix.Translation((0, 0, 0.73)))
bmesh.ops.create_icosphere(bm, subdivisions=1, radius=0.13, matrix=Matrix.Translation((0, 0, 1.6)))
PERSON = bm_to_mesh('mensch', bm, [M['mensch']], True)


def person(x, y):
    s = R.uniform(0.9, 1.08)
    inst('mensch', PERSON, (x, y, 0.12), 0, (s, s, s))


for k in range(420):  # Promenade
    x = R.choice((-1, 1)) * R.uniform(11, 46); y = R.uniform(15, 790)
    if abs(abs(x) - 17) < 1.2 or abs(abs(x) - 30) < 1.2:
        continue
    person(x, y)
for k in range(140):  # Rundweg im Park
    a = R.uniform(0, 6.3)
    person(LAKE_C.x + (LAKE_A + R.uniform(19.5, 25.5)) * math.cos(a), LAKE_C.y + (LAKE_B + R.uniform(19.5, 25.5)) * math.sin(a))

# ------------------------------------------------------------------ Wahrzeichen
LM = Vector((0, 1010, 0))
WZ_H = 470
M['g_wz'] = facade('g_wz', (0.2, 0.25, 0.3), metal=0.8, rough=0.02, mull=0.11, panel=1.4, lit=0.25, frame=(0.85, 0.86, 0.88),
                   frame_rough=0.25, glow=0.7)
wz_scale = lambda t: 1 - 0.74 * t ** 1.25
wz_twist = lambda t: math.radians(55) * t
prism('wahrzeichen', tri_prof(30, 9, 8), WZ_H, [M['g_wz'], M['roof'], M['frame']], tuple(LM), levels=90, scale=wz_scale, twist=wz_twist)
for i in range(3):   # Lichtkanten an den drei Ecken
    a0 = math.radians(90 + 120 * i)
    pts = []
    for k in range(91):
        t = k / 90
        s, tw = wz_scale(t), wz_twist(t)
        x0, y0 = 30.3 * math.cos(a0), 30.3 * math.sin(a0)
        pts.append(Vector((LM.x + s * (x0 * math.cos(tw) - y0 * math.sin(tw)), LM.y + s * (x0 * math.sin(tw) + y0 * math.cos(tw)), WZ_H * t)))
    sweep('wz_kante', pts, [(-0.25, -0.25), (0.25, -0.25), (0.25, 0.25), (-0.25, 0.25)], M['cyan_soft'])
cyl('wz_nadel', 1.4, 95, M['frame'], (LM.x, LM.y, WZ_H), n=8, r2=0.15)
sphere('wz_licht', 0.8, M['red'], (LM.x, LM.y, WZ_H + 95), sub=1)
flat('wz_platz', ellipse(70, 70, 64), 0.03, M['stone'], tuple(LM))


# ------------------------------------------------------------------ Look 2: Platz am Ende mit LED-Waenden (erfunden, keine echten Marken)
TEXTWEG = os.environ.get('TEXTWEG', 'B')   # A: Hauptleinwand und Banner leer (Text kommt als HTML darueber), B: Text im Bild
TEXTFLAECHEN = {}                           # Name -> 4 Weltpunkte (links unten, rechts unten, rechts oben, links oben)


def flaeche(name, w, h, loc, face):
    """Ecken einer senkrechten Flaeche wie quad() sie anlegt."""
    rz = math.atan2(face[0], -face[1])
    xa = Vector((math.cos(rz), math.sin(rz), 0))
    c = Vector(loc)
    TEXTFLAECHEN[name] = [tuple(c + xa * sx * w / 2 + Vector((0, 0, sz * h / 2))) for sx, sz in ((-1, -1), (1, -1), (1, 1), (-1, 1))]


PLX0, PLX1, PLY0, PLY1 = -48.0, 48.0, 758.0, 888.0
flat('platz', [(PLX0, PLY0), (PLX1, PLY0), (PLX1, PLY1), (PLX0, PLY1)], 0.035, M['stone'])
flat('platz_strasse', [(PLX0, 838), (PLX1, 838), (PLX1, 852), (PLX0, 852)], 0.05, plain('asphalt', (0.035, 0.036, 0.038), 0.6))
for xx in (-34.0, 34.0):
    for k in range(9):
        box('zebra', 5.0, 0.55, 0.02, plain('markierung', (0.62, 0.62, 0.6), 0.6), (xx, 839.5 + k * 1.4, 0.06))
AD = [  # (Name, Farben, Art, Schrift, Schriftfarbe hell?)
    ('QUIZ-POKER', [(0.02, 0.05, 0.15), (0.1, 0.3, 0.7)], 'verlauf', True),       # Stil-Mock: Platzhalter fuer die Projekte des Entwicklers, keine Marken
    ('MUSIK-BINGO', [(0.25, 0.1, 0.03), (0.9, 0.6, 0.25)], 'kreis', True),
    ('SAMMELKARTEN', [(0.01, 0.12, 0.06), (0.1, 0.6, 0.3)], 'verlauf', True),
    ('SPIELE-LAUNCHER', [(0.95, 0.7, 0.1), (0.98, 0.9, 0.5)], 'kreis', False),
    ('TAGES-DASHBOARD', [(0.35, 0.02, 0.04), (0.9, 0.15, 0.1)], 'verlauf', True),
    ('KI-WERKSTATT', [(0.08, 0.08, 0.12), (0.4, 0.5, 0.85)], 'kreis', True),
    ('SPORT-FANTASY', [(0.85, 0.9, 0.85), (0.2, 0.55, 0.3)], 'kreis', False),
    ('FOOTBALL SIM 27', [(0.9, 0.35, 0.05), (0.98, 0.7, 0.3)], 'verlauf', False),
    ('PROJEKT 09', [(0.25, 0.15, 0.4), (0.9, 0.4, 0.5)], 'blöcke', True),
    ('PROJEKT 10', [(0.9, 0.9, 0.88), (0.15, 0.15, 0.18)], 'verlauf', False),
    ('PROJEKT 11', [(0.05, 0.05, 0.08), (0.95, 0.3, 0.45)], 'blöcke', True),
    ('PROJEKT 12', [(0.0, 0.08, 0.25), (0.1, 0.5, 0.9)], 'verlauf', True),
    ('PROJEKT 13', [(0.75, 0.55, 0.2), (0.98, 0.92, 0.75)], 'kreis', False),
    ('PROJEKT 14', [(0.15, 0.0, 0.2), (0.8, 0.2, 0.6)], 'verlauf', True),
]
AD_MATS = [screen('ad%d' % i, cols, art, 3.0, i * 1.7) for i, (_, cols, art, _) in enumerate(AD)]
M['schrift_dunkel'] = emissive('schrift_dunkel', (0.04, 0.04, 0.05), 1.0, True)
_ad = [0]


def werbung(w, h, loc, face, gross=0.5):
    i = _ad[0] % len(AD); _ad[0] += 1
    name, cols, art, hell = AD[i]
    quad('led', w, h, AD_MATS[i], loc, face)
    f = Vector((face[0], face[1], 0)).normalized()
    size = min(h * gross, w / (0.62 * len(name)))
    text('led_t', name, size, M['led_text'] if hell else M['schrift_dunkel'], tuple(Vector(loc) + f * 0.12), face)
    quad('led_rahmen', w + 0.6, h + 0.6, M['led_dunkel'], tuple(Vector(loc) - f * 0.08), face)


def platzhaus(cx, cy, w, d, H, wand, face, screens, rotz=0.0):
    """Haus am Platz: Lochfassade, Gesims, Dachtechnik, LED-Flaechen auf der Platzseite."""
    prism('platzhaus', rrect(w, d, 0.4), H, [M[wand], M['dach_kies'], M['gesims']], (cx, cy, 0), rotz)
    f = Vector((face[0], face[1], 0)).normalized()
    half = (d if abs(face[1]) > 0.5 else w) / 2 + 0.25
    for (ow, oh, ox, oz) in screens:
        side = Vector((-f.y, f.x, 0))
        werbung(ow, oh, tuple(Vector((cx, cy, 0)) + f * half + side * ox + Vector((0, 0, oz))), face)
    for _ in range(R.randrange(2, 4)):
        box('technik', R.uniform(3, 7), R.uniform(3, 6), R.uniform(2, 4), M['technik'], (cx + R.uniform(-w / 4, w / 4), cy + R.uniform(-d / 4, d / 4), H + 0.4))


# Look 3: schmale hohe Haeuser dicht an dicht, LED-Wande auf mehreren Ebenen gestapelt
def stapel(H, d, seed):
    rr = random.Random(seed)
    out, z = [], rr.uniform(7, 11)
    while z < H - 12:
        h = rr.choice((7, 9, 11, 14, 18))
        w = min(d - 2, rr.choice((d - 2, d - 4, d * 0.7)))
        out.append((w, h, rr.uniform(-1.5, 1.5), z + h / 2))
        z += h + rr.uniform(4, 10)
    return out
for side, x0 in ((-1, -63), (1, 63)):
    for k, (yy, d, H, wand) in enumerate(((769, 22, 96, 'w_putz'), (792, 22, 138, 'w_klinker'), (815, 22, 84, 'w_stein'),
                                          (862, 22, 152, 'w_backstein'), (884, 20, 118, 'w_beton'))):
        H = H + (14 if side > 0 else 0) * (k % 2) - (10 if side > 0 else 0) * ((k + 1) % 2)
        platzhaus(x0 + side * 1.5, yy, 26, d, H, wand if side < 0 else WAND[(k * 3 + 1) % len(WAND)], (-side, 0), stapel(H, d, 31 * k + 7 * side))
# Nordabschluss: Mittelbau mit der Hauptleinwand, zwei schmale Tuerme daneben, alles voller Bildschirme
prism('platz_nord', rrect(52, 34, 0.4), 92, [M['w_beton'], M['dach_kies'], M['gesims']], (0, 906, 0))
for sx, H in ((-1, 128), (1, 146)):
    platzhaus(sx * 38, 900, 24, 22, H, 'w_klinker' if sx < 0 else 'w_stein', (0, -1), stapel(H, 24, 99 + sx))
HL_W, HL_H, HL_C = 46.0, 26.0, Vector((0, 888.6, 31.0))
quad('hauptleinwand_rahmen', HL_W + 1.4, HL_H + 1.4, M['led_dunkel'], tuple(HL_C - Vector((0, 0.15, 0)) + Vector((0, 0.3, 0))), (0, -1))
if TEXTWEG == 'B':
    M['hl_grund'] = screen('hl_grund', [(0.07, 0.1, 0.14), (0.16, 0.22, 0.3)], 'verlauf', 2.2)
else:
    # Weg A: dezente, gleichmaessig leuchtende Flaeche, Text kommt als HTML
    M['hl_grund'] = screen('hl_grund', [(0.09, 0.12, 0.16), (0.11, 0.15, 0.2)], 'verlauf', 2.0)
quad('hauptleinwand', HL_W, HL_H, M['hl_grund'], tuple(HL_C), (0, -1))
flaeche('kontakt', HL_W, HL_H, tuple(HL_C), (0, -1))
if TEXTWEG == 'B':
    tl = HL_C + Vector((-HL_W / 2 + 3.0, -0.15, 0))
    text('hl_kopf', 'KONTAKT', 2.0, M['led_text'], tuple(tl + Vector((0, 0, 9.5))), (0, -1), 'LEFT')
    text('hl_name', 'Name', 5.2, M['led_text'], tuple(tl + Vector((0, 0, 4.6))), (0, -1), 'LEFT')
    for k, z in enumerate(('E-Mail', 'LinkedIn', 'GitHub')):
        text('hl_zeile', z, 2.8, M['led_text'], tuple(tl + Vector((0, 0, -1.6 - 3.9 * k))), (0, -1), 'LEFT')
werbung(44, 8, (0, 888.7, 55), (0, -1), 0.7)        # ueber der Hauptleinwand: zwei Baender und eine Flaeche
werbung(36, 12, (0, 888.7, 70), (0, -1))
werbung(44, 6, (0, 888.7, 84), (0, -1), 0.7)
# Sitztreppe im Sueden des Platzes, Blick nach Norden auf die Hauptleinwand
TR_Y = 790.0
for k in range(9):
    box('treppe', 30, 1.5, 0.48 * (k + 1), M['stufe'], (0, TR_Y - 0.75 - 1.5 * k, 0.03))
box('treppe_wange', 0.6, 13.5, 4.8, M['stufe'], (-15.3, TR_Y - 6.75, 0.03)); box('treppe_wange', 0.6, 13.5, 4.8, M['stufe'], (15.3, TR_Y - 6.75, 0.03))
for k in range(110):   # Menschen sitzen und stehen auf den Stufen
    st = R.randrange(9)
    p = R.uniform(-14, 14)
    s_ = R.uniform(0.9, 1.05)
    inst('mensch', PERSON, (p, TR_Y - 0.6 - 1.5 * st, 0.03 + 0.48 * (st + 1) - (0.45 if R.random() < 0.7 else 0)), 0, (s_, s_, s_ * (0.62 if R.random() < 0.7 else 1)))
# Menschen, Verkehr, Ausstattung
for k in range(520):
    x = R.uniform(PLX0 + 2, PLX1 - 2); y = R.uniform(PLY0 + 2, PLY1 - 2)
    if 836 < y < 854 or (k % 3 == 0 and abs(x) < 12) or (abs(x) < 16 and 775 < y < 791):
        continue
    person(x, y)
for (xx, yy) in ((-40, 770), (40, 772), (-40, 812), (40, 814), (-40, 874), (40, 872)):
    cyl('pflanzkuebel', 1.8, 0.8, M['balkon'], (xx, yy, 0.03), n=16)
    tree(xx, yy, 0.7)
for (xx, yy) in ((-46, 800), (46, 800), (-46, 830), (46, 830), (-46, 860), (46, 864)):
    lamp(xx, yy, 1.1)
