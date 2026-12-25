# Font Habibi real estate: detailed 3D homes, one per listing, like an architect's model in daylight.
#   Blender -b -P homes.py -- home=cottage|apartment|modern|worker tag=home-cottage [samples=128 scale=1]
# 1 unit = 1 metre. The street side is -Y.
import sys, os
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from cards_kit import *
A = args(); K = float(A.get('scale', 1)); HOME = A.get('home', 'cottage'); TAG = A.get('tag', 'home-' + HOME)
OUT3 = os.path.join(HERE, "..", "renders") + "/"
s = reset(int(1500 * K), int(1000 * K), int(A.get('samples', 128)))
if A.get('dev') == 'cpu': s.cycles.device = 'CPU'
s.view_settings.exposure = float(A.get('exp', -.35))
RR = random.Random(11)

# ---------------------------------------------------------------- materials
def _pb(m): return m.node_tree.nodes, m.node_tree.links, m.node_tree.nodes['Principled BSDF']
def _math(n, l, op, a, b=None):
    x = n.new('ShaderNodeMath'); x.operation = op
    for i, q in enumerate((a, b)):
        if q is None: continue
        if isinstance(q, (int, float)): x.inputs[i].default_value = q
        else: l.new(q, x.inputs[i])
    return x.outputs[0]
def m_bands(name, col, n_=5.0, axis=2, gap=.1, depth=.6, rough=.6, **k):
    """Grooves across one axis: weatherboards (Z), corrugated iron or cladding (X or Y), roof tile courses (Z)."""
    m = mat(name, col, rough, **k); n, l, b = _pb(m)
    g = n.new('ShaderNodeNewGeometry'); sp = n.new('ShaderNodeSeparateXYZ'); l.new(g.outputs['Position'], sp.inputs[0])
    fr = _math(n, l, 'FRACT', _math(n, l, 'MULTIPLY', sp.outputs[axis], n_))
    h_ = _math(n, l, 'GREATER_THAN', fr, gap) if gap < .45 else _math(n, l, 'ABSOLUTE', _math(n, l, 'SUBTRACT', fr, .5))
    bp = n.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = depth; bp.inputs['Distance'].default_value = .03
    l.new(h_, bp.inputs['Height']); l.new(bp.outputs[0], b.inputs['Normal']); return m
def m_brick(name, c1, c2, mortar='#d8d2c6', scale=1.0, rough=.85):
    m = mat(name, c1, rough); n, l, b = _pb(m)
    g = n.new('ShaderNodeNewGeometry'); sp = n.new('ShaderNodeSeparateXYZ'); l.new(g.outputs['Position'], sp.inputs[0])
    cb = n.new('ShaderNodeCombineXYZ'); l.new(_math(n, l, 'ADD', sp.outputs[0], sp.outputs[1]), cb.inputs[0]); l.new(sp.outputs[2], cb.inputs[1])
    br = n.new('ShaderNodeTexBrick'); br.inputs['Scale'].default_value = 4.2 * scale; br.inputs['Mortar Size'].default_value = .018
    br.inputs['Color1'].default_value = hexc(c1); br.inputs['Color2'].default_value = hexc(c2); br.inputs['Mortar'].default_value = hexc(mortar)
    br.inputs['Brick Width'].default_value = .5; br.inputs['Row Height'].default_value = .18; br.inputs['Bias'].default_value = -.2
    l.new(cb.outputs[0], br.inputs['Vector']); l.new(br.outputs['Color'], b.inputs['Base Color'])
    bp = n.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = .5; bp.inputs['Distance'].default_value = .02; bp.invert = True
    l.new(br.outputs['Fac'], bp.inputs['Height']); l.new(bp.outputs[0], b.inputs['Normal']); return m

white = mat('white', '#f6f3ec', .55); trimw = mat('trimw', '#ffffff', .4, coat=.2)
boards = m_bands('boards', '#f3efe6', 5.2, 2, .08, .7); boards_s = m_bands('boards_s', '#c9d3c3', 5.2, 2, .08, .7)
clad = m_bands('clad', '#a9774b', 7, 0, .1, .6, rough=.55, col2='#8f6238', cscale=3)
render_ = mat('render', '#eeeae2', .8, bump=.08, bscale=90)
brick = m_brick('brick', '#a65f45', '#8f4f3a'); brick2 = m_brick('brick2', '#c9b79c', '#b8a48a', '#efe9dd')
tiles = m_bands('tiles', '#3b4046', 3.4, 2, .5, 1.0, rough=.6); iron = m_bands('iron', '#7d868c', 7, 0, .5, .8, rough=.35, metal=.6)
iron_r = m_bands('iron_r', '#8a3d32', 7, 0, .5, .8, rough=.45, metal=.3)
glass = mat('glass', '#7fa6bf', .04, coat=1, spec=1, metal=.35); glass2 = mat('glass2', '#bfe0ee', .05, trans=.85, alpha=.5)
room = mat('room', '#2a2f36', .9); curtain = m_bands('curtain', '#efe8da', 14, 0, .5, .9, rough=.9); curtain2 = m_bands('curtain2', '#c9b9a6', 14, 0, .5, .9, rough=.9)
blind = m_bands('blind', '#f4f1ea', 16, 2, .12, .6, rough=.7); lampglow = mat('lampglow', '#ffcf8a', .6, emit=2.2)
pane = mat('pane', '#5f8199', .02, trans=.6, alpha=.62, spec=1, coat=1, metal=.2)
dark = mat('dark', '#30343a', .5); steel = mat('steel', '#c9cdd2', .3, metal=.9)
grass = mat('grass', '#6f9a4a', .95, col2='#58853a', cscale=1.3, bump=.6, bscale=55)
def _stripes(m):
    n, l, b = _pb(m); src = b.inputs['Base Color'].links[0].from_socket if b.inputs['Base Color'].links else None
    g = n.new('ShaderNodeNewGeometry'); sp = n.new('ShaderNodeSeparateXYZ'); l.new(g.outputs['Position'], sp.inputs[0])
    st = _math(n, l, 'GREATER_THAN', _math(n, l, 'FRACT', _math(n, l, 'MULTIPLY', sp.outputs[0], .55)), .5)
    nz = n.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = .35; nz.inputs['Detail'].default_value = 4
    f = _math(n, l, 'ADD', _math(n, l, 'MULTIPLY', st, .09), _math(n, l, 'MULTIPLY', nz.outputs[0], .22))
    mx = n.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'MULTIPLY'; mx.inputs['Factor'].default_value = 1
    if src: l.new(src, mx.inputs['A'])
    else: mx.inputs['A'].default_value = b.inputs['Base Color'].default_value
    cb = n.new('ShaderNodeCombineColor'); v = _math(n, l, 'ADD', .82, f)
    for i in range(3): l.new(v, cb.inputs[i])
    l.new(cb.outputs[0], mx.inputs['B']); l.new(mx.outputs['Result'], b.inputs['Base Color'])
_stripes(grass)
leaf = mat('leaf', '#4f7f3a', .9, sss=.15, bump=.5, bscale=14); leaf2 = mat('leaf2', '#6f9a4a', .9, sss=.15, bump=.5, bscale=14); leaf3 = mat('leaf3', '#3f6b3a', .9, bump=.5, bscale=14)
def _leafy(m, cut=.43, sc=6.5):   # ragged, see-through edges and patchy color, so crowns read as leaves, not balls
    n, l, b = _pb(m); g = n.new('ShaderNodeNewGeometry')
    nz = n.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = sc; nz.inputs['Detail'].default_value = 2.5; l.new(g.outputs['Position'], nz.inputs['Vector'])
    l.new(_math(n, l, 'GREATER_THAN', nz.outputs[0], cut), b.inputs['Alpha'])
    n2 = n.new('ShaderNodeTexNoise'); n2.inputs['Scale'].default_value = 2.2; n2.inputs['Detail'].default_value = 3; l.new(g.outputs['Position'], n2.inputs['Vector'])
    mx = n.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'MULTIPLY'; mx.inputs['Factor'].default_value = 1; mx.inputs['A'].default_value = b.inputs['Base Color'].default_value
    cb = n.new('ShaderNodeCombineColor'); v = _math(n, l, 'ADD', .55, _math(n, l, 'MULTIPLY', n2.outputs[0], .9))
    for i in range(3): l.new(v, cb.inputs[i])
    l.new(cb.outputs[0], mx.inputs['B']); l.new(mx.outputs['Result'], b.inputs['Base Color'])
hedgem = mat('hedgem', '#3f6b3a', .9, bump=.7, bscale=22)
for m_ in (leaf, leaf2, leaf3): _leafy(m_, .35, 11)
_leafy(hedgem, -1, 11)
bark = mat('bark', '#6b4a33', .9, bump=.6, bscale=30); timber = mat('timber', '#b88a5c', .6, col2='#a27447', cscale=5)
conc = mat('conc', '#cfcbc3', .85, bump=.15, bscale=40); paver = mat('paver', '#ddd5c6', .8, bump=.2, bscale=25)
road = mat('road', '#4d4f54', .9, bump=.3, bscale=120); kerb = mat('kerb', '#bdb9b1', .8)
water = mat('water', '#3fb6d6', .03, coat=1, spec=1, bump=.25, bscale=3); soil = mat('soil', '#5b4635', 1)
ACC = A.get('door', '#2f6f5e'); doorm = mat('door', ACC, .35, coat=.4); brass = mat('brass', '#c9a24a', .25, metal=1)
FLOW = [mat('fl%d' % i, c, .6) for i, c in enumerate(['#e85d75', '#f2c14e', '#ffffff', '#b07ad6', '#f08a4b'])]

# ---------------------------------------------------------------- shapes
def prism(profile, a, b, m, axis='X'):
    """Extrude a (u, z) outline along X (u = y) or along Y (u = x): gable roofs and walls."""
    bm = bmesh.new(); F = []; Bk = []
    for u, z in profile:
        F.append(bm.verts.new((a, u, z) if axis == 'X' else (u, a, z))); Bk.append(bm.verts.new((b, u, z) if axis == 'X' else (u, b, z)))
    bm.faces.new(F); bm.faces.new(list(reversed(Bk))); n = len(F)
    for i in range(n): bm.faces.new([F[i], Bk[i], Bk[(i + 1) % n], F[(i + 1) % n]])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:]); return obj('prism', from_bm(bm), m)
def gable(x0, x1, y0, y1, z, rise, m, over=.45, th=.14, axis='X'):
    """A pitched roof with its ridge along X (or Y), with eaves and thickness. Returns the roof."""
    if axis == 'X':
        c = (y0 + y1) / 2; prof = [(y0 - over, z), (c, z + rise + over * rise / ((y1 - y0) / 2)), (y1 + over, z), (y1 + over, z + th), (c, z + rise + over * rise / ((y1 - y0) / 2) + th), (y0 - over, z + th)]
        return prism(prof, x0 - over, x1 + over, m, 'X')
    c = (x0 + x1) / 2; prof = [(x0 - over, z), (c, z + rise + over * rise / ((x1 - x0) / 2)), (x1 + over, z), (x1 + over, z + th), (c, z + rise + over * rise / ((x1 - x0) / 2) + th), (x0 - over, z + th)]
    return prism(prof, y0 - over, y1 + over, m, 'Y')
def gable_wall(x0, x1, y, z, rise, m, t=.12, axis='X'):
    """The triangle of wall under a gable end."""
    if axis == 'X': return prism([(x0, z), (x1, z), ((x0 + x1) / 2, z + rise)], y - t / 2, y + t / 2, m, 'Y')
    return prism([(x0, z), (x1, z), ((x0 + x1) / 2, z + rise)], y - t / 2, y + t / 2, m, 'X')
def hip(x0, x1, y0, y1, z, rise, m, over=.5):
    x0 -= over; x1 += over; y0 -= over; y1 += over; bm = bmesh.new(); w, d = x1 - x0, y1 - y0
    base = [bm.verts.new(p) for p in ((x0, y0, z), (x1, y0, z), (x1, y1, z), (x0, y1, z))]
    if w >= d: r = [bm.verts.new((x0 + d / 2, (y0 + y1) / 2, z + rise)), bm.verts.new((x1 - d / 2, (y0 + y1) / 2, z + rise))]; fs = [(0, 1, r[1], r[0]), (1, 2, r[1]), (2, 3, r[0], r[1]), (3, 0, r[0])]
    else: r = [bm.verts.new(((x0 + x1) / 2, y0 + w / 2, z + rise)), bm.verts.new(((x0 + x1) / 2, y1 - w / 2, z + rise))]; fs = [(0, 1, r[0]), (1, 2, r[1], r[0]), (2, 3, r[1]), (3, 0, r[0], r[1])]
    for f in fs: bm.faces.new([base[q] if isinstance(q, int) else q for q in f])
    bm.faces.new(list(reversed(base))); bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:]); return obj('hip', from_bm(bm), m)

def window(c, w, h, rz=0, bars=(1, 1), sill=True, frame=trimw, deep=.09, gl=glass, shut=None):
    """A framed window on a wall face. c is the centre on the wall surface; rz turns it to face another side."""
    g = empty(c, (0, 0, rz))
    box((w + .16, .1, h + .16), frame, (0, -deep / 2 + .03, 0), par=g, b=.012)
    if gl is glass:
        box((w, .02, h), room, (0, -.012, 0), par=g, b=0)
        q = RR.random()
        if q < .7:
            cm = curtain if q < .45 else curtain2
            for sx in (-1, 1): box((w * (.2 + .1 * RR.random()), .03, h), cm, (sx * w * .38, -.03, 0), par=g, b=.004)
        else: box((w, .02, h * (.35 + .3 * RR.random())), blind, (0, -.03, h * .28), par=g, b=.002)
        if RR.random() < .3: box((w * .5, .02, h * .5), lampglow, (RR.uniform(-.1, .1) * w, -.02, -h * .2), par=g, b=0)
        box((w, .02, h), pane, (0, -deep / 2 - .01, 0), par=g, b=.002)
    else: box((w, .05, h), gl, (0, -deep / 2 - .01, 0), par=g, b=.003)
    for i in range(1, bars[0] + 1): box((.045, .06, h), frame, (-w / 2 + i * w / (bars[0] + 1), -deep / 2 - .02, 0), par=g, b=.004)
    for i in range(1, bars[1] + 1): box((w, .06, .045), frame, (0, -deep / 2 - .02, -h / 2 + i * h / (bars[1] + 1)), par=g, b=.004)
    if sill: box((w + .3, .2, .07), frame, (0, -.08, -h / 2 - .1), par=g, b=.01)
    if shut:
        for sx in (-1, 1): box((w * .42, .05, h + .1), shut, (sx * (w / 2 + w * .21 + .09), -.03, 0), par=g, b=.008)
    return g
def door(c, w=.95, h=2.1, rz=0, m=None, glassy=False, fan=False):
    g = empty(c, (0, 0, rz)); m = m or doorm
    box((w + .2, .12, h + .12), trimw, (0, 0, h / 2 + .04), par=g, b=.012)
    box((w, .07, h), glass if glassy else m, (0, -.05, h / 2), par=g, b=.01)
    if not glassy:
        for z_, hh in ((h * .28, h * .34), (h * .72, h * .3)):
            for sx in (-1, 1): box((w * .32, .03, hh), m, (sx * w * .22, -.085, z_), par=g, b=.012)
    sph(.035, brass, (w * .36, -.11, h * .47), par=g)
    if fan: box((w, .05, .32), glass, (0, -.04, h + .3), par=g, b=.004); box((w + .2, .1, .4), trimw, (0, 0, h + .3), par=g, b=.01)
    return g
def blob(r, m, loc, scale=(1, 1, 1), seed=0, rough=.34):
    o = sph(r, m, loc, scale, seg=28); t = bpy.data.textures.new('t', 'CLOUDS'); t.noise_scale = r * .55
    d = o.modifiers.new('d', 'DISPLACE'); d.texture = t; d.strength = r * rough; d.texture_coords = 'GLOBAL'; return o
def tree(x, y, h=6, r=2.0, kind=0, seed=1):
    q = random.Random(seed); m = (leaf, leaf2, leaf3)[kind % 3]
    rod((x, y, 0), (x + q.uniform(-.15, .15), y, h * .55), .16 * h / 6, bark, r2=.1 * h / 6)
    for i in range(6):
        a = q.uniform(0, 6.28); d = q.uniform(0, r * .55)
        blob(r * q.uniform(.55, .85), m if i % 3 else (leaf2 if m != leaf2 else leaf), (x + d * math.cos(a), y + d * math.sin(a), h * .62 + q.uniform(0, r * .7)), (1, 1, .85), seed + i)
    for i in range(16):   # smaller clumps on the outside, so the crown has leaves and gaps, not one ball
        a = q.uniform(0, 6.28); e = q.uniform(-.2, 1.1); d = r * (1.0 - .35 * abs(e - .4))
        blob(r * q.uniform(.22, .36), (leaf, leaf2, leaf3)[(kind + i) % 3], (x + d * math.cos(a), y + d * math.sin(a), h * .62 + e * r * .75), (1, 1, .8), seed + 20 + i, .5)
    for i in range(3):
        a = q.uniform(0, 6.28); rod((x, y, h * .4), (x + r * .5 * math.cos(a), y + r * .5 * math.sin(a), h * .62), .05 * h / 6, bark, r2=.03)
def cypress(x, y, h=4): rod((x, y, 0), (x, y, .5), .07, bark); blob(.55, leaf3, (x, y, h * .5 + .2), (1, 1, h / 1.25), 3, .2)
def hedge(x0, x1, y0, y1, h=.9, m=None):
    o = box((abs(x1 - x0), abs(y1 - y0), h), m or hedgem, ((x0 + x1) / 2, (y0 + y1) / 2, h / 2), b=.12)
    sub = o.modifiers.new('s', 'SUBSURF'); sub.subdivision_type = 'SIMPLE'; sub.levels = sub.render_levels = 4
    t = bpy.data.textures.new('t', 'CLOUDS'); t.noise_scale = .22; d = o.modifiers.new('d', 'DISPLACE'); d.texture = t; d.strength = .16; d.texture_coords = 'GLOBAL'; shade(o.data); return o
def shrub(x, y, r=.45, m=None, seed=0): return blob(r, m or leaf2, (x, y, r * .75), (1, 1, .85), seed, .4)
def bed(x0, x1, y0, y1, n=14, seed=2, flowers=True):
    q = random.Random(seed); box((x1 - x0, y1 - y0, .1), soil, ((x0 + x1) / 2, (y0 + y1) / 2, .04), b=.03)
    for i in range(n):
        x, y = q.uniform(x0 + .2, x1 - .2), q.uniform(y0 + .15, y1 - .15); r = q.uniform(.18, .34)
        blob(r, (leaf, leaf2, leaf3)[i % 3], (x, y, r * .8), (1, 1, .8), i, .4)
        if flowers:
            for j in range(5): a = q.uniform(0, 6.28); sph(.05, FLOW[(i + j) % 5], (x + r * .7 * math.cos(a), y + r * .7 * math.sin(a), r * 1.25 + q.uniform(-.08, .1)))
def pickets(x0, x1, y, h=1.0, gate=None):
    x = x0
    while x <= x1 + 1e-6:
        if not gate or not (gate[0] < x < gate[1]):
            box((.07, .025, h), trimw, (x, y, h / 2 + .05), b=.006); cyl(.035, .03, trimw, (x, y, h + .05), rot=(math.pi / 2, 0, 0), seg=3)
        x += .13
    for z_ in (.3, h - .15):
        for a, b in ([(x0, gate[0]), (gate[1], x1)] if gate else [(x0, x1)]): box((b - a, .04, .06), trimw, ((a + b) / 2, y + .03, z_), b=.005)
    for x in ([x0, x1] + (list(gate) if gate else [])): box((.11, .11, h + .2), trimw, (x, y + .03, (h + .2) / 2), b=.01); sph(.07, trimw, (x, y + .03, h + .26))
def letterbox(x, y): box((.1, .1, 1.0), dark, (x, y, .5), b=.01); box((.34, .26, .24), dark, (x, y, 1.06), b=.02); box((.2, .01, .03), brass, (x, y - .135, 1.1))
def bins(x, y):
    for i, c in enumerate(('#c8402f', '#e2b93b')):
        g = empty((x + i * .72, y, 0)); bm_ = mat('binb', '#3c4a3f', .6)
        box((.56, .66, .95), bm_, (0, 0, .55), par=g, b=.04); box((.6, .72, .07), mat('lid%d' % i, c, .5), (0, 0, 1.06), par=g, b=.02)
        for sx in (-.2, .2): cyl(.09, .05, dark, (sx, .3, .09), rot=(0, math.pi / 2, 0), par=g)
def pot(x, y, z=0, r=.22, m=None, seed=0):
    cyl(r * .72, r * 1.5, m or mat('terra', '#b8694a', .8), (x, y, z), base=True, r2=r); blob(r * 1.15, (leaf2, leaf, leaf3)[seed % 3], (x, y, z + r * 2.1), (1, 1, 1.1), seed, .45)
def mat_(x, y, z, w=.9): box((w, .5, .025), mat('doormat', '#8a6a48', 1, bump=.6, bscale=200), (x, y, z), b=.004)
def bench(x, y, z=0, rz=0, m=None):
    g = empty((x, y, z), (0, 0, rz)); m = m or timber
    for i in range(4): box((1.3, .09, .03), m, (0, -.16 + i * .11, .45), par=g, b=.004)
    for i in range(3): box((1.3, .03, .09), m, (0, .2, .6 + i * .12), par=g, b=.004)
    for sx in (-.58, .58): box((.05, .45, .45), dark, (sx, 0, .22), par=g, b=.004); box((.05, .05, .45), dark, (sx, .2, .66), par=g, b=.004)
def bike(x, y, z=0, rz=0, c='#d2553f'):
    g = empty((x, y, z), (0, 0, rz), ); fm = mat('bike' + c, c, .35, coat=.5); g.rotation_euler[1] = .12
    for wx in (-.52, .52):
        bpy.ops.mesh.primitive_torus_add(major_radius=.33, minor_radius=.022, location=(wx, 0, .35), rotation=(math.pi / 2, 0, 0)); t = bpy.context.object; t.data.materials.append(dark); t.parent = g; shade(t.data)
        cyl(.03, .05, steel, (wx, 0, .35), rot=(math.pi / 2, 0, 0), par=g)
    P = {'bb': (-.05, 0, .33), 'seat': (-.2, 0, .82), 'head': (.36, 0, .85), 'rear': (-.52, 0, .35), 'front': (.52, 0, .35)}
    for a, b in (('bb', 'seat'), ('bb', 'head'), ('seat', 'head'), ('rear', 'bb'), ('rear', 'seat'), ('head', 'front')): rod(P[a], P[b], .017, fm, par=g)
    rod((.36, 0, .85), (.33, 0, 1.0), .014, steel, par=g); rod((.33, -.22, 1.0), (.33, .22, 1.0), .014, dark, par=g); box((.24, .1, .04), dark, (-.22, 0, .9), par=g, b=.015)
def hose(x, y): 
    bpy.ops.mesh.primitive_torus_add(major_radius=.22, minor_radius=.05, location=(x, y, .45), rotation=(math.pi / 2, 0, 0)); t = bpy.context.object; t.data.materials.append(mat('hose', '#3f8a55', .5)); shade(t.data)
def gutter(x0, x1, y, z, ax='X', m=None):
    if ax == 'X': rod((x0, y, z), (x1, y, z), .06, m or trimw)
    else: rod((y, x0, z), (y, x1, z), .06, m or trimw)
def chimney(x, y, z0, h, m=None, w=.7):
    box((w, w, h), m or brick, (x, y, z0 + h / 2), b=.01); box((w + .14, w + .14, .12), m or brick, (x, y, z0 + h + .05), b=.01)
    for sx in (-.15, .15): cyl(.1, .3, mat('pot', '#b8694a', .7), (x + sx, y, z0 + h + .1), base=True)
def steps(x, y, w, n=2, m=None, rise=.17, run=.3):
    for i in range(n): box((w, run * (n - i), rise), m or conc, (x, y - run * (n - i) / 2, rise * (i + .5)), b=.008)
def site(front=-9.5, w=34, drive=None, path=None, lawn=True):
    """Lawn, footpath, kerb, road and the fences and trees behind, so no render looks out on nothing."""
    box((300, 200, .2), grass if lawn else paver, (0, front - 3.0 + 100, -.1), b=0)
    box((300, 1.6, .12), paver, (0, front - .8, .0), b=.01)                 # footpath
    box((300, 1.4, .1), grass, (0, front - 2.3, -.01), b=0)                  # nature strip
    box((300, .25, .2), kerb, (0, front - 3.1, .0), b=.02); box((300, 60, .1), road, (0, front - 33.2, -.06), b=0)
    for i in range(-40, 41): box((.02, 1.6, .125), kerb, (i * 1.5, front - .8, .0), b=0)
    for i in range(-8, 9): box((2.6, .14, .11), white, (i * 5.5, front - 9.2, -.055), b=0)
    if drive: box((drive[1] - drive[0], -front + drive[2] + 3, .06), conc, ((drive[0] + drive[1]) / 2, (front - 3 + drive[2]) / 2, .02), b=.01)
    if path:
        y = path[1]
        while y > front + .2: box((path[2], .55, .05), paver, (path[0], y - .3, .03), b=.012); y -= .62
    for x in (-w / 2, w / 2): box((.08, 26, 1.8), timber, (x, 4, .9), b=.01)   # side fences
    box((w, .08, 1.8), timber, (0, 15, .9), b=.01)
    q = random.Random(5)
    for sx, wc, rc_ in ((-1, '#d9cdb8', tiles), (1, '#c3ccd4', iron_r)):   # the neighbours, so the street carries on
        nx = sx * (w / 2 + 9.5); nm = mat('nb%d' % sx, wc, .7)
        box((10, 9, 3.0), nm, (nx, 1, 1.5), b=.01); gable(nx - 5, nx + 5, -3.5, 5.5, 3.0, 2.2, rc_)
        for sy in (-1, 1): gable_wall(-3.5, 5.5, nx + sy * 5, 3.0, 2.2, nm, axis='Y')
        window((nx - 2.5, -3.5, 1.7), 1.6, 1.4); window((nx + 2.2, -3.5, 1.7), 1.6, 1.4); door((nx, -3.5, .1), m=mat('nd%d' % sx, '#55606b', .4))
        hedge(nx - 7, nx + 7, front + .2, front + .7, .9)
    for i in range(14): tree(-70 + i * 11 + q.uniform(-2, 2), 34 + q.uniform(0, 10), q.uniform(9, 14), q.uniform(3.4, 4.6), i, 90 + i)
    for i in range(9): tree(-26 + i * 6.5 + q.uniform(-1, 1), 19 + q.uniform(0, 4), q.uniform(7, 11), q.uniform(2.6, 3.6), i, 40 + i)
    for sx in (-1, 1):
        for j in range(3): tree(sx * (w / 2 + 4 + q.uniform(0, 3)), -2 + j * 7, q.uniform(6, 9), q.uniform(2.2, 3), j + 1, 60 + j + (5 if sx > 0 else 0))

# ---------------------------------------------------------------- the four homes
def cottage():
    """12 Wattle Lane: white weatherboard, charcoal tiles, a front gable with a bay window and a porch."""
    site(drive=(5.6, 8.6, -1), path=(1.6, -4.2, 1.3))
    W, D, H = 11, 8, 2.9; box((W, D, H), boards, (0, 0, H / 2 + .35), b=.01); box((W + .1, D + .1, .4), brick2, (0, 0, .2), b=.01)
    gable(-W / 2, W / 2, -D / 2, D / 2, H + .35, 2.4, tiles)
    for sx in (-1, 1): gable_wall(-D / 2, D / 2, sx * (W / 2 - .0), H + .35, 2.4, boards, axis='Y')
    # front room pushed forward under its own gable
    bx = -2.9; box((4.4, 2.2, H), boards, (bx, -D / 2 - 1.0, H / 2 + .35), b=.01); box((4.5, 2.3, .4), brick2, (bx, -D / 2 - 1.0, .2), b=.01)
    gable(bx - 2.2, bx + 2.2, -D / 2 - 2.1, -D / 2 + 2.5, H + .35, 1.7, tiles, over=.4, axis='Y')
    gable_wall(bx - 2.2, bx + 2.2, -D / 2 - 2.1, H + .35, 1.7, boards)
    cyl(.28, .06, trimw, (bx, -D / 2 - 2.18, H + 1.0), rot=(math.pi / 2, 0, 0)); cyl(.2, .08, glass, (bx, -D / 2 - 2.2, H + 1.0), rot=(math.pi / 2, 0, 0))
    yb = -D / 2 - 2.1; window((bx, yb, 1.9), 2.3, 1.5, bars=(2, 1)); box((2.9, .5, .5), boards, (bx, yb - .2, .75), b=.01)
    # porch
    px0, px1, py = -.6, W / 2, -D / 2 - 1.9
    box((px1 - px0, 1.9, .12), timber, ((px0 + px1) / 2, -D / 2 - .95, .42), b=.01)
    prism([(py - .25, H + .05), (-D / 2, H + .55), (-D / 2, H + .63), (py - .25, H + .13)], px0, px1 + .3, tiles, 'X')
    for x in (px0 + .12, 2.0, px1 - .12): box((.13, .13, H - .35), trimw, (x, py + .1, .48 + (H - .35) / 2), b=.012); box((.26, .26, .1), trimw, (x, py + .1, .53), b=.01)
    for a, b in ((px0 + .12, 2.0), (2.0, px1 - .12)): box((b - a, .05, .07), trimw, ((a + b) / 2, py + .1, 1.35), b=.005) if a > 1.9 else None
    x = 2.1
    while x < px1 - .15: box((.045, .045, .82), trimw, (x, py + .1, .92), b=.004); x += .14
    door((1.3, -D / 2, .48), fan=True); steps(1.3, py + .05, 1.5, 2); window((3.7, -D / 2, 1.95), 1.5, 1.45, bars=(1, 1))
    window((W / 2, -1.5, 1.95), 1.2, 1.3, rz=math.pi / 2); window((W / 2, 1.8, 1.95), 1.2, 1.3, rz=math.pi / 2)
    window((-W / 2, 1.5, 1.95), 1.2, 1.3, rz=-math.pi / 2)
    chimney(3.4, 1.2, H + 1.6, 2.1); gutter(-W / 2 - .45, W / 2 + .45, -D / 2 - .47, H + .36)
    box((2.8, .08, 2.2), m_bands('gdoor', '#e9e5dc', 4.5, 2, .06, .5), (7.1, -1.0, 1.1), b=.01); box((3.4, 5, 2.6), boards, (7.1, 1.55, 1.3), b=.01)  # garage
    gable(5.4, 8.8, -1.0, 4.1, 2.6, 1.0, tiles, over=.3, axis='Y'); gable_wall(5.4, 8.8, -1.0, 2.6, 1.0, boards)
    bed(-5.4, -.9, -7.9, -6.6, 12, 3); bed(2.2, 5.2, -6.6, -5.9, 7, 4); hedge(-16, -1.2, -9.3, -8.8, .8); hedge(2.9, 5.2, -9.3, -8.8, .8)
    bins(9.3, -.4); mat_(1.3, -D / 2 - .45, .49); pot(2.3, -D / 2 - .35, .48, .2, seed=1); pot(.35, -D / 2 - .35, .48, .16, seed=2); bench(3.9, -D / 2 - .5, .48, 0)
    bike(-.2, -D / 2 - 2.35, 0, .1); hose(-5.3, -3.9)
    tree(-11.5, -2.5, 6.5, 2.3, 1, 7); tree(11, 3, 7, 2.4, 0, 8); shrub(-6, -5.6, .55, leaf, 1); shrub(4.6, -5.3, .4, leaf3, 2); letterbox(.7, -9.2)
    return (1.2, -1.5, 2.0), (-14.5, -27, 9.0), 50

def apartment():
    """4/27 Harbor Street: three floors, brick below and render above, glass balconies, a roof terrace."""
    site(front=-8.5, w=40, lawn=True, path=(0, -5.2, 2.2))
    W, D, FH = 15, 10, 3.1; H = FH * 3
    box((W, D, FH), brick, (0, 0, FH / 2), b=.01); box((W, D, FH * 2), render_, (0, 0, FH * 2), b=.01)
    box((W + .3, D + .3, .22), conc, (0, 0, H + .11), b=.02); box((W + .1, D + .1, .9), render_, (0, 0, H + .55), b=.02); box((W - .5, D - .5, .1), conc, (0, 0, H + .3), b=0)
    for f in (1, 2): box((W + .16, D + .16, .16), conc, (0, 0, FH * f), b=.01)
    yf = -D / 2
    for f in range(3):
        z = FH * f
        for i, x in enumerate((-5.2, -1.75, 1.75, 5.2)):
            if (i in (0, 3)) and f > 0:                                   # balcony with sliding doors
                box((3.2, 1.5, .16), conc, (x, yf - .75, z + .02), b=.01)
                box((3.1, .03, 1.0), glass2, (x, yf - 1.47, z + .62), b=.002)
                for sx in (-1, 1): box((.03, 1.45, 1.0), glass2, (x + sx * 1.55, yf - .75, z + .62), b=.002)
                rod((x - 1.58, yf - 1.48, z + 1.14), (x + 1.58, yf - 1.48, z + 1.14), .025, steel)
                window((x, yf, z + 1.25), 2.6, 2.2, bars=(1, 0), sill=False, frame=dark)
                box((.5, .5, .45), dark, (x - 1.1, yf - 1.0, z + .32), b=.03); shrub(x - 1.1, yf - 1.0, .28, leaf2, i + f).location.z += z + .45
            elif f == 0 and i in (1, 2): continue
            else: window((x, yf, z + 1.65), 2.0 if f else 2.4, 1.6, bars=(1, 0), frame=dark)
    # entry
    box((4.2, 1.8, .18), dark, (0, yf - .9, 2.75), b=.02)
    for sx in (-1, 1): rod((sx * 1.9, yf - 1.65, 0), (sx * 1.9, yf - 1.65, 2.7), .05, dark)
    door((-.52, yf, 0), 1.0, 2.3, glassy=True); door((.52, yf, 0), 1.0, 2.3, glassy=True); box((2.6, 1.8, .1), paver, (0, yf - .9, .05), b=.01)
    text_ok = None
    for f in range(3):
        for y in (-2.6, 2.4):
            window((W / 2, y, FH * f + 1.65), 1.6, 1.5, rz=math.pi / 2, frame=dark); window((-W / 2, y, FH * f + 1.65), 1.6, 1.5, rz=-math.pi / 2, frame=dark)
    box((3, 2.4, 1.6), render_, (3.5, 1.5, H + 1.6), b=.02); box((3.4, 2.8, .12), conc, (3.5, 1.5, H + 2.45), b=.02)   # lift overrun
    for x in (-5.5, -4.0, -2.5): box((1.1, 1.1, .5), timber, (x, -2.8, H + .6), b=.03); shrub(x, -2.8, .5, leaf, int(x * 3)).location.z += H + .7
    box((6.5, 1.0, .5), brick, (-4.6, yf - 2.4, .25), b=.02); bed(-7.8, -1.4, yf - 2.8, yf - 2.0, 9, 6); box((6.5, 1.0, .5), brick, (4.6, yf - 2.4, .25), b=.02); bed(1.4, 7.8, yf - 2.8, yf - 2.0, 9, 7)
    tree(-13.5, -4.5, 7.5, 2.4, 2, 3); tree(11.5, -6.2, 7.5, 2.5, 0, 4); hedge(-19, -9, -8.3, -7.8, 1.0); hedge(9, 19, -8.3, -7.8, 1.0)
    for x in (-6.5, 6.5): cypress(x, yf - 1.2, 3.2)
    for sx in (-1, 1): pot(sx * 1.6, yf - 1.3, .1, .28, mat('potd', '#3a3d42', .6), seed=sx + 1)
    bike(3.2, yf - .35, 0, 0, '#3f7fa8'); bike(4.1, yf - .35, 0, 0, '#e2b93b'); bench(-3.6, yf - 1.2, 0, math.pi); bins(8.6, -3.5)
    for (x, f, c) in ((-5.2, 1, '#e85d75'), (5.2, 2, '#f2c14e'), (5.2, 1, '#ffffff')):   # things people leave on balconies
        box((.5, .5, .04), white, (x + .7, yf - .8, FH * f + .75), b=.01); cyl(.03, .7, steel, (x + .7, yf - .8, FH * f + .05), base=True)
        box((.45, .45, .45), mat('chair' + c, c, .6), (x + .1, yf - .8, FH * f + .32), b=.05)
    return (0, -1.5, 4.3), (-21, -33, 12.5), 50

def modern():
    """8 Orchard Road: two storeys of render, timber and glass, a wide garage and a pool."""
    site(drive=(5.2, 11.4, -2), path=(1.2, -4.2, 1.5))
    box((12, 8.5, 3.0), render_, (-1, 0, 1.5), b=.01); box((12.9, 9.3, .2), white, (-1, 0, 3.1), b=.03)
    box((9.0, 7.6, 2.9), clad, (-2.6, -.9, 4.65), b=.01); box((10.0, 8.6, .22), white, (-2.6, -.9, 6.2), b=.03)       # upper floor, pushed forward
    yf = -4.25; window((-3.4, yf, 1.45), 5.4, 2.5, bars=(3, 0), sill=False, frame=dark); door((1.2, yf, 0), 1.2, 2.5, m=mat('pdoor', '#b88a5c', .5, coat=.3))
    box((.5, .3, 2.9), render_, (2.3, yf - .1, 1.45), b=.01)
    yu = -4.7; window((-2.6, yu, 4.75), 7.4, 1.9, bars=(4, 0), sill=False, frame=dark)
    box((9.0, 1.2, .14), conc, (-2.6, yu - .55, 3.3), b=.01); box((9.0, .03, 1.0), glass2, (-2.6, yu - 1.13, 3.87), b=.002)       # upper balcony
    rod((-7.1, yu - 1.14, 4.38), (1.9, yu - 1.14, 4.38), .025, steel)
    box((6.4, 6.6, 2.9), render_, (8.3, .9, 1.45), b=.01); box((7.0, 7.2, .2), white, (8.3, .9, 3.0), b=.03)                       # garage
    box((5.2, .08, 2.3), m_bands('gdoor2', '#55595f', 3.5, 2, .05, .6, rough=.4), (8.3, -2.44, 1.15), b=.01)
    window((-7, 0, 1.6), 2.4, 1.6, rz=-math.pi / 2, frame=dark, bars=(1, 0)); window((-7.1, -1.2, 4.75), 2.6, 1.6, rz=-math.pi / 2, frame=dark, bars=(1, 0))
    # pool and deck on the left
    box((8.4, 5.2, .12), timber, (-12.2, -1.2, .06), b=.01); box((6.4, 3.2, .16), conc, (-12.2, -1.2, .1), b=.02); box((5.9, 2.7, .1), water, (-12.2, -1.2, .16), b=0)
    for i in range(2):
        g = empty((-11 - i * 1.6, 2.4, .12), (0, 0, .15)); box((.65, 1.8, .1), white, (0, 0, .3), par=g, b=.02); box((.65, .7, .1), white, (0, .95, .52), (.6, 0, 0), par=g, b=.02)
        for sx in (-.28, .28):
            for sy in (-.7, .5): box((.05, .05, .28), dark, (sx, sy, .14), par=g)
    cyl(.03, 2.3, steel, (-14.3, 2.4, 0), base=True); cyl(1.3, .25, mat('umb', '#f3efe6', .8), (-14.3, 2.4, 2.25), r2=.05, seg=10)
    box((12.5, .03, 1.2), glass2, (-12.2, -4.1, .7), b=.002)
    hedge(-17, -8, 3.6, 4.3, 1.6); hedge(-17, 3.5, -9.3, -8.8, .7); bed(-6.4, .1, -5.3, -4.6, 9, 9, False)
    for x in (-5.5, -3, -.5): cypress(x, -4.95, 2.6)
    mat_(1.2, yf - .4, .01, 1.1); pot(.2, yf - .45, 0, .3, mat('potw', '#ecebe6', .5), seed=2); pot(2.9, yf - .5, 0, .3, mat('potw', '#ecebe6', .5), seed=0); bins(12.2, -1.6)
    sph(.3, mat('ball', '#e85d75', .4), (-9.2, -3.2, .3)); box((1.6, .7, .03), mat('towel', '#f2c14e', .9), (-11, 2.35, .47), (0, 0, .15), b=.01)
    tree(-16, -6, 7, 2.4, 1, 12); tree(13.5, 6, 8, 2.8, 2, 13); shrub(3.4, -4.9, .5, leaf, 4); letterbox(4.6, -9.2)
    return (-2.2, -1.5, 2.5), (-20, -30, 10.5), 50

def worker():
    """31 Mill Street: a renovated worker's cottage. Iron roof, bullnose verandah, picket fence, cottage garden."""
    site(path=(0, -5.9, 1.2))
    W, D, H = 8.2, 9.5, 3.1; box((W, D, H), boards_s, (0, 0, H / 2 + .5), b=.01); box((W + .1, D + .1, .55), brick, (0, 0, .27), b=.01)
    hip(-W / 2, W / 2, -D / 2, D / 2, H + .5, 2.3, iron_r, over=.35); gutter(-W / 2 - .35, W / 2 + .35, -D / 2 - .37, H + .5)
    yf = -D / 2; vd = 2.0
    box((W + .4, vd, .14), timber, (0, yf - vd / 2, .5), b=.01); box((W + .4, .1, .5), brick, (0, yf - vd + .05, .25), b=.01)
    pts = [(yf - vd - .15 + (vd + .15) * (1 - math.cos(a)) , H + .1 - .75 + .75 * math.sin(a)) for a in [i * math.pi / 2 / 10 for i in range(11)]]   # bullnose curve
    prof = [(yf - vd - .15 + .9 * (1 - math.cos(a)), H - .45 + .55 * math.sin(a)) for a in [i * math.pi / 2 / 8 for i in range(9)]] + [(yf, H + .32)]
    prism(prof + [(u, z + .06) for u, z in reversed(prof)], -W / 2 - .3, W / 2 + .3, iron, 'X')
    for x in (-W / 2 - .05, -1.25, 1.25, W / 2 + .05):
        box((.12, .12, H - .55), trimw, (x, yf - vd + .12, .57 + (H - .55) / 2), b=.012)
        for sx in (-1, 1):
            if abs(x + sx * .4) < W / 2 + .1: prism([(x + sx * .06, H - .05), (x + sx * .55, H - .05), (x + sx * .06, H - .55)], yf - vd + .09, yf - vd + .15, trimw, 'Y')
    box((W + .3, .05, .16), trimw, (0, yf - vd + .12, H - .0), b=.005)
    door((0, yf, .57), 1.0, 2.15, fan=True, m=mat('rdoor', '#a8342b', .35, coat=.4)); steps(0, yf - vd, 1.6, 3, timber)
    for x in (-2.6, 2.6): window((x, yf, 2.15), 1.15, 1.75, bars=(0, 1), shut=None)
    window((W / 2, -1.6, 2.15), 1.1, 1.6, rz=math.pi / 2, bars=(0, 1)); window((W / 2, 2.2, 2.15), 1.1, 1.6, rz=math.pi / 2, bars=(0, 1)); window((-W / 2, 0.5, 2.15), 1.1, 1.6, rz=-math.pi / 2, bars=(0, 1))
    chimney(-2.2, 1.5, H + 1.3, 2.4); chimney(2.4, -1.0, H + 1.5, 1.9)
    cyl(1.0, 2.0, m_bands('tank', '#8f9aa0', 9, 2, .5, .7, rough=.4, metal=.5), (5.6, 2.5, 0), base=True); cyl(1.02, .08, iron, (5.6, 2.5, 2.0), base=True)
    pickets(-8.5, 8.5, -9.3, 1.0, gate=(-.75, .75))
    bed(-7.6, -1.1, -8.9, -7.4, 16, 21); bed(1.1, 7.6, -8.9, -7.4, 16, 22); bed(-4.2, -1.0, -7.2, -6.9, 5, 23); bed(1.0, 4.2, -7.2, -6.9, 5, 24)
    for x in (-3.3, 3.3): shrub(x, yf - vd - .5, .5, leaf, int(x))
    mat_(0, yf - .4, .58); pot(-.95, yf - .35, .57, .2, seed=1); pot(.95, yf - .35, .57, .2, seed=0); bench(2.7, yf - .45, .57, 0, trimw); bike(-2.9, yf - 1.25, .57, 0, '#3f7fa8'); bins(-5.9, 1.5); hose(4.25, -1.5)
    for i in range(5): pot(-3.3 + i * .36, yf - vd + .25, .57, .1 + .02 * (i % 2), seed=i)
    tree(-9.6, -1.5, 6.2, 2.2, 0, 31); tree(8.6, 4, 6.8, 2.3, 1, 32); box((1.5, .5, .06), timber, (-5.9, -4.3, .45), b=.01); box((1.5, .06, .5), timber, (-5.9, -4.05, .72), (-.15, 0, 0), b=.01)
    for sx in (-.6, .6): box((.06, .45, .45), dark, (-5.9 + sx, -4.3, .22))
    return (.3, -2.2, 2.0), (-13, -25, 8.2), 50

HOMES = {'cottage': cottage, 'apartment': apartment, 'modern': modern, 'worker': worker}
target, cam, lens = HOMES[HOME]()
if A.get('view', 'eye') == 'eye':   # stand across the street like a listing photo, not above like a model
    target, cam, lens = {'cottage': ((.6, -2, 2.3), (-9.5, -19.5, 2.6), 34), 'apartment': ((0, -2, 4.6), (-13, -23, 3.0), 27),
                         'modern': ((-1.6, -1.5, 2.8), (-14.5, -20.5, 2.8), 30), 'worker': ((.3, -2.5, 2.2), (-8.5, -18.5, 2.5), 34)}[HOME]
# ---------------------------------------------------------------- daylight
world('#dfeaf5', 1.0, '#8dbbea')
try:   # a real sky behind the trees
    wn, wl = s.world.node_tree.nodes, s.world.node_tree.links; bgn = [x for x in wn if x.type == 'BACKGROUND'][0]
    sky = wn.new('ShaderNodeTexSky')
    for k_, v_ in (('sun_disc', False), ('sun_elevation', math.radians(38)), ('sun_rotation', math.radians(140))):
        try: setattr(sky, k_, v_)
        except Exception as e: print('sky', k_, e)
    wl.new(sky.outputs[0], bgn.inputs['Color']); bgn.inputs['Strength'].default_value = float(A.get('sky', .2)); print('SKY', sky.sky_type)
except Exception as e: print('SKYFAIL', e)
d = bpy.data.lights.new('sun', 'SUN'); d.energy = 3.7; d.angle = math.radians(2.0); d.color = hexc('#ffecd0')[:3]
o = bpy.data.objects.new('sun', d); o.rotation_euler = (math.radians(57), 0, math.radians(-48)); link(o)
camera(cam, target, lens)
os.makedirs(OUT3, exist_ok=True)
render(OUT3 + TAG + ".png")
print("ALLDONE")
