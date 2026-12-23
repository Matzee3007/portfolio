
# ------------------------------------------------------------------ Materialien
WARM = (1.0, 0.62, 0.32)
CYAN = (0.20, 0.84, 1.0)
GLOW = ENV('GLOW', '0.3')        # Staerke der Innenbeleuchtung


def nvec(b, x, y, z=0.0):
    c = b.n('ShaderNodeCombineXYZ')
    b.set(c.inputs[0], x); b.set(c.inputs[1], y); b.set(c.inputs[2], z)
    return c.outputs[0]


def facade(name, tint, metal=0.2, rough=0.035, panel=1.5, floor=3.9, mull=0.045, spand=0.2, lit=0.45,
           frame=(0.55, 0.58, 0.62), frame_rough=0.3, frame_metal=1.0, spec=1.0, glow=1.0):
    """Vorhangfassade: Glas spiegelt (Fresnel), dahinter Bueros mit Deckenlicht.
    Beleuchtung in zusammenhaengenden Bereichen ueber mehrere Etagen, Farbtemperatur 2900-5300 K."""
    b = NB(name)
    u, v, _ = b.uv()
    pr = b.objrand()
    rnd = b.math('MULTIPLY', pr, 173.0)
    # B2: Raster je Gebaeude streuen (Scheibenbreite, Geschosshoehe, Bruestung, Pfosten), damit es nicht nach Baukasten aussieht
    def _st(k, lo, hi):
        return b.math('ADD', lo, b.math('MULTIPLY', b.math('FRACT', b.math('MULTIPLY', pr, k)), hi - lo))
    panel_s = b.math('MULTIPLY', panel, _st(3.7, 0.6, 1.7))
    floor_s = b.math('MULTIPLY', floor, _st(5.3, 0.82, 1.18))
    spand_s = b.math('MINIMUM', b.math('MULTIPLY', spand, _st(9.1, 0.4, 2.6)), 0.55)
    mull_s = b.math('MULTIPLY', mull, _st(11.3, 0.5, 2.4))
    fu = b.math('FRACT', b.math('DIVIDE', u, panel_s))
    fv = b.math('FRACT', b.math('DIVIDE', v, floor_s))
    fr = b.math('MAXIMUM', b.math('LESS_THAN', fu, mull_s), b.math('LESS_THAN', fv, spand_s))
    cx = b.math('FLOOR', b.math('DIVIDE', u, panel_s))
    cy = b.math('FLOOR', b.math('DIVIDE', v, floor_s))
    # Belegung: weiches Rauschen ueber (Breite, Etage) -> Bereiche, die sich ueber 2-4 Etagen ziehen
    zn = b.n('ShaderNodeTexNoise', noise_dimensions='3D', Scale=1.0, Detail=1.0, Roughness=0.4)
    # Rest 3: Bereiche schmaler und je Etage unabhaengiger, keine ganzen Leuchtetagen mehr,
    # einzelne Fenster in hellen Bereichen dunkel -> weniger waagerechte Baender
    bay = b.math('FLOOR', b.math('DIVIDE', u, b.math('MULTIPLY', panel_s, 3.0)))
    b.L(nvec(b, b.math('MULTIPLY', bay, 0.85), b.math('MULTIPLY', cy, 0.42), rnd), zn.inputs['Vector'])
    fl = b.wnoise(cy, rnd, 3.0).outputs['Value']
    zone = b.math('GREATER_THAN', zn.outputs['Fac'], 0.665 - 0.12 * lit)
    litm = b.math('MULTIPLY', zone, b.math('GREATER_THAN', fl, 0.2))
    wd = b.wnoise(cx, cy, b.math('ADD', rnd, 13.0)).outputs['Value']
    litm = b.math('MULTIPLY', litm, b.math('GREATER_THAN', wd, 0.3))
    litm = b.math('MULTIPLY', litm, b.math('ADD', 0.35, b.math('MULTIPLY', b.wnoise(b.math('FLOOR', b.math('DIVIDE', u, b.math('MULTIPLY', panel_s, 2.0))), cy, rnd).outputs['Value'], 0.65)))
    lobby = b.math('MULTIPLY', b.math('LESS_THAN', v, b.math('MULTIPLY', floor_s, 1.4)), 0.7)
    litm = b.math('MAXIMUM', litm, lobby)
    # Farbtemperatur je Bereich
    wt = b.wnoise(b.math('FLOOR', b.math('DIVIDE', u, 17.0)), b.math('FLOOR', b.math('DIVIDE', cy, 3.0)), rnd).outputs['Value']
    bb = b.n('ShaderNodeBlackbody')
    b.set(bb.inputs['Temperature'], b.math('ADD', 3300.0, b.math('MULTIPLY', b.math('POWER', wt, 1.3), 2900.0)))
    # Raumtiefe: heller zur Decke, Deckenleuchten-Streifen, dunkle Stuetzen/Moebel
    g = b.math('DIVIDE', b.math('SUBTRACT', fv, spand_s), b.math('SUBTRACT', 1.0, spand_s), clamp=True)
    base = b.math('ADD', 0.18, b.math('MULTIPLY', b.math('POWER', g, 2.5), 0.55))
    strip = b.math('MULTIPLY', b.math('GREATER_THAN', g, 0.86),
                   b.math('LESS_THAN', b.math('ABSOLUTE', b.math('SUBTRACT', b.math('FRACT', b.math('DIVIDE', u, 1.35)), 0.5)), 0.32))
    inner = b.math('ADD', base, b.math('MULTIPLY', strip, 1.4))
    dk = b.wnoise(cx, cy, b.math('ADD', rnd, 5.0)).outputs['Value']
    inner = b.math('MULTIPLY', inner, b.math('ADD', 0.35, b.math('MULTIPLY', b.math('GREATER_THAN', dk, 0.14), 0.65)))
    lw = b.n('ShaderNodeLayerWeight', Blend=0.35)
    trans = b.math('SUBTRACT', 1.0, lw.outputs['Fresnel'], clamp=True)
    # Rest 3: mit der Entfernung dunkler (300 m ~0.9, 1 km ~0.55, 2 km ~0.3)
    cdat = b.n('ShaderNodeCameraData')
    fade = b.math('DIVIDE', 1.0, b.math('ADD', 1.0, b.math('POWER', b.math('DIVIDE', cdat.outputs['View Distance'], 1100.0), 1.5)))
    es = b.math('MULTIPLY', b.math('MULTIPLY', litm, b.math('SUBTRACT', 1.0, fr)),
                b.math('MULTIPLY', b.math('MULTIPLY', b.math('MULTIPLY', inner, trans), fade), 0.4 * glow * GLOW))
    # Glas mit leicht verkippten Scheiben (Spiegelungen versetzen sich von Scheibe zu Scheibe)
    pw = b.wnoise(cx, cy, b.math('ADD', rnd, 11.0))
    sepc = b.n('ShaderNodeSeparateColor'); b.L(pw.outputs['Color'], sepc.inputs[0])
    tilt = b.math('ADD', b.math('MULTIPLY', b.math('SUBTRACT', sepc.outputs[0], 0.5), b.math('MULTIPLY', fu, panel_s)),
                  b.math('MULTIPLY', b.math('SUBTRACT', sepc.outputs[1], 0.5), b.math('MULTIPLY', fv, floor_s)))
    bump = b.n('ShaderNodeBump', Strength=1.0, Distance=0.05)
    b.L(tilt, bump.inputs['Height'])
    rgh = b.math('ADD', rough, b.math('MULTIPLY', sepc.outputs[2], 0.025))
    glass = b.bsdf(**{'Base Color': tint, 'Metallic': metal, 'Roughness': rgh, 'Specular IOR Level': spec * 0.5, 'IOR': 1.52})
    b.L(bump.outputs[0], glass.inputs['Normal'])
    # Bruestung etwas dunkler als die Pfosten
    spd = b.math('MULTIPLY', b.math('LESS_THAN', fv, spand_s), b.math('GREATER_THAN', fu, mull_s))
    fcol = b.n('ShaderNodeMix', data_type='RGBA')
    b.set(fcol.inputs['Factor'], spd)
    b.set(fcol.inputs['A'], frame); b.set(fcol.inputs['B'], tuple(c * 0.55 for c in frame))
    fb = b.bsdf(**{'Metallic': frame_metal, 'Roughness': frame_rough})
    b.L(fcol.outputs['Result'], fb.inputs['Base Color'])
    s = b.mix(fr, glass.outputs[0], fb.outputs[0])
    e = b.n('ShaderNodeEmission')
    b.L(bb.outputs[0], e.inputs['Color']); b.set(e.inputs['Strength'], es)
    return b.done(b.add(s, e.outputs[0]))


def plain(name, col, rough=0.5, metal=0.0, **kw):
    b = NB(name)
    d = {'Base Color': col, 'Roughness': rough, 'Metallic': metal}
    d.update(kw)
    return b.done(b.bsdf(**d).outputs[0])


def emissive(name, col, strength, front_only=False):
    b = NB(name)
    e = b.emit(col, strength).outputs[0]
    if front_only:
        g = b.n('ShaderNodeNewGeometry')
        e = b.mix(g.outputs['Backfacing'], e, b.n('ShaderNodeBsdfTransparent').outputs[0])
    return b.done(e)


M = {}
# Look 2: Glas neutral (grau, leicht gruen, bronze), Pfosten und Riegel deutlich sichtbar, keine Petrol-/Cyan-Familie mehr
M['g_blau'] = facade('g_blau', (0.035, 0.042, 0.048), metal=0.2, mull=0.06, spand=0.14, frame=(0.16, 0.165, 0.17), frame_metal=0.4, frame_rough=0.45)
M['g_petrol'] = facade('g_petrol', (0.03, 0.045, 0.04), metal=0.2, lit=0.5, mull=0.06, frame=(0.55, 0.56, 0.57), frame_metal=0.6)
M['g_spiegel'] = facade('g_spiegel', (0.12, 0.13, 0.135), metal=0.6, rough=0.03, lit=0.3, mull=0.05, frame=(0.5, 0.51, 0.52), glow=0.8)
M['g_graphit'] = facade('g_graphit', (0.025, 0.026, 0.028), metal=0.3, lit=0.5, mull=0.07, spand=0.18, frame=(0.08, 0.08, 0.085), frame_metal=0.3)
M['g_lamellen'] = facade('g_lamellen', (0.04, 0.042, 0.04), metal=0.2, mull=0.2, panel=1.2, frame=(0.62, 0.6, 0.55),
                         frame_rough=0.55, frame_metal=0.0)
M['g_bands'] = facade('g_bands', (0.035, 0.035, 0.035), metal=0.2, spand=0.42, frame=(0.58, 0.57, 0.54), frame_metal=0.0, frame_rough=0.8, lit=0.55)
M['g_stein'] = facade('g_stein', (0.03, 0.032, 0.034), metal=0.15, mull=0.32, spand=0.36, panel=2.2, frame=(0.6, 0.56, 0.48),
                      frame_rough=0.8, frame_metal=0.0, lit=0.5)
M['g_bronze'] = facade('g_bronze', (0.06, 0.045, 0.03), metal=0.5, rough=0.05, mull=0.07, frame=(0.2, 0.15, 0.1), frame_metal=0.8)
for alt, neu in (('g_steel', 'g_blau'), ('g_silver', 'g_spiegel'), ('g_dark', 'g_graphit'), ('g_fins', 'g_lamellen')):
    M[alt] = M[neu]
TOWER_MATS = ['g_blau', 'g_blau', 'g_blau', 'g_petrol', 'g_petrol', 'g_spiegel', 'g_spiegel', 'g_graphit', 'g_lamellen',
              'g_bands', 'g_stein']
M['roof'] = plain('roof', (0.16, 0.17, 0.18), 0.7)
M['technik'] = plain('technik', (0.32, 0.33, 0.34), 0.5, 0.3)
b = NB('lamelle')
u, v, _ = b.uv()
h = b.math('ABSOLUTE', b.math('SUBTRACT', b.math('FRACT', b.math('DIVIDE', u, 1.2)), 0.5))
bump = b.n('ShaderNodeBump', Strength=0.9, Distance=0.4)
b.L(h, bump.inputs['Height'])
g = b.bsdf(**{'Base Color': (0.72, 0.74, 0.76), 'Roughness': 0.3, 'Metallic': 0.6})
b.L(bump.outputs[0], g.inputs['Normal'])
M['lamelle'] = b.done(g.outputs[0])
M['frame'] = plain('frame', (0.62, 0.65, 0.68), 0.3, 1.0)
M['white'] = plain('white', (0.6, 0.62, 0.64), 0.32, 0.0)
# Look 2: keine Leuchtbaender. Was frueher cyan leuchtete, ist jetzt Metall (Kanten, Fugen, Ringe).
M['cyan'] = plain('cyan', (0.3, 0.31, 0.32), 0.35, 1.0)
M['cyan_soft'] = plain('cyan_soft', (0.2, 0.205, 0.21), 0.4, 1.0)
M['warm'] = emissive('warm', WARM, 0.8)       # Laternen am Tag: aus, nur der Lampenkopf
M['flood'] = emissive('flood', (1.0, 0.92, 0.8), 0.6)
M['red'] = emissive('red', (1.0, 0.12, 0.08), 12.0)
M['weiss_licht'] = emissive('weiss_licht', (1.0, 0.95, 0.88), 10.0)

# Holo-Tafel: dunkle, halbdurchsichtige Flaeche mit feinem Rand, damit die Schrift lesbar bleibt
b = NB('holo')
u, v, _ = b.uv()
edge = b.math('MAXIMUM', b.math('ABSOLUTE', b.math('SUBTRACT', u, 0.5)), b.math('ABSOLUTE', b.math('SUBTRACT', v, 0.5)))
rim = b.math('GREATER_THAN', edge, 0.492)
grad = b.math('ADD', 0.6, b.math('MULTIPLY', v, 0.4))
em = b.emit((0.85, 0.9, 0.92), b.math('ADD', b.math('MULTIPLY', rim, 1.1), b.math('MULTIPLY', grad, 0.04)))   # Look 2: ruhiger, weisser Rand
# Rest 6: fast deckend und matter, damit die Stadt nicht durch die Tafel scheint
fill = b.bsdf(**{'Base Color': (0.012, 0.016, 0.02), 'Roughness': 0.45, 'Metallic': 0.0, 'Specular IOR Level': 0.25})
tr = b.n('ShaderNodeBsdfTransparent')
body = b.mix(rim, b.mix(1.0, tr.outputs[0], b.add(fill.outputs[0], em.outputs[0])), em.outputs[0])
gb = b.n('ShaderNodeNewGeometry')
M['holo'] = b.done(b.mix(gb.outputs['Backfacing'], body, b.n('ShaderNodeBsdfTransparent').outputs[0]))
M['holo_text'] = emissive('holo_text', (0.95, 0.96, 0.97), 3.0, True)
M['holo_bar'] = emissive('holo_bar', (0.75, 0.8, 0.82), 1.6, True)

# Boden: Strassenraster mit Fahrbahn, Markierung, Zebrastreifen, Gehweg und Platzbelag
STREET_X0, STREET_PX = 32.0, 64.0   # Strassenmitten x = 32 + k*64
STREET_Y0, STREET_PY = 5.0, 70.0    # Strassenmitten y = 5 + k*70
ROAD_HW, WALK_W = 7.0, 3.6


def dist_line(b, c, c0, P):
    m = b.math('FLOORED_MODULO', b.math('ADD', b.math('SUBTRACT', c, c0), P / 2), P)
    return b.math('ABSOLUTE', b.math('SUBTRACT', m, P / 2))


b = NB('ground')
geo = b.n('ShaderNodeNewGeometry')
sp = b.n('ShaderNodeSeparateXYZ'); b.L(geo.outputs['Position'], sp.inputs[0])
X, Y = sp.outputs[0], sp.outputs[1]
dX = dist_line(b, X, STREET_X0, STREET_PX)
dY = dist_line(b, Y, STREET_Y0, STREET_PY)
rX = b.math('LESS_THAN', dX, ROAD_HW)
rY = b.math('LESS_THAN', dY, ROAD_HW)
road = b.math('MAXIMUM', rX, rY)
walk = b.math('MULTIPLY', b.math('SUBTRACT', 1.0, road),
              b.math('MAXIMUM', b.math('LESS_THAN', dX, ROAD_HW + WALK_W), b.math('LESS_THAN', dY, ROAD_HW + WALK_W)))
curb = b.math('MULTIPLY', walk, b.math('MAXIMUM',
              b.math('LESS_THAN', b.math('ABSOLUTE', b.math('SUBTRACT', dX, ROAD_HW + 0.2)), 0.2),
              b.math('LESS_THAN', b.math('ABSOLUTE', b.math('SUBTRACT', dY, ROAD_HW + 0.2)), 0.2)))
# Mittellinie gestrichelt (nicht in Kreuzungen), Zebrastreifen vor den Kreuzungen
cxl = b.math('MULTIPLY', b.math('MULTIPLY', b.math('LESS_THAN', dX, 0.12), b.math('GREATER_THAN', dY, ROAD_HW + WALK_W + 4)),
             b.math('LESS_THAN', b.math('FRACT', b.math('DIVIDE', Y, 9.0)), 0.5))
cyl_ = b.math('MULTIPLY', b.math('MULTIPLY', b.math('LESS_THAN', dY, 0.12), b.math('GREATER_THAN', dX, ROAD_HW + WALK_W + 4)),
              b.math('LESS_THAN', b.math('FRACT', b.math('DIVIDE', X, 9.0)), 0.5))
zx = b.math('MULTIPLY', b.math('MULTIPLY', rX, b.math('MULTIPLY', b.math('GREATER_THAN', dY, ROAD_HW + 1.0), b.math('LESS_THAN', dY, ROAD_HW + 4.0))),
            b.math('LESS_THAN', b.math('FRACT', b.math('DIVIDE', X, 1.1)), 0.5))
zy = b.math('MULTIPLY', b.math('MULTIPLY', rY, b.math('MULTIPLY', b.math('GREATER_THAN', dX, ROAD_HW + 1.0), b.math('LESS_THAN', dX, ROAD_HW + 4.0))),
            b.math('LESS_THAN', b.math('FRACT', b.math('DIVIDE', Y, 1.1)), 0.5))
mark = b.math('MINIMUM', b.math('ADD', b.math('ADD', cxl, cyl_), b.math('ADD', zx, zy)), 1.0)
nz = b.n('ShaderNodeTexNoise', Scale=0.08, Detail=4.0)
b.L(geo.outputs['Position'], nz.inputs['Vector'])
nzf = b.n('ShaderNodeTexNoise', Scale=1.3, Detail=2.0)
b.L(geo.outputs['Position'], nzf.inputs['Vector'])
# Platzbelag: grosse Platten
tile = b.math('MAXIMUM', b.math('LESS_THAN', b.math('FRACT', b.math('DIVIDE', X, 2.4)), 0.04),
              b.math('LESS_THAN', b.math('FRACT', b.math('DIVIDE', Y, 2.4)), 0.04))
asph = b.math('ADD', 0.025, b.math('MULTIPLY', nz.outputs['Fac'], 0.02))
pav = b.math('SUBTRACT', b.math('ADD', 0.085, b.math('MULTIPLY', nzf.outputs['Fac'], 0.04)), b.math('MULTIPLY', tile, 0.035))
wk = b.math('ADD', 0.12, b.math('MULTIPLY', nz.outputs['Fac'], 0.03))
val = b.math('ADD', b.math('MULTIPLY', road, asph), b.math('MULTIPLY', b.math('SUBTRACT', 1.0, road), b.math('ADD',
              b.math('MULTIPLY', walk, wk), b.math('MULTIPLY', b.math('SUBTRACT', 1.0, walk), pav))))
val = b.math('ADD', b.math('MULTIPLY', val, b.math('SUBTRACT', 1.0, mark)), b.math('MULTIPLY', mark, 0.32))
val = b.math('ADD', val, b.math('MULTIPLY', curb, 0.18))
colr = b.n('ShaderNodeCombineColor')
b.set(colr.inputs[0], b.math('MULTIPLY', val, 0.97)); b.set(colr.inputs[1], val); b.set(colr.inputs[2], b.math('MULTIPLY', val, 1.04))
rg = b.math('ADD', b.math('MULTIPLY', road, b.math('SUBTRACT', 0.42, b.math('MULTIPLY', nz.outputs['Fac'], 0.15))),
            b.math('MULTIPLY', b.math('SUBTRACT', 1.0, road), 0.55))
g = b.bsdf()
b.L(colr.outputs[0], g.inputs['Base Color']); b.L(rg, g.inputs['Roughness'])
M['ground'] = b.done(g.outputs[0])

b = NB('stone')
geo = b.n('ShaderNodeNewGeometry')
sp = b.n('ShaderNodeSeparateXYZ'); b.L(geo.outputs['Position'], sp.inputs[0])
tile = b.math('MAXIMUM', b.math('LESS_THAN', b.math('FRACT', b.math('DIVIDE', sp.outputs[0], 3.0)), 0.025),
              b.math('LESS_THAN', b.math('FRACT', b.math('DIVIDE', sp.outputs[1], 1.5)), 0.05))
nz = b.n('ShaderNodeTexNoise', Scale=0.6, Detail=2.0)
b.L(geo.outputs['Position'], nz.inputs['Vector'])
ramp = b.n('ShaderNodeValToRGB')
ramp.color_ramp.elements[0].color = (0.15, 0.15, 0.145, 1)
ramp.color_ramp.elements[1].color = (0.22, 0.215, 0.205, 1)
b.L(nz.outputs['Fac'], ramp.inputs[0])
g = b.bsdf(Roughness=0.4)
b.L(ramp.outputs[0], g.inputs['Base Color'])
g2 = b.bsdf(**{'Base Color': (0.12, 0.12, 0.12), 'Roughness': 0.6})
M['stone'] = b.done(b.mix(tile, g.outputs[0], g2.outputs[0]))

b = NB('grass')
geo = b.n('ShaderNodeNewGeometry')
nz = b.n('ShaderNodeTexNoise', Scale=0.04, Detail=6.0)
b.L(geo.outputs['Position'], nz.inputs['Vector'])
nz2 = b.n('ShaderNodeTexNoise', Scale=0.6, Detail=3.0)
b.L(geo.outputs['Position'], nz2.inputs['Vector'])
# Rest 1: heller, mit Maehstreifen und Flecken (trockener / satter Rasen)
ramp = b.n('ShaderNodeValToRGB')
ramp.color_ramp.elements[0].color = (0.07, 0.12, 0.035, 1)
ramp.color_ramp.elements[1].color = (0.2, 0.26, 0.08, 1)
ramp.color_ramp.elements.new(0.45).color = (0.11, 0.19, 0.05, 1)
ramp.color_ramp.elements.new(0.7).color = (0.19, 0.21, 0.09, 1)
mm = b.n('ShaderNodeMix', data_type='FLOAT')
b.set(mm.inputs['Factor'], 0.3); b.L(nz.outputs['Fac'], mm.inputs['A']); b.L(nz2.outputs['Fac'], mm.inputs['B'])
spg = b.n('ShaderNodeSeparateXYZ'); b.L(geo.outputs['Position'], spg.inputs[0])
mow = b.math('MULTIPLY', b.math('LESS_THAN', b.math('FRACT', b.math('DIVIDE', b.math('ADD', spg.outputs[0], b.math('MULTIPLY', spg.outputs[1], 0.35)), 7.0)), 0.5), 0.07)
b.L(b.math('ADD', mm.outputs['Result'], mow), ramp.inputs[0])
g = b.bsdf(Roughness=0.85)
b.L(ramp.outputs[0], g.inputs['Base Color'])
M['grass'] = b.done(g.outputs[0])

M['kies'] = plain('kies', (0.32, 0.3, 0.27), 0.75)
M['hecke'] = plain('hecke', (0.035, 0.075, 0.025), 0.8)
b = NB('blumen')   # Beete: bunte Tupfen auf Laub
geo = b.n('ShaderNodeNewGeometry')
vo = b.n('ShaderNodeTexVoronoi', Scale=2.2)
b.L(geo.outputs['Position'], vo.inputs['Vector'])
sepv = b.n('ShaderNodeSeparateColor'); b.L(vo.outputs['Color'], sepv.inputs[0])
ramp = b.n('ShaderNodeValToRGB')
ramp.color_ramp.interpolation = 'CONSTANT'
fc = [(0.6, 0.04, 0.06), (0.75, 0.5, 0.05), (0.05, 0.1, 0.03), (0.5, 0.12, 0.35), (0.8, 0.78, 0.72), (0.06, 0.12, 0.03), (0.7, 0.2, 0.04)]
ramp.color_ramp.elements[0].color = fc[0] + (1,)
ramp.color_ramp.elements[1].position = 1 / len(fc)
ramp.color_ramp.elements[1].color = fc[1] + (1,)
for k, c_ in enumerate(fc[2:], 2):
    ramp.color_ramp.elements.new(k / len(fc)).color = c_ + (1,)
b.L(sepv.outputs[0], ramp.inputs[0])
g = b.bsdf(Roughness=0.7)
b.L(ramp.outputs[0], g.inputs['Base Color'])
M['blumen'] = b.done(g.outputs[0])
M['ufer_licht'] = emissive('ufer_licht', WARM, 0.3)

# Rest 2: Land und ferne Stadt bis in den Dunst
b = NB('vorstadt')
geo = b.n('ShaderNodeNewGeometry')
sp = b.n('ShaderNodeSeparateXYZ'); b.L(geo.outputs['Position'], sp.inputs[0])
spn = b.n('ShaderNodeSeparateXYZ'); b.L(geo.outputs['Normal'], spn.inputs[0])
roof_ = b.math('GREATER_THAN', spn.outputs[2], 0.5)
cell = b.wnoise(b.math('FLOOR', b.math('DIVIDE', b.math('ADD', sp.outputs[0], sp.outputs[1]), 4.0)), b.math('FLOOR', b.math('DIVIDE', sp.outputs[2], 3.2)), 2.0)
win = b.math('MULTIPLY', b.math('GREATER_THAN', cell.outputs['Value'], 0.93), b.math('SUBTRACT', 1.0, roof_))
cdat = b.n('ShaderNodeCameraData')
fade = b.math('DIVIDE', 1.0, b.math('ADD', 1.0, b.math('DIVIDE', cdat.outputs['View Distance'], 1500.0)))
colv = b.n('ShaderNodeMix', data_type='RGBA'); b.set(colv.inputs['Factor'], roof_)
b.set(colv.inputs['A'], (0.06, 0.063, 0.068)); b.set(colv.inputs['B'], (0.035, 0.037, 0.04))
g = b.bsdf(Roughness=0.75)
b.L(colv.outputs['Result'], g.inputs['Base Color'])
e = b.emit(WARM, b.math('MULTIPLY', win, b.math('MULTIPLY', fade, 0.12)))
M['vorstadt'] = b.done(b.add(g.outputs[0], e.outputs[0]))
b = NB('land')
geo = b.n('ShaderNodeNewGeometry')
nz = b.n('ShaderNodeTexNoise', Scale=0.004, Detail=5.0)
b.L(geo.outputs['Position'], nz.inputs['Vector'])
ramp = b.n('ShaderNodeValToRGB')
ramp.color_ramp.elements[0].color = (0.03, 0.05, 0.025, 1)
ramp.color_ramp.elements[1].color = (0.1, 0.11, 0.06, 1)
b.L(nz.outputs['Fac'], ramp.inputs[0])
g = b.bsdf(Roughness=0.9)
b.L(ramp.outputs[0], g.inputs['Base Color'])
M['land'] = b.done(g.outputs[0])

b = NB('water')
geo = b.n('ShaderNodeNewGeometry')
mp = b.n('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (1.0, 2.2, 1.0)
b.L(geo.outputs['Position'], mp.inputs['Vector'])
nz = b.n('ShaderNodeTexNoise', Scale=0.5, Detail=6.0, Roughness=0.55)
b.L(mp.outputs[0], nz.inputs['Vector'])
bump = b.n('ShaderNodeBump', Strength=0.08, Distance=0.05)
b.L(nz.outputs['Fac'], bump.inputs['Height'])
g = b.bsdf(**{'Base Color': (0.006, 0.02, 0.026), 'Roughness': 0.01, 'Metallic': 0.0, 'IOR': 1.33})
b.L(bump.outputs[0], g.inputs['Normal'])
M['water'] = b.done(g.outputs[0])

# Wasserstrahlen: durchscheinend, leicht leuchtend, mit Strähnen
b = NB('spray')
tc = b.n('ShaderNodeTexCoord')
mp = b.n('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (1.0, 1.0, 1.0)
b.L(tc.outputs['Object'], mp.inputs['Vector'])
nz = b.n('ShaderNodeTexNoise', Scale=1.4, Detail=4.0, Roughness=0.65)
b.L(mp.outputs[0], nz.inputs['Vector'])
streak = b.math('MULTIPLY', b.math('SUBTRACT', nz.outputs['Fac'], 0.38), 2.6, clamp=True)
g = b.bsdf(**{'Base Color': (0.85, 0.92, 1.0), 'Roughness': 0.12, 'Transmission Weight': 1.0, 'IOR': 1.33})
e = b.emit((0.92, 0.96, 1.0), b.math('MULTIPLY', streak, 0.45))
tr = b.n('ShaderNodeBsdfTransparent')
alpha = b.math('MULTIPLY', streak, 0.85, clamp=True)
M['spray'] = b.done(b.mix(alpha, tr.outputs[0], b.add(g.outputs[0], e.outputs[0])))
b = NB('nebel')
e = b.emit((0.9, 0.95, 1.0), 0.5)
M['nebel'] = b.done(b.mix(0.07, b.n('ShaderNodeBsdfTransparent').outputs[0], e.outputs[0]))
b = NB('tropfen')
g = b.bsdf(**{'Base Color': (0.9, 0.95, 1.0), 'Roughness': 0.05, 'Transmission Weight': 1.0, 'IOR': 1.33})
e = b.emit((0.95, 0.97, 1.0), 0.9)
M['tropfen'] = b.done(b.mix(0.35, g.outputs[0], e.outputs[0]))
b = NB('gischt')
vol = b.n('ShaderNodeVolumePrincipled', Density=0.05, Color=(0.95, 0.97, 1.0), Anisotropy=0.4)
M['gischt'] = b.done(vol=vol.outputs[0])

# Laub: Blattkarten mit Durchscheinen, Farbe je Baum und je Ort leicht verschieden
b = NB('crown')
r = b.objrand()
tc = b.n('ShaderNodeTexCoord')
nz = b.n('ShaderNodeTexNoise', Scale=0.9, Detail=2.0)
b.L(tc.outputs['Object'], nz.inputs['Vector'])
mm = b.n('ShaderNodeMix', data_type='FLOAT')
b.set(mm.inputs['Factor'], 0.45); b.L(r, mm.inputs['A']); b.L(nz.outputs['Fac'], mm.inputs['B'])
ramp = b.n('ShaderNodeValToRGB')
ramp.color_ramp.elements[0].color = (0.025, 0.06, 0.02, 1)
ramp.color_ramp.elements[1].color = (0.11, 0.15, 0.035, 1)
ramp.color_ramp.elements.new(0.75).color = (0.07, 0.12, 0.03, 1)
b.L(mm.outputs['Result'], ramp.inputs[0])
g = b.bsdf(Roughness=0.55)
b.L(ramp.outputs[0], g.inputs['Base Color'])
tl = b.n('ShaderNodeBsdfTranslucent', Color=(0.32, 0.4, 0.07))
M['crown'] = b.done(b.mix(0.28, g.outputs[0], tl.outputs[0]))
M['crown_core'] = plain('crown_core', (0.02, 0.04, 0.015), 0.8)
M['trunk'] = plain('trunk', (0.08, 0.065, 0.055), 0.8)

# Chip-Streifen (Quiz-Poker) und Anzeigeband (Tages-Dashboard)
b = NB('chip')
u, v, _ = b.uv()
edge = b.math('MAXIMUM', b.math('LESS_THAN', v, 0.9), b.math('GREATER_THAN', v, 4.1))
m = b.math('MULTIPLY', edge, b.math('LESS_THAN', b.math('FRACT', b.math('DIVIDE', u, 6.0)), 0.4))
g1 = b.bsdf(**{'Base Color': (0.05, 0.13, 0.15), 'Metallic': 0.7, 'Roughness': 0.05})
g2 = b.bsdf(**{'Base Color': (0.8, 0.79, 0.76), 'Roughness': 0.3})
M['chip'] = b.done(b.mix(m, g1.outputs[0], g2.outputs[0]))

b = NB('ticker')
u, v, _ = b.uv()
w = b.wnoise(b.math('FLOOR', b.math('DIVIDE', u, 0.8)), 1.0, 3.0)
gap = b.math('GREATER_THAN', b.math('FRACT', b.math('DIVIDE', u, 0.8)), 0.2)
# Rest 5: dezenter, dunkles Glas mit einzelnen leuchtenden Segmenten statt durchgehendem Leuchtband
st = b.math('MULTIPLY', gap, b.math('ADD', 0.1, b.math('MULTIPLY', b.math('GREATER_THAN', w.outputs['Value'], 0.55), 1.6)))
tg = b.bsdf(**{'Base Color': (0.015, 0.016, 0.018), 'Roughness': 0.15, 'Metallic': 0.3})
M['ticker'] = b.done(b.add(tg.outputs[0], b.emit((1.0, 0.78, 0.45), st).outputs[0]))   # Laufschrift-Anzeige in Bernstein

b = NB('table')   # Tabellenwand: Zeilen mit Balken
u, v, _ = b.uv()
row = b.math('FLOOR', b.math('MULTIPLY', v, 11.0))
fv = b.math('FRACT', b.math('MULTIPLY', v, 11.0))
w = b.wnoise(row, 1.0, 5.0)
barlen = b.math('ADD', 0.35, b.math('MULTIPLY', w.outputs['Value'], 0.6))
inbar = b.math('MULTIPLY', b.math('LESS_THAN', u, barlen), b.math('MULTIPLY', b.math('GREATER_THAN', fv, 0.25), b.math('LESS_THAN', fv, 0.8)))
top = b.math('GREATER_THAN', row, 9.5)
e1 = b.emit((0.9, 0.93, 0.95), b.math('MULTIPLY', inbar, 2.6))
e2 = b.emit((0.95, 0.75, 0.3), b.math('MULTIPLY', inbar, 3.2))
base = b.bsdf(**{'Base Color': (0.02, 0.04, 0.05), 'Roughness': 0.1, 'Metallic': 0.6})
M['table'] = b.done(b.add(base.outputs[0], b.mix(top, e1.outputs[0], e2.outputs[0])))

b = NB('pitch')
tc = b.n('ShaderNodeTexCoord')
sp = b.n('ShaderNodeSeparateXYZ'); b.L(tc.outputs['Object'], sp.inputs[0])
stripe = b.math('LESS_THAN', b.math('FRACT', b.math('DIVIDE', sp.outputs[1], 9.0)), 0.5)
g1 = b.bsdf(**{'Base Color': (0.05, 0.17, 0.045), 'Roughness': 0.7})
g2 = b.bsdf(**{'Base Color': (0.08, 0.23, 0.06), 'Roughness': 0.7})
M['pitch'] = b.done(b.mix(stripe, g1.outputs[0], g2.outputs[0]))

TILE_COLS = [(0.85, 0.3, 0.2), (0.2, 0.45, 0.8), (0.95, 0.75, 0.25), (0.9, 0.92, 0.94), (0.3, 0.65, 0.4), (0.55, 0.3, 0.6), (0.9, 0.5, 0.25), (0.3, 0.55, 0.75)]
TILES = [emissive('tile%d' % i, c, 3.0) for i, c in enumerate(TILE_COLS)]   # Bildschirm-Kacheln, am Tag heller

# Autos, Menschen, Fluggeraete
b = NB('lack')
r = b.objrand()
ramp = b.n('ShaderNodeValToRGB')
ramp.color_ramp.interpolation = 'CONSTANT'
cols = [(0.8, 0.8, 0.8), (0.02, 0.02, 0.025), (0.9, 0.62, 0.02), (0.35, 0.37, 0.4), (0.6, 0.62, 0.64), (0.9, 0.62, 0.02), (0.03, 0.06, 0.12),
        (0.5, 0.05, 0.04), (0.9, 0.62, 0.02), (0.85, 0.85, 0.83), (0.12, 0.13, 0.14)]   # Look 3: gut ein Viertel gelbe Taxis
ramp.color_ramp.elements[0].color = cols[0] + (1,)
ramp.color_ramp.elements[1].position = 1 / len(cols)
ramp.color_ramp.elements[1].color = cols[1] + (1,)
for k, c in enumerate(cols[2:], 2):
    ramp.color_ramp.elements.new(k / len(cols)).color = c + (1,)
b.L(r, ramp.inputs[0])
g = b.bsdf(**{'Roughness': 0.25, 'Metallic': 0.5, 'Coat Weight': 1.0})
b.L(ramp.outputs[0], g.inputs['Base Color'])
M['lack'] = b.done(g.outputs[0])
M['autoglas'] = plain('autoglas', (0.01, 0.012, 0.015), 0.05, 0.3)
M['rueck'] = emissive('rueck', (1.0, 0.06, 0.03), 8.0)
M['front'] = emissive('front', (1.0, 0.93, 0.8), 12.0)
M['spur_rot'] = plain('spur_rot', (0.1, 0.1, 0.1), 0.6)
M['spur_weiss'] = plain('spur_weiss', (0.1, 0.1, 0.1), 0.6)

b = NB('kleidung')
r = b.objrand()
ramp = b.n('ShaderNodeValToRGB')
ramp.color_ramp.elements[0].color = (0.05, 0.05, 0.06, 1)
ramp.color_ramp.elements[1].color = (0.7, 0.68, 0.62, 1)
ramp.color_ramp.elements.new(0.3).color = (0.08, 0.12, 0.2, 1)
ramp.color_ramp.elements.new(0.55).color = (0.4, 0.38, 0.35, 1)
ramp.color_ramp.elements.new(0.8).color = (0.45, 0.12, 0.08, 1)
b.L(r, ramp.inputs[0])
g = b.bsdf(Roughness=0.7)
b.L(ramp.outputs[0], g.inputs['Base Color'])
M['mensch'] = b.done(g.outputs[0])
M['schirm'] = plain('schirm', (0.75, 0.74, 0.7), 0.6)
M['bank'] = plain('bank', (0.28, 0.2, 0.14), 0.6)
M['rumpf'] = plain('rumpf', (0.7, 0.71, 0.72), 0.3, 0.0, **{'Coat Weight': 0.6})
M['kanzel'] = plain('kanzel', (0.01, 0.015, 0.02), 0.04, 0.6)
M['rotor'] = plain('rotor', (0.05, 0.05, 0.05), 0.4, 0.0, Alpha=0.25)
M['dunkelmetall'] = plain('dunkelmetall', (0.06, 0.065, 0.07), 0.35, 1.0)
M['gruen_licht'] = emissive('gruen_licht', (0.1, 1.0, 0.3), 10.0)
M['beet'] = plain('beet', (0.04, 0.06, 0.03), 0.9)


# ------------------------------------------------------------------ Look 2: Lochfassaden (Backstein, Klinker, Putz, Beton, Naturstein, Holz, Metall)
def ramp_const(b, fac, cols):
    r = b.n('ShaderNodeValToRGB')
    r.color_ramp.interpolation = 'CONSTANT'
    r.color_ramp.elements[0].color = tuple(cols[0]) + (1,)
    r.color_ramp.elements[1].position = 1 / len(cols)
    r.color_ramp.elements[1].color = tuple(cols[1 % len(cols)]) + (1,)
    for k, c in enumerate(cols[2:], 2):
        r.color_ramp.elements.new(k / len(cols)).color = tuple(c) + (1,)
    b.L(fac, r.inputs[0])
    return r.outputs[0]


def lochfassade(name, cols, rough=0.85, metal=0.0, bay=3.3, floor=3.25, ww=0.42, wh=0.52, sill=0.3, art='putz',
                frames=((0.85, 0.85, 0.83), (0.09, 0.09, 0.095), (0.3, 0.25, 0.2)), sockel=4.8, shop=True):
    """Wand mit Fensterraster in Metern (UV wie prism). Farbe je Gebaeude aus cols, Fenstermass leicht verschieden,
    Jalousien und Licht je Fenster zufaellig, Schmutz und Laufspuren, Sockelgeschoss mit Schaufenstern."""
    b = NB(name)
    u, v, _ = b.uv()
    rnd = b.objrand()
    # Masse je Gebaeude streuen
    sw = b.math('ADD', 0.85, b.math('MULTIPLY', rnd, 0.35))
    wwv = b.math('MULTIPLY', sw, ww)
    bayv = b.math('ADD', bay * 0.9, b.math('MULTIPLY', b.math('FRACT', b.math('MULTIPLY', rnd, 7.3)), bay * 0.25))
    vv = b.math('SUBTRACT', v, sockel)
    fu = b.math('FRACT', b.math('DIVIDE', u, bayv))
    fv = b.math('FRACT', b.math('DIVIDE', vv, floor))
    cx = b.math('FLOOR', b.math('DIVIDE', u, bayv))
    cy = b.math('FLOOR', b.math('DIVIDE', vv, floor))
    oben = b.math('GREATER_THAN', v, sockel)
    dxw = b.math('ABSOLUTE', b.math('SUBTRACT', fu, 0.5))
    inx = b.math('LESS_THAN', dxw, b.math('MULTIPLY', wwv, 0.5))
    iny = b.math('MULTIPLY', b.math('GREATER_THAN', fv, sill), b.math('LESS_THAN', fv, sill + wh))
    win = b.math('MULTIPLY', b.math('MULTIPLY', inx, iny), oben)
    # Rahmen/Laibung: schmaler Rand um das Fenster
    rx = b.math('LESS_THAN', dxw, b.math('ADD', b.math('MULTIPLY', wwv, 0.5), 0.018))
    ry = b.math('MULTIPLY', b.math('GREATER_THAN', fv, sill - 0.02), b.math('LESS_THAN', fv, sill + wh + 0.02))
    rim = b.math('SUBTRACT', b.math('MULTIPLY', b.math('MULTIPLY', rx, ry), oben), win, clamp=True)
    # Schaufenster im Sockel
    if shop:
        fs = b.math('FRACT', b.math('DIVIDE', u, b.math('MULTIPLY', bayv, 1.7)))
        shopw = b.math('MULTIPLY', b.math('LESS_THAN', b.math('ABSOLUTE', b.math('SUBTRACT', fs, 0.5)), 0.41),
                       b.math('MULTIPLY', b.math('GREATER_THAN', v, 0.35), b.math('LESS_THAN', v, sockel - 1.1)))
    else:
        shopw = 0.0
    # Wand: Farbe je Gebaeude, Schmutz, Laufspuren unter Fenstern, dunkler am Boden
    wall = ramp_const(b, rnd, cols)
    tc = b.n('ShaderNodeTexCoord')
    nz = b.n('ShaderNodeTexNoise', Scale=0.35, Detail=4.0, Roughness=0.6)
    b.L(nvec(b, b.math('MULTIPLY', u, 0.4), b.math('MULTIPLY', v, 0.25), b.math('MULTIPLY', rnd, 50.0)), nz.inputs['Vector'])
    st = b.n('ShaderNodeTexNoise', Scale=1.0, Detail=2.0)
    b.L(nvec(b, b.math('MULTIPLY', u, 2.2), b.math('MULTIPLY', v, 0.12), rnd), st.inputs['Vector'])
    dirt = b.math('ADD', b.math('MULTIPLY', b.math('SUBTRACT', nz.outputs['Fac'], 0.5), 0.35),
                  b.math('MULTIPLY', b.math('MAXIMUM', b.math('SUBTRACT', st.outputs['Fac'], 0.55), 0.0), 0.9))
    dirt = b.math('ADD', dirt, b.math('MULTIPLY', b.math('LESS_THAN', v, 1.2), 0.15))
    shade = b.math('SUBTRACT', 1.0, dirt, clamp=True)
    if art == 'backstein':
        br = b.n('ShaderNodeTexBrick', offset=0.5, squash=1.0)
        b.set(br.inputs['Scale'], 1.0); b.set(br.inputs['Mortar Size'], 0.012); b.set(br.inputs['Brick Width'], 0.24); b.set(br.inputs['Row Height'], 0.075)
        b.set(br.inputs['Color1'], (1.0, 1.0, 1.0)); b.set(br.inputs['Color2'], (0.82, 0.8, 0.78)); b.set(br.inputs['Mortar'], (1.08, 1.06, 1.0))
        b.L(nvec(b, u, v), br.inputs['Vector'])
        shade = b.math('MULTIPLY', shade, b.n('ShaderNodeRGBToBW', Color=br.outputs['Color']).outputs[0])
    elif art in ('holz', 'metall'):
        seam = b.math('LESS_THAN', b.math('FRACT', b.math('DIVIDE', u, 0.16 if art == 'holz' else 1.05)), 0.06 if art == 'holz' else 0.025)
        shade = b.math('MULTIPLY', shade, b.math('SUBTRACT', 1.0, b.math('MULTIPLY', seam, 0.35)))
        if art == 'holz':
            gr = b.n('ShaderNodeTexNoise', Scale=1.0, Detail=3.0)
            b.L(nvec(b, b.math('FLOOR', b.math('DIVIDE', u, 0.16)), b.math('MULTIPLY', v, 0.08), rnd), gr.inputs['Vector'])
            shade = b.math('MULTIPLY', shade, b.math('ADD', 0.75, b.math('MULTIPLY', gr.outputs['Fac'], 0.5)))
    elif art == 'beton':
        # Schalungsfugen und Ankerloecher
        jf = b.math('MAXIMUM', b.math('LESS_THAN', b.math('FRACT', b.math('DIVIDE', u, 2.5)), 0.006),
                    b.math('LESS_THAN', b.math('FRACT', b.math('DIVIDE', v, 1.25)), 0.008))
        shade = b.math('MULTIPLY', shade, b.math('SUBTRACT', 1.0, b.math('MULTIPLY', jf, 0.25)))
    wc = b.n('ShaderNodeMix', data_type='RGBA', blend_type='MULTIPLY')
    b.set(wc.inputs['Factor'], 1.0); b.L(wall, wc.inputs['A'])
    gcol = b.n('ShaderNodeCombineColor'); b.set(gcol.inputs[0], shade); b.set(gcol.inputs[1], shade); b.set(gcol.inputs[2], shade)
    b.L(gcol.outputs[0], wc.inputs['B'])
    # Sockel etwas dunkler (Naturstein/Beton)
    sk = b.n('ShaderNodeMix', data_type='RGBA')
    b.set(sk.inputs['Factor'], b.math('MULTIPLY', b.math('LESS_THAN', v, sockel), 0.55))
    b.L(wc.outputs['Result'], sk.inputs['A']); b.set(sk.inputs['B'], (0.16, 0.155, 0.15))
    wb = b.bsdf(Roughness=rough, Metallic=metal)
    b.L(sk.outputs['Result'], wb.inputs['Base Color'])
    # Fensterrahmen-Farbe je Gebaeude
    fcol = ramp_const(b, b.math('FRACT', b.math('MULTIPLY', rnd, 3.7)), frames)
    fb = b.bsdf(Roughness=0.4)
    b.L(fcol, fb.inputs['Base Color'])
    # Glas mit Jalousien (je Fenster unterschiedlich weit herunter), Spiegelung leicht versetzt
    wn = b.wnoise(cx, cy, b.math('MULTIPLY', rnd, 91.0)).outputs['Value']
    wn2 = b.wnoise(cx, cy, b.math('ADD', b.math('MULTIPLY', rnd, 91.0), 3.0)).outputs['Value']
    fvw = b.math('DIVIDE', b.math('SUBTRACT', fv, sill), wh)
    blind = b.math('GREATER_THAN', fvw, b.math('SUBTRACT', 1.0, b.math('MULTIPLY', b.math('MAXIMUM', b.math('SUBTRACT', wn, 0.72), 0.0), 2.6)))
    gl = b.bsdf(**{'Base Color': (0.015, 0.018, 0.02), 'Roughness': 0.04, 'Metallic': 0.0, 'Specular IOR Level': 0.5, 'IOR': 1.52})
    bump = b.n('ShaderNodeBump', Strength=0.6, Distance=0.04)
    b.L(b.math('MULTIPLY', b.math('SUBTRACT', wn2, 0.5), fvw), bump.inputs['Height'])
    b.L(bump.outputs[0], gl.inputs['Normal'])
    bl = b.bsdf(**{'Base Color': (0.3, 0.28, 0.25), 'Roughness': 0.7})
    glas = b.mix(blind, gl.outputs[0], bl.outputs[0])
    # wenige Fenster mit Licht (Tag: schwach), Schaufenster mit warmem Innenlicht
    lit = b.math('MULTIPLY', b.math('GREATER_THAN', wn2, 0.96), b.math('SUBTRACT', 1.0, blind))
    em = b.emit((1.0, 0.82, 0.6), b.math('ADD', b.math('MULTIPLY', lit, 0.25 * GLOW / 0.3), b.math('MULTIPLY', shopw, 0.9)))
    shg = b.bsdf(**{'Base Color': (0.03, 0.03, 0.03), 'Roughness': 0.05, 'Specular IOR Level': 0.5})
    s = b.mix(rim, wb.outputs[0], fb.outputs[0])
    s = b.mix(win, s, glas)
    s = b.mix(shopw, s, shg.outputs[0])
    return b.done(b.add(s, em.outputs[0]))


BACKSTEIN = [(0.36, 0.13, 0.08), (0.42, 0.17, 0.1), (0.3, 0.11, 0.07), (0.45, 0.22, 0.14), (0.25, 0.1, 0.07)]
KLINKER = [(0.13, 0.08, 0.06), (0.17, 0.1, 0.07), (0.1, 0.07, 0.06), (0.2, 0.13, 0.09)]
PUTZ = [(0.72, 0.7, 0.65), (0.78, 0.74, 0.66), (0.62, 0.6, 0.56), (0.7, 0.62, 0.52), (0.55, 0.57, 0.56), (0.8, 0.78, 0.74)]
BETON = [(0.42, 0.42, 0.41), (0.5, 0.49, 0.47), (0.36, 0.36, 0.36), (0.46, 0.45, 0.42)]
STEIN = [(0.62, 0.56, 0.45), (0.7, 0.66, 0.58), (0.55, 0.5, 0.42), (0.66, 0.64, 0.6)]
HOLZ = [(0.36, 0.24, 0.15), (0.42, 0.3, 0.2), (0.3, 0.27, 0.24), (0.5, 0.38, 0.26)]
METALL = [(0.32, 0.33, 0.34), (0.22, 0.23, 0.24), (0.45, 0.44, 0.42), (0.28, 0.3, 0.28)]
M['w_backstein'] = lochfassade('w_backstein', BACKSTEIN, art='backstein')
M['w_klinker'] = lochfassade('w_klinker', KLINKER, art='backstein', rough=0.8, frames=((0.08, 0.08, 0.08), (0.6, 0.58, 0.55), (0.25, 0.2, 0.15)))
M['w_putz'] = lochfassade('w_putz', PUTZ, rough=0.9, ww=0.38, wh=0.5)
M['w_beton'] = lochfassade('w_beton', BETON, art='beton', rough=0.88, ww=0.6, wh=0.6, sill=0.22)
M['w_stein'] = lochfassade('w_stein', STEIN, rough=0.75, ww=0.36, wh=0.56, bay=2.8)
M['w_holz'] = lochfassade('w_holz', HOLZ, art='holz', rough=0.8, ww=0.55, wh=0.6)
M['w_metall'] = lochfassade('w_metall', METALL, art='metall', rough=0.45, metal=0.7, ww=0.5, wh=0.56)
M['w_speicher'] = lochfassade('w_speicher', BACKSTEIN[:3], art='backstein', ww=0.26, wh=0.42, bay=2.6, floor=3.4, shop=False,
                              frames=((0.1, 0.18, 0.12), (0.08, 0.08, 0.08), (0.55, 0.5, 0.42)))
WAND = ['w_backstein', 'w_backstein', 'w_backstein', 'w_klinker', 'w_klinker', 'w_putz', 'w_beton', 'w_stein', 'w_stein', 'w_holz', 'w_metall']
M['wassertank'] = plain('wassertank', (0.24, 0.15, 0.08), 0.85)
M['eisen'] = plain('eisen', (0.03, 0.03, 0.032), 0.55)
M['pflanzen'] = plain('pflanzen', (0.05, 0.16, 0.04), 0.9)
M['holzdeck'] = plain('holzdeck', (0.32, 0.2, 0.11), 0.75)
M['stufe'] = plain('stufe', (0.42, 0.4, 0.37), 0.7)

M['dach_kies'] = plain('dach_kies', (0.24, 0.235, 0.225), 0.9)
M['kupfer'] = plain('kupfer', (0.18, 0.36, 0.3), 0.55, 0.3)
M['gesims'] = plain('gesims', (0.5, 0.48, 0.44), 0.7)
M['gelaender'] = plain('gelaender', (0.1, 0.1, 0.105), 0.4, 0.8)
M['balkon'] = plain('balkon', (0.6, 0.59, 0.56), 0.8)
M['glasbruestung'] = plain('glasbruestung', (0.1, 0.12, 0.12), 0.05, 0.0, Alpha=0.45)
b = NB('solar')   # Solarmodule: dunkelblaue Zellen mit hellen Rahmen und Zellraster
u, v, _ = b.uv()
grid = b.math('MAXIMUM', b.math('LESS_THAN', b.math('FRACT', b.math('MULTIPLY', u, 6.0)), 0.04), b.math('LESS_THAN', b.math('FRACT', b.math('MULTIPLY', v, 10.0)), 0.04))
g1 = b.bsdf(**{'Base Color': (0.015, 0.025, 0.05), 'Roughness': 0.12, 'Metallic': 0.2})
g2 = b.bsdf(**{'Base Color': (0.6, 0.62, 0.64), 'Roughness': 0.3, 'Metallic': 0.8})
M['solar'] = b.done(b.mix(grid, g1.outputs[0], g2.outputs[0]))
b = NB('gruendach')   # Sedum und Graeser in Flecken
geo = b.n('ShaderNodeNewGeometry')
nz = b.n('ShaderNodeTexNoise', Scale=0.4, Detail=5.0)
b.L(geo.outputs['Position'], nz.inputs['Vector'])
ramp = b.n('ShaderNodeValToRGB')
ramp.color_ramp.elements[0].color = (0.12, 0.16, 0.05, 1)
ramp.color_ramp.elements[1].color = (0.3, 0.28, 0.12, 1)
ramp.color_ramp.elements.new(0.5).color = (0.17, 0.24, 0.07, 1)
b.L(nz.outputs['Fac'], ramp.inputs[0])
g = b.bsdf(Roughness=0.9)
b.L(ramp.outputs[0], g.inputs['Base Color'])
M['gruendach'] = b.done(g.outputs[0])
M['markise'] = None   # Farbe je Markise ueber Objektzufall
b = NB('markise')
fac = b.objrand()
col = ramp_const(b, fac, [(0.55, 0.12, 0.08), (0.12, 0.2, 0.3), (0.7, 0.68, 0.62), (0.15, 0.3, 0.18), (0.6, 0.45, 0.15), (0.2, 0.2, 0.2)])
g = b.bsdf(Roughness=0.85)
b.L(col, g.inputs['Base Color'])
M['markise'] = b.done(g.outputs[0])
M['kuehler'] = plain('kuehler', (0.55, 0.56, 0.56), 0.5, 0.6)
M['luefter'] = plain('luefter', (0.06, 0.06, 0.065), 0.5, 0.5)
M['ladesaeule'] = plain('ladesaeule', (0.85, 0.86, 0.85), 0.35, 0.0)
M['ladelicht'] = emissive('ladelicht', (0.3, 0.9, 0.45), 2.0)
M['paket'] = plain('paket', (0.55, 0.42, 0.28), 0.8)


def screen(name, cols, art='blöcke', strength=3.2, seed=0.0):
    """LED-Wand mit erfundenem Inhalt: Farbflaechen, Verlauf, grobe Formen. Am Tag hell genug, aber nicht neonfarben."""
    b = NB(name)
    u, v, _ = b.uv()
    if art == 'verlauf':
        fac = b.math('ADD', b.math('MULTIPLY', u, 0.6), b.math('MULTIPLY', v, 0.4))
        r = b.n('ShaderNodeValToRGB')
        r.color_ramp.elements[0].color = tuple(cols[0]) + (1,)
        r.color_ramp.elements[1].color = tuple(cols[1]) + (1,)
        b.L(fac, r.inputs[0]); col = r.outputs[0]
    elif art == 'kreis':
        d = b.math('SQRT', b.math('ADD', b.math('POWER', b.math('SUBTRACT', u, 0.68), 2.0), b.math('POWER', b.math('MULTIPLY', b.math('SUBTRACT', v, 0.5), 0.6), 2.0)))
        col = ramp_const(b, b.math('LESS_THAN', d, 0.22), [cols[0], cols[1]])
    else:
        w = b.wnoise(b.math('FLOOR', b.math('MULTIPLY', u, 3.0)), b.math('FLOOR', b.math('MULTIPLY', v, 2.0)), seed)
        col = ramp_const(b, w.outputs['Value'], cols)
    e = b.n('ShaderNodeEmission'); b.L(col, e.inputs['Color']); b.set(e.inputs['Strength'], strength)
    # LED-Raster: feine dunkle Linien, aus der Naehe sichtbar
    px = b.math('MAXIMUM', b.math('LESS_THAN', b.math('FRACT', b.math('MULTIPLY', u, 160.0)), 0.08), b.math('LESS_THAN', b.math('FRACT', b.math('MULTIPLY', v, 90.0)), 0.08))
    blk = b.bsdf(**{'Base Color': (0.01, 0.01, 0.01), 'Roughness': 0.3})
    return b.done(b.mix(b.math('MULTIPLY', px, 0.25), e.outputs[0], blk.outputs[0]))


M['led_text'] = emissive('led_text', (1.0, 1.0, 1.0), 4.0, True)
M['led_dunkel'] = plain('led_dunkel', (0.012, 0.013, 0.015), 0.25, 0.2)
