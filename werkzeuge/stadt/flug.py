# Ganzer Flug: laeuft nach der Stilschicht (render.sh haengt sie an) im Namensraum von city.py.
# Videobild i (1-basiert) zeigt Quellzeit f = 1 + (i - 1) / VM; die Halte liegen auf Videobild (frame - 1) * VM + 1.
#
#   FLUGMODUS=kontrolle   ein Bild je Halt und eines in der Mitte jedes Uebergangs, dazu die Strahlpruefung
#   FLUGMODUS=strahl      nur die Strahlpruefung (Mindestabstand der Kamera zur Geometrie)
#   FLUGMODUS=render      Videobilder VON..BIS, vorhandene werden uebersprungen (fortsetzbar)
#
# Fokus und Blende: je Halt fest (Tor und Totale auf die Projekthaeuser, sonst Bildmitte; Totale mit Blende/3),
# dazwischen weich uebergeblendet (logarithmisch, smoothstep) -> kein Sprung der Unschaerfe.
import re, subprocess as _sp, time as _t
VM = int(os.environ.get('VM', '8'))
NV = (FRAMES - 1) * VM + 1
_FD = os.path.join(HERE, os.environ.get('FLUGDIR', 'flug_b6'))
os.makedirs(_FD, exist_ok=True)
_modus = os.environ.get('FLUGMODUS', 'kontrolle')

# Fokus und Blende je Halt
_HF = []
for S_ in STOPS:
    set_frame(float(S_['frame'])); bpy.context.view_layer.update()
    fd_ = (fokus_haeuser() if S_['id'] in ('intro', 'totale') else None) or fokus_mitte()
    fs_ = FSTOP / (float(os.environ.get('TOTALE_X', '3.0')) if S_['id'] == 'totale' else 1.0)
    _HF.append((fd_, fs_))
print('HALT-FOKUS', [(S_['id'], round(a), round(b, 5)) for S_, (a, b) in zip(STOPS, _HF)], flush=True)


def fokus_blende(f):
    for k in range(len(STOPS) - 1):
        A_, B_ = STOPS[k], STOPS[k + 1]
        if A_['frame'] <= f <= B_['frame']:
            w = smooth((f - A_['frame']) / (B_['frame'] - A_['frame']))
            (fa, sa), (fb, sb) = _HF[k], _HF[k + 1]
            return math.exp((1 - w) * math.log(fa) + w * math.log(fb)), math.exp((1 - w) * math.log(sa) + w * math.log(sb))
    return _HF[-1]


def zeige(i):
    """Kamera, Fokus und Blende fuer Videobild i; gibt die Bildschirm-Ecken der Textflaechen zurueck."""
    f = 1 + (i - 1) / VM
    set_frame(f)
    fd, fs = fokus_blende(f)
    cam.data.dof.use_dof = True; cam.data.dof.focus_distance = fd; cam.data.dof.aperture_fstop = fs
    ecken = {}
    for n_, pts in TEXTFLAECHEN.items():
        cs = [world_to_camera_view(sc, cam, Vector(p_)) for p_ in pts]
        if all(c_.z > 0 for c_ in cs) and any(-0.2 < c_.x < 1.2 and -0.2 < c_.y < 1.2 for c_ in cs):
            ecken[n_] = [[round(c_.x * 1600, 1), round((1 - c_.y) * 900, 1)] for c_ in cs]
    return f, fd, fs, ecken


def strahl():
    dg = bpy.context.evaluated_depsgraph_get()
    dirs = [Vector((x, y, z)).normalized() for x in (-1, 0, 1) for y in (-1, 0, 1) for z in (-1, 0, 1) if (x, y, z) != (0, 0, 0)]
    res = []; im_kegel = []
    KEGEL = [(o.location.x, o.location.y, o.location.z, 0.45, SST['R1'], SST['L']) for o in bpy.data.objects if o.name.startswith('s_strahl')]
    for i in range(1, NV + 1):
        p = pose_at(1 + (i - 1) / VM)[0]
        m, o = 1e9, None
        for dv in dirs:
            q = p
            for _w in range(6):   # Lichtkegel (nur fuer die Kamera sichtbar) zaehlen nicht als Hindernis
                hit, loc, _n, _x, ob, _mm = sc.ray_cast(dg, q, dv, distance=40.0 - (q - p).length)
                if not (hit and ob.name.startswith('s_strahl')):
                    break
                q = loc + dv * 0.05
            if hit and not ob.name.startswith('s_strahl') and (loc - p).length < m:
                m, o = (loc - p).length, ob.name
        res.append((i, m, o))
        for (bx, by, bz, r0, r1, L) in KEGEL:
            if bz <= p.z <= bz + L and math.hypot(p.x - bx, p.y - by) < r0 + (r1 - r0) * (p.z - bz) / L + 1.0:
                im_kegel.append(i)
    res.sort(key=lambda r: r[1])
    print('STRAHL kleinste Abstaende (Videobild, m, Objekt):', [(i, round(m, 1), o) for i, m, o in res[:8]], flush=True)
    json.dump([(i, round(m, 2), o) for i, m, o in res[:50]], open(os.path.join(_FD, 'strahl.json'), 'w'))
    print('KEGEL Kamera in einem Lichtkegel: %d Videobilder %s' % (len(im_kegel), im_kegel[:12]), flush=True)


cy_ = sc.cycles
cy_.samples = 16; cy_.adaptive_threshold = 0.08; cy_.use_adaptive_sampling = True
if os.environ.get('DN_CPU'):
    cy_.denoising_use_gpu = False
sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = 1600, 900, 100
compositor('echt')

fahrt = json.load(open(os.path.join(HERE, 'fahrt_neu.json')))
fahrt.update({'vm': VM, 'nvideo': NV, 'halt_fokus': [[round(a, 1), round(b, 6)] for a, b in _HF]})
json.dump(fahrt, open(os.path.join(_FD, 'fahrt.json'), 'w'))
print('FAHRT Quellbilder %d, Videobilder %d, Halte (Videobild): %s' % (FRAMES, NV, [(S_['id'], (S_['frame'] - 1) * VM + 1) for S_ in STOPS]), flush=True)

if _modus in ('kontrolle', 'strahl'):
    strahl()
if _modus == 'kontrolle':
    kd = os.path.join(HERE, 'flug_b6_kontrolle'); os.makedirs(kd, exist_ok=True)
    liste = []
    for k, S_ in enumerate(STOPS):
        liste.append(('h%02d_%s' % (k, S_['id']), (S_['frame'] - 1) * VM + 1))
        if k + 1 < len(STOPS):
            m_ = (S_['frame'] + STOPS[k + 1]['frame']) / 2
            liste.append(('u%02d_%s' % (k, STOPS[k + 1]['id']), int(round((m_ - 1) * VM + 1))))
    liste += [('x_%05d' % int(v), int(v)) for v in os.environ.get('KEXTRA', '').split(',') if v]
    for name, i in liste:
        p = os.path.join(kd, name + '.png')
        if os.path.exists(p):
            continue
        f, fd, fs, _e = zeige(i)
        sc.render.filepath = p; t0 = time.time(); bpy.ops.render.render(write_still=True)
        print('KONTROLLE %s Videobild %d %.1fs fokus %.0f blende %.5f' % (name, i, time.time() - t0, fd, fs), flush=True)

if _modus == 'render':
    a_, b_ = int(os.environ['VON']), min(int(os.environ['BIS']), NV)
    ecken_alle = {}
    ts = []
    for i in range(a_, b_ + 1):
        p = os.path.join(_FD, 'f_%05d.png' % i)
        f, fd, fs, ecken = zeige(i)
        ecken_alle[i] = ecken
        if os.path.exists(p) and os.path.getsize(p) > 0:
            continue
        b = _sp.run(['pmset', '-g', 'batt'], capture_output=True, text=True).stdout
        pr = int(re.search(r'(\d+)%', b).group(1)) if re.search(r'(\d+)%', b) else 0
        if 'AC Power' not in b and pr < 50:
            print('HALT Akku %d%% ohne Netzteil vor Videobild %d' % (pr, i), flush=True)
            break
        tmp = os.path.join(_FD, 'tmp_%05d.png' % i)
        sc.render.filepath = tmp; t0 = time.time(); bpy.ops.render.render(write_still=True)
        os.replace(tmp, p)
        ts.append(time.time() - t0)
        print('BILD %d %.1fs fokus %.0f' % (i, ts[-1], fd), flush=True)
    json.dump(ecken_alle, open(os.path.join(_FD, 'ecken_%05d_%05d.json' % (a_, b_)), 'w'), separators=(',', ':'))
    print('ABSCHNITT %d-%d: %d Bilder, %.0fs, Mittel %.2fs' % (a_, b_, len(ts), sum(ts), sum(ts) / max(1, len(ts))), flush=True)
