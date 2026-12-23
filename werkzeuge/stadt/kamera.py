
# ------------------------------------------------------------------ Kamerafahrt
cd = bpy.data.cameras.new('kamera')
cd.sensor_width = 36
cd.clip_start = 0.5
cd.clip_end = 12000
cam = bpy.data.objects.new('kamera', cd)
COL.objects.link(cam)
sc.camera = cam


def hold_pose(hid):
    for h in HOUSES:
        if h[0] == hid:
            c, side = h[1], h[2]
            if hid == 'football-sim-27':
                pos = Vector((c.x - 112, c.y - 112, 72))
            elif hid == 'claude-ecosystem':
                pos = Vector((c.x - 84, c.y - 72, 46))
            else:
                pos = cam_for(c.x, c.y, side)
            return pos, c, 28.0
    raise KeyError(hid)


def shifted_target(pos, subj, k=0.24):
    f = (subj - pos)
    dist = f.length
    f.normalize()
    right = f.cross(Vector((0, 0, 1))).normalized()
    return subj + right * dist * k


STOPS = []   # (id, frame, pos, target, lens, subject)
def add_stop(sid, frame, pos, subj, lens, shift=0.24):
    STOPS.append({'id': sid, 'frame': frame, 'pos': Vector(pos), 'target': shifted_target(Vector(pos), Vector(subj), shift) if shift else Vector(subj), 'lens': lens, 'subj': Vector(subj)})

add_stop('intro', 1, (34, -470, 58), (0, 250, 62), 24.0, shift=0)
plan = [('quiz-poker', 36), ('musik-app', 52), ('karten-app', 68), ('launcher', 84), ('tages-dashboard', 106),
        ('claude-ecosystem', 122), ('sport-fantasy', 142), ('football-sim-27', 160)]
for hid, fr in plan:
    p, s, l = hold_pose(hid)
    add_stop(hid, fr, p, s, l)
add_stop('kontakt', 180, (-6, 738, 33), (0, 888, 30), 28.0, shift=0.12)   # Look 2: Platz mit Hauptleinwand
add_stop('totale', 206, (320, 60, 260), (-50, 700, 20), 24.0, shift=0)

RAD = {'quiz-poker': 20, 'musik-app': 22, 'karten-app': 26, 'launcher': 24, 'tages-dashboard': 18,
       'claude-ecosystem': 34, 'sport-fantasy': 24, 'football-sim-27': 66, 'kontakt': 16}
for S, (kurz, title, num) in zip(STOPS[1:10], HOLO):
    d = (S['subj'] - S['pos']); d.z = 0; d.normalize()
    r = d.cross(Vector((0, 0, 1))).normalized()
    a = S['subj'].xy + r.xy * (RAD[S['id']] + 12) - d.xy * (RAD[S['id']] * 0.4)
    dz = {'football-sim-27': -24.0}.get(S['id'], 0.0)   # Football: Kamera hoch ueber dem Stadion, Tafel tiefer, sonst oben angeschnitten
    holo(kurz, title, num, (a.x, a.y, S['pos'].z - 9 + dz), (-d.x, -d.y))

# Look 2: Fun-Fact-Banner je Projekthaus, links im Bild am Halt, getrennt von der Holo-Tafel
FUNFACT = {'quiz-poker': ('Darts-WM ist bei mir Pflichtprogramm.', []),
           'tages-dashboard': ('Sonntags läuft bei mir Formel 1.', []),
           'sport-fantasy': ('Mein Herz schlägt für den FC Arsenal und den FC Bayern München.',
                             [(0.8, 0.03, 0.04), (0.95, 0.95, 0.95), (0.8, 0.03, 0.04), (0.95, 0.95, 0.95), (0.05, 0.25, 0.6)]),
           'football-sim-27': ('In der NFL bin ich Fan der Seattle Seahawks.', [(0.01, 0.07, 0.17), (0.38, 0.75, 0.15), (0.5, 0.52, 0.55)])}
M['banner_grund'] = screen('banner_grund', [(0.04, 0.045, 0.055), (0.08, 0.09, 0.11)], 'verlauf', 0.9)
M['banner_akzent'] = emissive('banner_akzent', (1.0, 0.72, 0.3), 4.0, True)


def zeilen(t, n):
    out, cur = [], ''
    for w_ in t.split():
        if cur and len(cur) + 1 + len(w_) > n:
            out.append(cur); cur = w_
        else:
            cur = (cur + ' ' + w_).strip()
    return out + [cur]


BW, BH = 10.0, 20.0
bpy.context.view_layer.update()
DG = bpy.context.evaluated_depsgraph_get()
for S in STOPS[1:9]:
    # Ort suchen: links im Bild, Unterkante moeglichst am Boden, frei sichtbar (Strahl von der Kamera), nicht in einem Gebaeude
    f3 = (S['target'] - S['pos']).normalized()
    rgt = f3.cross(Vector((0, 0, 1))).normalized()
    up3 = rgt.cross(f3)
    tw = 18.0 / S['lens']; th = tw * 9 / 16
    dist = (S['subj'] - S['pos']).length
    best = None
    for xi in (0.27, 0.24, 0.30, 0.21):   # Look 3: naeher zur Bildmitte, damit es auf schmalen Schirmen im Ausschnitt liegt
        for D in [dist * (0.4 + 0.05 * j) for j in range(12)]:
            bb = ((2.5 + BH / 2 - S['pos'].z) / D - f3.z) / up3.z
            if 0.5 + bb / (2 * th) - (BH / 2) / (D * 2 * th) < 0.05:
                bb = (0.05 - 0.5) * 2 * th + BH / (2 * D)         # sonst angehoben: Unterkante knapp im Bild
            c = S['pos'] + D * (f3 + rgt * ((xi - 0.5) * 2 * tw) + up3 * bb)
            zb = c.z - BH / 2
            if zb > 16:
                continue
            zu = 0
            for ex, ez in ((0, 0), (0, 0.5), (-1, 0.9), (1, 0.9), (-1, -0.3), (1, -0.3)):   # Baeume unten duerfen etwas verdecken
                q = c + rgt * ex * BW / 2 * 0.9 + Vector((0, 0, ez * BH / 2))
                d_ = q - S['pos']
                h_ = sc.ray_cast(DG, S['pos'], d_.normalized(), distance=d_.length - 1.0)
                zu += h_[0]
            ok = zu == 0
            down = sc.ray_cast(DG, Vector((c.x, c.y, c.z + BH / 2 + 0.5)), Vector((0, 0, -1)), distance=BH + 20)
            if down[0] and down[1].z > 12:
                ok = False                                           # stuende auf/in einem Gebaeude
            if ok and (best is None or zb < best[0] - 1.0):
                best = (zb, xi, D, c)                                # niedrigste Unterkante gewinnt, bei Gleichstand das linkere x
            if ok and zb < 6:
                break
        if best and best[0] < 6:
            break
    zb, xi, D, c = best if best else (c.z - BH / 2, xi, D, c)
    fwd = Vector((f3.x, f3.y, 0)).normalized()
    p = Vector((c.x, c.y, 0))
    face = (S['pos'] - p).xy.normalized()
    quad('banner_rahmen', BW + 0.8, BH + 0.8, M['led_dunkel'], tuple(c - Vector((face.x, face.y, 0)) * 0.1), tuple(face))
    for sx in (-1, 1):
        side = Vector((-face.y, face.x, 0)) * sx * (BW / 2 - 0.6)
        cyl('banner_stuetze', 0.3, zb + 0.2, M['gelaender'], tuple(Vector((p.x, p.y, 0)) + side - Vector((face.x, face.y, 0)) * 0.3), n=8)
    quad('banner', BW, BH, M['banner_grund'], tuple(c), tuple(face))
    flaeche('banner_' + S['id'], BW, BH, tuple(c), tuple(face))
    print('BANNER', S['id'], 'x %.2f' % xi, 'D/dist %.2f' % (D / dist), 'Unterkante %.1f m' % zb, 'frei' if best else 'VERDECKT')
    if TEXTWEG == 'B':
        txt, farben = FUNFACT.get(S['id'], ('Platzhalter: Hier steht später ein Fun Fact.', []))
        f3 = Vector((face.x, face.y, 0)) * 0.12
        xa = Vector((-face.y, face.x, 0))   # Rechts aus Sicht des Betrachters
        xa = -xa if xa.dot(rgt) < 0 else xa
        left = c + f3 - xa * (BW / 2 - 0.8)
        text('banner_kopf', 'FUN FACT', 1.1, M['banner_akzent'], tuple(left + Vector((0, 0, BH / 2 - 1.6))), tuple(face), 'LEFT')
        for k, z in enumerate(zeilen(txt, 12)):
            text('banner_text', z, 1.4, M['led_text'], tuple(left + Vector((0, 0, BH / 2 - 4.0 - 2.0 * k))), tuple(face), 'LEFT')
        for k, col in enumerate(farben):   # Vereinsfarben als schlichte Streifen, keine Logos
            sw_ = (BW - 1.6) / len(farben)
            quad('banner_farbe', sw_, 1.4, emissive('vf%d' % k, col, 2.2), tuple(left + xa * (sw_ / 2 + k * sw_) + Vector((0, 0, -BH / 2 + 1.6))), tuple(face))

VIA = {   # Zwischenpunkte (Ort, Blickziel, Brennweite); Fassung 2026-12-12 gegen Tafel-Streifer und Schleifen
    0: [((0, -250, 66), (0, 400, 40), 26), ((0, -40, 32), (0, 500, 34), 28), ((0, 50, 34), (0, 600, 34), 28)],   # Intro: hoeher ueber die Fontaene
    1: [((32, 54, 44), (81, 177, 34), 28)],   # erst drehen, dann gleiten (Quiz-Tafel verlaesst das Bild frueh)
    2: [((-12, 128, 58), (81, 190, 34), 28), ((16, 152, 62), (-39, 293, 34), 28)],   # erst steigen und von der Quiz-Tafel weg, dann drehen
    3: [((24, 220, 46), (83, 317, 28), 28)],   # erst drehen, Abstand zu den Musik-Bingo-Spitzen
    4: [((-34, 256, 80), (83, 330, 40), 28), ((-6, 305, 72), (-41, 493, 50), 28)],   # erst steigen (Blick bleibt Ost), oben drehen: ueber die Kartenspiel-Tafel und die Hochbahn
    5: [((30, 394, 46), (88, 524, 14), 28)],   # erst drehen, dann gleiten
    6: [((0, 500, 48), (-39, 663, 38), 28)],   # direkt, kein Ueberfliegen des Halts
    7: [((33, 562, 48), (147, 683, 10), 28)],   # kurz drehen, dann hoch zum Stadion (nicht an der Sport-Tafel vorbei)
    8: [((60, 630, 150), (40, 760, 20), 26), ((52, 650, 200), (0, 850, 8), 22), ((30, 712, 96), (0, 880, 26), 26)],   # Look 3: aufsteigen, ueber dem Stadion auf den Platz schauen, dann hinab vor die Leinwand   # vor den Halt, dann rueckwaerts hinein: Sport-Tafel bleibt hinter der Kamera, keine Schleife
    9: [((-22, 672, 74), (-10, 820, 30), 28), ((150, 560, 140), (-20, 860, 30), 26)],   # erst steigen, weg von Sport-Tafel und Sport-Fantasy-Fassade
}
TURN = {}   # Abschnitt k -> Exponent fuer fruehes Wegdrehen des Blicks
CHAPTER = {'ch-spiele': (0, 0.62), 'ch-ki': (4, 0.5), 'ch-sport': (6, 0.5)}


def smooth(t):
    return t * t * (3 - 2 * t)


def spline(points, u):
    n = len(points) - 1
    x = u * n
    i = min(n - 1, int(x))
    t = x - i
    P = [points[0]] + points + [points[-1]]
    p0, p1, p2, p3 = P[i], P[i + 1], P[i + 2], P[i + 3]
    return 0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t ** 3)


EASE = ENV('EASE', '1.0')   # 1 = volles Abbremsen an jedem Halt (alt), 0.5 = maessig, 0 = gleichmaessig


GLATT = ENV('GLATT', '0')   # 1 = Kamera geglaettet: gleichmaessige Bildbewegung je Bild (Route und Halte bleiben)
GLATT_AN = False            # erst nach dem Entfernen der Tuerme einschalten, damit die Stadt gleich bleibt
GLATT_EASE = ENV('GLATT_EASE', '0.0')   # Rest-Abbremsen an Halten, 0 = keines
GLATT_W = 90.0              # Gewicht der Drehung (rad) gegen Weg (m), wie bei der Bildverteilung
_GL = {}


def glatt_tab(k, n=600):
    """Kumulierte Bildbewegung (Weg + GLATT_W * Drehwinkel) ueber u in 0..1 fuer Abschnitt k."""
    global GLATT_AN
    an, GLATT_AN = GLATT_AN, False
    us, cs, c = [0.0], [0.0], 0.0
    prev = seg_pose_u(k, 0.0)
    for j in range(1, n + 1):
        u = j / n
        cur = seg_pose_u(k, u)
        d0 = (prev[1] - prev[0]).normalized(); d1 = (cur[1] - cur[0]).normalized()
        c += (cur[0] - prev[0]).length + GLATT_W * d0.angle(d1, 0.0)
        us.append(u); cs.append(c); prev = cur
    GLATT_AN = an
    return us, cs


def glatt_u(k, t):
    """Zeit t (0..1) -> Kurvenparameter u, so dass die Bildbewegung je Zeitschritt gleich bleibt."""
    if k not in _GL:
        _GL[k] = glatt_tab(k)
    us, cs = _GL[k]
    t = (1 - GLATT_EASE) * t + GLATT_EASE * smooth(t)
    z = t * cs[-1]
    lo, hi = 0, len(cs) - 1
    while hi - lo > 1:
        m = (lo + hi) // 2
        if cs[m] <= z: lo = m
        else: hi = m
    span = cs[hi] - cs[lo]
    return us[lo] + (us[hi] - us[lo]) * ((z - cs[lo]) / span if span > 0 else 0.0)


def seg_pose_u(k, u):
    """Ort und Blickziel im Abschnitt k direkt am Kurvenparameter u."""
    A, B = STOPS[k], STOPS[k + 1]
    via = VIA.get(k, [])
    ps = [A['pos']] + [Vector(v[0]) for v in via] + [B['pos']]
    ts = [A['target']] + [Vector(v[1]) for v in via] + [B['target']]
    a = TURN.get(k, 1.0)          # >1: Blick dreht frueh zum naechsten Ziel (alte Tafel verlaesst das Bild, solange sie fern ist)
    ut = 1 - (1 - u) ** a if a != 1.0 else u
    return spline(ps, u), spline(ts, ut)


def seg_pose(k, t):
    """Pose im Abschnitt k (STOPS[k] -> STOPS[k+1]) bei t in 0..1."""
    A, B = STOPS[k], STOPS[k + 1]
    u = glatt_u(k, t) if GLATT_AN else (1 - EASE) * t + EASE * smooth(t)
    via = VIA.get(k, [])
    ls = [A['lens']] + [v[2] for v in via] + [B['lens']]
    pos, tgt = seg_pose_u(k, u)
    x = u * (len(ls) - 1); i = min(len(ls) - 2, int(x)); lens = ls[i] + (ls[i + 1] - ls[i]) * (x - i)
    return pos, tgt, lens, A, B, u


def pose_at(f):
    for k in range(len(STOPS) - 1):
        A, B = STOPS[k], STOPS[k + 1]
        if A['frame'] <= f <= B['frame']:
            return seg_pose(k, (f - A['frame']) / (B['frame'] - A['frame']))
    S = STOPS[-1]
    return S['pos'], S['target'], S['lens'], S, S, 0.0


# Neue Bildzahl: Bilder nach Weglaenge (plus Schwenk) auf die Abschnitte verteilen, Halte und Route bleiben
NFR = int(ENV('NFR', '0'))
if NFR:
    EASE = ENV('EASE', '0.5')
    cost = []
    for k in range(len(STOPS) - 1):
        L = 0.0
        prev = seg_pose(k, 0.0)
        for j in range(1, 101):
            cur = seg_pose(k, j / 100)
            d0 = (prev[1] - prev[0]).normalized(); d1 = (cur[1] - cur[0]).normalized()
            L += (cur[0] - prev[0]).length + 90.0 * d0.angle(d1, 0.0)
            prev = cur
        cost.append(L)
    tot = sum(cost)
    raw = [max(10.0, (NFR - 1) * c / tot) for c in cost]
    sc_ = (NFR - 1) / sum(raw)
    # Randstrecken kuerzen (Tor -> erstes Haus, Kontakt -> Totale): feste Bildzahl, die Mitte bleibt wie bei NFR
    RAND0, RANDN = int(ENV('RAND0', '0')), int(ENV('RANDN', '0'))
    if RAND0 or RANDN:
        raw = [r * sc_ for r in raw]; sc_ = 1.0
        print('RAND vorher', round(raw[0]), round(raw[-1]), flush=True)
        if RAND0: raw[0] = float(RAND0)
        if RANDN: raw[-1] = float(RANDN)
        NFR = int(round(1 + sum(raw)))
    fr = 1.0
    STOPS[0]['frame'] = 1
    for k, r in enumerate(raw):
        fr += r * sc_
        STOPS[k + 1]['frame'] = int(round(fr))
    STOPS[-1]['frame'] = NFR
    print('SEGMENTE', [round(c) for c in cost], 'HALTE', [(S['id'], S['frame']) for S in STOPS])

FRAMES = STOPS[-1]['frame']
# Tuerme entfernen, durch die die Kamera fliegen wuerde
camp = [pose_at(f + k / 4)[0] for f in range(1, FRAMES) for k in range(4)]
removed = 0
for objs, x, y, r, hm in TOWERS:
    if any(math.hypot(p.x - x, p.y - y) < r + 18 and p.z < hm + 6 for p in camp):
        for o in objs:
            bpy.data.objects.remove(o)
        removed += 1
print('ENTFERNT', removed)
GLATT_AN = bool(GLATT)
sc.frame_start, sc.frame_end = 1, FRAMES


def set_frame(f):
    pos, tgt, lens, A, B, u = pose_at(f)
    cam.location = pos
    cam.rotation_euler = (tgt - pos).to_track_quat('-Z', 'Y').to_euler()
    cd.lens = lens
    tt = (f - 1) / max(1, FRAMES - 1)
    for objs, p0, d in FLY:
        for o in objs:
            o.location = p0 + d * tt
    bpy.context.view_layer.update()
    return A, B, u

