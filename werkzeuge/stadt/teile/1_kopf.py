# Tech-Stadt, Fassung 3 ("Look 2": reale moderne Stadt mit dezenter Technik, Nachmittagssonne)
# Vorher: Fassung 2: alles prozedural, keine fremden Dateien ausser der mit Blender
# gelieferten Schrift Inter (SIL Open Font License).
# Aufruf: blender -b --factory-startup -P city.py -- <modus> [optionen]
#   modus test  <frames,...> <breite> <samples>   einzelne Bilder rendern, Zeit messen
#   modus all   <von> <bis>                       Bildfolge rendern
#   modus info                                    nur Kamerafahrt/Fokus als JSON schreiben
# Kamerafahrt, Haltepunkte und Projekthaeuser stehen an denselben Stellen wie in Fassung 1.
import bpy, bmesh, math, random, sys, os, json, time
from mathutils import Vector, Matrix
from bpy_extras.object_utils import world_to_camera_view

ARGS = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else ['info']
MODE = ARGS[0]
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, os.environ.get('OUTDIR', 'frames'))
os.makedirs(OUT, exist_ok=True)
R = random.Random(7)
T_START = time.time()
ENV = lambda k, d: float(os.environ.get(k, d))

SUN_EL, SUN_AZ = math.radians(ENV('SUNEL', '23.0')), math.radians(ENV('SUNAZ', '242'))
SUN_DIR = Vector((math.sin(SUN_AZ) * math.cos(SUN_EL), math.cos(SUN_AZ) * math.cos(SUN_EL), math.sin(SUN_EL)))

sc = bpy.context.scene
for o in list(bpy.data.objects):
    bpy.data.objects.remove(o)
COL = sc.collection

