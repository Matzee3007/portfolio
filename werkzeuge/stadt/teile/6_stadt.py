
# ------------------------------------------------------------------ Tuerme im Strassenraster
RZ = Vector((-212, 432)); CAMPUS = Vector((222, 262))
keep = [(h[1].x, h[1].y, 48) for h in HOUSES] + [(118, 712, 90), (PL.x, PL.y, 70), (LM.x, LM.y, 66), (RZ.x, RZ.y, 52), (CAMPUS.x, CAMPUS.y, 58),
        (0, 905, 58)]


def near_track(x, y):
    return min((Vector((x, y)) - p.xy).length for p in hb) < 26


def free(x, y, r):
    for kx, ky, kr in keep:
        if math.hypot(x - kx, y - ky) < kr + r:
            return False
    return True


def roof_kit(x, y, z, w, d, rot):
    """Technik auf dem Dach: ein bis drei Kaesten."""
    ca, sa = math.cos(rot), math.sin(rot)
    for _ in range(R.randrange(1, 4)):
        ox, oy = R.uniform(-w * 0.25, w * 0.25), R.uniform(-d * 0.25, d * 0.25)
        box('technik', R.uniform(3, w * 0.35), R.uniform(3, d * 0.35), R.uniform(1.5, 4.0), M['technik'],
            (x + ox * ca - oy * sa, y + ox * sa + oy * ca, z), rot)


def crown_light(prof, x, y, z, rot):
    prism('kronenlicht', [(px * 1.004, py * 1.004) for px, py in prof], 0.35, [M['cyan_soft'], M['cyan_soft'], M['cyan_soft']],
          (x, y, 0), rot, z0=z - 1.2, chamfer=0.01)


KIND_COUNT = {}
GLAS = ['g_blau', 'g_graphit', 'g_bronze', 'g_lamellen', 'g_stein', 'g_bands', 'g_petrol', 'g_spiegel']


def dachaufbau(x, y, z, w, d, rot, gruen=0.25, solar=0.3, gel=0.5):
    """Dach: Kies, Gruendach oder Solarmodule, Technik, Gelaender."""
    ca, sa = math.cos(rot), math.sin(rot)
    r = R.random()
    if r < solar:
        n = max(1, int(w / 3.2) - 1)
        for k in range(n):
            ox = -w / 2 + 2.2 + k * 3.2
            o = box('solar', 2.2, d * 0.7, 0.12, M['solar'], (x + ox * ca, y + ox * sa, z + 0.5), rot)
            o.rotation_euler[1] = math.radians(-20)
    elif r < solar + gruen:
        flat('gruendach', rrect(w - 1.2, d - 1.2, 0.2), z + 0.08, M['gruendach'], (x, y, 0))
        for _ in range(R.randrange(0, 4)):
            ox, oy = R.uniform(-w * 0.3, w * 0.3), R.uniform(-d * 0.3, d * 0.3)
            inst('baum', R.choice(TREE_MESHES), (x + ox * ca - oy * sa, y + ox * sa + oy * ca, z), R.uniform(0, 6.3), R.uniform(0.35, 0.5))
    roof_kit(x, y, z, w, d, rot)
    if R.random() < gel:
        for sx_, sy_, lw, ld in ((0, d / 2 - 0.3, w - 0.6, 0.06), (0, -d / 2 + 0.3, w - 0.6, 0.06), (w / 2 - 0.3, 0, 0.06, d - 0.6), (-w / 2 + 0.3, 0, 0.06, d - 0.6)):
            box('gelaender', lw, ld, 1.1, M['gelaender'], (x + sx_ * ca - sy_ * sa, y + sx_ * sa + sy_ * ca, z), rot)


def balkone(x, y, z0, n, w, face, rot, mat, step=5.5):
    """Balkonplatten mit Bruestung an einer Fassade (eine Mesh je Gebaeude)."""
    bm = bmesh.new()
    k = int(w / step)
    for f in range(n):
        for i in range(k):
            if R.random() < 0.15:
                continue
            ox = -w / 2 + step / 2 + i * step
            bm_box(bm, 3.0, 1.5, 0.2, ox, face * 0.75, z0 + f * 3.25, 0)
            bm_box(bm, 3.0, 0.05, 1.0, ox, face * 1.48, z0 + f * 3.25 + 0.2, 1)
    me = bm_to_mesh('balkone', bm, [M['balkon'], M[mat]])
    o = inst('balkone', me, (x, y, 0), rot)
    return o


def markisen(x, y, w, face_off, rot):
    bm = bmesh.new()
    k = int(w / 6.5)
    for i in range(k):
        if R.random() < 0.4:
            continue
        bm_box(bm, 4.6, 1.6, 0.12, -w / 2 + 3.25 + i * 6.5, face_off, 3.4, 0)
    me = bm_to_mesh('markisen', bm, [M['markise']])
    inst('markisen', me, (x, y, 0), rot)


def wassertank(x, y, z):
    """Holztank auf Stelzen, wie auf New Yorker Daechern."""
    for dx in (-1.4, 1.4):
        for dy in (-1.4, 1.4):
            box('tank_bein', 0.25, 0.25, 3.0, M['eisen'], (x + dx, y + dy, z))
    box('tank_boden', 4.2, 4.2, 0.3, M['eisen'], (x, y, z + 3.0))
    cyl('wassertank', 2.1, 4.2, M['wassertank'], (x, y, z + 3.3), n=14)
    cyl('tank_dach', 2.2, 1.4, M['eisen'], (x, y, z + 7.5), n=14, r2=0.15)


def feuertreppe(cx, cy, fl, face, L):
    """Feuertreppe vor einer Backsteinfassade: Podeste je Geschoss mit Gelaender, seitliche Leiterstangen."""
    fx, fy = face
    for j in range(1, fl):
        z = 4.8 + (j - 1) * 3.25 - 0.4
        if fy:
            box('ft_podest', L, 1.3, 0.1, M['eisen'], (cx, cy + fy * 0.75, z))
            box('ft_gel', L, 0.06, 0.95, M['eisen'], (cx, cy + fy * 1.38, z))
        else:
            box('ft_podest', 1.3, L, 0.1, M['eisen'], (cx + fx * 0.75, cy, z))
            box('ft_gel', 0.06, L, 0.95, M['eisen'], (cx + fx * 1.38, cy, z))
    H_ = 4.8 + (fl - 2) * 3.25
    for e in (-1, 1):
        if fy:
            box('ft_stange', 0.08, 0.08, H_, M['eisen'], (cx + e * L / 2, cy + fy * 1.38, 4.4))
        else:
            box('ft_stange', 0.08, 0.08, H_, M['eisen'], (cx + fx * 1.38, cy + e * L / 2, 4.4))


def setback(x, y, H, w_, d_, rot, nah):
    """New-York-Art: Stufen mit Ruecksprung, Krone in Stufen, manchmal eine Nadel. Eigene Form, kein Nachbau."""
    wand = R.choice(['w_stein', 'w_stein', 'w_klinker', 'w_backstein', 'g_stein'])
    mats = [M[wand], M['dach_kies'], M['gesims']]
    teile = R.choice(((0.42, 0.28, 0.18, 0.12), (0.5, 0.3, 0.2), (0.34, 0.3, 0.22, 0.14)))
    sc_, z = 1.0, 0.0
    for k, t in enumerate(teile):
        h = H * t
        prism('setback', rrect(w_ * sc_, d_ * sc_, 0.3), h, mats, (x, y, 0), rot, z0=z, chamfer=0.4)
        if k < len(teile) - 1:
            box('setback_gesims', w_ * sc_ + 0.8, d_ * sc_ + 0.8, 0.7, M['gesims'], (x, y, z + h - 0.3), rot)
            if R.random() < 0.5:
                wassertank(x + w_ * sc_ * 0.3, y - d_ * sc_ * 0.3, z + h + 0.4)
        z += h + 0.4
        sc_ *= R.uniform(0.72, 0.82)
    for k in range(3):   # Krone in Stufen
        prism('krone', rrect(w_ * sc_ * (1 - 0.25 * k), d_ * sc_ * (1 - 0.25 * k), 0.2), 3.2, [M[R.choice(['kupfer', 'gesims'])], M['dach_kies'], M['gesims']], (x, y, 0), rot, z0=z)
        z += 3.2
    if R.random() < 0.45:
        cyl('nadel', 0.9, R.uniform(14, 30), M['gesims'], (x, y, z), n=8, r2=0.08)
    return 'setback'


def gruenturm(x, y, H, w_, d_, rot):
    """Singapur-Art: heller Turm mit Sonnenschutz-Lamellen, alle paar Geschosse eine bepflanzte Terrasse, Dachgarten."""
    mats = [M[R.choice(['g_lamellen', 'g_lamellen', 'w_putz', 'g_stein'])], M['gruendach'], M['gesims']]
    step = R.choice((16.0, 20.0, 24.0))
    z = 0.0
    n = 0
    while z < H - 6:
        h = min(step, H - z)
        prism('gruenturm', rrect(w_, d_, 1.2), h - 1.4, mats, (x, y, 0), rot, z0=z)
        if z > 0:
            prism('terrasse', rrect(w_ + 3.4, d_ + 3.4, 1.6), 0.6, [M['gesims'], M['gruendach'], M['gesims']], (x, y, 0), rot, z0=z - 1.4)
            prism('bepflanzung', rrect(w_ + 2.6, d_ + 2.6, 1.4), 1.3, [M['pflanzen'], M['gruendach'], M['pflanzen']], (x, y, 0), rot, z0=z - 0.8)
        z += h
        n += 1
        if n == 2 and R.random() < 0.5:   # Himmelsgarten: offenes Geschoss mit Stuetzen und Gruen
            for cx_ in (-1, 1):
                for cy_ in (-1, 1):
                    box('stuetze', 1.2, 1.2, 8, M['gesims'], (x + cx_ * w_ * 0.38, y + cy_ * d_ * 0.38, z), rot)
            prism('himmelsgarten', rrect(w_ * 0.9, d_ * 0.9, 1.0), 1.5, [M['pflanzen'], M['gruendach'], M['pflanzen']], (x, y, 0), rot, z0=z)
            z += 8
    prism('dachgarten', rrect(w_ - 2, d_ - 2, 1.0), 1.6, [M['pflanzen'], M['gruendach'], M['pflanzen']], (x, y, 0), rot, z0=z + 0.2)
    return 'gruenturm'


def gebaeude(x, y, H, rot, core):
    loc = (x, y, 0)
    nah = abs(x) < 300 and -20 < y < 960
    if H < 32:
        if R.random() < 0.12:
            # Speicher: langer Backsteinbau, Kupferdach, kraeftiges Gesims
            w_, d_ = R.uniform(20, 24), R.uniform(40, 46)
            prism('speicher', rrect(w_, d_, 0.2), H, [M['w_speicher'], M['kupfer'], M['gesims']], loc, 0.0, chamfer=0.9)
            box('speicher_aufbau', w_ * 0.3, d_ * 0.85, 3.5, M['kupfer'], (x, y, H + 0.6))
            return 'speicher'
        # Blockrand: vier Fluegel um einen Hof, Hoehe und Fassade je Fluegel verschieden
        W_, D_, T = R.uniform(38, 42), R.uniform(44, 48), R.uniform(10.5, 13)
        mats = [R.choice(WAND), R.choice(WAND)]
        wings = [(0, D_ / 2 - T / 2, W_, T, (0, 1)), (0, -D_ / 2 + T / 2, W_, T, (0, -1)),
                 (W_ / 2 - T / 2, 0, T, D_ - 2 * T, (1, 0)), (-W_ / 2 + T / 2, 0, T, D_ - 2 * T, (-1, 0))]
        for k, (ox, oy, ww_, dd_, fc) in enumerate(wings):
            fl = R.randrange(5, 9)
            Hw = 4.8 + (fl - 1) * 3.25
            m = mats[k % 2] if R.random() < 0.8 else R.choice(WAND)
            prism('block', rrect(ww_, dd_, 0.15), Hw, [M[m], M['dach_kies'], M['gesims']], (x + ox, y + oy, 0), 0.0, chamfer=0.35)
            dachaufbau(x + ox, y + oy, Hw + 0.3, ww_, dd_, 0.0, gel=0.25)
            if R.random() < 0.3:
                wassertank(x + ox + R.uniform(-ww_ / 4, ww_ / 4), y + oy + R.uniform(-dd_ / 4, dd_ / 4), Hw + 0.3)
            if nah and m in ('w_backstein', 'w_klinker') and R.random() < 0.6:
                L = ww_ if fc[1] else dd_
                for e in (-0.25, 0.25):
                    if fc[1]:
                        feuertreppe(x + ox + e * L, y + oy + fc[1] * dd_ / 2, fl, fc, 5.0)
                    else:
                        feuertreppe(x + ox + fc[0] * ww_ / 2, y + oy + e * L, fl, fc, 5.0)
            if nah and m in ('w_putz', 'w_holz', 'w_beton') and R.random() < 0.5:
                L = ww_ if fc[1] else dd_
                bal = balkone(x + ox + fc[0] * (ww_ / 2), y + oy + fc[1] * (dd_ / 2), 4.8 + 1.0, fl - 1, L - 2, 1 if (fc[1] > 0 or fc[0] > 0) else -1,
                              0.0 if fc[1] else math.pi / 2, 'glasbruestung' if R.random() < 0.5 else 'gelaender')
                if fc[0]:
                    bal.rotation_euler[2] = -math.pi / 2
                    bal.location = (x + ox + fc[0] * (ww_ / 2), y + oy, 0)
            if nah and R.random() < 0.45:
                L = ww_ if fc[1] else dd_
                o_ = 0.8 * (1 if (fc[1] > 0 or fc[0] > 0) else -1)
                if fc[1]:
                    markisen(x + ox, y + oy + fc[1] * dd_ / 2, L - 2, o_, 0.0)
                else:
                    markisen(x + ox + fc[0] * ww_ / 2, y + oy, L - 2, -o_ if fc[0] > 0 else o_, math.pi / 2 if fc[0] > 0 else -math.pi / 2)
        return 'blockrand'
    if H >= 72:
        w0, d0 = R.uniform(24, 34), R.uniform(24, 36)
        wahl = R.random()
        if wahl < 0.3:
            return setback(x, y, H, w0 + 6, d0 + 6, rot, nah)
        if wahl < 0.5:
            return gruenturm(x, y, H, w0, d0, rot)
        if wahl < 0.6:   # runder Glasturm, leicht verjuengt
            r_ = min(w0, d0) / 2 + 2
            tp = R.uniform(0.0, 0.18)
            prism('rundturm', rrect(2 * r_, 2 * r_, r_ * 0.98, seg=10), H, [M[R.choice(['g_blau', 'g_spiegel', 'g_bronze', 'g_petrol'])], M['dach_kies'], M['frame']],
                  (x, y, 0), rot, levels=6, scale=lambda t, tp=tp: 1 - tp * t)
            roof_kit(x, y, H, r_ * 0.8 * (1 - tp), r_ * 0.8 * (1 - tp), rot)
            return 'rundturm'
    glas = R.random() < (0.45 if H > 70 else 0.4)
    mat = R.choice(GLAS) if glas else R.choice(['w_backstein', 'w_metall', 'w_stein', 'w_stein', 'w_klinker', 'w_klinker', 'w_beton'])
    mats = [M[mat], M['dach_kies'], M['gesims'] if not glas else M['frame']]
    if H < 72:
        w_, d_ = R.uniform(26, 36), R.uniform(28, 42)
        prism('buero', rrect(w_, d_, R.uniform(0.3, 2.5)), H, mats, loc, rot)
        if R.random() < 0.4:   # zurueckgesetztes Dachgeschoss
            prism('staffel', rrect(w_ - 6, d_ - 6, 0.3), 3.6, mats, loc, rot, z0=H + 0.4)
            dachaufbau(x, y, H + 4.3, w_ - 6, d_ - 6, rot)
        else:
            dachaufbau(x, y, H + 0.4, w_, d_, rot)
        if not glas and R.random() < 0.35:
            wassertank(x + R.uniform(-w_ / 4, w_ / 4), y + R.uniform(-d_ / 4, d_ / 4), H + 0.4)
        if nah and not glas and mat in ('w_backstein', 'w_klinker') and abs(rot) < 0.01 and R.random() < 0.6:
            fl_ = int((H - 4.8) / 3.25) + 1
            feuertreppe(x + R.uniform(-w_ / 4, w_ / 4), y - d_ / 2, fl_, (0, -1), 6.0)
        kn = 'buero'
    else:
        w_, d_ = R.uniform(24, 32), R.uniform(24, 34)
        rr = R.uniform(0.4, 4.0)
        if R.random() < 0.4:
            prism('turm', rrect(w_ + 8, d_ + 8, 0.4), H * 0.28, [M[R.choice(WAND)], M['dach_kies'], M['gesims']], loc, rot)   # Sockelbau
            prism('turm2', rrect(w_, d_, rr), H * 0.72, mats, loc, rot, z0=H * 0.28 + 0.4)
            if R.random() < 0.5:
                prism('turm3', rrect(w_ * 0.7, d_ * 0.7, rr), H * 0.12, mats, loc, rot, z0=H + 0.8)
        else:
            prism('turm', rrect(w_, d_, rr), H, mats, loc, rot)
        prism('technikgeschoss', rrect(w_ * 0.55, d_ * 0.55, 0.3), 5.0, [M['g_lamellen'], M['dach_kies'], M['frame']], loc, rot, z0=H + 0.4)
        roof_kit(x, y, H + 5.6, w_ * 0.55, d_ * 0.55, rot)
        if R.random() < 0.15:
            cyl('antenne', 0.35, R.uniform(8, 16), M['frame'], (x, y, H + 5.5), n=6, r2=0.12)
        kn = 'hochhaus'
    # LED-Wand an einzelnen Fassaden zur Achse hin
    if nah and 120 < y < 760 and R.random() < 0.08:
        sg = 1 if x > 0 else -1
        werbung(R.uniform(10, 16), R.uniform(7, 11), (x - sg * (w_ / 2 + 0.4), y, R.uniform(14, min(40, H - 8))), (-sg, 0))
    return kn


towers = 0
TOWERS = []
for gx in range(-27, 28):
    for gy in range(-8, 40):
        x = STREET_X0 - STREET_PX / 2 + gx * STREET_PX + R.uniform(-3, 3)
        y = STREET_Y0 - STREET_PY / 2 + gy * STREET_PY + R.uniform(-3, 3)
        ax = abs(x)
        if ax < 62:
            continue
        if y < -10 and ax < 330:
            continue
        if y < -480 or (y < -100 and ax > 900):
            continue
        if near_track(x, y) or not free(x, y, 24):
            continue
        inner = ax < 840 and y < 1650
        n_before = len(COL.objects)
        mat = R.choice(TOWER_MATS)
        rot = R.choice((0.0, 0.0, 0.0, math.pi / 2)) + (R.uniform(-0.25, 0.25) if R.random() < 0.25 else 0.0)
        loc = (x, y, 0)
        if not inner:
            # Weite Stadt rundherum: niedrig, einfach, haelt den Horizont belebt
            if R.random() < 0.3:
                continue
            fern = max(0.0, 1 - (max(ax - 840, 0) + max(y - 1650, 0)) / 1400)
            H = R.uniform(14, 40) + 60 * fern * R.random() ** 2
            w_, d_ = R.uniform(24, 40), R.uniform(24, 44)
            prism('fern', rrect(w_, d_, R.uniform(0.3, 2)), H, [M[R.choice(WAND + ['g_blau', 'g_graphit', 'g_bronze'])], M['dach_kies'], M['gesims']], loc, rot)
            continue
        if R.random() < (0.12 if abs(y - 850) < 500 else 0.28):
            # freier Block: Platz mit Baeumen
            if y > -10 and ax < 700:
                for k in range(R.randrange(4, 9)):
                    tree(x + R.uniform(-16, 16), y + R.uniform(-18, 18), R.uniform(0.75, 1.1))
            continue
        core = math.exp(-((y - 900) / 600) ** 2) * math.exp(-(max(0, ax - 110) / 380) ** 2)
        H = 30 + 230 * core * R.uniform(0.55, 1.15) + R.uniform(0, 30)
        H = min(H, 205)
        if core < 0.3 and R.random() < 0.7:
            H = R.uniform(17, 28)   # Blockrand mit 5-8 Geschossen
        if 30 < x < 170 and 720 < y < 860:
            H = min(H, R.uniform(18, 30))   # Look 3: Sichtachse vom Anflug ueber dem Stadion auf die Hauptleinwand
        if ax < 110:
            H = min(H, R.uniform(18, 34))
        elif ax < 170:
            H = min(H, R.uniform(40, 95))
        kn = gebaeude(x, y, H, rot, core)
        KIND_COUNT[kn] = KIND_COUNT.get(kn, 0) + 1
        for _ in range(R.randrange(0, 3)):
            tree(x + R.choice((-1, 1)) * R.uniform(17, 21), y + R.uniform(-20, 20), R.uniform(0.7, 0.95))
        TOWERS.append((list(COL.objects)[n_before:], x, y, 26, H * 1.1 + 20))
        towers += 1
for sx in (-1, 1):
    for yy in range(24, 780, 34):
        x = sx * R.uniform(60, 68)
        if not free(x, yy, 16):
            continue
        n_before = len(COL.objects)
        prism('sockel', rrect(24, 28, 0.4), R.uniform(13, 24), [M[R.choice(WAND)], M[R.choice(['dach_kies', 'gruendach'])], M['gesims']], (x, yy, 0))
        TOWERS.append((list(COL.objects)[n_before:], x, yy, 16, 22))
print('TUERME', towers, KIND_COUNT)

# Rechenzentrum: flache Halle aus Metallpaneelen, Kuehlaggregate in Reihen auf dem Dach, zwei Rueckkuehltuerme
prism('rz_halle', rrect(84, 46, 0.3), 15, [M['w_metall'], M['dach_kies'], M['gesims']], (RZ.x, RZ.y, 0), 0.0, chamfer=0.3)
for i in range(7):
    for j in range(3):
        cx_, cy_ = RZ.x - 33 + i * 11, RZ.y - 13 + j * 13
        box('rz_kuehler', 8.5, 4.2, 2.6, M['kuehler'], (cx_, cy_, 15.4))
        for fx in (-2.2, 2.2):
            cyl('rz_luefter', 1.5, 0.15, M['luefter'], (cx_ + fx, cy_, 18.0), n=16)
for k in range(2):
    cyl('rz_kuehlturm', 7.5, 16, M['w_beton'], (RZ.x + 54, RZ.y - 10 + k * 20, 0), n=32, r2=6.2)
box('rz_trafo', 14, 8, 4, M['kuehler'], (RZ.x - 52, RZ.y + 14, 0))
# Forschungscampus: niedrige Bauten aus Holz, Beton und Glas um einen Rasen
flat('campus_rasen', rrect(90, 80, 6), 0.03, M['grass'], (CAMPUS.x, CAMPUS.y, 0))
for (ox, oy, w_, d_, h_, m_) in ((-30, 22, 42, 16, 16, 'w_holz'), (28, 24, 30, 18, 20, 'g_lamellen'), (-26, -24, 30, 20, 13, 'w_beton'),
                                 (30, -22, 26, 26, 24, 'w_holz'), (2, 0, 14, 40, 8, 'g_blau')):
    prism('campus', rrect(w_, d_, 0.3), h_, [M[m_], M['gruendach'], M['gesims']], (CAMPUS.x + ox, CAMPUS.y + oy, 0))
    dachaufbau(CAMPUS.x + ox, CAMPUS.y + oy, h_ + 0.3, w_, d_, 0.0, gruen=0.4, solar=0.5, gel=0.8)
for k in range(10):
    tree(CAMPUS.x + R.uniform(-40, 40), CAMPUS.y + R.uniform(-8, 8), R.uniform(0.7, 1.0))
# Ladesaeulen an den Vorplaetzen der Projekthaeuser
for (px, py, pw, pd) in PLAZA:
    for k in range(3):
        xx, yy = px + (pw / 2 - 2.5) * (1 if px < 0 else -1), py - pd / 2 + 4 + 3.2 * k
        box('ladesaeule', 0.5, 0.35, 1.6, M['ladesaeule'], (xx, yy, 0.03))
        box('ladelicht', 0.3, 0.37, 0.12, M['ladelicht'], (xx, yy, 1.2))

# ------------------------------------------------------------------ Rest 2: Umland statt "Meer"
# Huegel ab ~4,3 km um die Stadtmitte, davor und darauf niedrige Vorstadt bis in den Dunst
LC = Vector((0, 900))


def hz(x, y):
    r = math.hypot(x - LC.x, y - LC.y)
    t = min(1.0, max(0.0, (r - 4300) / 3200))
    t = t * t * (3 - 2 * t)
    n = (0.55 + 0.25 * math.sin(x * 0.0011 + 1.7) * math.cos(y * 0.0009 + 0.4) + 0.2 * math.sin(x * 0.0031 - y * 0.0024))
    return t * (40 + 220 * n)


N_ = 160
S_ = 17000
verts = [(-S_ / 2 + S_ * i / N_ + LC.x, -S_ / 2 + S_ * j / N_ + LC.y, 0) for j in range(N_ + 1) for i in range(N_ + 1)]
verts = [(x, y, hz(x, y) - 0.4) for x, y, _ in verts]
faces = [(j * (N_ + 1) + i, j * (N_ + 1) + i + 1, (j + 1) * (N_ + 1) + i + 1, (j + 1) * (N_ + 1) + i) for j in range(N_) for i in range(N_)]
lo = obj('land', mesh('land', verts, faces, None, None, [True] * len(faces)), [M['land']])
VV, VF = [], []
n_vor = 0
RV = random.Random(11)
for gx in range(-170, 171):
    for gy in range(-130, 211):
        x = gx * 40 + RV.uniform(-8, 8)
        y = gy * 40 + RV.uniform(-8, 8)
        r = math.hypot(x - LC.x, y - LC.y)
        if r > 7000 or (abs(x) < 1760 and -540 < y < 2760):
            continue
        p = 0.55 if r < 4300 else 0.55 * max(0.0, 1 - (r - 4300) / 2700) ** 1.5
        if (y < -500 and abs(x) < 1200) or RV.random() > p:
            continue
        w_, d_ = RV.uniform(12, 30), RV.uniform(12, 30)
        H = RV.uniform(6, 20) if RV.random() > 0.08 else RV.uniform(25, 55)
        z0 = hz(x, y) - 0.5
        v_, f_, _ = _boxdata(w_, d_, H)
        o_ = len(VV)
        VV += [(vx + x, vy + y, vz + z0) for vx, vy, vz in v_]
        VF += [tuple(i + o_ for i in f) for f in f_]
        n_vor += 1
obj('vorstadt', mesh('vorstadt', VV, VF), [M['vorstadt']])
print('VORSTADT', n_vor)

# ------------------------------------------------------------------ Verkehr: Autos, Lichtspuren, Strassenlaternen
bm = bmesh.new()
bm_box(bm, 1.85, 4.5, 0.72, 0, 0, 0.62, 0)
bm_box(bm, 1.7, 2.5, 0.55, 0, -0.25, 1.24, 1)
bm_box(bm, 1.6, 0.08, 0.14, 0, 2.26, 0.78, 2)
bm_box(bm, 1.6, 0.08, 0.12, 0, -2.26, 0.82, 3)
for wx in (-0.86, 0.86):
    for wy in (-1.45, 1.45):
        bm_box(bm, 0.25, 0.7, 0.62, wx, wy, 0.33, 1)
AUTO = bm_to_mesh('auto', bm, [M['lack'], M['autoglas'], M['front'], M['rueck']])
bm = bmesh.new()
bm_box(bm, 2.5, 12.0, 2.6, 0, 0, 1.75, 0)
bm_box(bm, 2.52, 11.0, 0.9, 0, 0, 2.3, 1)
bm_box(bm, 2.2, 0.08, 0.2, 0, 6.02, 0.9, 2)
bm_box(bm, 2.2, 0.08, 0.2, 0, -6.02, 0.95, 3)
BUS = bm_to_mesh('bus', bm, [M['white'], M['autoglas'], M['front'], M['rueck']])
SPUR = {}
n_cars = 0


def lane_traffic(fixed, lo, hi, axis):
    """Verkehr auf einer Strasse: axis 'y' = Strasse laeuft in y-Richtung bei x = fixed."""
    global n_cars
    for lane, sgn in ((1.75, 1), (-1.75, -1)):
        t = lo + R.uniform(0, 30)
        while t < hi:
            if axis == 'y':
                x, y, rot = fixed + lane, t, (0 if sgn > 0 else math.pi)
                cross = abs(((y - STREET_Y0 + STREET_PY / 2) % STREET_PY) - STREET_PY / 2)
            else:
                x, y, rot = t, fixed - lane, (-math.pi / 2 if sgn > 0 else math.pi / 2)
                cross = abs(((x - STREET_X0 + STREET_PX / 2) % STREET_PX) - STREET_PX / 2)
            ok = cross > 9 and free(x, y, 6) and not (y < -15 and abs(x) < 320) and not (abs(x) < 50 and -20 < y < 1000)
            if ok:
                if R.random() < 0.06:
                    inst('bus', BUS, (x, y, 0), rot)
                else:
                    inst('auto', AUTO, (x, y, 0), rot)
                n_cars += 1
                if R.random() < 0.035:   # Lichtspur hinter dem Wagen
                    L = R.uniform(15, 50)
                    d = Vector((0, -sgn, 0)) if axis == 'y' else Vector((-sgn, 0, 0))
                    c = Vector((x, y, 0.75)) + d * (L / 2 + 2.4)
                    sx_, sy_ = (0.12, L) if axis == 'y' else (L, 0.12)
                    box('spur', sx_, sy_, 0.08, M['spur_rot'], tuple(c))
            t += R.uniform(8, 38)


for k in range(-14, 15):
    x = STREET_X0 + k * STREET_PX
    if abs(x) < 50:
        continue
    lane_traffic(x, -470 if abs(x) > 320 else -15, 1700 if abs(x) < 900 else 900, 'y')
    for yy in range(-460, 1700, 32):
        if abs(x) < 320 and yy < -15:
            continue
        cross = abs(((yy - STREET_Y0 + STREET_PY / 2) % STREET_PY) - STREET_PY / 2)
        if cross < 12 or not free(x, yy, 6):
            continue
        side = 1 if (yy // 32) % 2 else -1
        lamp(x + side * (ROAD_HW + 0.6), yy, 1.25)
        if abs(x) < 700 and R.random() < 0.8:
            tree(x - side * (ROAD_HW + 1.8), yy + 16, R.uniform(0.75, 0.9), column=True)
for k in range(-7, 25):
    y = STREET_Y0 + k * STREET_PY
    lane_traffic(y, -900, 900, 'x')
    for xx in range(-880, 900, 36):
        if abs(xx) < 52 or (y < -15 and abs(xx) < 320):
            continue
        cross = abs(((xx - STREET_X0 + STREET_PX / 2) % STREET_PX) - STREET_PX / 2)
        if cross < 12 or not free(xx, y, 6):
            continue
        lamp(xx, y + (ROAD_HW + 0.6) * (1 if (xx // 36) % 2 else -1), 1.25)
print('AUTOS', n_cars)
for xx in (-44, -30, -14, 6, 21, 40):   # Verkehr auf der Strasse quer ueber den Platz
    inst('auto' if xx != 6 else 'bus', AUTO if xx != 6 else BUS, (xx + R.uniform(-2, 2), 842.2 if xx % 2 else 847.8, 0), -math.pi / 2 if xx % 2 else math.pi / 2)

# ------------------------------------------------------------------ Fluggeraete: schlanke Lufttaxis und Drohnen
bm = bmesh.new()
r = bmesh.ops.create_uvsphere(bm, u_segments=20, v_segments=12, radius=1.0)
bmesh.ops.scale(bm, vec=(0.85, 3.2, 0.8), verts=r['verts'])
r = bmesh.ops.create_uvsphere(bm, u_segments=16, v_segments=8, radius=1.0,
                              matrix=Matrix.Translation((0, 1.2, 0.35)) @ Matrix.Diagonal((0.68, 1.5, 0.55, 1)))
for f in {f for v in r['verts'] for f in v.link_faces}:
    f.material_index = 1
for sx in (-1, 1):
    for sy in (-1, 1):
        bm_box(bm, 2.6, 0.22, 0.14, sx * 1.6, sy * 1.6, 0.25, 2)
        r = bmesh.ops.create_cone(bm, cap_ends=True, segments=20, radius1=1.25, radius2=1.25, depth=0.05,
                                  matrix=Matrix.Translation((sx * 2.9, sy * 1.6, 0.42)))
        for f in {f for v in r['verts'] for f in v.link_faces}:
            f.material_index = 3
        bm_box(bm, 0.3, 0.3, 0.3, sx * 2.9, sy * 1.6, 0.25, 2)
bm_box(bm, 0.12, 4.2, 0.08, 0, -0.2, -0.72, 4)
bm_box(bm, 0.1, 0.9, 1.1, 0, -2.9, 0.6, 0)
r = bmesh.ops.create_icosphere(bm, subdivisions=1, radius=0.12, matrix=Matrix.Translation((-4.2, 1.6, 0.25)))
for f in {f for v in r['verts'] for f in v.link_faces}:
    f.material_index = 5
r = bmesh.ops.create_icosphere(bm, subdivisions=1, radius=0.12, matrix=Matrix.Translation((4.2, 1.6, 0.25)))
for f in {f for v in r['verts'] for f in v.link_faces}:
    f.material_index = 6
r = bmesh.ops.create_icosphere(bm, subdivisions=1, radius=0.14, matrix=Matrix.Translation((0, -2.9, 1.2)))
for f in {f for v in r['verts'] for f in v.link_faces}:
    f.material_index = 7
TAXI = bm_to_mesh('lufttaxi', bm, [M['rumpf'], M['kanzel'], M['dunkelmetall'], M['rotor'], M['cyan'], M['red'], M['gruen_licht'],
                                   M['weiss_licht']], True)
bm = bmesh.new()
bm_box(bm, 0.7, 0.9, 0.28, 0, 0, 0, 0)
for sx in (-1, 1):
    for sy in (-1, 1):
        bm_box(bm, 0.9, 0.08, 0.06, sx * 0.5, sy * 0.45, 0.08, 1)
        r = bmesh.ops.create_cone(bm, cap_ends=True, segments=14, radius1=0.42, radius2=0.42, depth=0.03,
                                  matrix=Matrix.Translation((sx * 0.9, sy * 0.45, 0.14)))
        for f in {f for v in r['verts'] for f in v.link_faces}:
            f.material_index = 2
bm_box(bm, 0.42, 0.42, 0.32, 0, 0, -0.38, 3)   # Paket
DROHNE = bm_to_mesh('drohne', bm, [M['rumpf'], M['dunkelmetall'], M['rotor'], M['paket']], True)

FLY = []
FLIGHTS = [  # (Start, Richtung, Typ)
    ((-70, -330, 88), (1, 0.3, 0), 'drohne'), ((95, -250, 72), (-1, 0.5, 0), 'taxi'), ((25, -90, 118), (0.2, 1, 0), 'drohne'),
    ((-140, 60, 96), (1, 0.1, 0.0), 'drohne'), ((20, 260, 84), (0, 1, 0), 'drohne'), ((150, 420, 128), (-1, 0.4, 0), 'taxi'),
    ((-30, 610, 92), (0.3, 1, 0), 'drohne'), ((80, 860, 140), (-1, -0.2, 0), 'drohne'), ((-160, 960, 170), (1, 0.2, 0), 'taxi'),
    ((260, 330, 110), (-0.3, 1, 0), 'drohne'), ((-260, 520, 150), (0.4, -1, 0), 'drohne'), ((40, 1180, 210), (-1, 0, 0), 'drohne'),
    ((-15, -200, 62), (1, 1, 0), 'drohne'), ((40, 120, 70), (0, 1, 0), 'drohne'), ((-25, 380, 66), (1, 0, 0), 'drohne'),
    ((10, 700, 58), (0, -1, 0), 'drohne'), ((-110, 300, 76), (1, 0.4, 0), 'drohne'), ((-40, 760, 72), (1, 0, 0), 'drohne'),
]
for p0, d, kind in FLIGHTS:
    d = Vector(d).normalized() * R.uniform(60, 120)
    me_, s = (TAXI, 1.45) if kind == 'taxi' else (DROHNE, 2.2)
    o = inst('flug', me_, p0, math.atan2(-d.x, d.y), s)
    o.rotation_euler[0] = math.radians(-4 if kind == 'taxi' else 0)
    o.rotation_euler[1] = math.radians(R.uniform(-6, 6))
    FLY.append(([o], Vector(p0), d))

