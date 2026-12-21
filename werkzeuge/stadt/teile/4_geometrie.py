# ------------------------------------------------------------------ Hilfen: Geometrie
def obj(name, me, mats, loc=(0, 0, 0), rotz=0.0):
    for m_ in mats:
        me.materials.append(m_)
    o = bpy.data.objects.new(name, me)
    o.location = loc
    o.rotation_euler = (0, 0, rotz)
    COL.objects.link(o)
    return o


def mesh(name, verts, faces, uvs=None, mi=None, smooth=None):
    me = bpy.data.meshes.new(name)
    me.from_pydata(verts, [], faces)
    if uvs is not None:
        lay = me.uv_layers.new(name='UV')
        for p in me.polygons:
            for k, li in enumerate(p.loop_indices):
                lay.data[li].uv = uvs[p.index][k]
    for p in me.polygons:
        if mi is not None:
            p.material_index = mi[p.index]
        if smooth is not None:
            p.use_smooth = smooth[p.index]
    me.validate()
    me.update()
    return me


def rrect(w, d, r, seg=5):
    r = min(r, w / 2 - 0.01, d / 2 - 0.01)
    pts = []
    for cx, cy, a0 in ((w / 2 - r, d / 2 - r, 0), (-w / 2 + r, d / 2 - r, 90), (-w / 2 + r, -d / 2 + r, 180), (w / 2 - r, -d / 2 + r, 270)):
        for k in range(seg + 1):
            a = math.radians(a0 + 90 * k / seg)
            pts.append((cx + r * math.cos(a), cy + r * math.sin(a)))
    return pts


def ellipse(a, bb, n=56):
    return [(a * math.cos(2 * math.pi * k / n), bb * math.sin(2 * math.pi * k / n)) for k in range(n)]


def prism(name, prof, H, mats, loc=(0, 0, 0), rotz=0.0, levels=1, scale=None, twist=None, chamfer=0.6, z0=0.0):
    """Senkrechtes Prisma aus einem 2D-Profil, UV in Metern (u entlang Umfang, v = Hoehe)."""
    n = len(prof)
    cl = [0.0]
    for i in range(n):
        a, c = prof[i], prof[(i + 1) % n]
        cl.append(cl[-1] + math.hypot(c[0] - a[0], c[1] - a[1]))
    verts, faces, uvs, mi, sm = [], [], [], [], []
    rings = []
    for j in range(levels + 1):
        t = j / levels
        s = scale(t) if scale else 1.0
        tw = twist(t) if twist else 0.0
        z = z0 + H * t
        ca, sa = math.cos(tw), math.sin(tw)
        base = len(verts)
        for (x, y) in prof:
            verts.append((s * (x * ca - y * sa), s * (x * sa + y * ca), z))
        rings.append((base, s, z, tw))
    for j in range(levels):
        b0, s0, z0_, _ = rings[j]
        b1, s1, z1, _ = rings[j + 1]
        for i in range(n):
            i2 = (i + 1) % n
            faces.append((b0 + i, b0 + i2, b1 + i2, b1 + i))
            uvs.append([(cl[i] * s0, z0_ - z0), (cl[i + 1] * s0, z0_ - z0), (cl[i + 1] * s1, z1 - z0), (cl[i] * s1, z1 - z0)])
            mi.append(0); sm.append(True)
    # Fase oben und Dach
    bt, st_, zt, tw = rings[-1]
    ext = max(max(abs(x), abs(y)) for x, y in prof) * st_
    k = max(0.5, 1 - chamfer / max(ext, 1.0))
    top = len(verts)
    for i in range(n):
        verts.append(verts[bt + i])
    ins = len(verts)
    for i in range(n):
        x, y, z = verts[bt + i]
        verts.append((x * k, y * k, z + chamfer * 0.7))
    for i in range(n):
        i2 = (i + 1) % n
        faces.append((top + i, top + i2, ins + i2, ins + i))
        uvs.append([(0, 0), (1, 0), (1, 1), (0, 1)]); mi.append(2); sm.append(False)
    cap = len(verts)
    for i in range(n):
        verts.append(verts[ins + i])
    faces.append(tuple(cap + i for i in range(n)))
    uvs.append([(verts[cap + i][0], verts[cap + i][1]) for i in range(n)]); mi.append(1); sm.append(False)
    me = mesh(name, verts, faces, uvs, mi, sm)
    return obj(name, me, mats, loc, rotz)


def box(name, sx, sy, sz, mat, loc, rotz=0.0):
    me = mesh(name, *_boxdata(sx, sy, sz))
    return obj(name, me, [mat], loc, rotz)


def _boxdata(sx, sy, sz):
    x, y = sx / 2, sy / 2
    v = [(-x, -y, 0), (x, -y, 0), (x, y, 0), (-x, y, 0), (-x, -y, sz), (x, -y, sz), (x, y, sz), (-x, y, sz)]
    f = [(0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)]
    uv = [[(0, 0), (1, 0), (1, 1), (0, 1)]] * 6
    return v, f, uv


def quad(name, w, h, mat, loc, face_dir, z_up=True):
    """Senkrechtes Rechteck mit UV 0..1, Vorderseite zeigt in Richtung face_dir (x, y)."""
    v = [(-w / 2, 0, -h / 2), (w / 2, 0, -h / 2), (w / 2, 0, h / 2), (-w / 2, 0, h / 2)]
    me = mesh(name, v, [(0, 1, 2, 3)], [[(0, 0), (1, 0), (1, 1), (0, 1)]])
    rz = math.atan2(face_dir[0], -face_dir[1])
    return obj(name, me, [mat], loc, rz)


def flat(name, prof, z, mat, loc=(0, 0, 0)):
    v = [(x, y, z) for x, y in prof]
    me = mesh(name, v, [tuple(range(len(v)))], [[(x, y) for x, y in prof]])
    return obj(name, me, [mat], loc)


def ringflat(name, outer, inner, z, mat, loc=(0, 0, 0)):
    n = len(outer)
    v = [(x, y, z) for x, y in outer] + [(x, y, z) for x, y in inner]
    f = [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)]
    me = mesh(name, v, f, [[(0, 0), (1, 0), (1, 1), (0, 1)]] * n)
    return obj(name, me, [mat], loc)


def cyl(name, r, h, mat, loc, n=16, r2=None):
    r2 = r if r2 is None else r2
    v = [(r * math.cos(2 * math.pi * k / n), r * math.sin(2 * math.pi * k / n), 0) for k in range(n)]
    v += [(r2 * math.cos(2 * math.pi * k / n), r2 * math.sin(2 * math.pi * k / n), h) for k in range(n)]
    f = [(k, (k + 1) % n, n + (k + 1) % n, n + k) for k in range(n)] + [tuple(range(2 * n - 1, n - 1, -1)), tuple(range(n))[::-1]]
    f[-2] = tuple(range(n, 2 * n))
    me = mesh(name, v, f, None, None, [True] * n + [False, False])
    return obj(name, me, [mat], loc)


def sphere(name, r, mat, loc, scale=(1, 1, 1), sub=2):
    me = bpy.data.meshes.new(name)
    bm = bmesh.new()
    bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=r)
    bm.to_mesh(me); bm.free()
    for p in me.polygons:
        p.use_smooth = True
    o = obj(name, me, [mat], loc)
    o.scale = scale
    return o


def text(name, body, size, mat, loc, face_dir, align='CENTER'):
    cu = bpy.data.curves.new(name, 'FONT')
    cu.body = body
    cu.size = size
    cu.align_x = align
    cu.align_y = 'CENTER'
    o = bpy.data.objects.new(name, cu)
    o.data.materials.append(mat)
    o.location = loc
    o.rotation_euler = (math.pi / 2, 0, math.atan2(face_dir[0], -face_dir[1]))
    COL.objects.link(o)
    return o


def catmull(pts, n_per):
    out = []
    P = [pts[0]] + pts + [pts[-1]]
    for i in range(1, len(P) - 2):
        p0, p1, p2, p3 = (Vector(P[i - 1]), Vector(P[i]), Vector(P[i + 1]), Vector(P[i + 2]))
        for k in range(n_per):
            t = k / n_per
            out.append(0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t ** 3))
    out.append(Vector(pts[-1]))
    return out


def sweep(name, path, prof, mat, smooth=True):
    """Profil (seitlich, hoch) entlang Pfad ziehen."""
    n = len(prof)
    verts, faces = [], []
    up = Vector((0, 0, 1))
    for i, p in enumerate(path):
        t = (path[min(i + 1, len(path) - 1)] - path[max(i - 1, 0)]).normalized()
        side = t.cross(up).normalized()
        u2 = side.cross(t).normalized()
        for (a, c) in prof:
            verts.append(tuple(p + side * a + u2 * c))
    for i in range(len(path) - 1):
        for k in range(n):
            k2 = (k + 1) % n
            faces.append((i * n + k, i * n + k2, (i + 1) * n + k2, (i + 1) * n + k))
    faces.append(tuple(range(n))[::-1])
    faces.append(tuple(range((len(path) - 1) * n, len(path) * n)))
    me = mesh(name, verts, faces, None, None, [smooth] * (len(faces) - 2) + [False, False])
    return obj(name, me, [mat])

