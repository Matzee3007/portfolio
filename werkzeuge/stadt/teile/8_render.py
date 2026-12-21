
# ------------------------------------------------------------------ Render-Einstellungen
ENGINE = os.environ.get('ENGINE', 'CYCLES')
if ENGINE == 'EEVEE':
    # Weg A: EEVEE (Rasterung mit Raytracing im Bildraum, Schatten, Volumen-Dunst)
    sc.render.engine = 'BLENDER_EEVEE'
    ee = sc.eevee
    ee.taa_render_samples = int(ENV('SAMPLES', '32'))
    ee.use_raytracing = True
    ee.ray_tracing_method = 'SCREEN'
    ee.ray_tracing_options.resolution_scale = '2'
    ee.ray_tracing_options.trace_max_roughness = 0.5
    ee.ray_tracing_options.use_denoise = True
    ee.ray_tracing_options.screen_trace_quality = 0.5
    ee.use_fast_gi = True
    ee.fast_gi_method = 'GLOBAL_ILLUMINATION'
    ee.fast_gi_distance = 30.0
    ee.use_shadows = True
    ee.shadow_ray_count = 1
    ee.shadow_step_count = 6
    ee.shadow_resolution_scale = 1.0
    ee.volumetric_start = 2.0
    ee.volumetric_end = 9000.0
    ee.volumetric_tile_size = os.environ.get('VTILE', '8')
    ee.volumetric_samples = 64
    ee.volumetric_sample_distribution = 0.9
    ee.use_volumetric_shadows = ENV('VSHADOW', '0') > 0
    ee.clamp_surface_indirect = 10.0
    for k_ in ('spray', 'tropfen', 'water'):
        M[k_].use_raytrace_refraction = True
else:
    # Weg B: Cycles sparsam
    sc.render.engine = 'CYCLES'
    prefs = bpy.context.preferences.addons['cycles'].preferences
    prefs.compute_device_type = 'METAL'
    prefs.get_devices()
    for d in prefs.devices:
        d.use = (d.type == 'METAL')
    cy = sc.cycles
    cy.device = 'GPU'
    cy.samples = int(ENV('SAMPLES', '40'))
    cy.use_adaptive_sampling = True
    cy.adaptive_threshold = ENV('ADAPT', '0.04')
    cy.adaptive_min_samples = 0
    cy.use_light_tree = True
    cy.use_denoising = True
    try:
        cy.denoiser = 'OPENIMAGEDENOISE'
        cy.denoising_use_gpu = True
        cy.denoising_input_passes = 'RGB_ALBEDO_NORMAL'
        cy.denoising_prefilter = 'ACCURATE'
        cy.denoising_quality = 'HIGH'
    except Exception as e:
        print('DENOISE', e)
    cy.max_bounces = 6
    cy.diffuse_bounces = 2
    cy.glossy_bounces = 2
    cy.transmission_bounces = 4
    cy.volume_bounces = 0
    cy.transparent_max_bounces = 12
    cy.caustics_reflective = False
    cy.caustics_refractive = False
    cy.sample_clamp_indirect = 4.0
    cy.volume_step_rate = ENV('VSTEP', '4.0')
sc.render.use_persistent_data = ENV('PERSIST', '0') > 0
sc.render.film_transparent = False
try:
    sc.view_settings.view_transform = 'AgX'
    sc.view_settings.look = os.environ.get('LOOK', 'AgX - Medium High Contrast')
except Exception as e:
    print('VIEW', e)
sc.view_settings.exposure = ENV('EXPO', '-0.1')
sc.render.image_settings.file_format = 'PNG'
sc.render.image_settings.color_mode = 'RGB'

# Compositor: dezenter Schein (Bloom) um Lichter, leichte Farbabstimmung, Randabdunklung
ng = bpy.data.node_groups.new('nachbearbeitung', 'CompositorNodeTree')
ng.interface.new_socket('Image', in_out='OUTPUT', socket_type='NodeSocketColor')
rl = ng.nodes.new('CompositorNodeRLayers')
go = ng.nodes.new('NodeGroupOutput')
gl = ng.nodes.new('CompositorNodeGlare')
gl.inputs['Type'].default_value = 'Bloom'
gl.inputs['Quality'].default_value = 'High'
gl.inputs['Threshold'].default_value = ENV('BLOOM_T', '2.5')
gl.inputs['Strength'].default_value = ENV('BLOOM', '0.06')   # Look 2: kaum Schein
gl.inputs['Size'].default_value = ENV('BLOOM_S', '0.6')
ng.links.new(rl.outputs['Image'], gl.inputs['Image'])
last = gl.outputs['Image']
if ENV('VIGNETTE', '0') > 0:
    em = ng.nodes.new('CompositorNodeEllipseMask')
    em.inputs['Size'].default_value = (1.35, 1.35)
    bl = ng.nodes.new('CompositorNodeBlur')
    bl.inputs['Size'].default_value = (300, 300)
    ng.links.new(em.outputs['Mask'], bl.inputs['Image'])
    mth = ng.nodes.new('ShaderNodeMath'); mth.operation = 'MULTIPLY_ADD'
    ng.links.new(bl.outputs['Image'], mth.inputs[0]); mth.inputs[1].default_value = 0.2; mth.inputs[2].default_value = 0.8
    mul = ng.nodes.new('ShaderNodeMix'); mul.data_type = 'RGBA'; mul.blend_type = 'MULTIPLY'
    mul.inputs['Factor'].default_value = 1.0
    ng.links.new(last, mul.inputs['A']); ng.links.new(mth.outputs[0], mul.inputs['B'])
    last = mul.outputs['Result']
ng.links.new(last, go.inputs[0])
sc.compositing_node_group = ng
sc.render.use_compositing = True


def info():
    data = {'frames': FRAMES, 'stops': [], 'focus': []}
    for S in STOPS:
        data['stops'].append({'id': S['id'], 'frame': S['frame']})
    for cid, (k, t) in CHAPTER.items():
        A, B = STOPS[k], STOPS[k + 1]
        data['stops'].append({'id': cid, 'frame': round(A['frame'] + t * (B['frame'] - A['frame']))})
    data['stops'].sort(key=lambda s: s['frame'])
    for f in range(1, FRAMES + 1):
        A, B, u = set_frame(f)
        def px(S):
            c = world_to_camera_view(sc, cam, S['subj'])
            return c.x if c.z > 0 else 0.5
        fx = (1 - u) * px(A) + u * px(B)
        data['focus'].append(round(min(0.85, max(0.15, fx)), 3))
    json.dump(data, open(os.path.join(HERE, 'fahrt_neu.json'), 'w'))
    print('INFO', json.dumps(data['stops']))


def render(frames, width):
    sc.render.resolution_x = width
    sc.render.resolution_y = round(width * 9 / 16)
    sc.render.resolution_percentage = 100
    times = []
    for f in frames:
        set_frame(f)
        sc.frame_current = f
        sc.render.filepath = os.path.join(OUT, 'f_%04d.png' % f)
        t0 = time.time()
        bpy.ops.render.render(write_still=True)
        dt = time.time() - t0
        times.append(dt)
        try:
            import resource
            print('RSS %.1f GB' % (resource.getrusage(resource.RUSAGE_SELF).ru_maxrss / 1e9), flush=True)
        except Exception:
            pass
        print('FRAME %d %.1fs' % (f, dt), flush=True)
    print('ZEIT gesamt %.1fs, Mittel %.1fs' % (sum(times), sum(times) / max(1, len(times))), flush=True)


print('AUFBAU %.1fs, Objekte %d' % (time.time() - T_START, len(bpy.data.objects)), flush=True)
info()
if os.environ.get('EXTRA'):
    exec(open(os.environ['EXTRA']).read())
if MODE == 'test':
    frames = [int(x) for x in ARGS[1].split(',')]
    render(frames, int(ARGS[2]))
elif MODE == 'all':
    render(range(int(ARGS[1]), int(ARGS[2]) + 1), 1600)
elif MODE == 'save':
    bpy.ops.wm.save_as_mainfile(filepath=os.path.join(HERE, 'stadt.blend'))
