# Font Habibi fashion store: clothes on a tailor's dress form, with real simulated cloth.
# Rendered alone on a transparent film (the page picks the backdrop), then as a mask (R = fabric)
# so the page can tint a white-fabric render to any color.
#   Blender -b -P dress.py -- item=dress fabric=silk col=#b4543c tag=dress-silk [mode=mask] [samples=128 scale=1 frames=70]
import sys, os
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from cards_kit import *
from mathutils import Vector
A = args(); K = float(A.get('scale', 1)); MODE = A.get('mode', 'beauty')
ITEM = A.get('item', 'dress'); FAB = A.get('fabric', 'silk'); COL = A.get('col', '#1f5a48' if A.get('item', 'dress') == 'dress' else '#8a8a8a'); TAG = A.get('tag', ITEM + '-' + FAB)
FRAMES = int(A.get('frames', 70))
OUT3 = os.path.join(HERE, "..", "renders") + "/"
s = reset(int(1000 * K), int(1250 * K), int(A.get('samples', 128)))
s.render.film_transparent = True
if A.get('dev') == 'cpu': s.cycles.device = 'CPU'
s.view_settings.exposure = -.1

# ---------------------------------------------------------------- the dress form
KEYS = [  # z, rx, ry, y offset (front is -y)
    (.86, .180, .150, 0), (.95, .190, .158, .004), (1.02, .160, .128, 0), (1.08, .134, .108, 0), (1.16, .146, .120, -.004),
    (1.24, .162, .140, -.014), (1.30, .170, .150, -.020), (1.36, .176, .128, -.008), (1.42, .186, .100, 0), (1.455, .168, .086, 0),
    (1.485, .098, .068, 0), (1.505, .060, .058, 0), (1.56, .055, .055, 0)]
def form_at(z):
    z = max(KEYS[0][0], min(KEYS[-1][0], z))
    for a, b in zip(KEYS, KEYS[1:]):
        if a[0] <= z <= b[0]:
            t = (z - a[0]) / (b[0] - a[0]); t = t * t * (3 - 2 * t)
            return tuple(a[i] + (b[i] - a[i]) * t for i in (1, 2, 3))
def ring(bm, z, rx, ry, yo, n, wob=None):
    out = []
    for i in range(n):
        th = 2 * math.pi * i / n; k = wob(th) if wob else 1
        out.append(bm.verts.new((rx * k * math.cos(th), yo + ry * k * math.sin(th), z)))
    return out
def skin_rings(bm, rings):
    for A_, B_ in zip(rings, rings[1:]):
        n = len(A_)
        for i in range(n): bm.faces.new([A_[i], A_[(i + 1) % n], B_[(i + 1) % n], B_[i]]).smooth = True

linen = mat('linen', '#e7dccb', .92, bump=.25, bscale=420, sheen=.3)
wood = mat('wood', '#9a6a40', .45, col2='#84572f', cscale=14, coat=.3)
brass = mat('brass', '#c9a24a', .3, metal=1)
bm = bmesh.new(); N = 64; rings = []
z = KEYS[0][0]
while z <= KEYS[-1][0] + 1e-6:
    rings.append(ring(bm, z, *form_at(z), N)); z += .012
skin_rings(bm, rings)
bm.faces.new(list(reversed(rings[0]))); bm.faces.new(rings[-1])
form = obj('form', from_bm(bm), linen)
ss = form.modifiers.new('ss', 'SUBSURF'); ss.levels = ss.render_levels = 1
bpy.context.view_layer.update(); bake_mods(form); shade(form.data)
# stand
cyl(.02, .86, wood, (0, 0, 0), base=True, b=.004); cyl(.21, .035, wood, (0, 0, 0), base=True, b=.012); cyl(.035, .05, brass, (0, 0, .80), base=True, b=.006)
cyl(.06, .018, wood, (0, 0, 1.56), base=True, b=.006); sph(.028, wood, (0, 0, 1.60)); cyl(.012, .03, brass, (0, 0, 1.575), base=True)
bpy.ops.mesh.primitive_plane_add(size=40, location=(0, 0, 0)); catcher = bpy.context.object; catcher.is_shadow_catcher = True

# ---------------------------------------------------------------- the fabric
FABRICS = {  # rough, sheen, bump, bump scale, bending, mass
    'silk': (.4, .4, .05, 900, .06, .16), 'linen': (.88, .5, .5, 520, 1.6, .3),
    'cotton': (.75, .4, .25, 700, .6, .25), 'velvet': (.95, 1.0, .12, 900, .9, .35)}
fr, fsh, fbu, fbs, bend, mass = FABRICS[FAB]
fab = mat('g_fabric', COL, fr, sheen=fsh, bump=fbu, bscale=fbs, spec=.35)
if FAB == 'velvet': fab.node_tree.nodes['Principled BSDF'].inputs['Sheen Roughness'].default_value = .25
GROUP = {'g_fabric': 0}
# soft creases on top of the weave, so the cloth never reads as rubber
_n, _l = fab.node_tree.nodes, fab.node_tree.links
_bp = [x for x in _n if x.type == 'BUMP'][0]; _src = _bp.inputs['Height'].links[0].from_socket
_geo = [x for x in _n if x.type == 'NEW_GEOMETRY'][0]
_cr = _n.new('ShaderNodeTexNoise'); _cr.inputs['Scale'].default_value = 9; _cr.inputs['Detail'].default_value = 3; _cr.inputs['Roughness'].default_value = .45
_mp = _n.new('ShaderNodeMapping'); _mp.inputs['Scale'].default_value = (1, 1, .6); _l.new(_geo.outputs['Position'], _mp.inputs['Vector']); _l.new(_mp.outputs[0], _cr.inputs['Vector'])
_mx = _n.new('ShaderNodeMath'); _mx.operation = 'MULTIPLY_ADD'; _mx.inputs[1].default_value = float(A.get('crease', 9)); _l.new(_cr.outputs[0], _mx.inputs[0]); _l.new(_src, _mx.inputs[2]); _l.new(_mx.outputs[0], _bp.inputs['Height'])
fab.node_tree.nodes['Principled BSDF'].inputs['Sheen Roughness'].default_value = .3
# seams and stitching, drawn from where each point sat on the pattern before the cloth fell (attribute "rest")
def _m(op, a, b=None):
    x = _n.new('ShaderNodeMath'); x.operation = op
    for i, q in enumerate((a, b)):
        if q is None: continue
        if isinstance(q, (int, float)): x.inputs[i].default_value = q
        else: _l.new(q, x.inputs[i])
    return x.outputs[0]
_at = _n.new('ShaderNodeAttribute'); _at.attribute_name = 'rest'; _sp = _n.new('ShaderNodeSeparateColor'); _l.new(_at.outputs['Color'], _sp.inputs[0])
_r, _g, _b = _sp.outputs[0], _sp.outputs[1], _sp.outputs[2]
_side = _m('LESS_THAN', _m('MINIMUM', _m('ABSOLUTE', _m('SUBTRACT', _r, .25)), _m('ABSOLUTE', _m('SUBTRACT', _r, .75))), .0011)
_dash = _m('GREATER_THAN', _m('SINE', _m('MULTIPLY', _r, 2600)), -.25)
_band = lambda v, lo, hi: _m('MULTIPLY', _m('GREATER_THAN', v, lo), _m('LESS_THAN', v, hi))
_hem = _m('MULTIPLY', _band(_g, .016, .0185), _dash); _hem2 = _band(_g, -1, .0012)
_nk = _m('MULTIPLY', _band(_b, .07, .095), _dash)
_seam = _m('MAXIMUM', _m('MAXIMUM', _side, _hem), _m('MAXIMUM', _nk, _hem2))
_bs = fab.node_tree.nodes['Principled BSDF']; _mc = _n.new('ShaderNodeMix'); _mc.data_type = 'RGBA'
_c = hexc(COL); _mc.inputs['A'].default_value = _c; _mc.inputs['B'].default_value = (_c[0] * .45, _c[1] * .45, _c[2] * .45, 1)
_l.new(_seam, _mc.inputs['Factor']); _l.new(_mc.outputs['Result'], _bs.inputs['Base Color'])

def smooth(a, b, x):
    t = max(0, min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t)

# ---------------------------------------------------------------- the pieces. item=base | top:<kind> | skirt:<kind> | dress
WAIST = 1.08; OFF = .011; STEP = .0115
def cv(t): return 1 - (1 - max(0, min(1, t))) ** 2.4
def neck_halter(a, T):
    front = 1.325 + (T - 1.325) * (max(0, min(1, a / 30)) ** 2.4); arm = T - (T - 1.335) * cv((a - 46) / 30)
    back = T - (T - 1.335) * cv((134 - a) / 30); bs = T - (T - 1.40) * smooth(146, 162, a)
    return front if a < 38 else arm if a < 90 else back if a < 140 else bs
def neck_cami(a, T):   # straight across with a soft V; the thin straps are separate ribbons
    if a < 30: return 1.338 - .022 * (1 - (a / 30) ** 2)
    return 1.338 + .012 * smooth(90, 150, a)
def neck_boat(a, T):   # wide straight neck, shoulders covered, cut in under the arm
    if a < 62: return 1.438 + (T - 1.438) * smooth(30, 56, a)
    if a < 90: return T - (T - 1.35) * cv((a - 62) / 24)
    if a < 118: return T - (T - 1.35) * cv((118 - a) / 24)
    return 1.445 + (T - 1.445) * smooth(150, 124, a)
def neck_crew(a, T):   # round neck, shoulders covered all the way; the sleeves are set in
    return 1.44 + (T - 1.44) * smooth(18, 50, a) if a < 90 else 1.462 + (T - 1.462) * smooth(165, 130, a)
# neck line, top height, peplum, sleeve length (0 none, 1 to the wrist), ease (how loose the body is)
TOPS = {'halter': (neck_halter, 1.476, 0, 0, .014), 'cami': (neck_cami, 1.36, 0, 0, .016), 'boat': (neck_boat, 1.472, 0, 0, .02),
        'tee': (neck_crew, 1.478, 0, .3, .022), 'blouse': (neck_crew, 1.478, 0, 1, .034)}
EASE = float(A.get('ease', -1))
def limb(bm, S, E, r0, r1, n, t0=0, t1=1, step=STEP, wob=0):
    S, E = Vector(S), Vector(E); d = E - S; L = d.length; d.normalize()
    u = d.cross(Vector((0, 1, 0))).normalized(); v = d.cross(u); rings = []; t = t0
    while t <= t1 + 1e-6:
        c = S + d * (t * L); r = r0 + (r1 - r0) * t
        rings.append([bm.verts.new(c + (u * math.cos(2 * math.pi * i / n) + v * math.sin(2 * math.pi * i / n)) * r * (1 + wob * min(1, t * 4) * math.sin(7 * 2 * math.pi * i / n + t * 9))) for i in range(n)])
        t += step / L
    return rings
def ghost(name, S, E, r0, r1):   # an unseen arm or leg that the cloth hangs on
    bm = bmesh.new(); rings = limb(bm, S, E, r0, r1, 24, -.02, 1.02, .03); skin_rings(bm, rings)
    bm.faces.new(list(reversed(rings[0]))); bm.faces.new(rings[-1])
    o = obj(name, from_bm(bm), linen); o.hide_render = True
    o.modifiers.new('col', 'COLLISION'); o.collision.thickness_outer = .005; o.collision.cloth_friction = 8; return o
def ARM(sx): return (sx * .182, 0, 1.405), (sx * .285, -.035, .86)
def sleeves(length, r0, r1, name='sleeve', wob=.012):
    out = []
    for sx in (-1, 1):
        S, E = ARM(sx); ghost('arm', S, E, .046, .03); S, E = Vector(S), Vector(E)
        # the sleeve head: starts inside the shoulder facing sideways, then turns down the arm, like a set-in sleeve
        P0 = Vector((sx * .13, 0, 1.392)); P1 = Vector((sx * .205, 0, 1.40)); P2 = S.lerp(E, .16); path = []
        for i in range(40): t = i / 40; path.append(P0 * (1 - t) ** 2 + P1 * 2 * t * (1 - t) + P2 * t * t)
        L = (E - S).length; t = .16
        while t <= length + 1e-6: path.append(S.lerp(E, t)); t += .004 / L
        pts = [path[0]]; acc = 0
        for p, q in zip(path, path[1:]):
            acc += (q - p).length
            if acc >= STEP: pts.append(q); acc = 0
        bm = bmesh.new(); n = 56; rings = []; m = len(pts)
        for k, c in enumerate(pts):
            tg = (pts[min(k + 1, m - 1)] - pts[max(k - 1, 0)]).normalized(); v = Vector((0, 1, 0)); u = tg.cross(v).normalized(); f = k / (m - 1)
            r = r0 + (r1 - r0) * f * length
            rings.append([bm.verts.new(c + (u * math.cos(2 * math.pi * i / n) + v * math.sin(2 * math.pi * i / n)) * r * (1 + wob * math.sin(5 * 2 * math.pi * i / n + f * 23) * min(1, k / 12))) for i in range(n)])
        skin_rings(bm, rings)
        if sx > 0: bmesh.ops.reverse_faces(bm, faces=bm.faces)
        o = obj(name, from_bm(bm), fab); ca = o.data.color_attributes.new('rest', 'FLOAT_COLOR', 'POINT')
        for v in o.data.vertices: ca.data[v.index].color = ((v.index % n) / n * .5 + .02, (m - 1 - v.index // n) * STEP / 1.136, 1, 1)
        pin = o.vertex_groups.new(name='pin'); pin.add(list(range(n * 5)), 1, 'REPLACE'); out.append(o)
    return out
def straps():
    out = []
    for sx in (-1, 1):
        pts = []
        def P(z, th): rx, ry, yo = form_at(z); return (sx * (rx + OFF + .002) * math.cos(th), yo + (ry + OFF + .002) * math.sin(th), z)
        f = math.radians(-58); zs_ = [1.33 + i * .02 for i in range(8)]
        pts += [P(z, f) for z in zs_]
        pts += [P(1.466, f + (math.radians(116)) * i / 8) for i in range(9)]
        pts += [P(z, -f) for z in reversed(zs_)]
        out.append(tube(pts, .0038, fab, res=4))
    return out
PANTS = {'wide': (.06, .125, .0), 'slim': (.10, .074, .0)}   # hem height, leg radius at the hem
LEGX = .094
def LEG(sx): return (sx * LEGX, 0, .9), (sx * LEGX, 0, .02)
def trousers(kind):
    HEM, RH, _ = PANTS[kind]; N = 96; M = 62; out = []; hip = form_at(.86)
    for sx in (-1, 1):
        ghost('leg', (sx * LEGX, 0, .78), (sx * LEGX, 0, .02), .082, .046)
        bm = bmesh.new(); rings = []; z = WAIST
        while z >= HEM - 1e-6:
            f = form_at(z) if z > .86 else hip; ex = OFF + .004; t = smooth(.85, .64, z)
            rc = .098 + (RH - .098) * smooth(.74, HEM + .1, z); row = []
            for i in range(N):
                if i < M: a = -math.pi / 2 + math.pi * i / (M - 1); d = Vector(((f[0] + ex) * math.cos(a), f[2] + (f[1] + ex) * math.sin(a), z))
                else: k = (i - M + 1) / (N - M + 1); d = Vector((0, f[2] + (f[1] + ex) * (1 - 2 * k), z))
                a2 = -math.pi * M / N + 2 * math.pi * i / N; w = 1 + .035 * smooth(.7, .4, z) * math.sin(5 * a2 + sx) if kind == 'wide' else 1
                c = Vector((LEGX + rc * w * math.cos(a2), rc * w * math.sin(a2), z)); p = d.lerp(c, t); row.append(bm.verts.new((sx * p.x, p.y, p.z)))
            rings.append(row); z -= STEP
        skin_rings(bm, rings)
        if sx < 0: bmesh.ops.reverse_faces(bm, faces=bm.faces)
        o = obj('leg', from_bm(bm), fab); ca = o.data.color_attributes.new('rest', 'FLOAT_COLOR', 'POINT')
        for v in o.data.vertices: ca.data[v.index].color = (((v.index % N) / N) * .5 + (.02 if (v.index % N) < M else .6), (v.co.z - HEM) / 1.136, 1, 1)
        pin = o.vertex_groups.new(name='pin')
        for v in o.data.vertices:
            if v.co.z > .80: pin.add([v.index], 1, 'REPLACE')
        out.append(o)
    return out

def jacket():   # collarless jacket, open at the front, set-in long sleeves
    T = 1.48; BOT = .93; N = 132; bm = bmesh.new(); rings = []; z = T
    open_at = lambda z: 5 + 34 * smooth(1.2, 1.47, z)
    ztop = lambda psi: 1.452 + (T - 1.452) * smooth(150, 110, abs(psi))
    while z >= BOT - 1e-6:
        rx, ry, yo = form_at(max(z, .95)); ex = OFF + .016 + .022 * smooth(1.40, 1.2, z)
        if z < 1.2: w = form_at(1.24); rx = max(rx, w[0] * .96); ry = max(ry, w[1] * .96); yo = w[2] * smooth(1.0, 1.2, z)
        rings.append(ring(bm, z, rx + ex, ry + ex, yo, N, (lambda th, z=z: 1 + .012 * smooth(1.3, 1.1, z) * math.sin(7 * th + .5)))); z -= STEP
    skin_rings(bm, rings)
    bmesh.ops.delete(bm, geom=[v for v in bm.verts if abs(math.degrees(math.atan2(v.co.x, -v.co.y))) < open_at(v.co.z) or v.co.z > ztop(math.degrees(math.atan2(v.co.x, -v.co.y))) + STEP / 2], context='VERTS')
    o = obj('jacket', from_bm(bm), fab); ca = o.data.color_attributes.new('rest', 'FLOAT_COLOR', 'POINT')
    pin = o.vertex_groups.new(name='pin')
    for v in o.data.vertices:
        psi = math.degrees(math.atan2(v.co.x, -v.co.y)); edge = (abs(psi) - open_at(v.co.z)) / 360 * 2 * math.pi * .16
        ca.data[v.index].color = (psi / 360 + .5, (v.co.z - BOT) / 1.136, min(1, max(0, edge / .1 + .03)), 1)
        if v.co.z > 1.40: pin.add([v.index], 1, 'REPLACE')
    return o
SKIRTS = {'midi': (.34, .62), 'mini': (.70, .58), 'maxi': (.075, .40), 'pencil': (.47, 0)}

def finish(bm, name, ztop, T, zmin):
    o = obj(name, from_bm(bm), fab)
    ca = o.data.color_attributes.new('rest', 'FLOAT_COLOR', 'POINT')
    for v in o.data.vertices:
        psi = math.degrees(math.atan2(v.co.x, -v.co.y))
        ca.data[v.index].color = (psi / 360 + .5, (v.co.z - zmin) / 1.136, min(1, max(0, (ztop(psi) - v.co.z) / .1)) if ztop else 1, 1)
    return o

def top(kind):
    fn, T, pep, slv, ease = TOPS[kind]; ease = EASE if EASE >= 0 else ease; ztop = lambda psi: fn(abs(psi), T)
    bm = bmesh.new(); N = 132; rings = []; z = T; BOT = WAIST - pep
    while z >= BOT - 1e-6:
        rx, ry, yo = form_at(max(z, WAIST)); ex = OFF + (WAIST - z) * .5 if z < WAIST else OFF
        # the body is cut looser and a little longer than the form, so it falls into folds and blouses over the waist
        q = max(0, min(1, (z - WAIST) / (1.34 - WAIST))); lo = math.sin(math.pi * min(1, q)) ** .7 if q < 1 else 0; lo = max(lo, .35 * smooth(WAIST, WAIST + .05, z) * (1 if z < 1.40 else 0))
        ex += ease * lo
        rings.append(ring(bm, z, rx + ex, ry + ex, yo if z >= WAIST else 0, N, (lambda th, lo=lo: 1 + lo * ease * 2.2 * (math.sin(9 * th + 1) + .6 * math.sin(14 * th + 2.1))))); z -= STEP
    skin_rings(bm, rings); kill = []
    for v in bm.verts:  # cut on the line; the row nearest the line is moved onto it, so the edge is clean
        psi = math.degrees(math.atan2(v.co.x, -v.co.y)); zt = ztop(psi)
        if v.co.z > zt + STEP / 2: kill.append(v)
        elif v.co.z > zt - STEP / 2 and v.co.z >= WAIST:
            f0 = form_at(v.co.z); th = math.atan2((v.co.y - f0[2]) / (f0[1] + OFF), v.co.x / (f0[0] + OFF))
            rx, ry, yo = form_at(zt); v.co = ((rx + OFF) * math.cos(th), yo + (ry + OFF) * math.sin(th), zt)
    bmesh.ops.delete(bm, geom=kill, context='VERTS')
    edge = [v for v in bm.verts if v.is_boundary and v.co.z > WAIST]
    for _ in range(8):  # relax the cut edge
        new = {}
        for v in edge:
            nb = [e.other_vert(v) for e in v.link_edges if e.is_boundary]
            if len(nb) == 2: new[v] = v.co * .5 + (nb[0].co + nb[1].co) * .25
        for v, c in new.items(): v.co = c
    o = finish(bm, 'top', ztop, T, BOT)
    pin = o.vertex_groups.new(name='pin')
    for v in o.data.vertices:
        psi = math.degrees(math.atan2(v.co.x, -v.co.y))
        if abs(v.co.z - WAIST) < .007 or v.co.z > ztop(psi) - .02: pin.add([v.index], 1, 'REPLACE')  # held at the waist seam and along the neckline
    if kind == 'cami': straps()
    o.data['slv'] = slv
    return o

def skirt(kind):
    HEM, FL = SKIRTS[kind]; HEM = float(A.get('hem', HEM)); FL = float(A.get('flare', FL))
    bm = bmesh.new(); N = 132; rings = []; z = WAIST; wrx, wry, _ = form_at(WAIST); hip = form_at(.95)
    while z >= HEM - 1e-6:
        d = WAIST - z
        if FL: rings.append(ring(bm, z, wrx + OFF + d * FL, wry + OFF + d * FL, 0, N, (lambda th, d=d: 1 + .06 * min(1, d * 3) * math.sin(11 * th + 1.3) + .035 * min(1, d * 3) * math.sin(4 * th + .6) + .02 * min(1, d * 3) * math.sin(17 * th))))
        else:  # pencil: follows the hip, then falls straight and narrows a little
            f = form_at(z) if z > .95 else hip; tp = 1 - .07 * smooth(.9, HEM, z) if z < .9 else 1
            rings.append(ring(bm, z, (f[0] + OFF + .004) * tp, (f[1] + OFF + .004) * tp, f[2] if z > .95 else hip[2], N))
        z -= STEP
    skin_rings(bm, rings)
    o = finish(bm, 'skirt', None, 0, HEM)
    pin = o.vertex_groups.new(name='pin')
    for v in o.data.vertices:
        if v.co.z > WAIST - .007: pin.add([v.index], 1, 'REPLACE')
    return o

def simulate(o, frames=FRAMES, stiff=1):
    if not form.modifiers.get('col'):
        form.modifiers.new('col', 'COLLISION'); form.collision.thickness_outer = .006; form.collision.cloth_friction = 12
    c = o.modifiers.new('cloth', 'CLOTH'); st = c.settings
    st.quality = 10; st.mass = mass; st.air_damping = 1.5
    st.tension_stiffness = st.compression_stiffness = 18 * stiff; st.shear_stiffness = 6 * stiff; st.bending_stiffness = bend * stiff
    st.tension_damping = st.compression_damping = st.shear_damping = 6; st.bending_damping = .6
    st.vertex_group_mass = 'pin'; st.pin_stiffness = 1
    cs = c.collision_settings; cs.use_collision = True; cs.distance_min = .006; cs.collision_quality = 4
    cs.use_self_collision = True; cs.self_distance_min = .004; cs.self_friction = 8
    c.point_cache.frame_start = 1; c.point_cache.frame_end = frames
    s.frame_start = 1; s.frame_end = frames
    for f in range(1, frames + 1):
        s.frame_set(f)
        if f % 10 == 0: print("SIM", f, flush=True)
    dg = bpy.context.evaluated_depsgraph_get()
    me = bpy.data.meshes.new_from_object(o.evaluated_get(dg)); o.modifiers.clear(); o.data = me
    sm = o.modifiers.new('sm', 'SMOOTH'); sm.iterations = 2; sm.factor = .4
    so = o.modifiers.new('so', 'SOLIDIFY'); so.thickness = .0028; so.offset = 1
    ss = o.modifiers.new('ss', 'SUBSURF'); ss.levels = ss.render_levels = 2
    shade(o.data)

def band():
    wrx, wry, _ = form_at(WAIST)
    b = tube([((wrx + .017) * math.cos(a), (wry + .017) * math.sin(a), WAIST) for a in [i * 2 * math.pi / 40 for i in range(40)]], .0065, fab, cyclic=True)
    b.scale = (1, 1, 2.6); b.location.z = WAIST * (1 - 2.6); return b

hard = [o for o in bpy.data.objects if o.type == 'MESH' and o != catcher]   # form and stand
kind = ITEM.split(':')[1] if ':' in ITEM else ''
if ITEM == 'dress':
    t_ = top(A.get('top', 'halter')); simulate(t_, 30); k_ = skirt(A.get('skirt', 'midi')); simulate(k_); band()
elif ITEM.startswith('top'):
    t_ = top(kind); slv = t_.data['slv']; simulate(t_, 45)
    if slv:
        sl_ = sleeves(slv, .068 if kind == 'blouse' else .064, .052)
        for o_ in sl_: simulate(o_, 26, 4)
        if A.get('part') == 'sleeves': t_.is_holdout = True
        elif A.get('part') == 'body':
            for o_ in sl_: o_.is_holdout = True
elif ITEM.startswith('pants'):
    for o_ in trousers(kind): simulate(o_, 16, 8)
    band()
elif ITEM == 'jacket':
    j_ = jacket(); simulate(j_, 45)
    for o_ in sleeves(1, .076, .06): simulate(o_, 26, 4)
elif ITEM.startswith('skirt'):
    simulate(skirt(kind), FRAMES if kind != 'pencil' else 25); band()
form.modifiers.clear()
if ITEM not in ('dress', 'base'):
    for o in hard: o.is_holdout = True     # a layer shows only its own cloth; the form still hides what is behind it
    catcher.hide_render = True; s.view_settings.exposure = -.45

world('#fff1e6', .22, '#eaf2ff')
area((-3.6, -2.2, 3.0), (0, 0, 1.0), 1.8, 900, '#fff2e2'); area((3.2, -2.8, 1.4), (0, 0, .9), 3, 60, '#e2ecff'); area((2.2, 3.0, 2.6), (0, 0, 1.1), 1.6, 520, '#ffe6d6'); area((0, -1, 4.5), (0, 0, 1), 3, 120, '#ffffff')
camera((-.95, -4.15, 1.22), (0, 0, .87), 70)
os.makedirs(OUT3, exist_ok=True)
if MODE == 'beauty':
    render(OUT3 + TAG + ".png", os.path.join(HERE, "..", "blend", TAG + ".blend") if A.get('save') else None)
else:
    def em(name, c):
        m = bpy.data.materials.new(name); m.use_nodes = True; nn = m.node_tree.nodes; nn.clear()
        e = nn.new('ShaderNodeEmission'); e.inputs[0].default_value = (*c, 1); o = nn.new('ShaderNodeOutputMaterial'); m.node_tree.links.new(e.outputs[0], o.inputs[0]); return m
    EM = [em('mR', (1, 0, 0)), em('mG', (0, 1, 0)), em('mB', (0, 0, 1))]; BL = em('mK', (0, 0, 0)); seen = set()
    for o in list(bpy.data.objects):
        if o.type == 'LIGHT' or o == catcher: bpy.data.objects.remove(o); continue
        d = o.data
        if d is None or not hasattr(d, 'materials') or d.name_full in seen: continue
        seen.add(d.name_full)
        for i, m in enumerate(d.materials): d.materials[i] = EM[GROUP[m.name]] if m and m.name in GROUP else BL
    bpy.context.scene.world.node_tree.nodes['Background'].inputs[1].default_value = 0
    s.render.film_transparent = False; s.view_settings.view_transform = 'Raw'; s.cycles.use_denoising = False
    s.cycles.samples = 48; s.cycles.use_adaptive_sampling = False; s.cycles.max_bounces = 0
    render(OUT3 + TAG + "-mask.png")
print("ALLDONE")
