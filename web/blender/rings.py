"""The rings: a yellow-gold wedding band and a solitaire engagement ring, path-traced in a jewellery studio
on a transparent background, moving through the chapters of a wedding in one unbroken path as the visitor scrolls.

Run headless:
  blender -b -P blender/rings.py -- --out <dir> [--frames 181] [--res 1080] [--samples 96] [--only 0,90,180] [--save file.blend]
Frame f is the pose at u = f / (frames - 1). Then: python blender/to_frames.py <dir>
"""
import bpy, bmesh, math, sys, os
from mathutils import Vector, Euler

argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
def arg(name, default):
    return argv[argv.index(name) + 1] if name in argv else default
OUT = arg('--out', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'rings'))
FRAMES = int(arg('--frames', '181'))
RES = int(arg('--res', '1080'))
SAMPLES = int(arg('--samples', '96'))
ONLY = [int(v) for v in arg('--only', '').split(',') if v]
SAVE = arg('--save', '')

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
col = scene.collection

def node(nt, kind, **inputs):
    n = nt.nodes.new(kind)
    for k, v in inputs.items():
        try: n.inputs[k].default_value = v
        except (KeyError, TypeError): pass
    return n

def principled(name, **inputs):
    m = bpy.data.materials.new(name)
    try: m.use_nodes = True
    except Exception: pass
    p = m.node_tree.nodes.get('Principled BSDF')
    for k, v in inputs.items():
        try: p.inputs[k].default_value = v
        except (KeyError, TypeError): pass
    return m

GOLD = principled('gold', **{'Base Color': (1.0, 0.75, 0.33, 1), 'Metallic': 1.0, 'Roughness': 0.08})
GOLD_SATIN = principled('gold-satin', **{'Base Color': (1.0, 0.72, 0.34, 1), 'Metallic': 1.0, 'Roughness': 0.26})
PLAT = principled('platinum', **{'Base Color': (0.86, 0.85, 0.83, 1), 'Metallic': 1.0, 'Roughness': 0.09})
DIAMOND = principled('diamond', **{'Base Color': (1, 1, 1, 1), 'Transmission Weight': 1.0, 'Transmission': 1.0,
                                   'IOR': 2.42, 'Roughness': 0.0, 'Dispersion': 0.06})

def obj(name, mesh, mat, parent=None):
    ob = bpy.data.objects.new(name, mesh)
    col.objects.link(ob)
    mesh.materials.append(mat)
    for p in mesh.polygons: p.use_smooth = True
    if parent: ob.parent = parent
    return ob

def band(name, r_in, width, thick, mat, parent, steps=192, prof=28):
    """A comfort-fit band: domed outside, gently rounded inside. The hole looks down local Y."""
    bm = bmesh.new()
    pts = []
    for i in range(prof + 1):                       # outer dome, front edge to back edge
        s = -1 + 2 * i / prof
        pts.append((r_in + thick * (0.45 + 0.55 * math.sqrt(max(0, 1 - s * s))), s * width / 2))
    for i in range(prof - 1, 0, -1):                # inner curve, back to front
        s = -1 + 2 * i / prof
        pts.append((r_in - 0.025 * math.sqrt(max(0, 1 - s * s)), s * width / 2))
    verts = [bm.verts.new((r, y, 0)) for r, y in pts]
    edges = [bm.edges.new((verts[i], verts[(i + 1) % len(verts)])) for i in range(len(verts))]
    bmesh.ops.spin(bm, geom=verts + edges, cent=(0, 0, 0), axis=(0, 1, 0), angle=2 * math.pi, steps=steps, use_duplicate=False)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    ob = obj(name, me, mat, parent)
    ob.modifiers.new('smooth', 'SUBSURF').levels = 1
    ob.modifiers['smooth'].render_levels = 2
    return ob

def brilliant(name, rg, mat, parent):
    """A round brilliant: the convex hull of the table, star, girdle and pavilion points (57% table, 15% crown, 43% pavilion)."""
    D = 2 * rg; pts = []
    def ring(n, r, z, off=0.0):
        for i in range(n):
            a = 2 * math.pi * (i + off) / n
            pts.append(Vector((r * math.cos(a), r * math.sin(a), z)))
    hc, hp, gh = 0.15 * D, 0.43 * D, 0.012 * D
    ring(8, 0.285 * D, hc)                     # table
    ring(8, 0.40 * D, hc * 0.55, 0.5)          # star facets
    ring(16, rg, gh / 2, 0.25)                 # girdle top
    ring(16, rg, -gh / 2, 0.25)                # girdle bottom
    ring(8, 0.62 * rg, -gh / 2 - hp * 0.45)    # pavilion mains
    pts.append(Vector((0, 0, -gh / 2 - hp)))   # culet
    bm = bmesh.new()
    vs = [bm.verts.new(p) for p in pts]
    bmesh.ops.convex_hull(bm, input=vs)
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    ob = bpy.data.objects.new(name, me); col.objects.link(ob); me.materials.append(mat); ob.parent = parent
    return ob, hc, hp + gh / 2

def rod(name, a, b, r, mat, parent):
    cu = bpy.data.curves.new(name, 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = r; cu.bevel_resolution = 4
    cu.use_fill_caps = True
    sp = cu.splines.new('BEZIER'); sp.bezier_points.add(1)
    for bp, p in zip(sp.bezier_points, (a, b)):
        bp.co = p; bp.handle_left_type = bp.handle_right_type = 'AUTO'
    ob = bpy.data.objects.new(name, cu); col.objects.link(ob); cu.materials.append(mat); ob.parent = parent
    return ob

def bead(name, at, r, mat, parent):
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=24, v_segments=14, radius=r)
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    ob = obj(name, me, mat, parent); ob.location = at
    return ob

# ---- the wedding band: wide, satin-edged yellow gold ----
W = bpy.data.objects.new('wedding', None); col.objects.link(W)
band('wedding-band', 1.0, 0.46, 0.15, GOLD, W)

# ---- the engagement ring: a slim band, a cathedral head in platinum, a 1.2-unit brilliant ----
E = bpy.data.objects.new('engagement', None); col.objects.link(E)
R_E, T_E = 0.94, 0.1
band('engagement-band', R_E, 0.22, T_E, GOLD, E)
rg = 0.34
top = R_E + T_E                                   # outside of the band at its top (local +Z)
seat = top + 0.2                                  # the girdle sits this high
stone, hc, below = brilliant('diamond', rg, DIAMOND, E)
stone.location = (0, 0, seat)
basket_r = rg * 0.8
for k in range(4):                                # four claws, rising from the band to over the girdle
    a = math.pi / 4 + k * math.pi / 2
    c, s = math.cos(a), math.sin(a)
    base = Vector((c * 0.07, s * 0.09, top - 0.03))
    mid = Vector((c * basket_r, s * basket_r, seat - 0.12))
    tip = Vector((c * rg * 0.93, s * rg * 0.93, seat + hc * 0.45))
    rod(f'claw{k}a', base, mid, 0.028, PLAT, E)
    rod(f'claw{k}b', mid, tip, 0.026, PLAT, E)
    bead(f'claw{k}t', tip, 0.036, PLAT, E)
gallery = bpy.data.objects.new('gallery', None); col.objects.link(gallery); gallery.parent = E
cu = bpy.data.curves.new('basket', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = 0.018
sp = cu.splines.new('POLY'); sp.points.add(63); sp.use_cyclic_u = True
for i, p in enumerate(sp.points):
    a = 2 * math.pi * i / 64
    p.co = (basket_r * math.cos(a), basket_r * math.sin(a), seat - 0.12, 1)
ob = bpy.data.objects.new('basket', cu); col.objects.link(ob); cu.materials.append(PLAT); ob.parent = E

# ---- the studio: a soft tent for the gold to reflect, strip lights for its long highlights ----
world = bpy.data.worlds.new('studio'); scene.world = world
try: world.use_nodes = True
except Exception: pass
nt = world.node_tree; nt.nodes.clear()
out = nt.nodes.new('ShaderNodeOutputWorld')
bg = nt.nodes.new('ShaderNodeBackground'); bg.inputs['Strength'].default_value = 1.0
grad = nt.nodes.new('ShaderNodeValToRGB')
grad.color_ramp.elements[0].position = 0.38; grad.color_ramp.elements[0].color = (0.035, 0.03, 0.028, 1)
grad.color_ramp.elements[1].position = 0.78; grad.color_ramp.elements[1].color = (1.05, 1.03, 1.0, 1)
geo = nt.nodes.new('ShaderNodeTexCoord')
sep = nt.nodes.new('ShaderNodeSeparateXYZ')
mapr = nt.nodes.new('ShaderNodeMapRange'); mapr.inputs['From Min'].default_value = -1; mapr.inputs['From Max'].default_value = 1
nt.links.new(geo.outputs['Generated'], sep.inputs[0])
nt.links.new(sep.outputs['Z'], mapr.inputs['Value'])
nt.links.new(mapr.outputs['Result'], grad.inputs['Fac'])
nt.links.new(grad.outputs['Color'], bg.inputs['Color'])
nt.links.new(bg.outputs[0], out.inputs[0])

def softbox(name, loc, size, strength, look=(0, 0, 0), warm=(1, 0.97, 0.92)):
    me = bpy.data.meshes.new(name)
    bm = bmesh.new(); bmesh.ops.create_grid(bm, x_segments=1, y_segments=1, size=0.5); bm.to_mesh(me); bm.free()
    m = bpy.data.materials.new(name)
    try: m.use_nodes = True
    except Exception: pass
    t = m.node_tree; t.nodes.clear()
    o = t.nodes.new('ShaderNodeOutputMaterial'); e = t.nodes.new('ShaderNodeEmission')
    e.inputs['Color'].default_value = (*warm, 1); e.inputs['Strength'].default_value = strength
    t.links.new(e.outputs[0], o.inputs[0])
    ob = bpy.data.objects.new(name, me); col.objects.link(ob); me.materials.append(m)
    ob.location = loc; ob.scale = (size[0], size[1], 1)
    d = Vector(look) - Vector(loc)
    ob.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()
    ob.visible_camera = False; ob.visible_shadow = False
    return ob

softbox('key', (-5.5, -4.0, 4.5), (2.2, 7.0), 9.0)              # tall strip, front left
softbox('rim', (6.0, 2.5, 3.0), (1.4, 7.5), 7.0, warm=(1, 0.93, 0.84))   # strip behind right: the edge light
softbox('top', (0.0, -1.0, 7.0), (6.0, 1.3), 6.0)               # long bar overhead
softbox('fill', (2.5, -8.0, -1.5), (5.0, 2.0), 1.6)            # low fill, keeps the insides of the bands alive
for k, (x, z) in enumerate(((-3.0, 2.6), (3.4, 1.4), (-1.2, -2.2))):   # small cards: sparkle in the stone
    softbox(f'spark{k}', (x, -6.0, z), (0.35, 0.35), 40.0)

# ---- camera ----
cam_d = bpy.data.cameras.new('cam'); cam_d.lens = 74; cam_d.sensor_width = 36
cam_d.dof.use_dof = True; cam_d.dof.aperture_fstop = 7.0; cam_d.dof.focus_distance = 10.6
cam = bpy.data.objects.new('cam', cam_d); col.objects.link(cam); scene.camera = cam
cam.location = (0, -10.3, 2.4)
cam.rotation_euler = (Vector((0, 0, 0.0)) - cam.location).to_track_quat('-Z', 'Y').to_euler()

# ---- the poses, one per chapter; between them the rings glide (eased, so each pose is held for a moment) ----
# (u, wedding location, wedding rotation deg, engagement location, engagement rotation deg)
KEYS = [
    (0.00, (-1.05, 0.40, -0.05), (8, 0, 30),    (1.00, -0.30, 0.05), (-6, 0, -32)),     # opening: side by side, turned to each other
    (0.22, (-1.15, 0.50, -0.35), (62, 18, 75),  (0.95, -0.40, 0.30), (-14, 0, -70)),    # haldi: the band tips back, the stone turns to us
    (0.44, (-1.10, 0.45, 0.20),  (20, -40, 150), (1.00, -0.40, -0.10), (30, 12, 20)),   # mehendi
    (0.66, (-1.20, 0.60, 0.00),  (80, 0, 250),  (0.80, -0.60, 0.05), (18, 10, 140)),    # ceremony: the diamond comes close
    (0.82, (-0.50, 0.20, -0.50), (88, 0, 330),  (0.95, -0.30, 0.90), (-8, 0, 300)),     # reception: the band lies down
    (0.92, (0.00, 0.10, -0.62),  (90, 0, 360),  (0.00, 0.10, 0.95),  (0, 0, 322)),      # the solitaire rises over it
    (1.00, (0.00, 0.10, -0.62),  (90, 0, 360),  (0.00, 0.10, 0.22),  (0, 0, 335)),      # and stands in the band
]
# One continuous path through the poses (a cubic Hermite spline, Catmull-Rom tangents): the rings never stop.
# Only the very start, and the landing in the band (the last two keys), come to rest.
REST = {0, len(KEYS) - 2, len(KEYS) - 1}
def _tangents(slot):
    out = []
    for i, k in enumerate(KEYS):
        if i in REST: out.append([0.0] * len(k[slot])); continue
        p, n = KEYS[i - 1], KEYS[i + 1]
        out.append([(y - x) / (n[0] - p[0]) for x, y in zip(p[slot], n[slot])])
    return out
TAN = {slot: _tangents(slot) for slot in (1, 2, 3, 4)}
def pose(u):
    i = max(0, min(len(KEYS) - 2, next((j for j in range(len(KEYS) - 1) if u <= KEYS[j + 1][0]), len(KEYS) - 2)))
    a, b = KEYS[i], KEYS[i + 1]
    h = b[0] - a[0]; t = min(1, max(0, (u - a[0]) / h))
    h00, h10, h01, h11 = 2*t**3 - 3*t**2 + 1, t**3 - 2*t**2 + t, -2*t**3 + 3*t**2, t**3 - t**2
    def at(slot):
        return [h00 * x + h10 * h * m + h01 * y + h11 * h * n
                for x, y, m, n in zip(a[slot], b[slot], TAN[slot][i], TAN[slot][i + 1])]
    W.location = at(1); W.rotation_euler = Euler([math.radians(v) for v in at(2)])
    E.location = at(3); E.rotation_euler = Euler([math.radians(v) for v in at(4)])

# ---- render ----
r = scene.render
r.engine = 'CYCLES'
r.resolution_x = r.resolution_y = RES; r.resolution_percentage = 100
r.film_transparent = True
r.image_settings.file_format = 'PNG'; r.image_settings.color_mode = 'RGBA'; r.image_settings.color_depth = '8'
try: scene.view_settings.view_transform = 'AgX'; scene.view_settings.look = 'AgX - Medium High Contrast'
except Exception: pass
c = scene.cycles
c.device = 'CPU'; c.samples = SAMPLES; c.use_adaptive_sampling = True; c.adaptive_threshold = 0.02
c.use_denoising = True
try: c.denoiser = 'OPENIMAGEDENOISE'
except Exception: pass
c.max_bounces = 24; c.glossy_bounces = 12; c.transmission_bounces = 16; c.transparent_max_bounces = 8
c.caustics_reflective = False; c.caustics_refractive = False
c.sample_clamp_indirect = 8.0
c.blur_glossy = 0.5

if SAVE: bpy.ops.wm.save_as_mainfile(filepath=SAVE)
os.makedirs(OUT, exist_ok=True)
import time
for f in (ONLY or range(FRAMES)):
    path = os.path.join(OUT, f'f_{f:03d}.png')
    if os.path.exists(path): continue
    t0 = time.time()
    pose(f / (FRAMES - 1))
    r.filepath = path
    bpy.ops.render.render(write_still=True)
    print(f'frame {f} done in {time.time() - t0:.1f}s', flush=True)
