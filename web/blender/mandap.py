"""The opening, built and path-traced in Blender: a red-rose mandap on a marble terrace above the sea.

Everything is built in the same coordinates as the old three.js scene (y up, the sea towards -z) under one root
empty turned 90 degrees about X, so the layout and the camera walk match the site exactly.

Run headless:
  blender -b -P blender/mandap.py -- --out <dir> [--frames 180] [--res 1600x900] [--samples 48] [--only 40,120] [--save file.blend]
"""
import bpy, bmesh, math, random, sys, os
from mathutils import Vector, Matrix, Quaternion

argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
def arg(name, default):
    return argv[argv.index(name) + 1] if name in argv else default
OUT = arg('--out', os.path.join(os.path.dirname(__file__), 'frames'))
FRAMES = int(arg('--frames', '120'))
RES = [int(v) for v in arg('--res', '1280x720').split('x')]
SAMPLES = int(arg('--samples', '32'))
ONLY = [int(v) for v in arg('--only', '').split(',') if v]
SAVE = arg('--save', '')
ENGINE = arg('--engine', 'CYCLES')

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', 'public'))
random.seed(11)
rnd = random.uniform
pick = random.choice
V = lambda x=0, y=0, z=0: Vector((x, y, z))

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
root = bpy.data.objects.new('three', None)
scene.collection.objects.link(root)
root.rotation_euler = (math.pi / 2, 0, 0)          # three.js (x, y, z) -> Blender (x, -z, y)
src = bpy.data.collections.new('sources'); scene.collection.children.link(src)

def link(ob, hidden=False):
    (src if hidden else scene.collection).objects.link(ob)
    ob.parent = root
    if hidden: ob.hide_render = True; ob.hide_viewport = False
    return ob

def lin(hex_):
    """sRGB hex -> linear RGBA"""
    c = [((hex_ >> s) & 255) / 255 for s in (16, 8, 0)]
    return tuple(v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4 for v in c) + (1.0,)

# ---------------------------------------------------------------- materials
def material(name):
    m = bpy.data.materials.new(name)
    try: m.use_nodes = True
    except Exception: pass
    return m, m.node_tree, m.node_tree.nodes['Principled BSDF']

def setp(p, **kw):
    for k, v in kw.items():
        key = k.replace('_', ' ')
        if key in p.inputs: p.inputs[key].default_value = v

def tinted(name, rough=0.5, sss=0.0, sheen=0.0, translucent=0.0, shade=True):
    """a material whose colour comes from each instance ('col') times the mesh's own shading ('shade')"""
    m, nt, p = material(name)
    setp(p, Roughness=rough, Sheen_Weight=sheen, Sheen_Roughness=0.4, Subsurface_Weight=sss, Subsurface_Scale=0.004)
    ac = nt.nodes.new('ShaderNodeAttribute'); ac.attribute_type = 'INSTANCER'; ac.attribute_name = 'col'
    col = ac.outputs['Color']
    if shade:
        sh = nt.nodes.new('ShaderNodeAttribute'); sh.attribute_name = 'shade'
        mul = nt.nodes.new('ShaderNodeVectorMath'); mul.operation = 'SCALE'
        nt.links.new(ac.outputs['Color'], mul.inputs[0]); nt.links.new(sh.outputs['Fac'], mul.inputs['Scale'])
        col = mul.outputs[0]
    nt.links.new(col, p.inputs['Base Color'])
    if 'Subsurface Radius' in p.inputs: nt.links.new(col, p.inputs['Subsurface Radius'])
    if translucent:
        out = nt.nodes['Material Output']
        tr = nt.nodes.new('ShaderNodeBsdfTranslucent'); nt.links.new(col, tr.inputs['Color'])
        mix = nt.nodes.new('ShaderNodeMixShader'); mix.inputs['Fac'].default_value = translucent
        nt.links.new(p.outputs[0], mix.inputs[1]); nt.links.new(tr.outputs[0], mix.inputs[2])
        nt.links.new(mix.outputs[0], out.inputs['Surface'])
    return m

def plain(name, hex_, rough=0.5, metal=0.0, **kw):
    m, nt, p = material(name)
    setp(p, Base_Color=lin(hex_), Roughness=rough, Metallic=metal, **kw)
    return m

def with_bump(m, scale=40.0, strength=0.08, detail=6.0):
    nt = m.node_tree; p = nt.nodes['Principled BSDF']
    n = nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = scale; n.inputs['Detail'].default_value = detail
    b = nt.nodes.new('ShaderNodeBump'); b.inputs['Strength'].default_value = strength
    nt.links.new(n.outputs['Fac'], b.inputs['Height']); nt.links.new(b.outputs['Normal'], p.inputs['Normal'])
    return m

ROSE = tinted('rose petal', rough=0.42, sss=0.35, sheen=0.35, translucent=0.18)
SOFT = tinted('soft petal', rough=0.55, sss=0.3, sheen=0.4, translucent=0.25)
LEAF = tinted('leaf', rough=0.45, sss=0.0, sheen=0.0, translucent=0.2)
WHITE = with_bump(plain('painted white', 0xf8f6f3, 0.45), 120, 0.03)
LIME = with_bump(plain('limestone', 0xe3cfa8, 0.85), 18, 0.25, 8)
GOLD = plain('gold', 0xd4a94f, 0.22, 1.0)
GOLD2 = plain('brushed gold', 0xc8a165, 0.3, 1.0)
CHAIR = plain('chiavari white', 0xf6f3ee, 0.25, Coat_Weight=0.6, Coat_Roughness=0.2)
CREAM = plain('cream lacquer', 0xeee3cf, 0.35, 0.15)
CHAMP = with_bump(plain('champagne velvet', 0xbfa98d, 0.85, Sheen_Weight=0.8), 300, 0.05)
LINEN = with_bump(plain('linen', 0xece4d6, 0.9, Sheen_Weight=0.5), 400, 0.05)
VELVET = plain('red velvet', 0xb3121f, 0.8, Sheen_Weight=1.0, Sheen_Tint=(1, 0.6, 0.6, 1))
IRON = plain('black iron', 0x151313, 0.4, 0.8)
COPPER = plain('copper', 0xb5652f, 0.3, 1.0)
WAX = plain('wax', 0xfaf3e6, 0.5, Subsurface_Weight=0.6, Subsurface_Scale=0.02)
RUNNER = with_bump(plain('ivory runner', 0xfbf7f0, 0.85, Sheen_Weight=0.7), 600, 0.04)

def emissive(name, hex_, strength):
    m, nt, p = material(name)
    setp(p, Base_Color=lin(hex_), Emission_Color=lin(hex_), Emission_Strength=strength)
    return m
FLAME = emissive('flame', 0xffc77a, 40)
LENS = emissive('lantern glass', 0xffd9a0, 1.2)

GLASS = bpy.data.materials.new('glass')
try: GLASS.use_nodes = True
except Exception: pass
_g = GLASS.node_tree; _g.nodes.remove(_g.nodes['Principled BSDF'])
_gb = _g.nodes.new('ShaderNodeBsdfGlass'); _gb.inputs['Roughness'].default_value = 0.02; _gb.inputs['IOR'].default_value = 1.5
_g.links.new(_gb.outputs[0], _g.nodes['Material Output'].inputs['Surface'])

def image_node(nt, path, non_color=False, scale=(1, 1, 1)):
    t = nt.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(path)
    if non_color: t.image.colorspace_settings.name = 'Non-Color'
    tc = nt.nodes.new('ShaderNodeTexCoord'); mp = nt.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = scale
    nt.links.new(tc.outputs['UV'], mp.inputs['Vector']); nt.links.new(mp.outputs['Vector'], t.inputs['Vector'])
    return t

# ---------------------------------------------------------------- meshes
def mesh(name, verts, faces, shade=None, smooth=True, uvs=None, hidden=False, mat=None):
    me = bpy.data.meshes.new(name)
    me.from_pydata([tuple(v) for v in verts], [], faces)
    if uvs:
        uv = me.uv_layers.new(name='UV')
        for poly in me.polygons:
            for li in poly.loop_indices: uv.data[li].uv = uvs[me.loops[li].vertex_index]
    me.update()
    if smooth: me.shade_smooth()
    if shade is not None:
        a = me.attributes.new('shade', 'FLOAT', 'POINT'); a.data.foreach_set('value', shade)
    if mat: me.materials.append(mat)
    return link(bpy.data.objects.new(name, me), hidden)

class Parts:
    """collects grids and other pieces into one mesh"""
    def __init__(self): self.v, self.f, self.s = [], [], []
    def add(self, verts, faces, shade=None, m=Matrix()):
        o = len(self.v)
        self.v += [m @ Vector(v) for v in verts]
        self.f += [tuple(i + o for i in f) for f in faces]
        self.s += shade if shade else [1.0] * len(verts)

def grid_faces(sx, sy):
    return [(iy * (sx + 1) + ix, iy * (sx + 1) + ix + 1, (iy + 1) * (sx + 1) + ix + 1, (iy + 1) * (sx + 1) + ix) for iy in range(sy) for ix in range(sx)]

def petal(w, h, cup, flare, shade, sx=8, sy=11, curl=0.0):
    """one petal, base at the origin, growing up +y; the sides cup in and the lip rolls back"""
    verts, sh = [], []
    for iy in range(sy + 1):
        v = iy / sy
        for ix in range(sx + 1):
            u = ix / sx
            width = math.sin(math.pi * (0.12 + 0.88 * v)) ** 0.7 * (0.45 + 0.55 * v) + 0.06
            x = (u - 0.5) * w * width
            nx = x / (w * 0.5)
            z = (cup * nx * nx * h * 0.32 - flare * v ** 3 * h * 0.42
                 + math.sin(u * math.pi * 3 + v * 4) * 0.012 * h
                 - curl * abs(nx) ** 3 * v ** 2 * h * 0.25)          # the edges roll outwards, as garden roses do
            verts.append((x, v * h, z))
            sh.append(shade * (0.7 + 0.3 * v ** 0.6) * (0.93 + 0.07 * (1 - abs(nx))))
    return verts, grid_faces(sx, sy), sh

def rose_mesh(n=34):
    P = Parts(); golden = math.pi * (3 - math.sqrt(5))
    for i in range(n):
        t = i / (n - 1)
        h = 0.42 + 0.58 * t; w = h * (0.95 + 0.5 * t)
        vs, fs, sh = petal(w, h, 1.7 - 0.8 * t, 0.1 + 0.7 * t * t, 0.8 + 0.2 * t, curl=1.4 * t * t)
        m = (Matrix.Rotation(i * golden, 4, 'Y') @ Matrix.Translation((0, -0.14 * t, -(0.02 + 0.17 * t)))
             @ Matrix.Rotation(-(0.06 + 0.82 * t ** 1.8), 4, 'X') @ Matrix.Scale(0.5, 4))
        P.add(vs, fs, sh, m)
    # five sepals folded back under the head
    for i in range(5):
        vs, fs, sh = petal(0.18, 0.55, 0.6, -0.2, 0.35, 3, 5)
        P.add(vs, fs, sh, Matrix.Rotation(i * 1.2566, 4, 'Y') @ Matrix.Translation((0, -0.12, 0)) @ Matrix.Rotation(-2.1, 4, 'X') @ Matrix.Scale(0.5, 4))
    return mesh('rose', P.v, P.f, P.s, hidden=True, mat=ROSE)

def blossom_mesh():
    P = Parts()
    for i in range(4):
        vs, fs, sh = petal(0.9, 1, 0.5, 0.15, 0.95, 4, 5)
        P.add(vs, fs, sh, Matrix.Rotation(i * math.pi / 2 + 0.3, 4, 'Y') @ Matrix.Rotation(-1.15, 4, 'X'))
    return mesh('blossom', P.v, P.f, P.s, hidden=True, mat=SOFT)

def raceme_mesh():
    P = Parts(); n = 64
    for k in range(n):
        t = k / (n - 1); r = 0.05 * (1 - t) ** 0.8 + 0.008
        for j in range(3):
            a = k * 2.4 + j * 2.1 + rnd(-0.3, 0.3)
            vs, fs, sh = petal(1, 1, 1.6, 0.5, 0.78 + 0.22 * (1 - t) * rnd(0.85, 1), 3, 4)
            sc = 0.032 * (1 - 0.55 * t) * rnd(0.85, 1.15)
            P.add(vs, fs, sh, Matrix.Translation((math.cos(a) * r, -t + rnd(-0.006, 0.006), math.sin(a) * r))
                  @ Matrix.Rotation(-a + math.pi / 2, 4, 'Y') @ Matrix.Rotation(0.5 + rnd(-0.3, 0.3), 4, 'X') @ Matrix.Scale(sc, 4))
    return mesh('raceme', P.v, P.f, P.s, hidden=True, mat=SOFT)

def leaf_mesh():
    sx, sy = 6, 12; verts, sh = [], []
    for iy in range(sy + 1):
        v = iy / sy
        for ix in range(sx + 1):
            u = ix / sx
            width = math.sin(math.pi * v) ** 0.85 * 0.42
            x = (u - 0.5) * width
            verts.append((x, v, abs(x) * 0.5 + v * v * 0.18 + 0.01 * math.sin(v * 18) * abs(x) * 4))
            sh.append((0.6 + 0.4 * v) * (0.85 + 0.15 * abs(u - 0.5) * 2))
    return mesh('leaf', verts, grid_faces(sx, sy), sh, hidden=True, mat=LEAF)

def petal_mesh():
    vs, fs, sh = petal(1, 1, 1.1, 0.4, 1)
    m = Matrix.Translation((0, 0.02, 0)) @ Matrix.Rotation(-math.pi / 2, 4, 'X')
    return mesh('loose petal', [m @ Vector(v) for v in vs], fs, sh, hidden=True, mat=ROSE)

ROSE_M, BLOSSOM_M, RACEME_M, LEAF_M, PETAL_M = rose_mesh(), blossom_mesh(), raceme_mesh(), leaf_mesh(), petal_mesh()

# ---------------------------------------------------------------- instancing
class Batch:
    def __init__(self, name, src_ob): self.name, self.src, self.pts = name, src_ob, []
    def add(self, pos, up, s, color, spin=None):
        spin = rnd(0, 6.28) if spin is None else spin
        q = V(0, 1, 0).rotation_difference(Vector(up).normalized()) @ Quaternion((0, 1, 0), spin)
        c = color if isinstance(color, tuple) else lin(color)
        self.pts.append((Vector(pos), q.to_euler('XYZ'), s, c))
    def build(self):
        if not self.pts: return
        me = bpy.data.meshes.new(self.name)
        me.from_pydata([p[0] for p in self.pts], [], [])
        a = me.attributes.new('rot', 'FLOAT_VECTOR', 'POINT'); a.data.foreach_set('vector', [c for p in self.pts for c in p[1]])
        a = me.attributes.new('scl', 'FLOAT', 'POINT'); a.data.foreach_set('value', [p[2] for p in self.pts])
        a = me.attributes.new('col', 'FLOAT_COLOR', 'POINT'); a.data.foreach_set('color', [c for p in self.pts for c in p[3]])
        ob = link(bpy.data.objects.new(self.name, me))
        ng = bpy.data.node_groups.new(self.name + ' scatter', 'GeometryNodeTree')
        ng.interface.new_socket('Geometry', in_out='INPUT', socket_type='NodeSocketGeometry')
        ng.interface.new_socket('Geometry', in_out='OUTPUT', socket_type='NodeSocketGeometry')
        N, L = ng.nodes.new, ng.links.new
        gi, go = N('NodeGroupInput'), N('NodeGroupOutput')
        inst = N('GeometryNodeInstanceOnPoints')
        oi = N('GeometryNodeObjectInfo'); oi.inputs['Object'].default_value = self.src
        r = N('GeometryNodeInputNamedAttribute'); r.data_type = 'FLOAT_VECTOR'; r.inputs['Name'].default_value = 'rot'
        s = N('GeometryNodeInputNamedAttribute'); s.data_type = 'FLOAT'; s.inputs['Name'].default_value = 'scl'
        L(gi.outputs[0], inst.inputs['Points']); L(oi.outputs['Geometry'], inst.inputs['Instance'])
        L(r.outputs['Attribute'], inst.inputs['Rotation']); L(s.outputs['Attribute'], inst.inputs['Scale'])
        L(inst.outputs['Instances'], go.inputs[0])
        ob.modifiers.new('scatter', 'NODES').node_group = ng
        return ob

roses, blossoms, leaves, moss = Batch('roses', ROSE_M), Batch('bougainvillea', BLOSSOM_M), Batch('foliage', LEAF_M), Batch('moss', LEAF_M)
racemes, petals = Batch('wisteria', RACEME_M), Batch('strewn petals', PETAL_M)

REDS = [0xa3091f, 0x8c0619, 0xb5142c, 0x7a0414, 0xc01f35, 0x9a0a22, 0xa3091f, 0x8c0619, 0xfff8f0, 0xfdf1e6]
BOUG = [0xa50d22, 0x8e0a1c, 0xc0182f, 0x6f0612, 0xb3122a]
MOSS = [0x86a83c, 0x739a32, 0x93b74f, 0x66892b]
GREEN = [0x7d9a4a, 0x6e8b3e, 0x8fae5a, 0x5f7a38]

def jitter(hex_, shade=1.0):
    r, g, b, _ = lin(hex_)
    k = shade * rnd(0.9, 1.08)
    return (r * k, g * k * rnd(0.92, 1.05), b * k * rnd(0.92, 1.05), 1.0)

def add_rose(p, d, s, shade=1.0):
    roses.add(p, d, s, jitter(pick(REDS), shade))

def mound(cx, cz, r, n, y=0.0):
    for _ in range(n):
        th, ph = rnd(0, math.pi * 2), math.acos(rnd(0.05, 1))
        d = r * rnd(0.6, 1) ** (1 / 3)
        di = V(math.sin(ph) * math.cos(th), math.cos(ph), math.sin(ph) * math.sin(th))
        p = V(cx, 0, cz) + di * d
        p.y = y + p.y * (1.1 if y else 0.85)
        k = random.random()
        if k < 0.5: add_rose(p, di, rnd(0.11, 0.16))
        elif k < 0.75: blossoms.add(p, di, rnd(0.04, 0.055), jitter(pick(BOUG)))
        else: leaves.add(p, di + V(0, 0.3, 0), rnd(0.12, 0.2), jitter(pick(GREEN)))

def dress(c, size, n, bulge=None, skip_bottom=False):
    faces = [(V(1, 0, 0), size.y * size.z), (V(-1, 0, 0), size.y * size.z), (V(0, 0, 1), size.x * size.y),
             (V(0, 0, -1), size.x * size.y), (V(0, 1, 0), size.x * size.z), (V(0, -1, 0), 0 if skip_bottom else size.x * size.z)]
    total = sum(a for _, a in faces)
    for _ in range(n):
        r = random.random() * total; fn = faces[0][0]
        for f, a in faces:
            r -= a
            if r <= 0: fn = f; break
        p = V(rnd(-0.5, 0.5) * size.x, rnd(-0.5, 0.5) * size.y, rnd(-0.5, 0.5) * size.z)
        if fn.x: p.x = fn.x * size.x / 2
        if fn.y: p.y = fn.y * size.y / 2
        if fn.z: p.z = fn.z * size.z / 2
        b = bulge(p.y / size.y + 0.5) if bulge else 1
        p.x *= b; p.z *= b; p += c
        d = (fn + V(rnd(-0.45, 0.45), rnd(-0.45, 0.45), rnd(-0.45, 0.45))).normalized()
        moss.add(p - fn * 0.03, d, rnd(0.07, 0.11), jitter(pick(MOSS)))
        k = random.random()
        if k < 0.64:
            off = rnd(-0.01, 0.08)
            add_rose(p + d * off, d, rnd(0.13, 0.21), min(1, 0.6 + off * 5))
        elif k < 0.86:
            for _ in range(4): blossoms.add(p + V(rnd(-.06, .06), rnd(-.06, .06), rnd(-.06, .06)) + d * 0.05, d, rnd(0.04, 0.06), jitter(pick(BOUG)))
        else:
            leaves.add(p + d * 0.04, d, rnd(0.12, 0.2), jitter(pick(GREEN)))

# ---------------------------------------------------------------- primitives
def bm_object(name, build, mat, smooth=False):
    bm = bmesh.new(); build(bm)
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    if smooth: me.shade_smooth()
    me.materials.append(mat)
    return link(bpy.data.objects.new(name, me))

def box(bm, w, h, d, x=0, y=0, z=0, m=Matrix()):
    bmesh.ops.create_cube(bm, size=1, matrix=m @ Matrix.Translation((x, y, z)) @ Matrix.Diagonal((w, h, d, 1)))

def cyl(bm, r1, r2, h, m=Matrix(), seg=24, caps=True):
    # bmesh cones run along z; turn them to stand along y like three.js cylinders
    bmesh.ops.create_cone(bm, cap_ends=caps, segments=seg, radius1=r1, radius2=r2, depth=h, matrix=m @ Matrix.Rotation(-math.pi / 2, 4, 'X'))

def lathe(bm, profile, seg=32, m=Matrix()):
    rings = []
    for (r, y) in profile:
        ring = [bm.verts.new(m @ V(r * math.cos(a), y, r * math.sin(a))) for a in [i * 2 * math.pi / seg for i in range(seg)]]
        rings.append(ring)
    for a, b in zip(rings, rings[1:]):
        for i in range(seg):
            j = (i + 1) % seg
            try: bm.faces.new((a[i], a[j], b[j], b[i]))
            except ValueError: pass

def tube(name, pts, radius, mat, closed=False, res=12):
    cu = bpy.data.curves.new(name, 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = radius; cu.bevel_resolution = 4
    sp = cu.splines.new('NURBS' if not closed else 'POLY'); sp.points.add(len(pts) - 1)
    for p, q in zip(sp.points, pts): p.co = (q[0], q[1], q[2], 1)
    if not closed: sp.use_endpoint_u = True; sp.order_u = min(4, len(pts))
    sp.use_cyclic_u = closed; sp.resolution_u = res
    cu.materials.append(mat)
    return link(bpy.data.objects.new(name, cu))

# ---------------------------------------------------------------- the terrace, the sea, the sky
def floor():
    m, nt, p = material('white marble')
    s = (40 / 1.5, 48 / 1.5, 1)
    d = image_node(nt, os.path.join(ROOT, 'tex', 'marble_diff.webp'), scale=s)
    nrm = image_node(nt, os.path.join(ROOT, 'tex', 'marble_nor_gl.webp'), True, s)
    rr = image_node(nt, os.path.join(ROOT, 'tex', 'marble_rough.webp'), True, s)
    tint = nt.nodes.new('ShaderNodeMix'); tint.data_type = 'RGBA'; tint.blend_type = 'MULTIPLY'; tint.inputs['Factor'].default_value = 1
    nt.links.new(d.outputs['Color'], tint.inputs[6]); tint.inputs[7].default_value = lin(0xfff6ea)
    nt.links.new(tint.outputs[2], p.inputs['Base Color'])
    nm = nt.nodes.new('ShaderNodeNormalMap'); nt.links.new(nrm.outputs['Color'], nm.inputs['Color']); nt.links.new(nm.outputs['Normal'], p.inputs['Normal'])
    rmap = nt.nodes.new('ShaderNodeMapRange'); rmap.inputs['To Min'].default_value = 0.08; rmap.inputs['To Max'].default_value = 0.5
    nt.links.new(rr.outputs['Color'], rmap.inputs['Value']); nt.links.new(rmap.outputs['Result'], p.inputs['Roughness'])
    # a plane lying flat in three.js space: x across, z towards the camera
    v = [(-20, 0, 20.4 - 24), (20, 0, 20.4 - 24), (20, 0, 20.4 + 24), (-20, 0, 20.4 + 24)]
    mesh('terrace', v, [(3, 2, 1, 0)], smooth=False, uvs=[(0, 1), (1, 1), (1, 0), (0, 0)], mat=m)
floor()

bm_object('terrace wall', lambda bm: box(bm, 40, 3.2, 0.6, 0, -1.6, -3.9), LIME)
def balustrade(bm):
    box(bm, 40, 0.12, 0.34, 0, 0.86, -3.75); box(bm, 40, 0.12, 0.32, 0, 0.06, -3.75)
    pr = [(0.0001, 0), (0.07, 0), (0.07, 0.05), (0.05, 0.07), (0.045, 0.12), (0.075, 0.28), (0.08, 0.34), (0.05, 0.5), (0.04, 0.58), (0.055, 0.62), (0.065, 0.66), (0.065, 0.7), (0.0001, 0.7)]
    x = -19.8
    while x <= 19.8:
        lathe(bm, pr, 20, Matrix.Translation((x, 0.12, -3.75))); x += 0.27
    for x in range(-18, 19, 4):
        box(bm, 0.36, 0.95, 0.4, x + 0.0, 0.47, -3.75)
bm_object('balustrade', balustrade, LIME, smooth=True)

def sea():
    m, nt, p = material('sea')
    setp(p, Base_Color=lin(0x0b3a55), Roughness=0.03, IOR=1.33, Specular_IOR_Level=0.5)
    tc = nt.nodes.new('ShaderNodeTexCoord')
    w = nt.nodes.new('ShaderNodeTexWave'); w.wave_type = 'BANDS'; w.inputs['Scale'].default_value = 0.35; w.inputs['Distortion'].default_value = 6; w.inputs['Detail'].default_value = 4
    n = nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = 1.6; n.inputs['Detail'].default_value = 8
    mx = nt.nodes.new('ShaderNodeMath'); mx.operation = 'ADD'
    nt.links.new(tc.outputs['Object'], w.inputs['Vector']); nt.links.new(tc.outputs['Object'], n.inputs['Vector'])
    nt.links.new(w.outputs['Fac'], mx.inputs[0]); nt.links.new(n.outputs['Fac'], mx.inputs[1])
    b = nt.nodes.new('ShaderNodeBump'); b.inputs['Strength'].default_value = 0.12; b.inputs['Distance'].default_value = 0.05
    nt.links.new(mx.outputs[0], b.inputs['Height']); nt.links.new(b.outputs['Normal'], p.inputs['Normal'])
    s = 30000
    mesh('sea', [(-s, -3.2, 100), (s, -3.2, 100), (s, -3.2, -s), (-s, -3.2, -s)], [(0, 1, 2, 3)], smooth=False, mat=m)
sea()

# The photographed sky (Poly Haven, CC0): its upper half on a dome, exactly as the three.js scene placed it
SKY_U, SUN_U, SUN_EL = 0.02, 0.599, math.radians(26)
angle_of = lambda u: math.pi - (1 - u) * 2 * math.pi
SPIN = -(-math.pi / 2 - angle_of(SKY_U))
sun_a = angle_of(SUN_U) - SPIN
SUN = V(math.cos(sun_a) * math.cos(SUN_EL), math.sin(SUN_EL), math.sin(sun_a) * math.cos(SUN_EL))

def sky_dome():
    R, ws, hs = 20000, 128, 48
    BELOW = (64 / 3072) * math.pi; th_len = math.pi / 2 + BELOW
    verts, uvs = [], []
    for iy in range(hs + 1):
        v = iy / hs
        for ix in range(ws + 1):
            u = ix / ws
            phi, th = u * 2 * math.pi, v * th_len
            p = V(-R * math.cos(phi) * math.sin(th), R * math.cos(th), R * math.sin(phi) * math.sin(th))
            verts.append(Matrix.Rotation(SPIN, 3, 'Y') @ p)
            uvs.append((-u, 1 - v))                           # mirrored: seen from inside
    faces = [(iy * (ws + 1) + ix, (iy + 1) * (ws + 1) + ix, (iy + 1) * (ws + 1) + ix + 1, iy * (ws + 1) + ix + 1) for iy in range(hs) for ix in range(ws)]
    m = bpy.data.materials.new('sky photograph')
    try: m.use_nodes = True
    except Exception: pass
    nt = m.node_tree; nt.nodes.remove(nt.nodes['Principled BSDF'])
    t = nt.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(os.path.join(ROOT, 'sky', 'mondello_sky.webp')); t.interpolation = 'Cubic'
    uvn = nt.nodes.new('ShaderNodeUVMap')
    nt.links.new(uvn.outputs['UV'], t.inputs['Vector'])
    e = nt.nodes.new('ShaderNodeEmission'); e.inputs['Strength'].default_value = 1.0
    nt.links.new(t.outputs['Color'], e.inputs['Color']); nt.links.new(e.outputs[0], nt.nodes['Material Output'].inputs['Surface'])
    ob = mesh('sky', verts, faces, smooth=True, uvs=uvs, mat=m)
    ob.visible_diffuse = ob.visible_shadow = ob.visible_volume_scatter = ob.visible_transmission = False
sky_dome()

def world():
    w = bpy.data.worlds.new('mondello'); scene.world = w
    try: w.use_nodes = True
    except Exception: pass
    nt = w.node_tree
    bg = nt.nodes['Background']; bg.inputs['Strength'].default_value = 0.8
    env = nt.nodes.new('ShaderNodeTexEnvironment'); env.image = bpy.data.images.load(os.path.join(ROOT, 'sky', 'mondello_1k.hdr'))
    tc = nt.nodes.new('ShaderNodeTexCoord'); mp = nt.nodes.new('ShaderNodeMapping'); mp.vector_type = 'POINT'
    # turn the HDR so the sun in the photograph sits where the sun lamp is
    phi = (SUN_U - 0.5) * 2 * math.pi
    s0_az = math.atan2(math.sin(phi), -math.cos(phi))
    sb = V(SUN.x, -SUN.z, SUN.y)
    mp.inputs['Rotation'].default_value = (0, 0, s0_az - math.atan2(sb.y, sb.x))
    nt.links.new(tc.outputs['Generated'], mp.inputs['Vector']); nt.links.new(mp.outputs['Vector'], env.inputs['Vector'])
    nt.links.new(env.outputs['Color'], bg.inputs['Color'])
world()

sun = bpy.data.lights.new('sun', 'SUN'); sun.energy = 4.2; sun.angle = math.radians(0.6); sun.color = (1, 0.96, 0.9)
sob = link(bpy.data.objects.new('sun', sun)); sob.rotation_mode = 'QUATERNION'; sob.rotation_quaternion = SUN.to_track_quat('Z', 'Y')

# ---------------------------------------------------------------- the mandap
W, D, TOP, STAGE = 2.25, 1.5, 3.4, 0.36
def stage(bm):
    box(bm, 2 * W + 1.1, STAGE, 2 * D + 1.0, 0, STAGE / 2, 0)
    box(bm, 1.6, 0.24, 0.32, 0, 0.12, D + 0.66); box(bm, 1.6, 0.12, 0.32, 0, 0.06, D + 0.98)
    for x in (-W, W):
        for z in (-D, D): box(bm, 0.16, TOP, 0.16, x, TOP / 2, z)
st = bm_object('stage and posts', stage, WHITE)
bev = st.modifiers.new('bevel', 'BEVEL'); bev.width = 0.012; bev.segments = 3

PILLAR, BEAM = 1100, 1300
for x in (-W, W):
    for z in (-D, D):
        dress(V(x, STAGE + (TOP - STAGE) / 2, z), V(0.46, TOP - STAGE, 0.46), PILLAR if z > 0 else int(PILLAR * 0.6),
              bulge=lambda t: 1 + 0.9 * (1 - t) ** 3, skip_bottom=True)
        mound(x, z, 0.5, 90, STAGE)
for cx, cz, sx, sz, k in ((0, D, 2 * W + 0.5, 0.5, 1.2), (0, -D, 2 * W + 0.5, 0.5, 0.6), (W, 0, 0.5, 2 * D, 0.55), (-W, 0, 0.5, 2 * D, 0.55)):
    dress(V(cx, TOP - 0.2, cz), V(sx, 0.48, sz), int(BEAM * k))
for _ in range(2000):
    moss.add(V(rnd(-W, W), TOP + 0.02, rnd(-D, D)), V(rnd(-0.3, 0.3), 1, rnd(-0.3, 0.3)), rnd(0.08, 0.12), jitter(pick(MOSS)))

WIS_W, WIS_M = [0xf7f2f0, 0xffffff, 0xf3ece6], [0xfffaf5, 0xf6efe8, 0xffffff, 0xfbeee8]
for _ in range(520):
    x, z = rnd(-W + 0.25, W - 0.25), rnd(-D + 0.2, D - 0.15)
    edge = min(W - abs(x), D - abs(z))
    mag = abs(x) < 1.5 and z > -0.5 and random.random() < 0.6
    if edge > 0.55 and not mag and random.random() < 0.55: continue
    ln = rnd(0.35, 0.58) if abs(x) < 0.95 else rnd(0.55, 1.0)
    racemes.add(V(x, TOP - 0.42, z), V(rnd(-0.06, 0.06), 1, rnd(-0.06, 0.06)), ln, jitter(pick(mag and WIS_M or WIS_W)))

# the couple's chairs and the families' chairs
def arched(backH):
    pts = []
    for i in range(25):
        a = math.pi * i / 24
        pts.append((-0.24 * math.cos(a), backH - 0.12 + 0.16 * math.sin(a)))
    return [(0.24, 0)] + list(reversed(pts)) + [(-0.24, 0)]

def throne(x0, z0, ry, frame, up, backH, arms):
    base = Matrix.Translation((x0, STAGE, z0)) @ Matrix.Rotation(ry, 4, 'Y')
    seat = bm_object('seat', lambda bm: box(bm, 0.56, 0.1, 0.5, 0, 0.47, 0, base), up, True)
    seat.modifiers.new('bevel', 'BEVEL').width = 0.03
    bm_object('seat frame', lambda bm: box(bm, 0.6, 0.05, 0.54, 0, 0.41, 0, base), frame)
    for sx in (-1, 1):
        for sz in (-1, 1):
            pts = [base @ V(sx * 0.25, 0.41, sz * 0.22), base @ V(sx * 0.27, 0.25, sz * 0.24), base @ V(sx * 0.24, 0.1, sz * 0.2), base @ V(sx * 0.27, 0, sz * 0.24)]
            tube('leg', pts, 0.025, frame)
    outline = arched(backH)
    back = base @ Matrix.Translation((0, 0.52, -0.25)) @ Matrix.Rotation(-0.08, 4, 'X')
    def panel(bm):
        top = [bm.verts.new(back @ V(x, y, 0)) for x, y in outline]
        bot = [bm.verts.new(back @ V(x, y, 0.05)) for x, y in outline]
        bm.faces.new(top); bm.faces.new(list(reversed(bot)))
        for i in range(len(outline)):
            j = (i + 1) % len(outline)
            bm.faces.new((top[i], top[j], bot[j], bot[i]))
    pb = bm_object('back', panel, up)
    pb.modifiers.new('bevel', 'BEVEL').width = 0.012
    rim = [back @ V(x * 1.08, y * 1.03, 0.05) for x, y in outline]
    tube('back rim', rim, 0.026, frame, closed=True)
    if arms:
        for sx in (-1, 1): tube('arm', [base @ V(sx * 0.28, 0.85, -0.2), base @ V(sx * 0.3, 0.72, 0.05), base @ V(sx * 0.28, 0.45, 0.2)], 0.022, frame)

for sx in (-1, 1):
    throne(sx * 0.4, -0.75, 0, GOLD, CHAMP, 0.62, False)
    cu = bm_object('cushion', lambda bm: box(bm, 0.4, 0.09, 0.32, sx * 0.4, STAGE + 0.56, -0.7), VELVET, True)
    sub = cu.modifiers.new('round', 'SUBSURF'); sub.levels = sub.render_levels = 3
    for x, z, ry in ((1.35, -0.55, -0.55), (1.8, 0.1, -0.75)):
        throne(sx * x, z, sx * ry, CREAM, LINEN, 0.42, True)
bm_object('kund', lambda bm: cyl(bm, 0.16, 0.11, 0.14, Matrix.Translation((0, STAGE + 0.07, 0.15)) @ Matrix.Rotation(math.pi / 4, 4, 'Y'), 4), COPPER)
bm_object('brass plate', lambda bm: cyl(bm, 0.17, 0.17, 0.015, Matrix.Translation((0.55, STAGE + 0.01, 0.35)), 48), GOLD)

# ---------------------------------------------------------------- the guests' side
def chiavari(bm, m):
    for x in (-0.19, 0.19):
        for z in (-0.18, 0.18): cyl(bm, 0.014, 0.014, 0.45, m @ Matrix.Translation((x, 0.225, z)), 12)
    box(bm, 0.43, 0.035, 0.41, 0, 0.455, 0, m)
    for x in (-0.19, 0.19): cyl(bm, 0.014, 0.014, 0.5, m @ Matrix.Translation((x, 0.72, 0.2)) @ Matrix.Rotation(-0.1, 4, 'X'), 12)
    for y in (0.66, 0.8, 0.93): cyl(bm, 0.012, 0.012, 0.38, m @ Matrix.Translation((0, y, 0.2 + (y - 0.47) * 0.1)) @ Matrix.Rotation(math.pi / 2, 4, 'Z'), 12)
    for x in (-0.09, -0.03, 0.03, 0.09): cyl(bm, 0.008, 0.008, 0.13, m @ Matrix.Translation((x, 0.865, 0.24)) @ Matrix.Rotation(-0.1, 4, 'X'), 10)
    for z in (-0.18, 0.18): cyl(bm, 0.009, 0.009, 0.38, m @ Matrix.Translation((0, 0.15, z)) @ Matrix.Rotation(math.pi / 2, 4, 'Z'), 10)
    for x in (-0.19, 0.19): cyl(bm, 0.009, 0.009, 0.36, m @ Matrix.Translation((x, 0.15, 0)) @ Matrix.Rotation(math.pi / 2, 4, 'X'), 10)
def chairs(bm):
    for row in range(9):
        z = 3.6 + row * 1.25
        for k in range(6):
            for side in (-1, 1): chiavari(bm, Matrix.Translation((side * (1.05 + k * 0.55), 0, z)))
bm_object('chiavari chairs', chairs, CHAIR, True)
for row in range(9):
    z = 3.6 + row * 1.25
    if row % 2 == 0:
        for side in (-1, 1): mound(side * 0.85, z - 0.1, 0.22, 34)
        for side in (-1, 1): bm_object('cushion pad', lambda bm: [box(bm, 0.4, 0.04, 0.37, side * (1.05 + k * 0.55), 0.5, z - 0.01) for k in range(6)], LINEN)

mesh('runner', [(-0.575, 0.004, 0.4), (0.575, 0.004, 0.4), (0.575, 0.004, 16.8), (-0.575, 0.004, 16.8)], [(3, 2, 1, 0)], smooth=False, mat=RUNNER)

spots = []
for row in range(1, 9, 2):
    for side in (-1, 1): spots.append(V(side * 0.8, 0, 3.6 + row * 1.25 - 0.1))
for side in (-1, 1): spots += [V(side * 1.05, 0, 2.75), V(side * 3.1, 0, 2.1)]
base_pr = [(0.0001, 0), (0.1, 0), (0.1, 0.02), (0.07, 0.04), (0.05, 0.09), (0.09, 0.11), (0.09, 0.12), (0.0001, 0.12)]
bm_object('hurricane bases', lambda bm: [lathe(bm, base_pr, 40, Matrix.Translation(s)) for s in spots], GOLD2, True)
bm_object('candles', lambda bm: [cyl(bm, 0.045, 0.045, 0.22, Matrix.Translation(s + V(0, 0.23, 0)), 32) for s in spots], WAX, True)
glass = bm_object('hurricane glass', lambda bm: [cyl(bm, 0.085, 0.08, 0.5, Matrix.Translation(s + V(0, 0.37, 0)), 48, False) for s in spots], GLASS, True)
glass.modifiers.new('thick', 'SOLIDIFY').thickness = 0.004
for s in spots:
    f = bm_object('flame', lambda bm: bmesh.ops.create_uvsphere(bm, u_segments=12, v_segments=8, radius=0.012, matrix=Matrix.Translation(s + V(0, 0.375, 0)) @ Matrix.Diagonal((1, 2.4, 1, 1))), FLAME, True)
    f.visible_shadow = False
    pl = bpy.data.lights.new('candle', 'POINT'); pl.energy = 1.5; pl.color = (1, 0.72, 0.4); pl.shadow_soft_size = 0.01
    lo = link(bpy.data.objects.new('candle', pl)); lo.location = s + V(0, 0.4, 0)

for _ in range(1800):
    edge = random.random() < 0.65
    x = (1 if random.random() < 0.5 else -1) * rnd(0.45, 0.75) if edge else rnd(-0.45, 0.45)
    petals.add(V(x, 0.006, rnd(0.8, 16)), V(rnd(-0.15, 0.15), 1, rnd(-0.15, 0.15)), rnd(0.03, 0.045), jitter(pick([0xa3091f, 0x8c0619, 0xb5142c, 0xfff8f0, 0x7a0414])))
for _ in range(40):   # a few caught mid-air
    petals.add(V(rnd(-2.5, 2.5), rnd(0.2, 2.6), rnd(-0.5, 6)), V(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)), 0.04, jitter(pick([0xa3091f, 0xb5142c, 0x8c0619])))

for b in (roses, blossoms, leaves, moss, racemes, petals): b.build()
print('instances:', {b.name: len(b.pts) for b in (roses, blossoms, leaves, moss, racemes, petals)})

# ---------------------------------------------------------------- the camera walk (same path as the site)
KEYS = [((5.4, 3.6, 21), (0, 1.8, 0), 38), ((1.2, 2.2, 16.5), (0, 1.8, 0), 40), ((0, 1.75, 11), (0, 1.75, 0), 40),
        ((-4.6, 2.3, 7.4), (0, 1.6, 0), 40), ((-3.6, 2.1, 5.2), (0, 1.7, -0.3), 42), ((0, 1.75, 5.6), (0, 1.9, -30), 46),
        ((0, 1.85, 2.4), (0, 2.0, -60), 48), ((0, 1.8, -2.6), (0, 2.6, -120), 46)]

def catmull(points, t):
    """three.js CatmullRomCurve3.getPoint, centripetal"""
    pts = [Vector(p) for p in points]; l = len(pts)
    p = (l - 1) * t; i = math.floor(p); w = p - i
    if w == 0 and i == l - 1: i = l - 2; w = 1
    p0 = pts[i - 1] if i > 0 else pts[0] + (pts[0] - pts[1])
    p1, p2 = pts[i], pts[i + 1]
    p3 = pts[i + 2] if i + 2 < l else pts[l - 1] + (pts[l - 1] - pts[l - 2])
    d0 = ((p1 - p0).length_squared) ** 0.25; d1 = ((p2 - p1).length_squared) ** 0.25; d2 = ((p3 - p2).length_squared) ** 0.25
    if d1 < 1e-4: d1 = 1.0
    if d0 < 1e-4: d0 = d1
    if d2 < 1e-4: d2 = d1
    out = []
    for k in range(3):
        x0, x1, x2, x3 = p0[k], p1[k], p2[k], p3[k]
        t1 = ((x1 - x0) / d0 - (x2 - x0) / (d0 + d1) + (x2 - x1) / d1) * d1
        t2 = ((x2 - x1) / d1 - (x3 - x1) / (d1 + d2) + (x3 - x2) / d2) * d1
        c0, c1, c2, c3 = x1, t1, -3 * x1 + 3 * x2 - 2 * t1 - t2, 2 * x1 - 2 * x2 + t1 + t2
        out.append(c0 + c1 * w + c2 * w * w + c3 * w ** 3)
    return Vector(out)

def fov_at(u):
    x = u * (len(KEYS) - 1); i = min(math.floor(x), len(KEYS) - 2); t = x - i; s = t * t * (3 - 2 * t)
    return KEYS[i][2] + (KEYS[i + 1][2] - KEYS[i][2]) * s

cam_d = bpy.data.cameras.new('camera'); cam_d.sensor_fit = 'VERTICAL'; cam_d.sensor_height = 24
cam_d.clip_start = 0.03; cam_d.clip_end = 30000
cam_d.dof.use_dof = True; cam_d.dof.aperture_fstop = 2.8; cam_d.dof.aperture_blades = 7
cam = link(bpy.data.objects.new('camera', cam_d)); cam.rotation_mode = 'QUATERNION'
scene.camera = cam
MANDAP = V(0, 1.9, 0.4)
def place(u):
    pos = catmull([k[0] for k in KEYS], u); look = catmull([k[1] for k in KEYS], u)
    cam.location = pos
    z = (pos - look).normalized(); x = V(0, 1, 0).cross(z).normalized(); y = z.cross(x)   # three.js lookAt, y up
    cam.rotation_quaternion = Matrix((x, y, z)).transposed().to_quaternion()
    cam_d.lens = 12 / math.tan(math.radians(fov_at(u)) / 2)
    near = (pos - MANDAP).length
    # focus on the mandap on the way in, then let the focus run out to sea as the camera passes through it
    k = min(1, max(0, (u - 0.72) / 0.2))
    cam_d.dof.focus_distance = near * (1 - k) + 60 * k

# ---------------------------------------------------------------- render
r = scene.render
r.resolution_x, r.resolution_y = RES; r.resolution_percentage = 100
r.image_settings.file_format = 'PNG'; r.image_settings.color_depth = '8'
r.use_persistent_data = True
scene.view_settings.view_transform = 'AgX'
try: scene.view_settings.look = 'AgX - Medium High Contrast'
except Exception: pass
scene.view_settings.exposure = -0.4
if ENGINE == 'CYCLES':
    r.engine = 'CYCLES'
    c = scene.cycles
    c.device = 'CPU'; c.samples = SAMPLES; c.use_adaptive_sampling = True; c.adaptive_threshold = 0.03
    c.use_denoising = True
    try: c.denoiser = 'OPENIMAGEDENOISE'
    except Exception: pass
    c.max_bounces = 6; c.diffuse_bounces = 3; c.glossy_bounces = 3; c.transmission_bounces = 6; c.transparent_max_bounces = 8
    c.caustics_reflective = c.caustics_refractive = False
    c.blur_glossy = 1.0
else:
    r.engine = 'BLENDER_EEVEE'

if SAVE:
    place(0.5); bpy.ops.wm.save_as_mainfile(filepath=SAVE)

os.makedirs(OUT, exist_ok=True)
todo = ONLY or list(range(FRAMES))
import time
for f in todo:
    path = os.path.join(OUT, 'f_%03d.png' % f)
    if os.path.exists(path) and not ONLY: continue   # resume a stopped run
    t0 = time.time()
    place(f / (FRAMES - 1))
    r.filepath = path
    bpy.ops.render.render(write_still=True)
    print('frame %d done in %.1fs' % (f, time.time() - t0), flush=True)
