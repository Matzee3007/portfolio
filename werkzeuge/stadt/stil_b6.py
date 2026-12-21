# Stil B6 (Basis B5-S2, nur die Scheinwerfer sind neu). Stil B2: Miniatur nachgeschaerft (laeuft per EXTRA im Namensraum von city.py, Szene = Look 3).
# Umgebung:
#   VARIANTEN = name:samples:adapt:modus:proz[,…]   modus echt (Kamera-Tiefenunschaerfe) | post (Defocus im Compositor)
#   STILLS    = name:@stop[,…]
#   MODELL_M (Abstand der Totale im Modell, m, 1.5), BLENDE (Blende der Modellkamera, 2.8)
import colorsys
_t_stil = time.time()
VOLL = os.environ.get('HERV', 'H0') == 'H0'   # H0 = B2 wie gezeigt (lackiert), H1-H4 mit wenig Lack
RNG = random.Random(4711)


def klasse(name):
    n_ = name.lower()
    regeln = [
        ('text', ('led_text', 'schrift_dunkel', 'holo_text', 'banner_akzent', 'vf')),
        ('tafel', ('holo', 'table', 'led_dunkel', 'ticker')),
        ('schirm', ('ad', 'hl_grund', 'banner_grund', 'tile', 'screen', 'schirm', 'led')),
        ('licht', ('front', 'rueck', 'warm', 'flood', 'ladelicht', 'ufer_licht', 'weiss_licht', 'gruen_licht', 'spur', 'red')),
        ('wasser', ('water', 'gischt', 'spray', 'tropfen', 'nebel')),
        ('stamm', ('trunk',)),
        ('gruen', ('grass', 'gruendach', 'hecke', 'pflanzen', 'pitch', 'beet', 'blumen', 'crown', 'land')),
        ('strasse', ('asphalt', 'street', 'road', 'markierung', 'kies', 'stone', 'ground', 'ufer', 'zebra', 'stufe', 'holzdeck', 'platz')),
        ('glas', ('g_', 'glas', 'kanzel')),
        ('auto', ('lack', 'rumpf', 'rotor', 'mensch')),
        ('aus', ('dunst', 'wolken')),
    ]
    for k, subs in regeln:
        for s_ in subs:
            if (n_.startswith(s_) if s_ in ('ad', 'g_', 'vf', 'red', 'led') else s_ in n_):
                return k
    return 'wand'


def neues(name):
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; [nt.nodes.remove(x) for x in list(nt.nodes)]
    return m, nt, nt.nodes.new('ShaderNodeOutputMaterial')


def nn(nt, typ, **kw):
    x = nt.nodes.new(typ)
    for k, v in kw.items():
        if k in x.inputs: x.inputs[k].default_value = v
        else: setattr(x, k, v)
    return x


def obj_farbe(nt, farben):
    oi = nn(nt, 'ShaderNodeObjectInfo'); r_ = nn(nt, 'ShaderNodeValToRGB'); r_.color_ramp.interpolation = 'CONSTANT'
    nt.links.new(oi.outputs['Random'], r_.inputs[0])
    els = r_.color_ramp.elements
    els[0].color = farben[0] + (1,); els[1].position = 1 / len(farben); els[1].color = farben[1] + (1,)
    for k, c in enumerate(farben[2:], 2):
        els.new(k / len(farben)).color = c + (1,)
    return r_.outputs[0]


def lack(name, farben, rough=0.35, coat=0.6, flock=0.0, sss=0.0):
    """Modellbau-Material: Farbe je Objekt aus Palette, Klarlack oder Flock (Streumaterial)."""
    m, nt, out = neues(name)
    bs = nn(nt, 'ShaderNodeBsdfPrincipled'); bs.inputs['Roughness'].default_value = rough
    if 'Coat Weight' in bs.inputs:
        bs.inputs['Coat Weight'].default_value = coat; bs.inputs['Coat Roughness'].default_value = 0.08
    col = obj_farbe(nt, farben) if len(farben) > 1 else None
    if flock:
        tc = nn(nt, 'ShaderNodeTexCoord')
        nz = nn(nt, 'ShaderNodeTexNoise', Scale=2.2, Detail=6.0, Roughness=0.75); nt.links.new(tc.outputs['Object'], nz.inputs['Vector'])
        bp = nn(nt, 'ShaderNodeBump', Strength=flock, Distance=0.3); nt.links.new(nz.outputs['Fac'], bp.inputs['Height'])
        nt.links.new(bp.outputs[0], bs.inputs['Normal'])
        # Flock leicht fleckig: Helligkeit mit dem Rauschen
        hv = nn(nt, 'ShaderNodeMix', data_type='RGBA', blend_type='MULTIPLY'); hv.inputs['Factor'].default_value = 0.35
        if col: nt.links.new(col, hv.inputs[6])
        else: hv.inputs[6].default_value = farben[0] + (1,)
        nt.links.new(nz.outputs['Color'], hv.inputs[7])
        nt.links.new(hv.outputs[2], bs.inputs['Base Color'])
    elif col:
        nt.links.new(col, bs.inputs['Base Color'])
    else:
        bs.inputs['Base Color'].default_value = farben[0] + (1,)
    if sss and 'Subsurface Weight' in bs.inputs:
        bs.inputs['Subsurface Weight'].default_value = sss; bs.inputs['Subsurface Radius'].default_value = (0.4, 0.6, 0.2)
    nt.links.new(bs.outputs[0], out.inputs[0])
    return m


# ------------------------------------------------------------------ Baeume in Modellbau-Art (Schaumstoff-Flocken, unregelmaessig)
BAUM = lack('B2_baum', [(0.16, 0.36, 0.08), (0.24, 0.46, 0.1), (0.13, 0.3, 0.09), (0.32, 0.5, 0.12), (0.2, 0.4, 0.16)],
            rough=0.95, coat=0.0, flock=0.9, sss=0.05)
for k_, me in enumerate(list(TREE_MESHES) + list(COLUMN_MESHES)):
    lo = Vector((min(v.co.x for v in me.vertices), min(v.co.y for v in me.vertices), min(v.co.z for v in me.vertices)))
    hi = Vector((max(v.co.x for v in me.vertices), max(v.co.y for v in me.vertices), max(v.co.z for v in me.vertices)))
    c, h = (lo + hi) / 2, (hi - lo) / 2
    rr = random.Random(900 + k_)
    bm_ = bmesh.new()
    n_kl = rr.randint(4, 6)
    for j in range(n_kl):
        d = Vector((rr.gauss(0, 1), rr.gauss(0, 1), rr.gauss(0, 0.7)))
        if d.length > 1: d.normalize()
        s = rr.uniform(0.5, 0.68)
        cc = Vector((c.x + d.x * h.x * 0.42, c.y + d.y * h.y * 0.42, c.z + d.z * h.z * 0.35))
        r = bmesh.ops.create_icosphere(bm_, subdivisions=2, radius=1.0,
                                       matrix=Matrix.Translation(cc) @ Matrix.Diagonal((h.x * s, h.y * s, h.z * s * rr.uniform(0.75, 0.95), 1)))
        for v in r['verts']:   # Klumpen: Ecken zufaellig ein- und ausdellen
            f_ = 1.0 + rr.uniform(-0.13, 0.13)
            v.co = cc + (v.co - cc) * f_
    me.clear_geometry(); me.materials.clear(); bm_.to_mesh(me); bm_.free()
    for p_ in me.polygons: p_.use_smooth = False
    me.materials.append(BAUM)

# ------------------------------------------------------------------ Autos und Menschen als Modellfiguren
AUTO_LACK = lack('B2_auto', [(0.75, 0.06, 0.04), (0.95, 0.7, 0.05), (0.05, 0.22, 0.65), (0.9, 0.9, 0.88), (0.1, 0.45, 0.2),
                             (0.92, 0.38, 0.06), (0.08, 0.08, 0.09), (0.55, 0.72, 0.85)], rough=0.3 if VOLL else 0.42, coat=1.0 if VOLL else 0.25)
FIGUR = lack('B2_figur', [(0.85, 0.12, 0.1), (0.1, 0.25, 0.7), (0.95, 0.8, 0.2), (0.92, 0.9, 0.86), (0.15, 0.5, 0.3),
                          (0.95, 0.5, 0.6), (0.2, 0.2, 0.22), (0.95, 0.55, 0.15)], rough=0.45 if VOLL else 0.75, coat=0.4 if VOLL else 0.0)
n_rep = {}
for m in list(bpy.data.materials):
    n_ = m.name.lower()
    if n_.startswith('b2_'):
        continue
    if n_.startswith('lack'):
        m.user_remap(AUTO_LACK); n_rep['auto'] = n_rep.get('auto', 0) + 1
    elif n_.startswith('mensch') or n_.startswith('kleidung'):
        m.user_remap(FIGUR); n_rep['figur'] = n_rep.get('figur', 0) + 1
    elif klasse(m.name) == 'gruen' and n_.startswith('crown'):
        m.user_remap(BAUM)

# ------------------------------------------------------------------ Fassaden: Klarlack, weniger Spiegelmetall, kraeftigere Farbe
n_lack = 0
for m in list(bpy.data.materials):
    if not m.use_nodes or m.name.lower().startswith('b2_') or klasse(m.name) not in ('wand', 'glas'):
        continue
    for nd in m.node_tree.nodes:
        if nd.type == 'BSDF_PRINCIPLED':
            if not nd.inputs['Metallic'].is_linked:
                nd.inputs['Metallic'].default_value *= 0.35 if VOLL else 0.8
            if 'Coat Weight' in nd.inputs and not nd.inputs['Coat Weight'].is_linked:
                nd.inputs['Coat Weight'].default_value = 0.35 if VOLL else 0.05; nd.inputs['Coat Roughness'].default_value = 0.1 if VOLL else 0.25
            n_lack += 1
print('B2 ERSETZT', n_rep, 'LACK', n_lack, flush=True)

# ------------------------------------------------------------------ Projekthaeuser hervorheben (HERV = H0 Orange aus B2 | H1 Anstrahlung | H2 Bildfuehrung | H3 Material | H4 Markierung)
HERV = os.environ.get('HERV', 'H0')
PRAEFIX = {'qp_': 'quiz-poker', 'mb_': 'musik-app', 'kk_': 'karten-app', 'la_': 'launcher', 'td_': 'tages-dashboard',
           'ke_': 'claude-ecosystem', 'sf_': 'sport-fantasy', 'fs_': 'football-sim-27'}
NUMMER = {'quiz-poker': '01', 'musik-app': '02', 'karten-app': '03', 'launcher': '04', 'tages-dashboard': '05',
          'claude-ecosystem': '06', 'sport-fantasy': '07', 'football-sim-27': '08'}
HAUS_OBJ = {hid: [] for hid, _c, _s in HOUSES}
for o in bpy.data.objects:
    if o.type in ('MESH', 'FONT'):
        for p_, hid in PRAEFIX.items():
            if o.name.startswith(p_):
                HAUS_OBJ[hid].append(o); break
NICHT_FASSADE = ('roof', 'frame', 'cyan', 'cyan_soft', 'tribuene', 'shed', 'shed_glas', 'pitch', 'stone', 'flood', 'ticker', 'table', 'red')


def haus_mass(hid):
    """Hoehe und Ausdehnung des Hauses aus den Weltkoordinaten seiner Teile."""
    pts = [o.matrix_world @ Vector(b_) for o in HAUS_OBJ[hid] if o.type == 'MESH' and 'vorplatz' not in o.name and 'rasen' not in o.name for b_ in o.bound_box]
    xs, ys, zs = [p.x for p in pts], [p.y for p in pts], [p.z for p in pts]
    return min(xs), max(xs), min(ys), max(ys), max(zs)


def fassaden_slots(hid, erlaubt=()):
    for o in HAUS_OBJ[hid]:
        if o.type != 'MESH' or o.dimensions.z < 4:
            continue
        for sl in o.material_slots:
            m = sl.material
            if m and klasse(m.name) in ('wand', 'glas') and m.name not in NICHT_FASSADE and (not m.name.startswith('B2_') or m.name.startswith(erlaubt or ('\0',))):
                yield o, sl


def kopie_mit(m, tag, fn):
    key = (m.name, tag)
    if key not in _kopien:
        m2 = m.copy(); m2.name = 'B2_%s_%s' % (tag, m.name); fn(m2); _kopien[key] = m2
    return _kopien[key]


_kopien = {}


def ausgang(nt):
    return next((x for x in nt.nodes if x.type == 'OUTPUT_MATERIAL' and x.is_active_output), None) or next(x for x in nt.nodes if x.type == 'OUTPUT_MATERIAL')


def leucht_mat(name, farbe, staerke):
    m, nt, out = neues(name)
    em = nn(nt, 'ShaderNodeEmission'); em.inputs['Color'].default_value = farbe + (1,); em.inputs['Strength'].default_value = staerke
    nt.links.new(em.outputs[0], out.inputs[0])
    return m


def platt_mat(name, farbe, rough=0.6, metal=0.0):
    m, nt, out = neues(name)
    bs = nn(nt, 'ShaderNodeBsdfPrincipled'); bs.inputs['Base Color'].default_value = farbe + (1,)
    bs.inputs['Roughness'].default_value = rough; bs.inputs['Metallic'].default_value = metal
    nt.links.new(bs.outputs[0], out.inputs[0])
    return m


n_h = 0
if HERV == 'H0':   # B2: Signalfarbe ueber der eigenen Fassade
    def _orange(m2):
        nt = m2.node_tree; out = ausgang(nt)
        if out.inputs['Surface'].is_linked:
            src = out.inputs['Surface'].links[0].from_socket
            bs = nn(nt, 'ShaderNodeBsdfPrincipled'); bs.inputs['Base Color'].default_value = (1.0, 0.36, 0.05, 1); bs.inputs['Roughness'].default_value = 0.4
            bs.inputs['Coat Weight'].default_value = 0.7; bs.inputs['Coat Roughness'].default_value = 0.06
            ms = nn(nt, 'ShaderNodeMixShader'); ms.inputs['Fac'].default_value = 0.78
            nt.links.new(src, ms.inputs[1]); nt.links.new(bs.outputs[0], ms.inputs[2]); nt.links.new(ms.outputs[0], out.inputs['Surface'])
    for o in bpy.data.objects:   # wie B2: alles Hohe im Umkreis
        if o.type != 'MESH' or not o.material_slots:
            continue
        w = o.matrix_world.translation
        for hid, c_, _side in HOUSES:
            if (Vector((w.x, w.y)) - c_.xy).length < RAD.get(hid, 20) * 0.95 and o.dimensions.z > 4:
                for sl in o.material_slots:
                    if sl.material and klasse(sl.material.name) in ('wand', 'glas') and not sl.material.name.startswith('B2_'):
                        m_ = kopie_mit(sl.material, 'or', _orange); sl.link = 'OBJECT'; sl.material = m_; n_h += 1
                break

# B4: Kombination K = H3 (Bronze) + H1 (Anstrahlung) in Stufen 1-3
STUFE = int(os.environ.get('STUFE', '0'))
_ST = {0: dict(E=300000, KEGEL=38, WASH=1.6, WASH_H=38.0, POT=1.6, MOD=0.4, GLUT=8.0, GAP=0.0, KANTE=0.0, BODEN=0.0, EING=2.2),
       1: dict(E=700000, KEGEL=60, WASH=0.8, WASH_H=50.0, POT=1.4, MOD=0.45, GLUT=10.0, GAP=0.3, KANTE=5.0, BODEN=0.4, EING=3.0),
       2: dict(E=1300000, KEGEL=70, WASH=1.4, WASH_H=65.0, POT=1.2, MOD=0.45, GLUT=12.0, GAP=0.6, KANTE=9.0, BODEN=0.8, EING=4.0),
       3: dict(E=2200000, KEGEL=80, WASH=2.2, WASH_H=85.0, POT=1.0, MOD=0.4, GLUT=14.0, GAP=1.0, KANTE=14.0, BODEN=1.2, EING=5.0)}[STUFE]


def dachkante(hid, KANTE):
    """Lichtkante: konvexe Huelle der obersten Punkte des hoechsten Bauteils."""
    # Lichtkante: konvexe Huelle der obersten Punkte des hoechsten Bauteils
    teile = [o for o in HAUS_OBJ[hid] if o.type == 'MESH' and o.data.vertices]
    top = max(teile, key=lambda o: max((o.matrix_world @ v.co).z for v in o.data.vertices))
    ws = [top.matrix_world @ v.co for v in top.data.vertices]
    zt = max(p.z for p in ws)
    pts = sorted(set((round(p.x, 2), round(p.y, 2)) for p in ws if p.z > zt - 0.3))
    def _kreuz(o_, a_, b_): return (a_[0] - o_[0]) * (b_[1] - o_[1]) - (a_[1] - o_[1]) * (b_[0] - o_[0])
    lo_h, hi_h = [], []
    for p in pts:
        while len(lo_h) >= 2 and _kreuz(lo_h[-2], lo_h[-1], p) <= 0: lo_h.pop()
        lo_h.append(p)
    for p in reversed(pts):
        while len(hi_h) >= 2 and _kreuz(hi_h[-2], hi_h[-1], p) <= 0: hi_h.pop()
        hi_h.append(p)
    hull = lo_h[:-1] + hi_h[:-1]
    if len(hull) >= 3:
        cx_ = sum(p[0] for p in hull) / len(hull); cy2 = sum(p[1] for p in hull) / len(hull)
        vs_, fs_ = [], []
        for i, (x, y) in enumerate(hull):
            d = Vector((x - cx_, y - cy2)); d = d.normalized() * 0.08 if d.length else d
            vs_ += [(x + d.x * 1.5, y + d.y * 1.5, zt - 1.0), (x + d.x * 1.5, y + d.y * 1.5, zt + 0.05)]
        n_ = len(hull)
        for i in range(n_):
            j = (i + 1) % n_
            fs_.append((2 * i, 2 * j, 2 * j + 1, 2 * i + 1))
        obj('h4_kante', mesh('h4_kante', vs_, fs_), [KANTE])


if HERV in ('H3', 'K', 'S'):   # Material-Akzent: Bronze-Lamellen vor der eigenen Fassade, matt gealtert, kein Lack
    def _bronze(m2):
        nt = m2.node_tree; out = ausgang(nt)
        if not out.inputs['Surface'].is_linked:
            return
        src = out.inputs['Surface'].links[0].from_socket
        tc = nn(nt, 'ShaderNodeTexCoord'); sep = nn(nt, 'ShaderNodeSeparateXYZ'); nt.links.new(tc.outputs['Object'], sep.inputs[0])
        # Lamellen senkrecht: Abstand 1,1 m, Breite ~40 %, in x und y (Rundbauten und Kanten)
        ad = nn(nt, 'ShaderNodeMath', operation='ADD'); nt.links.new(sep.outputs[0], ad.inputs[0]); nt.links.new(sep.outputs[1], ad.inputs[1])
        dv = nn(nt, 'ShaderNodeMath', operation='DIVIDE'); nt.links.new(ad.outputs[0], dv.inputs[0]); dv.inputs[1].default_value = 1.1
        fr = nn(nt, 'ShaderNodeMath', operation='FRACT'); nt.links.new(dv.outputs[0], fr.inputs[0])
        lt = nn(nt, 'ShaderNodeMath', operation='LESS_THAN'); nt.links.new(fr.outputs[0], lt.inputs[0]); lt.inputs[1].default_value = 0.42
        nz = nn(nt, 'ShaderNodeTexNoise', Scale=0.6, Detail=4.0); nt.links.new(tc.outputs['Object'], nz.inputs['Vector'])
        rp = nn(nt, 'ShaderNodeValToRGB'); nt.links.new(nz.outputs['Fac'], rp.inputs[0])
        rp.color_ramp.elements[0].color = (0.36, 0.2, 0.1, 1); rp.color_ramp.elements[1].color = (0.55, 0.36, 0.2, 1)
        bs = nn(nt, 'ShaderNodeBsdfPrincipled'); bs.inputs['Metallic'].default_value = 0.9; bs.inputs['Roughness'].default_value = 0.42
        nt.links.new(rp.outputs[0], bs.inputs['Base Color'])
        ms = nn(nt, 'ShaderNodeMixShader'); nt.links.new(lt.outputs[0], ms.inputs['Fac'])
        nt.links.new(src, ms.inputs[1]); nt.links.new(bs.outputs[0], ms.inputs[2]); nt.links.new(ms.outputs[0], out.inputs['Surface'])
        if _ST['GAP'] > 0:   # warm leuchtende Zwischenraeume zwischen den Lamellen
            inv = nn(nt, 'ShaderNodeMath', operation='SUBTRACT'); inv.inputs[0].default_value = 1.0; nt.links.new(lt.outputs[0], inv.inputs[1])
            gs = nn(nt, 'ShaderNodeMath', operation='MULTIPLY'); nt.links.new(inv.outputs[0], gs.inputs[0]); gs.inputs[1].default_value = _ST['GAP']
            ge = nn(nt, 'ShaderNodeEmission'); ge.label = 'gap'; ge.inputs['Color'].default_value = (1.0, 0.72, 0.45, 1); nt.links.new(gs.outputs[0], ge.inputs['Strength'])
            ga = nn(nt, 'ShaderNodeAddShader'); nt.links.new(ms.outputs[0], ga.inputs[0]); nt.links.new(ge.outputs[0], ga.inputs[1]); nt.links.new(ga.outputs[0], out.inputs['Surface'])
    for hid, c_, side in HOUSES:
        for o, sl in fassaden_slots(hid):
            m_ = kopie_mit(sl.material, 'bronze', _bronze); sl.link = 'OBJECT'; sl.material = m_; n_h += 1

if HERV in ('H1', 'K'):   # Anstrahlung: warme Strahler von unten, Fenster und Eingang etwas heller
    E_ = _ST['E']
    def _glut(m2):
        nt = m2.node_tree
        for e in [x for x in nt.nodes if x.type == 'EMISSION' and x.label != 'gap']:
            s_in = e.inputs['Strength']
            mm = nn(nt, 'ShaderNodeMath', operation='MULTIPLY'); mm.inputs[1].default_value = _ST['GLUT']
            if s_in.is_linked:
                nt.links.new(s_in.links[0].from_socket, mm.inputs[0])
            else:
                mm.inputs[0].default_value = s_in.default_value
            nt.links.new(mm.outputs[0], s_in)
        # Lichtkegel der Strahler: warmer Schein, unten am staerksten, nach oben auslaufend, alle ~12 m ein Kegel
        out = ausgang(nt)
        if out.inputs['Surface'].is_linked:
            src = out.inputs['Surface'].links[0].from_socket
            tc = nn(nt, 'ShaderNodeTexCoord'); sp = nn(nt, 'ShaderNodeSeparateXYZ'); nt.links.new(tc.outputs['Object'], sp.inputs[0])
            hz = nn(nt, 'ShaderNodeMapRange', **{'From Min': 0.0, 'From Max': _ST['WASH_H'], 'To Min': 1.0, 'To Max': 0.0})
            nt.links.new(sp.outputs['Z'], hz.inputs['Value'])
            pw = nn(nt, 'ShaderNodeMath', operation='POWER'); nt.links.new(hz.outputs[0], pw.inputs[0]); pw.inputs[1].default_value = _ST['POT']
            ad = nn(nt, 'ShaderNodeMath', operation='ADD'); nt.links.new(sp.outputs['X'], ad.inputs[0]); nt.links.new(sp.outputs['Y'], ad.inputs[1])
            cs = nn(nt, 'ShaderNodeMath', operation='MULTIPLY'); nt.links.new(ad.outputs[0], cs.inputs[0]); cs.inputs[1].default_value = 2 * math.pi / 12.0
            co = nn(nt, 'ShaderNodeMath', operation='COSINE'); nt.links.new(cs.outputs[0], co.inputs[0])
            ma = nn(nt, 'ShaderNodeMath', operation='MULTIPLY_ADD'); nt.links.new(co.outputs[0], ma.inputs[0]); ma.inputs[1].default_value = _ST['MOD']; ma.inputs[2].default_value = 1.0 - _ST['MOD']
            st = nn(nt, 'ShaderNodeMath', operation='MULTIPLY'); nt.links.new(pw.outputs[0], st.inputs[0]); nt.links.new(ma.outputs[0], st.inputs[1])
            st2 = nn(nt, 'ShaderNodeMath', operation='MULTIPLY'); nt.links.new(st.outputs[0], st2.inputs[0]); st2.inputs[1].default_value = _ST['WASH']
            em = nn(nt, 'ShaderNodeEmission'); em.inputs['Color'].default_value = ((1.0, 0.66, 0.38, 1) if STUFE == 0 else (1.0, 0.56, 0.26, 1)); nt.links.new(st2.outputs[0], em.inputs['Strength'])
            sa = nn(nt, 'ShaderNodeAddShader'); nt.links.new(src, sa.inputs[0]); nt.links.new(em.outputs[0], sa.inputs[1]); nt.links.new(sa.outputs[0], out.inputs['Surface'])
    KANTE_K = leucht_mat('B2_kante_k', (1.0, 0.86, 0.66), _ST['KANTE'])
    BODEN = None
    if _ST['BODEN'] > 0:
        BODEN, _nt, _out = neues('B2_boden')
        _tc = nn(_nt, 'ShaderNodeTexCoord'); _ln = nn(_nt, 'ShaderNodeVectorMath', operation='LENGTH'); _nt.links.new(_tc.outputs['Object'], _ln.inputs[0])
        _bb = nn(_nt, 'ShaderNodeObjectInfo')
        # radial: innen hell, aussen 0 (Radius aus der Objektgroesse ueber Attribut waere teurer; hier fester Abfall 10-36 m)
        _mr = nn(_nt, 'ShaderNodeMapRange', **{'From Min': 10.0, 'From Max': 36.0, 'To Min': 1.0, 'To Max': 0.0}); _nt.links.new(_ln.outputs['Value'], _mr.inputs['Value'])
        _pw = nn(_nt, 'ShaderNodeMath', operation='POWER'); _nt.links.new(_mr.outputs[0], _pw.inputs[0]); _pw.inputs[1].default_value = 1.8
        _sm = nn(_nt, 'ShaderNodeMath', operation='MULTIPLY'); _nt.links.new(_pw.outputs[0], _sm.inputs[0]); _sm.inputs[1].default_value = _ST['BODEN']
        _em = nn(_nt, 'ShaderNodeEmission'); _em.inputs['Color'].default_value = (1.0, 0.68, 0.4, 1); _nt.links.new(_sm.outputs[0], _em.inputs['Strength'])
        _tr = nn(_nt, 'ShaderNodeBsdfTransparent'); _as = nn(_nt, 'ShaderNodeAddShader')
        _nt.links.new(_tr.outputs[0], _as.inputs[0]); _nt.links.new(_em.outputs[0], _as.inputs[1]); _nt.links.new(_as.outputs[0], _out.inputs[0])
    EING = leucht_mat('B2_eingang', (1.0, 0.7, 0.42), _ST['EING'])
    for hid, c_, side in HOUSES:
        x0, x1, y0, y1, H = haus_mass(hid)
        f = Vector((-side, 0, 0)); xf = x1 if side < 0 else x0
        breite = y1 - y0
        for k in ((-0.32, 0.0, 0.32) if STUFE == 0 else (-0.4, -0.2, 0.0, 0.2, 0.4)):
            y = c_.y + k * breite
            ld = bpy.data.lights.new('strahler', 'SPOT'); ld.energy = E_; ld.color = (1.0, 0.74, 0.48)
            ld.spot_size = math.radians(_ST['KEGEL']); ld.spot_blend = 0.7; ld.shadow_soft_size = 0.4
            lo_ = bpy.data.objects.new('strahler', ld); COL.objects.link(lo_)
            lo_.location = (xf + f.x * 7.0, y, 0.6)
            ziel = Vector((xf, y, H * (0.55 if STUFE == 0 else 0.7)))
            lo_.rotation_euler = (ziel - Vector(lo_.location)).to_track_quat('-Z', 'Y').to_euler()
            n_h += 1
            pass  # print('H1', hid, 'x', round(x0), round(x1), 'y', round(y0), round(y1), 'H', round(H), 'licht', tuple(round(t) for t in lo_.location), 'ziel', tuple(round(t) for t in ziel), flush=True)
        box('h1_eingang', 0.25, min(10.0, breite * 0.3), 4.2, EING, (xf + f.x * 0.15, c_.y, 0.0))
        if _ST['KANTE'] > 0:
            dachkante(hid, KANTE_K)
        if _ST['BODEN'] > 0:   # warmer Lichtschein auf dem Boden ums Haus (Streulicht der Strahler)
            rb = max(x1 - x0, y1 - y0) / 2
            mb_ = BODEN.copy(); mr_ = next(n for n in mb_.node_tree.nodes if n.type == 'MAP_RANGE')
            mr_.inputs['From Min'].default_value = rb * 0.85; mr_.inputs['From Max'].default_value = rb + 16
            flat('k_boden', ellipse(rb + 16, rb + 16, 48), 0.06, mb_, ((x0 + x1) / 2, (y0 + y1) / 2, 0))
        for o, sl in fassaden_slots(hid, ('B2_bronze_',)):
            m_ = kopie_mit(sl.material, 'glut', _glut); sl.link = 'OBJECT'; sl.material = m_

if HERV == 'H2':   # Bildfuehrung: Maske der Projekthaeuser fuer Color Grading im Compositor
    for hid, objs in HAUS_OBJ.items():
        for o in objs:
            o.pass_index = 1; n_h += 1
    bpy.context.view_layer.use_pass_object_index = True

if HERV == 'H4':   # Markierung: Fahnenmast mit Projektnummer, beleuchtete Hausnummer am Eingang, Lichtkante am Dachrand
    FAHNE = platt_mat('B2_fahne', (0.86, 0.85, 0.8), 0.85)
    SCHRIFT = platt_mat('B2_fahne_schrift', (0.06, 0.07, 0.09), 0.7)
    SCHILD = platt_mat('B2_schild', (0.07, 0.075, 0.08), 0.5, 0.3)
    NR_LICHT = leucht_mat('B2_nr_licht', (1.0, 0.93, 0.82), 5.0)
    KANTE = leucht_mat('B2_kante', (1.0, 0.9, 0.76), float(os.environ.get('KANTE', '14.0')))
    for hid, c_, side in HOUSES:
        x0, x1, y0, y1, H = haus_mass(hid)
        f = (-side, 0); xf = x1 if side < 0 else x0
        nr = NUMMER[hid]
        # Fahnenmast am vorderen Dachrand
        mx, my = xf - f[0] * 3.0, c_.y
        cyl('h4_mast', 0.22, 11.0, M['frame'], (mx, my, H), n=10)
        quad('h4_fahne', 8.4, 5.2, FAHNE, (mx, my - 4.3, H + 8.4), (f[0], 0.0))
        text('h4_fahne_nr', nr, 3.4, SCHRIFT, (mx + f[0] * 0.04, my - 4.3, H + 8.4), (f[0], 0.0))
        text('h4_fahne_nr2', nr, 3.4, SCHRIFT, (mx - f[0] * 0.04, my - 4.3, H + 8.4), (-f[0], 0.0))
        # Hausnummer neben dem Eingang: dunkles Schild, warm hinterleuchtete Ziffern
        quad('h4_schild', 7.0, 4.6, SCHILD, (xf + f[0] * 0.6, c_.y, 8.0), f)
        text('h4_nr', nr, 3.4, NR_LICHT, (xf + f[0] * 0.7, c_.y, 8.0), f)
        dachkante(hid, KANTE)
        n_h += 1

# ------------------------------------------------------------------ B6: je Haus 2 oder 3 senkrechte, schmale Strahlen vor der Strassenfassade (STRAHLEN=2|3)
# Schmaler (R1 6 m statt 14 m), kuerzer und schneller ausblendend (L 190 m, Potenz 2.2 statt 280 m, 1.4), weicher Rand (Facing-Potenz 2.4).
# Staerke 1.1 statt 0.45, damit die schmalen Kegel in der Totale etwa so hell wirken wie B5-S2.
if HERV == 'S':
    SST = dict(S=float(os.environ.get('STRAHL_S', '1.1')), L=190.0, R1=float(os.environ.get('STRAHL_R', '6.0')), LINSE=10.0, POT=2.2, RAND=float(os.environ.get('STRAHL_RAND', '2.4')))
    N_STRAHL = int(os.environ.get('STRAHLEN', '2'))
    STRAHL, _nt, _out = neues('B2_strahl')
    _tc = nn(_nt, 'ShaderNodeTexCoord'); _sp = nn(_nt, 'ShaderNodeSeparateXYZ'); _nt.links.new(_tc.outputs['Object'], _sp.inputs[0])
    _mr = nn(_nt, 'ShaderNodeMapRange', **{'From Min': 0.0, 'From Max': SST['L'], 'To Min': 1.0, 'To Max': 0.0}); _nt.links.new(_sp.outputs['Z'], _mr.inputs['Value'])
    _pf = nn(_nt, 'ShaderNodeMath', operation='POWER'); _nt.links.new(_mr.outputs[0], _pf.inputs[0]); _pf.inputs[1].default_value = SST['POT']
    _lw = nn(_nt, 'ShaderNodeLayerWeight', Blend=0.5)
    _in = nn(_nt, 'ShaderNodeMath', operation='SUBTRACT'); _in.inputs[0].default_value = 1.0; _nt.links.new(_lw.outputs['Facing'], _in.inputs[1])
    _pk = nn(_nt, 'ShaderNodeMath', operation='POWER'); _nt.links.new(_in.outputs[0], _pk.inputs[0]); _pk.inputs[1].default_value = SST['RAND']
    _m1 = nn(_nt, 'ShaderNodeMath', operation='MULTIPLY'); _nt.links.new(_pf.outputs[0], _m1.inputs[0]); _nt.links.new(_pk.outputs[0], _m1.inputs[1])
    _m2 = nn(_nt, 'ShaderNodeMath', operation='MULTIPLY'); _nt.links.new(_m1.outputs[0], _m2.inputs[0]); _m2.inputs[1].default_value = SST['S']
    # nahe der Kamera ausblenden: im Flug kein weisser Schleier, wenn die Kamera an einem Kegel vorbei oder hindurch fliegt
    _cam = nn(_nt, 'ShaderNodeCameraData')
    _nah = nn(_nt, 'ShaderNodeMapRange', **{'From Min': float(os.environ.get('STRAHL_NAH0', '15')), 'From Max': float(os.environ.get('STRAHL_NAH1', '60')), 'To Min': 0.0, 'To Max': 1.0})
    _nt.links.new(_cam.outputs['View Distance'], _nah.inputs['Value'])
    _m3 = nn(_nt, 'ShaderNodeMath', operation='MULTIPLY'); _nt.links.new(_m2.outputs[0], _m3.inputs[0]); _nt.links.new(_nah.outputs[0], _m3.inputs[1])
    _em = nn(_nt, 'ShaderNodeEmission'); _em.inputs['Color'].default_value = (1.0, 0.91, 0.78, 1); _nt.links.new(_m3.outputs[0], _em.inputs['Strength'])
    _tr = nn(_nt, 'ShaderNodeBsdfTransparent'); _as = nn(_nt, 'ShaderNodeAddShader')
    _nt.links.new(_tr.outputs[0], _as.inputs[0]); _nt.links.new(_em.outputs[0], _as.inputs[1]); _nt.links.new(_as.outputs[0], _out.inputs[0])
    STRAHL.blend_method = 'BLEND' if hasattr(STRAHL, 'blend_method') else None
    GEH = platt_mat('B2_geh', (0.05, 0.05, 0.055), 0.45, 0.6)
    LINSE = leucht_mat('B2_linse', (1.0, 0.93, 0.82), SST['LINSE'])
    # Kegelnetz entlang +Z, offen
    nseg = 28; r0 = 0.45
    vs_ = [(r0 * math.cos(2 * math.pi * k / nseg), r0 * math.sin(2 * math.pi * k / nseg), 0.0) for k in range(nseg)]
    vs_ += [(SST['R1'] * math.cos(2 * math.pi * k / nseg), SST['R1'] * math.sin(2 * math.pi * k / nseg), SST['L']) for k in range(nseg)]
    fs_ = [(k, (k + 1) % nseg, nseg + (k + 1) % nseg, nseg + k) for k in range(nseg)]
    KEGEL_ME = mesh('strahl', vs_, fs_, None, None, [True] * nseg); KEGEL_ME.materials.append(STRAHL)
    ABST = 1.5; RG = 0.7   # Gehaeuse 1,5 m vor der Fassade, Radius 0,7 m
    for hid, c_, side in HOUSES:
        x0, x1, y0, y1, H = haus_mass(hid)
        fx = x1 if side < 0 else x0; nx = -side          # Strassenfassade zeigt zur Stadtmitte
        lage = (-0.25, 0.25) if N_STRAHL == 2 else (-0.32, 0.0, 0.32)
        for t in lage:
            px, py = fx + nx * (ABST + RG), (y0 + y1) / 2 + t * (y1 - y0)
            cyl('s_gehaeuse', RG, 0.9, GEH, (px, py, 0.0), n=16)
            flat('s_linse', ellipse(0.55, 0.55, 16), 0.92, LINSE, (px, py, 0.0))
            o = bpy.data.objects.new('s_strahl', KEGEL_ME); COL.objects.link(o)
            o.location = (px, py, 0.95)
            for attr in ('visible_shadow', 'visible_diffuse', 'visible_glossy', 'visible_transmission', 'visible_volume_scatter'):
                if hasattr(o, attr): setattr(o, attr, False)
            n_h += 1

print('B6 STRAHLEN', os.environ.get('STRAHLEN'), 'B5 HERV', os.environ.get('SSTUFE'), STUFE, HERV, n_h, flush=True)

# ------------------------------------------------------------------ Licht: hohe Sonne, harte klare Schatten; Farbe
for s_ in [o for o in bpy.data.objects if o.type == 'LIGHT' and o.data.type == 'SUN']:
    s_.data.energy = float(os.environ.get('SONNE', '6.0'))
    s_.data.angle = math.radians(0.6)
    s_.rotation_euler = (math.radians(90 - 64), 0, math.radians(205))
for o in bpy.data.objects:   # Dunst nimmt dem Modell die Klarheit
    if o.type == 'VOLUME' or 'dunst' in o.name.lower() or 'nebel' in o.name.lower():
        o.hide_render = True
sc.view_settings.view_transform = 'AgX'
sc.view_settings.look = 'AgX - Punchy'
sc.view_settings.exposure = float(os.environ.get('EXPO_B2', '0.35'))

# Compositor: Defocus (nur Modus post) und Saettigung vor dem vorhandenen Schein
ng = sc.compositing_node_group
rl = next(x for x in ng.nodes if x.bl_idname == 'CompositorNodeRLayers')
gl = next(x for x in ng.nodes if x.bl_idname == 'CompositorNodeGlare')
hs = ng.nodes.new('CompositorNodeHueSat'); hs.inputs['Saturation'].default_value = float(os.environ.get('SATT', '1.22' if VOLL else '1.1'))
df = ng.nodes.new('CompositorNodeDefocus'); df.scene = sc; df.use_zbuffer = True; df.blur_max = 128.0
bpy.context.view_layer.use_pass_z = True
if HERV == 'H2':
    _ix = next(o for o in rl.outputs if 'index' in o.name.lower() and 'ob' in o.name.lower().replace('object', 'ob'))
    idm = ng.nodes.new('CompositorNodeIDMask'); idm.inputs['Index'].default_value = 1; idm.inputs['Anti-Alias'].default_value = True
    ng.links.new(_ix, idm.inputs['ID value'])
    mbl = ng.nodes.new('CompositorNodeBlur'); mbl.inputs['Size'].default_value = (14, 14); mbl.inputs['Extend Bounds'].default_value = False
    ng.links.new(idm.outputs[0], mbl.inputs['Image'])
    h2_rest = ng.nodes.new('CompositorNodeHueSat'); h2_rest.inputs['Saturation'].default_value = float(os.environ.get('H2_REST_S', '0.68')); h2_rest.inputs['Value'].default_value = float(os.environ.get('H2_REST_V', '1.08'))
    h2_haus = ng.nodes.new('CompositorNodeHueSat'); h2_haus.inputs['Saturation'].default_value = float(os.environ.get('H2_HAUS_S', '1.3')); h2_haus.inputs['Value'].default_value = 1.03
    h2_mix = ng.nodes.new('ShaderNodeMix'); h2_mix.data_type = 'RGBA'
    ng.links.new(mbl.outputs[0], h2_mix.inputs[0])
    print('B3 H2 Mix', [(i.name, i.type) for i in h2_mix.inputs], [(o.name, o.type) for o in h2_mix.outputs], flush=True)
    print('B3 H2 Pass', _ix.name, flush=True)


def compositor(modus):
    for l_ in list(ng.links):
        if l_.to_node == gl and l_.to_socket.name == 'Image':
            ng.links.remove(l_)
    for l_ in list(ng.links):
        if l_.to_node in (hs, df):
            ng.links.remove(l_)
    if modus == 'post':
        ng.links.new(rl.outputs['Image'], df.inputs['Image']); ng.links.new(rl.outputs['Depth'], df.inputs['Z'])
        ng.links.new(df.outputs[0], hs.inputs['Image'])
    else:
        ng.links.new(rl.outputs['Image'], hs.inputs['Image'])
    if HERV == 'H2':
        ng.links.new(hs.outputs[0], h2_rest.inputs['Image']); ng.links.new(hs.outputs[0], h2_haus.inputs['Image'])
        ng.links.new(h2_rest.outputs[0], h2_mix.inputs[6]); ng.links.new(h2_haus.outputs[0], h2_mix.inputs[7])
        ng.links.new(h2_mix.outputs[2], gl.inputs['Image'])
    else:
        ng.links.new(hs.outputs[0], gl.inputs['Image'])


# ------------------------------------------------------------------ Tilt-Shift: Massstab aus der Totale (Modell aus MODELL_M Abstand)
_halt = {S_['id']: S_['frame'] for S_ in STOPS}


def fokus_haeuser():
    """Mittlere Tiefe der sichtbaren Projekthaeuser (Kamerarichtung)."""
    fw = cam.matrix_world.to_quaternion() @ Vector((0, 0, -1)); p0 = cam.matrix_world.translation
    tiefe = []
    for hid, c_, _side in HOUSES:
        q = Vector((c_.x, c_.y, 15.0))
        v = world_to_camera_view(sc, cam, q)
        if v.z > 0 and 0.05 < v.x < 0.95 and 0.05 < v.y < 0.95:
            tiefe.append((q - p0).dot(fw))
    tiefe.sort()
    return tiefe[len(tiefe) // 2] if tiefe else None


def fokus_mitte():
    fw = cam.matrix_world.to_quaternion() @ Vector((0, 0, -1))
    hit = sc.ray_cast(bpy.context.evaluated_depsgraph_get(), cam.matrix_world.translation, fw)
    return (hit[1] - cam.matrix_world.translation).length if hit[0] else 300


set_frame(float(_halt['totale'])); bpy.context.view_layer.update()
D_TOT = fokus_haeuser() or fokus_mitte()
MASSSTAB = D_TOT / float(os.environ.get('MODELL_M', '1.2'))
FSTOP = float(os.environ.get('BLENDE', '2.0')) / MASSSTAB
print('B3 Totale-Fokus %.0f m -> Massstab 1:%.0f, Blende %.4f' % (D_TOT, MASSSTAB, FSTOP), flush=True)
print('B2 vorbereitet %.1fs' % (time.time() - _t_stil), flush=True)

# ------------------------------------------------------------------ Standbilder je Variante
sc.render.resolution_x, sc.render.resolution_y = 1600, 900
cy_ = sc.cycles
if os.environ.get('AUFWAERMEN'):
    sc.render.resolution_percentage = 10; cy_.samples = 1; compositor('echt')
    sc.render.filepath = os.path.join(OUT, '_warm.png'); _t0 = time.time(); bpy.ops.render.render(write_still=True)
    print('WARM %.1fs' % (time.time() - _t0), flush=True)
for _v in [v_ for v_ in os.environ.get('VARIANTEN', '').split(',') if v_]:
    vname, vs, va, vmod, vproz = _v.split(':')
    cy_.samples = int(vs); cy_.adaptive_threshold = float(va); cy_.use_adaptive_sampling = float(va) > 0
    sc.render.resolution_percentage = int(vproz)
    compositor(vmod)
    cam.data.dof.use_dof = vmod == 'echt'
    cam.data.dof.aperture_fstop = FSTOP; df.f_stop = FSTOP
    for _p in os.environ['STILLS'].split(','):
        _n, _f = _p.split(':')
        set_frame(float(_halt[_f[1:]])); bpy.context.view_layer.update()
        fd = (fokus_haeuser() if _n in ('totale', 'tor') else None) or fokus_mitte()
        cam.data.dof.focus_distance = fd
        f_ = FSTOP / (float(os.environ.get('TOTALE_X', '3.0')) if _n == 'totale' else 1.0)
        cam.data.dof.aperture_fstop = f_; df.f_stop = f_
        sc.render.filepath = os.path.join(OUT, '%s-%s.png' % (vname, _n))
        _t0 = time.time()
        bpy.ops.render.render(write_still=True)
        print('STILL %s %s %.1fs fokus %.0f' % (vname, _n, time.time() - _t0, fd), flush=True)


# ------------------------------------------------------------------ B4: Teststueck aus dem Flug (FLUG = Anzahl Bilder bis zum Halt Quiz-Poker)
if os.environ.get('FLUG'):
    nfl = int(os.environ['FLUG']); q = _halt['quiz-poker']
    os.makedirs(os.path.join(OUT, 'flug'), exist_ok=True)
    cy_.samples = 16; cy_.adaptive_threshold = 0.08; cy_.use_adaptive_sampling = True
    if os.environ.get('DN_CPU'):
        cy_.denoising_use_gpu = False
    sc.render.resolution_percentage = 100; compositor('echt'); cam.data.dof.use_dof = True; cam.data.dof.aperture_fstop = FSTOP
    qc = next(c_ for hid, c_, _s in HOUSES if hid == 'quiz-poker')
    t_ges = time.time()
    for i, f in enumerate(range(q - nfl + 1, q + 1)):
        if i + 1 < int(os.environ.get('FLUG_AB', '1')) or i + 1 > int(os.environ.get('FLUG_BIS', '9999')):
            continue
        set_frame(float(f)); bpy.context.view_layer.update()
        fw = cam.matrix_world.to_quaternion() @ Vector((0, 0, -1))
        cam.data.dof.focus_distance = max(20.0, (Vector((qc.x, qc.y, 25.0)) - cam.matrix_world.translation).dot(fw))
        sc.render.filepath = os.path.join(OUT, 'flug', 'f_%04d.png' % (i + 1))
        _t0 = time.time(); bpy.ops.render.render(write_still=True)
        print('FLUG %d %d %.1fs fokus %.0f' % (i + 1, f, time.time() - _t0, cam.data.dof.focus_distance), flush=True)
    print('FLUG GESAMT %.0fs' % (time.time() - t_ges), flush=True)
