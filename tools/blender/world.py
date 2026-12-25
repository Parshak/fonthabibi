# Font Habibi "world" heroes: each business as a full-screen cinematic scene.
# Reuses every part and every business building from site.py, then builds a whole place around it.
# Settings: dusk (street, string lights, wet road), night (the same, darker, neon), day (sunny high
# street), coast (beach at sunset), suburb (lawns at golden hour), yard (work yard, morning),
# city (towers at blue hour). No people: the place itself carries the picture.
# Only the accent parts (awning, door, umbrellas) stay white clay for recolouring; the sign stays blank.
#   ./run.sh world w-restaurant kind=restaurant tag=w-restaurant [env=dusk] [mode=mask1] [scale=.5 samples=32]
import sys, os, json
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
src = open(os.path.join(HERE, "site.py")).read()
src = src[:src.index("\nKINDS[KIND]()")]              # every helper and scene function, nothing run
exec(compile(src, "site.py", "exec"))
KW = float(A.get('scale', 1)); W, H = int(2400 * KW), int(1350 * KW)
s.render.resolution_x, s.render.resolution_y = W, H
s.render.film_transparent = False
s.cycles.samples = int(A.get('samples', 160))
bpy.data.objects.remove(catcher)
ENVOF = dict(restaurant='dusk', barber='dusk', nightlife='night', gaming='night', bakery='day', grocery='day', fashion='day', beauty='day',
             kids='day', education='day', medical='day', community='day', art='day', publishing='day', travel='coast', estate='suburb',
             wedding='suburb', trades='yard', automotive='yard', tech='city', finance='city', agency='city', portfolio='city', fitness='city')
ENV = A.get('env', ENVOF.get(KIND, 'day')); NIGHT = ENV in ('dusk', 'night', 'city')
R2 = random.Random(sum(map(ord, KIND)))

def setcol(m, col=None, emit=None, ecol=None, rough=None):
    b = m.node_tree.nodes.get("Principled BSDF")
    if col and not b.inputs['Base Color'].is_linked: b.inputs['Base Color'].default_value = hexc(col)
    if emit is not None:
        b.inputs['Emission Strength'].default_value = emit; b.inputs['Emission Color'].default_value = hexc(ecol or '#ffd9a0')
    if rough is not None: b.inputs['Roughness'].default_value = rough

# real colours for everything but the accent and the sign
WALLS = ['#ecd6b6', '#f3e3c8', '#e9dccb', '#f1d9c4', '#e4e0d2', '#f6ead6']
setcol(wall, WALLS[sum(map(ord, KIND)) % 6]); setcol(trim, '#2c2330' if NIGHT else '#40364a'); setcol(acc2, '#2f7f74'); setcol(plin, '#b9aa98')
if NIGHT: setcol(pane, '#ffd9a0', emit=.75, ecol='#ffb45a'); setcol(inner, emit=1.2, ecol='#ffb060')
lit = mat('lit', '#ffc978', .4, emit=1.5); lit2 = mat('lit2', '#ff9a8a', .4, emit=1.0); dark = mat('darkwin', '#27304a', .1, coat=.8)
daywin = mat('daywin', '#9fc4e0', .06, coat=.9, metal=.3)
pave = mat('pave', '#b3a493', .75, bump=.25, bscale=18, col2='#a39483', cscale=3)
wet = mat('road', '#34333f', .16, bump=.55, bscale=9, coat=.6)
dry = mat('dryroad', '#5b5a66', .8, bump=.3, bscale=30, col2='#51505c', cscale=6)
kerb = mat('kerb', '#8f8579', .7); linem = mat('line', '#e6dfcf', .5)
sand = mat('sand', '#f0d2a0', .9, bump=.35, bscale=26, col2='#e4c28c', cscale=4)
sea = mat('sea', '#1c6f9c', .22, bump=.3, bscale=3, coat=.5)
far = mat('far', '#2b2a55', .9)

# ---------------------------------------------------------------- the business itself, from site.py, without people
_tree = tree
plinth = lambda *a, **k: None
def person(p=(0, 0, 0), *a, **k):
    g = empty(p); g.scale = (0, 0, 0); return g
if KIND == 'restaurant': tree = lambda *a, **k: None
KINDS[KIND]()
tree = _tree
bpy.context.view_layer.update()
LO, HI, TOP = SX - SW / 2, SX + SW / 2, 0
for o in bpy.data.objects:
    if o.type not in ('MESH', 'CURVE', 'FONT'): continue
    cs = [o.matrix_world @ Vector(c) for c in o.bound_box]; cy = sum(c.y for c in cs) / 8
    if max(c.z for c in cs) < 9: TOP = max(TOP, max(c.z for c in cs))
    if cy > YF + .25 and min(c.x for c in cs) > -3.7 and max(c.x for c in cs) < 3.7:
        LO = min(LO, min(c.x for c in cs)); HI = max(HI, max(c.x for c in cs))
LO -= .06; HI += .06

# ---------------------------------------------------------------- shared pieces
def slab(m, joints=True):
    box((70, 5.6, FL), m, (0, .55, 0), b=.02, base=True)
    if joints:
        for i in range(-28, 29): box((.014, 2.5, .004), joint, (i * .77, -1.0, FL), b=0)
        for j in range(3): box((50, .014, .004), joint, (0, -2.05 + j * .78, FL), b=0)
def road(m, lines=True, zebra=False):
    box((70, .16, FL + .02), kerb, (0, -2.33, 0), b=.02, base=True)
    bpy.ops.mesh.primitive_plane_add(size=1, location=(0, -22.3, .03)); rd = bpy.context.object; rd.scale = (110, 40, 1); rd.data.materials.append(m)
    if lines:
        for i in range(-7, 8): box((1.1, .09, .004), linem, (i * 2.4, -6.2, .034), b=0)
    if zebra:
        for i in range(7): box((.34, 2.6, .004), linem, (-6.6 + i * .62, -4.0, .034), b=0)
def neighbour(x0, w, h, col, seed, shop=None, roof=None, litp=.55, d=2.6):
    Rn = random.Random(seed); m = mat('nb%d' % seed, col, .8, bump=.15, bscale=24); yc = YF + d / 2
    off = dark if NIGHT else daywin
    box((w, d, h), m, (x0 + w / 2, yc, FL), b=.03, base=True)
    box((w + .16, d + .16, .14), trim, (x0 + w / 2, yc, FL + h), b=.03, base=True)
    if roof: poly([(0, 0), (w, 0), (w / 2, .9)], d, mat('rf%d' % seed, roof, .7), (x0, YF, FL + h + .14), b=.02)
    elif seed >= 100 and Rn.random() < .45:
        box((w * .5, .3, .45), m, (x0 + w / 2, YF + .15, FL + h + .14), b=.02, base=True); box((w * .5 + .12, .4, .08), trim, (x0 + w / 2, YF + .15, FL + h + .59), b=.02, base=True)
    shm = mat('sh%d' % seed, shade(col, .62), .6) if seed >= 100 and Rn.random() < ST['shut'] else None
    n = max(2, int(w / 1.05)); fl = int((h - 2.2) / 1.15)
    for f in range(fl):
        for i in range(n):
            x = x0 + (i + .5) * w / n; z = FL + 2.75 + f * 1.15
            mm = lit if Rn.random() < litp else (lit2 if Rn.random() < litp * .45 else off)
            box((.56, .05, .74), mm, (x, YF, z), b=.01)
            for q in (x - .31, x + .31, x): box((.05 if q != x else .03, .08, .8), trim, (q, YF - .02, z), b=.01)
            for zz in (z - .4, z + .4): box((.7, .1, .06), trim, (x, YF - .02, zz), b=.012)
            if shm:
                for q in (-.44, .44): box((.16, .04, .78), shm, (x + q, YF - .03, z), b=.008)
            if Rn.random() < .4 and f < 4:
                box((.66, .16, .12), acc2, (x, YF - .1, z - .48), b=.025)
                for k in range(5): sph(.05, leaf if k % 2 else leaf2, (x - .22 + k * .11, YF - .1, z - .4), seg=10)
    sw = w * .55; sx = x0 + w * .36
    box((sw, .05, 1.2), (lit if shop else off) if NIGHT else daywin, (sx, YF - .0, FL + 1.25), b=.01)
    for q in (sx - sw / 6, sx + sw / 6): box((.035, .08, 1.2), trim, (q, YF - .02, FL + 1.25), b=.008)
    for zz in (FL + .62, FL + 1.88): box((sw + .12, .1, .07), trim, (sx, YF - .02, zz), b=.012)
    for q in (sx - sw / 2, sx + sw / 2): box((.07, .1, 1.3), trim, (q, YF - .02, FL + 1.25), b=.012)
    if shop:
        box((sw + .2, .55, .05), mat('aw%d' % seed, shop, .5), (sx, YF - .3, FL + 2.0), (.3, 0, 0), b=.01)
        if NIGHT: point((sx, YF - .5, FL + 1.3), 22, '#ffcf8f')
    dx = x0 + w * .82
    box((.74, .06, 1.75), mat('dr%d' % seed, shop or '#5b4a6a', .4, coat=.3), (dx, YF - .0, FL + .88), b=.02)
    box((.86, .1, .07), trim, (dx, YF - .02, FL + 1.78), b=.012); sph(.03, brass, (dx + .25, YF - .06, FL + .9))
def row(specs_l, specs_r, litp=.55):
    x = LO
    for w, h, col, seed, shop, roof in specs_l: x -= w; neighbour(x, w, h, col, seed, shop, roof, litp)
    x = HI
    for w, h, col, seed, shop, roof in specs_r: neighbour(x, w, h, col, seed, shop, roof, litp); x += w
def strand(a, b, sag, n=22, seed=0, glow=True):
    a, b = Vector(a), Vector(b)
    def w_(t): p = a.lerp(b, t); return p - Vector((0, 0, sag * 4 * t * (1 - t)))
    tube([w_(i / 30) for i in range(31)], .008, ink)
    for i in range(n):
        p = w_((i + .5) / n); sph(.05, bulbs[(i + seed) % 5], tuple(p), seg=12)
        if glow and i % 4 == 1: point(tuple(p - Vector((0, 0, .1))), 5, '#ffd9a0', .05)
def sky(stops, strength):
    w_ = bpy.data.worlds.new('sky'); s.world = w_; w_.use_nodes = True
    n_, l_ = w_.node_tree.nodes, w_.node_tree.links; bg_ = n_['Background']; bg_.inputs[1].default_value = float(A.get('sky', strength))
    g_ = n_.new('ShaderNodeNewGeometry'); sp_ = n_.new('ShaderNodeSeparateXYZ'); rp_ = n_.new('ShaderNodeValToRGB')
    l_.new(g_.outputs['Incoming'], sp_.inputs[0]); mu_ = n_.new('ShaderNodeMath'); mu_.operation = 'MULTIPLY'; mu_.inputs[1].default_value = -1
    l_.new(sp_.outputs[2], mu_.inputs[0]); l_.new(mu_.outputs[0], rp_.inputs[0]); l_.new(rp_.outputs[0], bg_.inputs[0])
    e_ = rp_.color_ramp.elements; e_[0].position = 0; e_[0].color = hexc(stops[0][1]); e_[1].position = 1; e_[1].color = hexc(stops[-1][1])
    for pos_, c_ in stops[1:-1]: x_ = e_.new(pos_); x_.color = hexc(c_)
def stars(n=110):
    sm = mat('starm', '#ffffff', .5, emit=9)
    for i in range(n): sph(R2.uniform(.04, .1), sm, (R2.uniform(-60, 60), 70, R2.uniform(14, 48)), seg=6)
def skyline(n=16, h0=6.5, h1=10.5, y0=7, y1=12, windows=True, m=None):
    m = m or far
    for i in range(n):
        fx = -34 + i * 68 / n + R2.uniform(-.6, .6); fh = R2.uniform(h0, h1); fw = R2.uniform(3, 4.6); fy = YF + R2.uniform(y0, y1)
        box((fw, 3, fh), m, (fx, fy, 0), b=.02, base=True)
        if i % 3 == 0: poly([(0, 0), (fw, 0), (fw / 2, 1.4)], 3, m, (fx - fw / 2, fy - 1.5, fh), b=.02)
        if i % 4 == 1: cyl(.35, 1.6, m, (fx + .8, fy, fh), base=True, seg=12)
        if windows:
            for k in range(int(fw / .9)):
                for f in range(int(fh / 1.1) - 2):
                    if R2.random() < .35: box((.3, .05, .42), lit, (fx - fw / 2 + .5 + k * .9, fy - 1.52, fh - .8 - f * 1.0), b=0)
def hills(cols=('#7fae6a', '#6c9c5c', '#8dba76'), y=26, n=7):
    for i in range(n):
        sph(1, mat('hill%d%s' % (i % 3, cols[0]), cols[i % 3], .95), (-48 + i * 96 / n + R2.uniform(-4, 4), y + R2.uniform(0, 14), -1), (R2.uniform(12, 20), 8, R2.uniform(5, 10)), seg=32)
def puffs(n=6, col='#fffaf6', emit=0):
    cm = mat('pcloud', col, .9, sss=.5, emit=emit)
    for i in range(n): cloud((-45 + i * 90 / n + R2.uniform(-5, 5), 62, R2.uniform(16, 34)), R2.uniform(4.5, 7), cm, n=6)
def planters(xs):
    for px in xs:
        if LO - .5 < px < HI + .5 or any(abs(px - q) < 1.2 for q in PXS): continue
        lathe([(0, 0), (.2, 0), (.26, .4), (0, .38)], acc2, (px, -.1, FL), seg=24); bush(px, -.1, .22, int(abs(px) * 3) % 5)
def trees(xs, y=-1.75):
    for i, x in enumerate(xs): tree(x, y, 2.3, True, 3 + i * 3, 1.25)
def palm(x, y, h=4.4, lean=.6, seed=1):
    Rp = random.Random(seed); pts = [(x + lean * (i / 10) ** 2, y, FL - .1 + h * i / 10) for i in range(11)]
    tube(pts, .1, dwood); tp = pts[-1]
    for i in range(10):
        a = i * 2 * math.pi / 10 + Rp.uniform(-.2, .2); L = Rp.uniform(1.4, 2.0)
        fr = empty(tp, (0, Rp.uniform(.2, .75), a)); sph(1, leaf if i % 2 else leaf2, (L / 2, 0, 0), (L / 2, .24, .05), par=fr, seg=12)
    for i in range(3): sph(.12, dwood, (tp[0] + .13 * math.cos(i * 2.1), tp[1] + .13 * math.sin(i * 2.1), tp[2] - .14), seg=10)
def house(x0, w, col, seed, roofc):
    m = mat('hs%d' % seed, col, .8); d = 2.8; h = 2.5; y0 = YF + .5
    box((w, d, h), m, (x0 + w / 2, y0 + d / 2, FL), b=.03, base=True)
    poly([(0, 0), (w + .5, 0), ((w + .5) / 2, 1.5)], d + .3, mat('hr%d' % seed, roofc, .7), (x0 - .25, y0 - .15, FL + h), b=.02)
    box((.34, .34, .9), mat('chim', '#b0593f', .8), (x0 + w * .75, y0 + d / 2, FL + h + .5), b=.02, base=True)
    box((.78, .06, 1.7), mat('hd%d' % seed, roofc, .4, coat=.3), (x0 + w / 2, y0, FL + .86), b=.02); sph(.03, brass, (x0 + w / 2 + .26, y0 - .06, FL + .9))
    for q in (-1, 1):
        x = x0 + w / 2 + q * w * .31
        box((.7, .05, .8), lit if (seed + q) % 3 == 0 else daywin, (x, y0, FL + 1.4), b=.01)
        for zz in (FL + .96, FL + 1.84): box((.84, .1, .06), white, (x, y0 - .02, zz), b=.012)
        box((.04, .08, .8), white, (x, y0 - .02, FL + 1.4), b=.005)
    for i in range(int(w / .22) + 6):                      # picket fence along the footpath
        box((.07, .03, .5), white, (x0 - .6 + i * .22, -.75, FL), b=.01, base=True)
    box((w + 1.3, .025, .05), white, (x0 + w / 2, -.74, FL + .3), b=0)
    for i in range(4): bush(x0 + .4 + i * (w - .8) / 3, y0 - .3, .26, seed + i)
def shed(x0, w, h, col, seed):
    m = mat('sd%d' % seed, col, .7, bump=.2, bscale=60); d = 4
    box((w, d, h), m, (x0 + w / 2, YF + .3 + d / 2, FL), b=.02, base=True)
    k = int(w / 1.6)
    for i in range(k): poly([(0, 0), (w / k, 0), (0, .8)], d, mat('sdr', '#8b93a1', .5, metal=.5), (x0 + i * w / k, YF + .3, FL + h), b=.01)
    box((w * .45, .06, h * .7), mat('roller', '#c9ced6', .4, metal=.6), (x0 + w * .35, YF + .3, FL + h * .35), b=.01)
    for i in range(8): box((w * .45, .08, .02), steel, (x0 + w * .35, YF + .28, FL + .2 + i * h * .08), b=0)
    for i in range(2): box((.7, .05, .5), daywin, (x0 + w * .78, YF + .3, FL + 1.3 + i * .9), b=.01)

# ---------------------------------------------------------------- every business gets its own street
def shade(h, f): h = h.lstrip('#'); return '#%02x%02x%02x' % tuple(max(0, min(255, int(int(h[i:i + 2], 16) * f))) for i in (0, 2, 4))
def P(pal, aw, rf, pv='b3a493', lf=None, mood='noon', props=(), hr=(4.0, 5.9), wr=(3.4, 4.5), shops=.6, shut=0, car=None, zebra=True, lights=True, sky=None, sun=None, neon=None):
    return dict(pal=pal.split(), aw=aw.split(), rf=rf.split(), pv=pv, lf=lf, mood=mood, props=props, hr=hr, wr=wr, shops=shops, shut=shut, car=car, zebra=zebra, lights=lights, sky=sky, sun=sun, neon=neon)
STREET = dict(
    restaurant=P('c96f4f 7d9ab5 e8c9a0 a7b98f d9a273', 'f2c14e d9534f 6aa3c9', '4b4458 5a3d36'),
    barber=P('9a5a48 b7a894 6f7f8c c9b08a 84524a', 'b5332f 2f4a7a efe6d6', '3a3340 5a3d36', '8e8a86', props=('clock', 'bench', 'postbox'), hr=(4.8, 6.6), shut=.6, lights=False,
             sky=(((0, '#ffc890'), (.15, '#e59a8a'), (.35, '#7f6fb0'), (.6, '#3a4a9a'), (1, '#101848')), .8), sun=(1200, '#ffb070', 2800, '#6f8dff')),
    nightlife=P('3f3a6a 6a3a7a 2f4f7a 7a3a5a 4a4a80', 'ff3fa4 3fd7ff b6ff3f', '2a2440 3a2a50', '6a6478', props=('rope', 'bins', 'vending'), hr=(4.4, 6.4), neon=('#ff3fa4', '#3fd7ff', '#b6ff3f')),
    gaming=P('2f6f8a 5a3f9a 1f7a7a 8a3f6a 3a4aa0', '3fffd0 ffb03f 7f5fff', '20304a 3a2a5a', '5a6a80', props=('vending', 'bench', 'bins'), hr=(3.8, 5.4), wr=(3.0, 4.0), neon=('#3fffd0', '#ffb03f', '#9f6fff'),
             sky=(((0, '#2f8f9f'), (.25, '#1f4f8c'), (.5, '#1b1f5c'), (1, '#070a26')), .6), sun=(500, '#3fe0d0', 2600, '#6f5fff')),
    bakery=P('f6d9b0 f2b9a0 fbe9c9 e8c59a f4cdb4', 'c2553f f2c14e 8a5a4a', 'b5553f 8a5a4a', 'c9b49a', mood='morning', props=('cafe', 'bench', 'pots'), shut=.5, car=None, zebra=False),
    grocery=P('cfe3b4 f6e2b8 a9d0a0 f0c98a e3ecd2', '4f9d5a e2b33c d9534f', '5a7a4a 8a5a4a', 'b9b09a', props=('stall', 'crates', 'bench'), car='e2b33c', lights=False),
    fashion=P('f2f0ec d9d4cc efe6dc c9c4c0 e6dfd6', '22222a b8a070 22222a', '3a3a44 55505a', 'c9c6c0', mood='crisp', props=('topiary', 'bench', 'topiary'), hr=(5.2, 6.8), wr=(3.8, 4.8), shops=.9, car='22222a', lights=False),
    beauty=P('f8d6dc f3e3ea e9c9d6 fbeee6 e6d0e6', 'd98aa6 b98fb0 f2c1c9', 'b9869a 8a6a8a', 'd9c9c4', lf=('#f2a6c0', '#f8c6d6'), mood='pink', props=('pots', 'bench', 'fountain'), shut=.4, zebra=False, lights=False),
    kids=P('ffd166 7fd6ff ff9a8b 9be28a c9a6ff', 'ef476f 118ab2 ffd166', 'ef476f 118ab2', 'd9c9a8', props=('balloons', 'hopscotch', 'balloons'), hr=(3.6, 4.8), wr=(3.0, 4.0), car='ef476f'),
    education=P('c8674a d9a273 b5523f e8c9a0 a8553a', '2f4a7a f2e8d8 2f4a7a', '4a3a3a 3a4458', 'a89a8a', lf=('#e58a3a', '#f2b84a'), mood='golden', props=('flag', 'busstop', 'bench'), hr=(4.8, 6.2), shops=.2, shut=.3, lights=False, car='f2c14e'),
    medical=P('e6f0f4 cfe4ea f4f7f8 b9d6de dfe9ec', '3fa7a0 5f93dc 3fa7a0', '6a8a9a 4f6f80', 'c4c8c8', mood='crisp', props=('bench', 'busstop', 'pots'), hr=(4.6, 6.4), shops=.3, car='f4f7f8', lights=False, zebra=True),
    community=P('f3c39a b9d6a6 f6e2b8 a9cbe0 f2a48c', 'd9534f 5fae8b f2c14e', '8a5a4a c2553f', 'b3a493', mood='golden', props=('noticeboard', 'cafe', 'bench'), hr=(3.8, 5.2), shut=.4, zebra=False),
    art=P('ff7f6a 5fc9c0 ffd45f 8f7fe0 f2f0ec', '22222a ff4f8a 22222a', '3a3a44 22222a', 'bdb6b0', mood='pink', props=('easel', 'paint', 'bench'), hr=(4.2, 6.6), wr=(3.0, 4.8), car='ffd45f', lights=False),
    publishing=P('d8c7a8 b9a88a e6dcc6 a89a84 cbb9a0', '5a2a3a 2f4a3a 8a6a3a', '4a3a3a 3a3a44', 'a59a8c', lf=('#7a9a4a', '#9ab85a'), mood='morning', props=('newsstand', 'postbox', 'bench'), hr=(5.0, 6.6), shut=.7, lights=False, zebra=False),
    tech=P('39456f 2f3a63 4a5682 3b4470 56608d', '6aa3c9 e98b5b', '2a3050', props=('vending', 'bench'), hr=(9, 15), wr=(4.2, 5.4)),
    finance=P('8a8478 a39a88 6f6a64 b5aa94 7a746c', 'c9a14e 2f4a3a', '4a4640', props=('clock', 'flag', 'bench'), hr=(10, 16), wr=(4.6, 5.8), shops=.3,
              sky=(((0, '#ffd08a'), (.16, '#f2a07a'), (.36, '#8f7fb8'), (.6, '#3f4f9a'), (1, '#141c50')), .85), sun=(1300, '#ffc070', 2800, '#6f8dff')),
    agency=P('6a3f7a 8a4a6a 4f3f8a 9a5a7a 5a4a9a', 'ff4f8a ffd45f', '3a2a50', props=('easel', 'cafe', 'paint'), hr=(7, 12), wr=(3.8, 5.0),
             sky=(((0, '#ff8fb0'), (.15, '#e0609f'), (.35, '#7a4fb0'), (.6, '#2f2f8a'), (1, '#0c0f3c')), .8), sun=(900, '#ff6fa0', 3000, '#7f6fff')),
    portfolio=P('2f5a5a 3a6a70 2a4a60 4a7a78 355560', '9be2c0 ffd166', '203a40', props=('cafe', 'bench', 'pots'), hr=(6, 10), wr=(3.6, 4.8),
                sky=(((0, '#7fe0c0'), (.15, '#3fa0a0'), (.38, '#2f5f9a'), (.62, '#1f2f70'), (1, '#080c30')), .8), sun=(900, '#7fe0c0', 3000, '#5f8dff')),
    fitness=P('9a4f3f 7a4438 a85a45 6a4a44 8a5040', 'ffb03f 3fd7c0', '3a2a2a', props=('tyres', 'bins', 'hydrant'), hr=(5.5, 8), wr=(5.0, 6.4), shops=.3,
              sky=(((0, '#ffc070'), (.14, '#ff8f6a'), (.34, '#b060a0'), (.58, '#3f4fa0'), (1, '#101850')), .85), sun=(1500, '#ff9a5a', 2800, '#6f8dff')),
    wedding=P('fbe9ee f3e2d6 e9d6e6 fbeee6', 'd98aa6', 'b9869a 8a6a8a c9a0a8', lf=('#f2a6c0', '#f8c6d6'), mood='pink', props=('fountain', 'pots', 'bench')),
    automotive=P('c94f3f 3f4f6a d9d4cc', 'e2b33c', '8b93a1', props=('tyres', 'flag', 'tyres'), car='c94f3f'))
ST = STREET.get(KIND) or P('f2a48c a9cbe0 f6e2b8 b9d6a6 f3c39a', 'f2c14e e0685c 6aa3c9', 'c2553f 8a5a4a')
if ST['lf']: setcol(leaf, ST['lf'][0]); setcol(leaf2, ST['lf'][1])
pave = mat('pave2', '#' + ST['pv'], .75, bump=.25, bscale=18, col2=shade(ST['pv'], .9), cscale=3)
BX = min(HI + 2.7, 5.5); PXS = []; SUNPOS = None
MOODS = dict(
    noon=((((0, '#eaf6ff'), (.2, '#bfe2fb'), (.5, '#7fbdf2'), (1, '#3f86dc')), 1.0), (9000, '#fff0d2', 1200, '#cfe4ff'), -.35, (-12, -14, 15), '#fffaf6'),
    morning=((((0, '#fff1d6'), (.18, '#ffe0b8'), (.45, '#b4d8f6'), (1, '#5a9be6')), 1.0), (10000, '#ffd9a6', 1200, '#cfe4ff'), -.35, (14, -12, 9), '#fff3e4'),
    golden=((((0, '#ffe2b0'), (.14, '#ffd0a0'), (.34, '#bcd6f2'), (1, '#5f93dc')), 1.0), (11000, '#ffc078', 1300, '#bcd4ff'), -.3, (-16, -9, 6), '#ffe9d6'),
    pink=((((0, '#ffe9ee'), (.2, '#ffd0dc'), (.5, '#cdbdf2'), (1, '#8090e2')), 1.0), (9500, '#ffd6c8', 1500, '#dcd0ff'), -.3, (-14, -11, 8), '#fff0f4'),
    crisp=((((0, '#f4fcff'), (.25, '#cdeeff'), (.6, '#6fb6ee'), (1, '#2f74d0')), 1.0), (9000, '#ffffff', 1500, '#cfe4ff'), -.35, (12, -14, 14), '#ffffff'))
def genrow(litp, lscale=1):
    Rg = random.Random(1000 + sum(map(ord, KIND)) * 7)
    def side(n, base, sc):
        out = []
        for i in range(n):
            shop = '#' + Rg.choice(ST['aw']) if Rg.random() < ST['shops'] else None
            roof = '#' + Rg.choice(ST['rf']) if (shop is None and Rg.random() < .7) else None
            out.append((Rg.uniform(*ST['wr']), Rg.uniform(*ST['hr']) * sc, '#' + ST['pal'][(i + base) % len(ST['pal'])], 100 + base * 10 + i, shop, roof))
        return out
    row(side(5, 0, lscale), side(5, 2, 1), litp)
def p_bench(x, y=-.75):
    box((1.3, .38, .05), wood, (x, y, FL + .4), b=.015); box((1.3, .05, .36), wood, (x, y + .19, FL + .62), (-.12, 0, 0), b=.015)
    for q in (-.52, .52): box((.05, .36, .4), trim, (x + q, y, FL), b=.01, base=True)
def p_hydrant(x, y=-1.7): lathe([(0, 0), (.1, 0), (.1, .05), (.07, .06), (.07, .34), (.09, .36), (.06, .44), (0, .46)], red, (x, y, FL), seg=20)
def p_postbox(x, y=-1.5):
    cyl(.19, 1.0, red, (x, y, FL), base=True, seg=24, b=.02); lathe([(0, 0), (.21, 0), (.2, .05), (.1, .12), (0, .13)], red, (x, y, FL + 1.0), seg=24); box((.2, .03, .03), ink, (x, y - .19, FL + .78), b=0)
def p_bins(x, y=-.3):
    for i, c in enumerate(('#3f6f5a', '#44506a')):
        cyl(.2, .62, mat('bin%d' % i, c, .5), (x + i * .48, y, FL), base=True, seg=20, b=.02); cyl(.215, .05, trim, (x + i * .48, y, FL + .62), base=True, seg=20)
def p_stall(x, y=-1.0):
    box((1.5, .7, .7), wood, (x, y, FL), b=.02, base=True)
    for q in (-.7, .7): rod((x + q, y - .3, FL), (x + q, y - .3, FL + 1.75), .02, trim)
    for i in range(6): box((.26, .9, .03), acc if i % 2 else awhite, (x - .65 + i * .26, y - .1, FL + 1.75), (.25, 0, 0), b=.005)
    fr = [mat('fr%d' % i, c, .4) for i, c in enumerate(('#e2533b', '#f2a03a', '#f2d23c', '#7cc05a'))]
    for i in range(3): crate(x - .5 + i * .5, y - .12, FL + .7, fr[i:] + fr[:i], 0, .44, .4)
def p_crates(x, y=-.5):
    for i, (dx, dz) in enumerate(((0, 0), (.62, 0), (.3, .42))): box((.56, .44, .4), box_m, (x + dx, y, FL + dz), (0, 0, .1 * i), b=.01, base=True)
def p_balloons(x, y=-1.3):
    cyl(.1, .1, trim, (x, y, FL), base=True)
    for i, c in enumerate(('#ef476f', '#ffd166', '#118ab2', '#06d6a0', '#c9a6ff')):
        tp = (x - .3 + i * .15 + .1 * (i % 2), y + .1 * (i % 3 - 1), FL + 1.7 + .11 * (i * 7 % 5))
        tube([(x, y, FL + .1), ((x + tp[0]) / 2 + .03, y, FL + 1.0), (tp[0], tp[1], tp[2] - .16)], .004, ink); sph(.17, mat('bal%d' % i, c, .25, coat=.6), tp, (1, 1, 1.2))
def p_flag(x, y=-1.6):
    rod((x, y, FL), (x, y, FL + 4.2), .03, silver); sph(.05, gold, (x, y, FL + 4.22), seg=12); box((.95, .012, .55), acc, (x + .5, y, FL + 3.85), b=0)
def p_busstop(x, y=-.6):
    for q in (-.9, .9): rod((x + q, y + .3, FL), (x + q, y + .3, FL + 2.3), .03, trim)
    box((2.2, .9, .06), trim, (x, y, FL + 2.3), b=.02); box((1.8, .03, 1.3), daywin, (x, y + .3, FL + 1.35), b=0); p_bench(x, y + .05)
def p_newsstand(x, y=-.5):
    box((1.6, .9, 2.0), mat('kiosk', '#3f6f5a', .5), (x, y, FL), b=.03, base=True); box((1.8, 1.1, .08), trim, (x, y, FL + 2.0), b=.02, base=True)
    box((1.3, .04, .7), lit if NIGHT else daywin, (x, y - .45, FL + 1.35), b=.01); box((1.7, .5, .04), acc, (x, y - .68, FL + 1.85), (.3, 0, 0), b=.01)
    mg = [white, cream, mat('mag1', '#e98b5b', .5), white, mat('mag2', '#6aa3c9', .5)]
    for i in range(5): box((.2, .03, .28), mg[i], (x - .5 + i * .25, y - .47, FL + .7), (.2, 0, 0), b=.004)
def p_noticeboard(x, y=-.9):
    for q in (-.55, .55): rod((x + q, y, FL), (x + q, y, FL + 1.9), .035, dwood)
    box((1.3, .06, .9), mat('cork', '#c99a62', .9), (x, y, FL + 1.35), b=.01); box((1.5, .3, .06), dwood, (x, y, FL + 1.86), b=.01)
    for i, c in enumerate(('#fffaf2', '#fff1dc', '#ffd166', '#fffaf2', '#f2a6c0', '#a9d6ff')):
        box((.2, .01, .26), mat('note%d' % i, c, .6), (x - .42 + (i % 3) * .42, y - .04, FL + 1.55 - (i // 3) * .38), (0, .1 * (i % 3 - 1), 0), b=0)
def p_easel(x, y=-1.1):
    for q in (-.3, .3): rod((x + q, y, FL), (x, y + .12, FL + 1.6), .02, wood)
    rod((x, y + .5, FL), (x, y + .12, FL + 1.6), .02, wood); box((.8, .03, .6), white, (x, y - .03, FL + 1.0), (-.12, 0, 0), b=.005); box((.9, .08, .03), wood, (x, y - .02, FL + .68), b=0)
    for i, c in enumerate(('#ff7f6a', '#5fc9c0', '#ffd45f')): sph(.13 - i * .02, mat('dab%d' % i, c, .5), (x - .2 + i * .2, y - .07, FL + 1.0 + .08 * (i % 2)), (1, .08, 1), seg=16)
def p_paint(x, y=-1.4):
    for i, c in enumerate(('#ff7f6a', '#5fc9c0', '#ffd45f', '#8f7fe0')):
        cyl(.11, .2, silver, (x + i * .27, y + .1 * (i % 2), FL), base=True, seg=18); cyl(.1, .01, mat('pnt%d' % i, c, .3), (x + i * .27, y + .1 * (i % 2), FL + .2), base=True, seg=18)
def p_pots(x, y=-.2):
    for i in range(4): lathe([(0, 0), (.14, 0), (.19, .3), (0, .28)], mat('terra', '#c8674a', .8), (x + i * .45, y, FL), seg=20); bush(x + i * .45, y, .17, i + 2)
def p_topiary(x, y=-.3):
    lathe([(0, 0), (.22, 0), (.26, .4), (0, .38)], mat('potk', '#2c2c34', .4), (x, y, FL), seg=24); rod((x, y, FL + .3), (x, y, FL + 1.5), .025, dwood)
    for z, r in ((.85, .3), (1.35, .23), (1.72, .16)): sph(r, leaf, (x, y, FL + z), seg=20)
def p_hopscotch(x, y=-1.3):
    hc = ('#ef476f', '#ffd166', '#118ab2', '#06d6a0')
    for i in range(7): box((.3, .3, .004), mat('hop%d' % (i % 4), hc[i % 4], .8), (x - .9 + i * .32, y + (.16 if i % 3 == 1 else -.16 if i % 3 == 2 else 0), FL + .003), b=0)
def p_vending(x, y=-.1):
    for i, c in enumerate(('#e23b4e', '#3f7fbf')):
        box((.75, .6, 1.7), mat('vend%d' % i, c, .35, coat=.4), (x + i * .85, y, FL), b=.03, base=True); box((.5, .03, .8), mat('vlit', '#eaffff', .3, emit=2.5), (x + i * .85 - .05, y - .31, FL + 1.1), b=.01)
    if NIGHT: point((x + .4, y - .7, FL + 1.1), 30, '#bfefff', .1)
def p_rope(x, y=-1.2):
    vel = mat('velvet', '#a3243a', .7)
    for i in range(4): cyl(.11, .03, gold, (x + i * .8, y, FL), base=True, seg=20); rod((x + i * .8, y, FL), (x + i * .8, y, FL + .9), .02, gold); sph(.04, gold, (x + i * .8, y, FL + .92), seg=12)
    for i in range(3): tube([(x + i * .8, y, FL + .85), (x + i * .8 + .4, y, FL + .62), (x + i * .8 + .8, y, FL + .85)], .022, vel)
def p_clock(x, y=-1.7):
    cyl(.14, .14, trim, (x, y, FL), base=True); rod((x, y, FL), (x, y, FL + 2.9), .04, trim)
    sph(.36, trim, (x, y, FL + 3.2), (1, .22, 1), seg=32); sph(.3, white, (x, y - .04, FL + 3.2), (1, .2, 1), seg=32)
    rod((x, y - .11, FL + 3.2), (x, y - .11, FL + 3.4), .012, ink); rod((x, y - .11, FL + 3.2), (x + .13, y - .11, FL + 3.14), .012, ink)
def p_cafe(x, y=-1.1): table(x, y, .36, white); stool(x - .5, y + .1); stool(x + .5, y - .05); umbrella(x, y, 1.9, .8, acc2)
def p_fountain(x, y=-1.2):
    st = mat('stone', '#cfc8bc', .7)
    lathe([(0, 0), (.6, 0), (.66, .3), (.56, .3), (.52, .1), (0, .1)], st, (x, y, FL), seg=40); cyl(.52, .02, mat('water', '#7fc4e8', .1, coat=.8), (x, y, FL + .22), base=True, seg=40)
    lathe([(0, 0), (.1, 0), (.06, .5), (.26, .56), (.28, .62), (0, .6)], st, (x, y, FL + .1), seg=32)
def p_tyres(x, y=-.3):
    for i in range(5): cyl(.3, .16, rubber, (x + (i // 3) * .7, y, FL + (i % 3) * .17), base=True, seg=24, b=.05)
PROPS = dict(bench=p_bench, hydrant=p_hydrant, postbox=p_postbox, bins=p_bins, stall=p_stall, crates=p_crates, balloons=p_balloons, flag=p_flag, busstop=p_busstop, newsstand=p_newsstand,
             noticeboard=p_noticeboard, easel=p_easel, paint=p_paint, pots=p_pots, topiary=p_topiary, hopscotch=p_hopscotch, vending=p_vending, rope=p_rope, clock=p_clock, cafe=p_cafe, fountain=p_fountain, tyres=p_tyres)
def props():
    L = (LO - 1.9, LO - 3.6, LO - 8.0); Rr = (BX + 2.1, BX + 4.7, BX + 7.2)
    for i, n in enumerate(ST['props']):
        x = (L if i % 2 == 0 else Rr)[i // 2]; PXS.append(x); PROPS[n](x)
def furnish(lamps=True):
    for lx in (-10.2, BX + 5.8): lamp(lx, -1.9)
    trees((-6.5, BX + 3.5, -12.6, BX + 9.2)); props(); planters((-4.9, -9.0, 4.6, 8.4, 11.9))

# ---------------------------------------------------------------- the settings
if ENV in ('dusk', 'night'):
    slab(pave); road(wet)
    if KIND == 'restaurant':
        row(((3.6, 5.3, '#c96f4f', 1, '#f2c14e', None), (4.2, 4.3, '#7d9ab5', 2, None, '#4b4458'), (3.8, 5.8, '#e8c9a0', 3, '#d9534f', None), (4.4, 4.6, '#a7b98f', 4, None, '#5a3d36'), (4.0, 5.2, '#d9a273', 9, '#6aa3c9', None)),
            ((4.1, 4.9, '#8fa7c4', 5, '#e98b5b', None), (3.6, 5.6, '#d98a6a', 6, None, '#4b4458'), (4.3, 4.2, '#efd9b4', 7, '#5fae8b', None), (3.9, 5.4, '#b98fb0', 8, None, '#5a3d36'), (4.2, 4.6, '#c9b08a', 10, '#f2c14e', None)),
            .55 if ENV == 'dusk' else .7)
    else: genrow(.55 if ENV == 'dusk' else .7)
    if KIND == 'restaurant':
        for lx in (-9.5, 7.6, 12.5): lamp(lx, -1.9)
        trees((6.9, -5.6, 10.6, -12.0))
        tabs = ((3.9, -.9), (5.3, -1.3), (-3.9, -1.0))
        for tx_, ty_ in tabs: table(tx_, ty_, .36, white); stool(tx_ - .5, ty_ + .1); stool(tx_ + .5, ty_ - .05)
        for tx_, ty_ in ((.2, -1.35), (1.75, -1.5)) + tabs:
            cyl(.035, .09, cream, (tx_ + .08, ty_ - .12, FL + .68), base=True, seg=14); sph(.022, mat('flame', '#ffb347', .3, emit=14), (tx_ + .08, ty_ - .12, FL + .8), (1, 1, 1.5), seg=10)
            point((tx_ + .08, ty_ - .12, FL + .86), 3.5, '#ffb060', .04)
        planters((-4.9, -9.0, 4.6, 8.4, 11.9))
    else: furnish()
    cat(-1.9, -2.2, FL + .02)
    top = FL + SH + .3
    if ST['lights']:
        strand((SX - 1.2, YF - .1, top), (-7.5, -7.5, 4.6), .9, 26, 0); strand((SX + 1.2, YF - .1, top), (7.0, -7.5, 4.9), 1.0, 26, 2)
        strand((SX, YF - .1, top + .1), (-1.0, -8.5, 4.4), 1.1, 24, 1); strand((-9, YF - .1, 5.2), (9.5, YF - .1, 5.0), 1.3, 40, 3)
    if ENV == 'dusk':
        sky(((0, '#ffb36b'), (.22, '#f98a6c'), (.4, '#c0629f'), (.56, '#5a4fa6'), (.74, '#232c78'), (1, '#0b1038')), .8)
        puffs(4, '#ffb49a', .25); SUN = (1500, '#ff8a4a', 2600, '#5f7dff'); EXP = .15
    else:
        sky(((0, '#5a3f8f'), (.25, '#3a2f7c'), (.5, '#1b1f5c'), (1, '#070a26')), .55)
        nc = list(ST['neon'] or ('#ff3fa4', '#3fd7ff', '#b6ff3f')); neon = [mat('neon%d' % i, c, .3, emit=7) for i, c in enumerate(nc)]
        for i, (nx, nz) in enumerate(((LO - 2.0, 4.3), (HI + 2.2, 4.0), (LO - 6.0, 4.9), (HI + 6.2, 4.4))):
            box((1.5, .06, .34), neon[i % 3], (nx, YF - .08, nz), b=.02); point((nx, YF - .6, nz), 60, nc[i % 3], .1)
        SUN = (500, '#ff5fb0', 2600, '#4f6dff'); EXP = .35
    if ST['sky']: sky(*ST['sky'])
    if ST['sun']: SUN = ST['sun']
    moon = sph(1.6, mat('moon', '#fff3d0', .5, emit=4), (16, 60, 26)); moon.visible_shadow = False
    stars(); skyline()
elif ENV == 'city':
    slab(mat('plaza', '#9da3b3', .5, bump=.1, bscale=20)); road(wet)
    genrow(.62, .68); furnish()
    sky(((0, '#ff9f7a'), (.14, '#c86aa0'), (.32, '#5b55b0'), (.55, '#27348a'), (1, '#0a0f3c')), .8)
    stars(70); skyline(18, 14, 26, 8, 16)
    SUN = (900, '#ff8a6a', 3000, '#5f8dff'); EXP = .2
    if ST['sky']: sky(*ST['sky'])
    if ST['sun']: SUN = ST['sun']
elif ENV == 'day':
    slab(pave); road(dry, zebra=ST['zebra'])
    genrow(0); furnish(); cat(-1.9, -2.2, FL + .02)
    if ST['car']: car((8.6, -3.3, .03), mat('car2', '#' + ST['car'], .3, coat=.6), 1.9, math.pi)
    top = FL + SH + .3
    if ST['lights']: strand((SX - 1.2, YF - .1, top), (-7.5, -7.5, 4.6), .9, 26, 0, False); strand((SX + 1.2, YF - .1, top), (7.0, -7.5, 4.9), 1.0, 26, 2, False)
    M = MOODS[ST['mood']]; sky(*M[0]); puffs(8, M[4]); hills(y=20); SUN = M[1]; EXP = M[2]; SUNPOS = M[3]
elif ENV == 'yard':
    slab(mat('conc', '#b8b6b0', .8, bump=.2, bscale=14, col2='#aaa8a2', cscale=3)); road(dry)
    x = LO
    AU = KIND == 'automotive'
    for w, h, c, sd in (((5.6, 4.4, '#c94f3f', 1), (8.0, 3.2, '#3f4f6a', 2), (6.0, 4.0, '#d9d4cc', 3)) if AU else ((6.5, 3.6, '#7f95ad', 1), (7.2, 4.2, '#c9a14e', 2), (6.8, 3.4, '#9aa39a', 3))): x -= w + .6; shed(x, w, h, c, sd)
    x = HI + .6
    for w, h, c, sd in (((6.0, 3.3, '#3f4f6a', 4), (7.6, 4.5, '#d9d4cc', 5), (6.2, 3.6, '#c94f3f', 6)) if AU else ((7.0, 3.9, '#b5694f', 4), (6.4, 3.3, '#7f95ad', 5), (7.4, 4.3, '#c9a14e', 6))): shed(x, w, h, c, sd); x += w + .6
    cone = mat('cone', '#ff7a1a', .5)
    for cx_, cy_ in ((LO - 1.2, -1.9), (LO - 2.0, -1.5), (HI + 1.3, -1.8), (HI + 2.3, -2.0), (-6.5, -1.7), (7.4, -1.6)):
        lathe([(0, 0), (.17, 0), (.17, .03), (.12, .03), (.03, .42), (0, .42)], cone, (cx_, cy_, FL), seg=20); lathe([(.085, .2), (.092, .2), (.07, .29), (.065, .29)], white, (cx_, cy_, FL), seg=20)
    cols = ['#d9534f', '#3f7fbf', '#e2b33c', '#4f9d7a']
    for i, (bx, by, bz) in enumerate(() if AU else ((-9.5, 6.2, 0), (-9.5, 6.2, 1.25), (-6.6, 6.5, 0), (10.5, 6.4, 0), (10.5, 6.4, 1.25), (13.4, 6.2, 0), (10.9, 6.4, 2.5))):
        box((2.7, 1.2, 1.2), mat('ctn%d' % (i % 4), cols[i % 4], .6, bump=.3, bscale=50), (bx, by, FL + bz), b=.02, base=True)
    for cx_ in (() if AU else (-17, 15)):                   # tower cranes far off
        cm_ = mat('crane', '#e2b33c', .5); rod((cx_, 16, 0), (cx_, 16, 15), .16, cm_); rod((cx_ - 3, 16, 14.2), (cx_ + 9, 16, 14.2), .12, cm_); rod((cx_ + 6, 16, 14.2), (cx_ + 6, 16, 9), .02, ink); box((.5, .5, .4), far, (cx_ + 6, 16, 8.8))
    car((-7.2, -3.4, .03), mat('van', '#fffaf2', .3, coat=.6), 2.1, 0)
    if AU:
        props()
        for i, (cx_, cc) in enumerate(((-8.5, '#e2b33c'), (-11.2, '#3f7fbf'), (9.6, '#4f9d7a'), (12.2, '#d9d4cc'))): car((cx_, .6, FL), mat('lot%d' % i, cc, .3, coat=.6), 1.7, math.pi / 2 + .15 * (i % 2))
        sky(((0, '#ffe9c0'), (.2, '#ffd6a0'), (.45, '#a9d2f5'), (1, '#4a8be0')), 1.0); SUNPOS = (14, -12, 9)
    for lx in (-10.5, 12.5): lamp(lx, -1.9)
    if not AU: sky(((0, '#fff0d0'), (.16, '#ffe1b0'), (.4, '#bfe0ff'), (1, '#5a9be6')), 1.0)
    puffs(5); hills(('#93a889', '#839b7d', '#a4b79a'), 30)
    SUN = (9500, '#ffe6bd', 1200, '#cfe4ff'); EXP = -.35
elif ENV == 'suburb':
    box((70, 5.6, FL), grass, (0, .55, 0), b=.02, base=True)
    box((70, 1.1, FL + .012), pave, (0, -1.6, 0), b=.01, base=True); box((1.3, 1.6, FL + .012), pave, (SX + .9, -.5, 0), b=.01, base=True)
    road(dry)
    x = LO - 1.4
    WD = KIND == 'wedding'
    for w, c, sd, rc in (((4.4, '#fbe9ee', 1, '#b9869a'), (3.2, '#f3e2d6', 2, '#8a6a8a'), (4.0, '#e9d6e6', 3, '#c9a0a8'), (3.4, '#fbeee6', 4, '#b9869a')) if WD else ((3.6, '#f3e2c2', 1, '#b5553f'), (3.9, '#cfe0ee', 2, '#4f5f7a'), (3.5, '#f1c9b8', 3, '#7a4a3a'), (3.8, '#e3ecd2', 4, '#b5553f'))): x -= w; house(x, w, c, sd, rc); x -= 1.6
    x = HI + 1.4
    for w, c, sd, rc in (((3.3, '#f3e2d6', 5, '#8a6a8a'), (4.5, '#fbe9ee', 6, '#c9a0a8'), (3.4, '#e9d6e6', 7, '#b9869a'), (4.0, '#fbeee6', 8, '#8a6a8a')) if WD else ((3.8, '#cfe0ee', 5, '#7a4a3a'), (3.5, '#f6e7b8', 6, '#4f5f7a'), (3.9, '#f1c9b8', 7, '#b5553f'), (3.6, '#e3ecd2', 8, '#7a4a3a'))): house(x, w, c, sd, rc); x += w + 1.6
    for i, tx_ in enumerate((LO - .9, HI + .8, -8.0, 9.4, -13.5, 14.5)): tree(tx_, 2.6 + (i % 2) * .8, 3.0, False, 4 + i, 1.6)
    trees((-6.2, 6.4, -12.0, 11.8), -2.0)
    for lx in (-9.5, 12.5): lamp(lx, -2.05)
    cat(-1.9, -2.2, FL + .02)
    if WD: props()
    sky(((0, '#ffe2b0'), (.14, '#ffd0a0'), (.34, '#bcd6f2'), (1, '#5f93dc')), 1.0)
    puffs(6, '#ffe9d6'); hills(('#7fae6a', '#6c9c5c', '#8dba76'), 22, 8)
    SUN = (11000, '#ffc078', 1300, '#bcd4ff'); EXP = -.3
    if WD: M = MOODS['pink']; sky(*M[0]); SUN = M[1]; SUNPOS = M[3]
elif ENV == 'coast':
    bpy.ops.mesh.primitive_plane_add(size=1, location=(0, -10, FL - .03)); g_ = bpy.context.object; g_.scale = (140, 38, 1); g_.data.materials.append(sand)
    box((8.4, 5.2, FL), mat('deck', '#b98a5c', .6, bump=.2, bscale=40), (0, .4, 0), b=.02, base=True)
    for i in range(-10, 11): box((.012, 5.2, .004), ink, (i * .4, .4, FL), b=0)
    bpy.ops.mesh.primitive_plane_add(size=1, location=(0, 112, FL - .08)); w_ = bpy.context.object; w_.scale = (400, 200, 1); w_.data.materials.append(sea)
    for i in range(14): sph(1, white, (-40 + i * 6 + R2.uniform(-1, 1), 9.1 + R2.uniform(-.2, .2), FL - .06), (3.4, .3, .05), seg=12)
    for i, (px, py, hh, ln) in enumerate(((-5.4, 1.6, 5.0, -.9), (5.6, 2.2, 5.4, .8), (-9.5, 3.5, 4.4, .5), (9.6, 4.2, 4.8, -.6), (-14, 3.0, 5.2, -.7), (14.5, 2.4, 4.6, .9))): palm(px, py, hh, ln, i)
    for i, ux in enumerate((-6.6, 7.0, -10.5)):
        umbrella(ux, -1.2 + i * .5, 1.9, .95, acc if i != 1 else acc2)
        for q in (-.55, .55): box((.5, 1.3, .08), white, (ux + q, -1.2 + i * .5, FL + .2), (0, 0, .1 * q), b=.02)
    for bx, by, sc in ((-12, 34, 1.0), (15, 46, 1.3)):         # sail boats
        box((2.6 * sc, .8 * sc, .4 * sc), white, (bx, by, FL), b=.1, base=True); rod((bx, by, FL), (bx, by, FL + 3.2 * sc), .04, dwood); poly([(0, 0), (1.5 * sc, 0), (0, 2.6 * sc)], .03, cream, (bx + .08, by, FL + .5 * sc))
    for ix, iw in ((-34, 16), (38, 22)): sph(1, mat('isle', '#5a6a8f', .9), (ix, 150, 0), (iw, 8, 4.5), seg=24)
    sun = sph(5, mat('sundisc', '#fff0c0', .5, emit=9), (-26, 190, 9)); sun.visible_shadow = False
    sky(((0, '#ffd28a'), (.1, '#ffab73'), (.26, '#f27f85'), (.46, '#9a6bb8'), (.72, '#4a5aa8'), (1, '#27336f')), .9)
    puffs(6, '#ffc2a0', .3); cat(-1.9, -2.6, FL - .02)
    SUN = (5200, '#ff9a55', 1700, '#7f8dff'); EXP = 0

# ---------------------------------------------------------------- a billboard beside the business
# Blank and softly lit: the page sets the owner's own photo, or their words, on it.
BW, BH, BZ = 2.9, 1.75, FL + 2.75
bb = empty((BX, YF - .3, 0), (0, 0, -.3))
for q in (-1, 1): rod((q * BW * .34, .08, 0), (q * BW * .34, .08, BZ + BH / 2), .06, trim, bb)
box((BW + .18, .1, BH + .18), trim, (0, 0, BZ), par=bb, b=.02)
box((BW, .06, BH), mat('poster', '#fffaf2', .6, emit=.55 if NIGHT or ENV == 'coast' else 0), (0, -.045, BZ), par=bb, b=.008)
for q in (-.8, 0, .8):
    rod((q, -.02, BZ + BH / 2 + .09), (q, -.34, BZ + BH / 2 + .22), .012, trim, bb); sph(.05, brass, (q, -.36, BZ + BH / 2 + .2), par=bb, seg=12)
    if NIGHT or ENV == 'coast': point((BX + q * .95 - .1, YF - .75, BZ + BH / 2 + .15), 28, '#ffe2b0', .05)
bpy.context.view_layer.update()
surf('poster', bb, (-BW / 2, -.08, BZ + BH / 2), (BW / 2, -.08, BZ + BH / 2), (BW / 2, -.08, BZ - BH / 2), (-BW / 2, -.08, BZ - BH / 2))

# ---------------------------------------------------------------- light
area(SUNPOS or ((-12, -14, 15) if ENV in ('day', 'yard') else (-16, -9, 6)), (0, 0, 2.5), 9, float(A.get('sun', SUN[0])), SUN[1])
area((12, -10, 12), (0, 0, 2), 12, float(A.get('fill', SUN[2])), SUN[3])
if NIGHT or ENV == 'coast':
    area((SX, YF - 2.2, FL + 3.3), (SX, YF, SZ), 1.6, 55, '#ffe2b0')
    point((WX, YF + .45, WZ + .35), 70, '#ffc27a', .1); point((SX, YF - 1.2, FL + 1.5), 40, '#ffcf8f', .3)
s.view_settings.exposure = float(A.get('exp', EXP))

# ---------------------------------------------------------------- camera at eye level, across the road
F = min(1.6, max(.76, (TOP + .3) / 7.3)); AT = Vector((-1.7 * F, 0, max(2.35, 3.0 + (TOP - 7.0) * .4)))
CP = AT + (Vector((-3.7, -8.9, 1.05)) - AT) * F; CP = (CP.x, CP.y, 1.05)
cam = camera(CP, tuple(AT), float(A.get('lens', 27)), fstop=float(A.get('fstop', 1.6)), focus=(SX, YF, SZ))
bpy.context.view_layer.update()
if ENV != 'coast':
    clay(obj('fgleaf', join_mesh([sph(R2.uniform(.3, .45), leaf, (CP[0] + 2.3 + R2.uniform(-.7, .9), CP[1] + 1.9 + R2.uniform(-.2, .2), CP[2] + 1.75 + R2.uniform(-.3, .5))) for i in range(9)]), leaf), .04, 6, .05, .2)
else: palm(CP[0] + 5.6, CP[1] + 2.6, 3.3, -1.6, 9)

bpy.context.view_layer.update()
info = {"w": 2400, "h": 1350, "env": ENV, "surfaces": {}}
for k, pts in SURF.items():
    if k not in ('sign', 'poster'): continue
    out = [[round(c.x, 5), round(1 - c.y, 5)] for c in (world_to_camera_view(s, cam, p) for p in pts)]
    info["surfaces"][k] = {"quad": out, "aspect": round((pts[1] - pts[0]).length / (pts[3] - pts[0]).length, 4)}
os.makedirs(OUT3, exist_ok=True); json.dump(info, open(OUT3 + TAG + ".json", "w"))

if MODE == 'mask1':                               # red = the accent parts
    def em(name, c):
        m = bpy.data.materials.new(name); m.use_nodes = True; n = m.node_tree.nodes; n.clear()
        e = n.new('ShaderNodeEmission'); e.inputs[0].default_value = (*c, 1); o = n.new('ShaderNodeOutputMaterial'); m.node_tree.links.new(e.outputs[0], o.inputs[0]); return m
    RED, BL = em('mR', (1, 0, 0)), em('mK', (0, 0, 0)); seen = set()
    for o in list(bpy.data.objects):
        if o.type == 'LIGHT': bpy.data.objects.remove(o); continue
        d = o.data
        if d is None or not hasattr(d, 'materials'): continue
        if any(m and m.name == 'glass' for m in d.materials): o.hide_render = True; continue
        if d.name_full in seen: continue
        seen.add(d.name_full)
        for i, m in enumerate(d.materials): d.materials[i] = RED if m and m.name == 'g_accent' else BL
    bpy.context.scene.world.node_tree.nodes['Background'].inputs[1].default_value = 0
    for l in list(bpy.context.scene.world.node_tree.links): bpy.context.scene.world.node_tree.links.remove(l)
    bpy.context.scene.world.node_tree.nodes['Background'].inputs[0].default_value = (0, 0, 0, 1)
    s.view_settings.view_transform = 'Raw'; s.view_settings.exposure = 0; s.cycles.use_denoising = False; s.cycles.samples = 48; s.cycles.use_adaptive_sampling = False; s.cycles.max_bounces = 0
if MODE != 'json': render(OUT3 + TAG + ("" if MODE == 'beauty' else "-" + MODE) + ".png")
