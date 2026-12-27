# Font Habibi "one idea per business": a single close-up hero object on a transparent film.
# The page puts giant lettering behind and around it.
#   Blender -b -P hero.py -- item=burger|chili|coals tag=hero-burger [samples=96 scale=1]
import sys, os
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from cards_kit import *
from mathutils import Vector
A = args(); K = float(A.get('scale', 1)); ITEM = A.get('item', 'burger'); TAG = A.get('tag', 'hero-' + ITEM)
OUT3 = os.path.join(HERE, "..", "renders") + "/"
SIZE = {'burger': (1500, 1300), 'chili': (2000, 800), 'coals': (2200, 900), 'food': (900, 900), 'tray': (1500, 900)}[ITEM]
s = reset(int(SIZE[0] * K), int(SIZE[1] * K), int(A.get('samples', 96)))
s.render.film_transparent = True
if A.get('dev') == 'cpu': s.cycles.device = 'CPU'
s.view_settings.exposure = float(A.get('exp', -.65))
rnd = random.Random(7)

def subsurf(o, lv=2):
    m = o.modifiers.new('ss', 'SUBSURF'); m.levels = m.render_levels = lv; return o

def ember_mat():
    m = bpy.data.materials.new('ember'); m.use_nodes = True
    n, l = m.node_tree.nodes, m.node_tree.links; b = n.get("Principled BSDF")
    b.inputs['Base Color'].default_value = hexc('#15110e'); b.inputs['Roughness'].default_value = .92
    g = n.new('ShaderNodeNewGeometry')
    nz = n.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 7; nz.inputs['Detail'].default_value = 8
    l.new(g.outputs['Position'], nz.inputs['Vector'])
    rp = n.new('ShaderNodeValToRGB'); rp.color_ramp.elements[0].position = .5; rp.color_ramp.elements[1].position = .66
    rp.color_ramp.elements[0].color = (0, 0, 0, 1); rp.color_ramp.elements[1].color = (1, 1, 1, 1)
    l.new(nz.outputs[0], rp.inputs[0])
    mul = n.new('ShaderNodeMath'); mul.operation = 'MULTIPLY'; mul.inputs[1].default_value = 16
    l.new(rp.outputs[0], mul.inputs[0]); l.new(mul.outputs[0], b.inputs['Emission Strength'])
    cr = n.new('ShaderNodeValToRGB'); cr.color_ramp.elements[0].color = hexc('#ff2a00'); cr.color_ramp.elements[1].color = hexc('#ffb020')
    l.new(rp.outputs[0], cr.inputs[0]); l.new(cr.outputs[0], b.inputs['Emission Color'])
    n2 = n.new('ShaderNodeTexNoise'); n2.inputs['Scale'].default_value = 60; n2.inputs['Detail'].default_value = 4
    l.new(g.outputs['Position'], n2.inputs['Vector'])
    bp = n.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = .7; bp.inputs['Distance'].default_value = .03
    l.new(n2.outputs[0], bp.inputs['Height']); l.new(bp.outputs[0], b.inputs['Normal'])
    return m

# ---------------------------------------------------------------- burger
def grilled_mat():
    m = bpy.data.materials.new('grilled'); m.use_nodes = True
    n, l = m.node_tree.nodes, m.node_tree.links; b = n.get("Principled BSDF")
    b.inputs['Roughness'].default_value = .5; b.inputs['Coat Weight'].default_value = .35; b.inputs['Coat Roughness'].default_value = .25
    g = n.new('ShaderNodeNewGeometry')
    nz = n.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 5; nz.inputs['Detail'].default_value = 7
    l.new(g.outputs['Position'], nz.inputs['Vector'])
    rp = n.new('ShaderNodeValToRGB'); rp.color_ramp.elements[0].position = .3; rp.color_ramp.elements[1].position = .72
    rp.color_ramp.elements[0].color = hexc('#e2a24a'); rp.color_ramp.elements[1].color = hexc('#9a521c'); l.new(nz.outputs[0], rp.inputs[0])
    mp = n.new('ShaderNodeMapping'); mp.inputs['Rotation'].default_value = (0, 0, .6); l.new(g.outputs['Position'], mp.inputs['Vector'])
    wv = n.new('ShaderNodeTexWave'); wv.inputs['Scale'].default_value = 3.4; wv.inputs['Distortion'].default_value = .6; wv.inputs['Detail'].default_value = 2
    l.new(mp.outputs[0], wv.inputs['Vector'])
    r2 = n.new('ShaderNodeValToRGB'); r2.color_ramp.elements[0].position = .80; r2.color_ramp.elements[1].position = .9; l.new(wv.outputs[0], r2.inputs[0])
    mx = n.new('ShaderNodeMixRGB'); mx.inputs[2].default_value = hexc('#24100a'); l.new(r2.outputs[0], mx.inputs[0]); l.new(rp.outputs[0], mx.inputs[1])
    l.new(mx.outputs[0], b.inputs['Base Color'])
    n2 = n.new('ShaderNodeTexNoise'); n2.inputs['Scale'].default_value = 38; n2.inputs['Detail'].default_value = 6; l.new(g.outputs['Position'], n2.inputs['Vector'])
    bp = n.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = .5; bp.inputs['Distance'].default_value = .03
    l.new(n2.outputs[0], bp.inputs['Height']); l.new(bp.outputs[0], b.inputs['Normal'])
    return m

def bun_mat():
    m = bpy.data.materials.new('bun'); m.use_nodes = True
    n, l = m.node_tree.nodes, m.node_tree.links; b = n.get("Principled BSDF")
    b.inputs['Roughness'].default_value = .46; b.inputs['Coat Weight'].default_value = .12; b.inputs['Coat Roughness'].default_value = .3
    b.inputs['Subsurface Weight'].default_value = .06; b.inputs['Subsurface Radius'].default_value = (.1, .05, .02)
    g = n.new('ShaderNodeNewGeometry'); sx = n.new('ShaderNodeSeparateXYZ'); l.new(g.outputs['Normal'], sx.inputs[0])
    nz = n.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 1.6; nz.inputs['Detail'].default_value = 5; l.new(g.outputs['Position'], nz.inputs['Vector'])
    ad = n.new('ShaderNodeMath'); ad.operation = 'ADD'; l.new(sx.outputs[2], ad.inputs[0])
    sc = n.new('ShaderNodeMath'); sc.operation = 'MULTIPLY'; sc.inputs[1].default_value = .7; l.new(nz.outputs[0], sc.inputs[0]); l.new(sc.outputs[0], ad.inputs[1])
    rp = n.new('ShaderNodeValToRGB'); e = rp.color_ramp.elements; e[0].position = -.0; e[0].color = hexc('#e9c98c'); e[1].position = 1.25; e[1].color = hexc('#8a4514')
    k = rp.color_ramp.elements.new(.55); k.color = hexc('#c9812e')
    l.new(ad.outputs[0], rp.inputs[0]); l.new(rp.outputs[0], b.inputs['Base Color'])
    n2 = n.new('ShaderNodeTexNoise'); n2.inputs['Scale'].default_value = 160; n2.inputs['Detail'].default_value = 4; l.new(g.outputs['Position'], n2.inputs['Vector'])
    bp = n.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = .12; bp.inputs['Distance'].default_value = .02
    l.new(n2.outputs[0], bp.inputs['Height']); l.new(bp.outputs[0], b.inputs['Normal'])
    return m

def burger():
    PART = A.get('part', 'all'); groups = {}
    def grp(name, fn):
        before = set(bpy.data.objects); fn(); groups[name] = set(bpy.data.objects) - before
    bun = bun_mat(); meat = grilled_mat()
    leaf = mat('leaf', '#5f9a26', .42, sss=.22, sssr=(.05, .12, .03), col2='#35701a', cscale=6, bump=.25, bscale=30)
    cheese = mat('cheese', '#f0a40c', .3, sss=.12, sssr=(.12, .08, .02))
    tom = mat('tom', '#c2261a', .18, coat=.7, sss=.15)
    tomin = mat('tomin', '#e0563a', .25, coat=.6, sss=.3)
    sauce = mat('sauce', '#d8521c', .18, coat=.8)
    seed = mat('seed', '#f1dfae', .5)
    def lettuce(z, ph, rad=.63):
        bm = bmesh.new(); N = 160; rows = []; rr = random.Random(int(ph * 10))
        jit = [1 + .09 * math.sin(i * .37 + ph) * rr.uniform(.3, 1) for i in range(N)]
        for ri in range(8):
            r = .01 + (rad - .01) * ri / 7; k = (ri / 7) ** 2
            rows.append([bm.verts.new((r * (1 + .06 * k * math.sin(5 * th + ph)) * jit[i] ** k * math.cos(th), r * (1 + .06 * k * math.sin(5 * th + ph)) * jit[i] ** k * math.sin(th),
                         z + k * (.04 * math.sin(9 * th + ph) + .03 * math.sin(23 * th + 2 * ph) + .018 * math.sin(41 * th)) - .025 * k)) for i, th in enumerate([2 * math.pi * i / N for i in range(N)])])
        for A_, B_ in zip(rows, rows[1:]):
            for i in range(N): bm.faces.new([A_[i], A_[(i + 1) % N], B_[(i + 1) % N], B_[i]]).smooth = True
        o = obj('lettuce', from_bm(bm), leaf); so = o.modifiers.new('so', 'SOLIDIFY'); so.thickness = .008; return o
    def bun0():
        subsurf(lathe([(0, 0), (.4, 0), (.5, .035), (.53, .095), (.5, .15), (.44, .17), (0, .17)], bun, seg=48))
    def fillet():
        f = sph(.5, meat, (0, 0, .29), (1.12, 1.0, .19)); bpy.context.view_layer.update()
        f = obj('fillet', join_mesh([f]), meat); clay(f, .014, 4, .05, .22)
        lathe([(0, .375), (.46, .375), (.5, .383), (.46, .392), (0, .392)], sauce, seg=48)
        for q in range(6):
            th = -2.1 + q * .42 + rnd.uniform(-.1, .1); L = rnd.uniform(.04, .12)
            p = Vector((.5 * math.cos(th), .48 * math.sin(th), .383))
            tube([p, p + Vector((0.02 * math.cos(th), .02 * math.sin(th), -L * .5)), p + Vector((.02 * math.cos(th), .02 * math.sin(th), -L))], .016, sauce, taper=lambda u: 1 + .5 * u)
            sph(.024, sauce, p + Vector((.02 * math.cos(th), .02 * math.sin(th), -L)))
    def chz():
        bm = bmesh.new(); G = 20; grid = []
        for i in range(G + 1):
            row = []
            for j in range(G + 1):
                x, y = (i / G - .5) * .9, (j / G - .5) * .9; r = math.hypot(x, y)
                row.append(bm.verts.new((x, y, .408 - 3.0 * max(0, r - .47) ** 2 - 1.1 * max(0, r - .52))))
            grid.append(row)
        for i in range(G):
            for j in range(G): bm.faces.new([grid[i][j], grid[i + 1][j], grid[i + 1][j + 1], grid[i][j + 1]]).smooth = True
        c = obj('cheese', from_bm(bm), cheese, rot=(0, 0, math.radians(45 + 12))); so = c.modifiers.new('so', 'SOLIDIFY'); so.thickness = .016
    def toms():
        for x, y in ((-.3, -.24), (.31, -.2), (0, .3)):
            cyl(.225, .04, tom, (x, y, .44), b=.012); cyl(.2, .042, tomin, (x, y, .44))
    def bun1():
        top = subsurf(lathe([(0, .0), (.42, 0), (.53, .045), (.535, .13), (.45, .25), (.27, .335), (0, .365)], bun, loc=(0, 0, .5), rot=(.05, .03, 0), seg=48))
        bpy.context.view_layer.update(); bake_mods(top); shade(top.data)
        def sd(p, nrm):
            if p.z < .7: return
            sph(.021, seed, p + nrm * .003, (1, .5, .3), nrm.to_track_quat('Z', 'Y').to_euler(), seg=10).rotation_euler.rotate_axis('Z', rnd.uniform(0, 6.28))
        scatter(top, 170, sd, rnd, nz=.25)
    grp('bun0', bun0); grp('leaf0', lambda: lettuce(.185, .3)); grp('fillet', fillet); grp('cheese', chz); grp('tom', toms)
    grp('leaf1', lambda: lettuce(.475, 1.7, .57)); grp('bun1', bun1)
    if PART != 'all':
        for k, os_ in groups.items():
            if k != PART:
                for o in os_: o.hide_render = True
    world('#fff1e0', .5)
    area((-2.6, -3.2, 3.2), (0, 0, .4), 2.0, 950, '#fff4e6')
    area((3.2, -1.2, 1.2), (0, 0, .4), 2.0, 220, '#ffe1c2')
    area((1.8, 3.5, 2.0), (0, 0, .5), 1.6, 1100, '#ffc890')
    area((-3.0, 2.5, 1.0), (0, 0, .5), 1.6, 500, '#ffe9d0')
    camera((0, -4.3, 1.05), (0, 0, .44), 85)

# ---------------------------------------------------------------- chili
def chili():
    red = mat('chili', '#b40d12', .2, coat=1, col2='#8a070c', cscale=3)
    green = mat('stem', '#5f8f2c', .5, col2='#3f6a1c', cscale=9)
    pts = []
    for i in range(15):
        t = i / 14; pts.append((-1.15 + 2.35 * t, .08 * math.sin(3 * t), .42 * math.sin(math.pi * (.08 + .8 * t)) - .5 * t * t))
    tube(pts, .21, red, res=24, taper=lambda u: max(.06, (.66 + .34 * min(1, u / .16)) * (1 - .94 * u ** 2.1)))
    p0 = Vector(pts[0])
    sph(.165, green, p0 + Vector((.02, 0, 0)), (.55, 1, 1))
    for q in range(6):
        a = q * math.pi / 3; e = p0 + Vector((.13, .15 * math.cos(a), .15 * math.sin(a)))
        tube([p0 + Vector((-.02, .08 * math.cos(a), .08 * math.sin(a))), p0 + Vector((.06, .14 * math.cos(a), .14 * math.sin(a))), e], .03, green, taper=lambda u: 1 - .8 * u)
    tube([p0, p0 + Vector((-.12, 0, .03)), p0 + Vector((-.26, 0, .13)), p0 + Vector((-.33, .02, .27))], .04, green, taper=lambda u: 1 - .25 * u + .5 * u ** 6)
    world('#fff1e0', .6)
    area((-2.2, -3.5, 3.4), (0, 0, .1), 3.0, 1100, '#ffffff', sizey=1.0)
    area((3.0, -2.0, -.6), (0, 0, .1), 2.0, 200, '#ffe1c2')
    area((0, 3.5, 1.5), (0, 0, .1), 2.5, 600, '#ffd2a0')
    camera((0, -3.7, .08), (0, 0, .08), 85)

# ---------------------------------------------------------------- coals
def coals():
    em = ember_mat()
    iron = mat('iron', '#2b2a29', .38, metal=1)
    wood = mat('skewer', '#c9a56a', .6)
    chick = mat('chick', '#d9983c', .55, coat=.3, col2='#6b3312', cscale=9, bump=.3, bscale=60)
    cap_r = mat('capr', '#c4201a', .25, coat=.6); cap_g = mat('capg', '#5c9a2a', .25, coat=.6); onion = mat('onion', '#e9d7e6', .3, sss=.3)
    lumps = []
    for i in range(130):
        r = rnd.uniform(.09, .17)
        lumps.append(sph(r, em, (rnd.uniform(-2.35, 2.35), rnd.uniform(-.42, .42), rnd.uniform(.05, .2)),
                         (rnd.uniform(.8, 1.4), rnd.uniform(.7, 1.2), rnd.uniform(.6, 1)), (rnd.uniform(0, 3), rnd.uniform(0, 3), rnd.uniform(0, 3)), seg=12))
    bpy.context.view_layer.update()
    bed = obj('bed', join_mesh(lumps), em); clay(bed, .022, 1, .06, .1)
    x = -2.4
    while x <= 2.41: rod((x, -.5, .37), (x, .5, .37), .011, iron); x += .1
    for y in (-.5, .5): rod((-2.45, y, .37), (2.45, y, .37), .02, iron)
    for k, (cx, cy) in enumerate(((-1.45, -.12), (.05, .1), (1.5, -.08))):
        z = .42; rod((cx - .85, cy, z), (cx + .85, cy, z), .011, wood)
        for i in range(6):
            px = cx - .58 + i * .235
            box((.2 + rnd.uniform(-.02, .03), .19, .16), chick, (px, cy, z), (rnd.uniform(-.25, .25), rnd.uniform(-.2, .2), rnd.uniform(-.2, .2)), b=.05)
            if i < 5: box((.035, .17, .15), (cap_r, cap_g, onion)[(i + k) % 3], (px + .118, cy, z), (rnd.uniform(-.3, .3), 0, 0), b=.012)
    for px in (-1.6, -.5, .6, 1.7): point((px, 0, .3), 60, '#ff7a20', r=.2)
    world('#fff1e0', .45)
    area((-2.5, -3.0, 4.0), (0, 0, .3), 3.0, 1500, '#fff4e6')
    area((2.5, 3.0, 2.5), (0, 0, .3), 3.0, 900, '#ffd2a0')
    camera((0, -5.0, 2.5), (0, 0, .28), 70)

# ---------------------------------------------------------------- menu food, one thing per picture
def food():
    KIND = A.get('kind', 'chicken')
    paper = mat('paper', '#f7f0e2', .7); red = mat('redp', '#b3261e', .55); white = mat('plate', '#fbf8f2', .25, coat=.5)
    def bowl(fill, top):
        subsurf(lathe([(0, 0), (.3, 0), (.36, .03), (.5, .26), (.52, .3), (.5, .3), (.34, .05), (0, .04)], white, seg=48))
        d = sph(.455, fill, (0, 0, .285), (1, 1, .36)); bpy.context.view_layer.update()
        d = obj('fill', join_mesh([d]), fill); clay(d, .014, 2, .022, .06); top()
    if KIND == 'chicken':
        roast = mat('roast', '#c9792a', .32, coat=.7, sss=.1, col2='#6e2f0c', cscale=3.2, bump=.35, bscale=55)
        bone = mat('bone', '#efe2c6', .5)
        subsurf(lathe([(0, 0), (.55, 0), (.62, .02), (.8, .06), (.82, .08), (.6, .05), (0, .045)], white, seg=64))
        ps = [sph(.36, roast, (0, .02, .33), (1.35, 1.0, .85)), sph(.24, roast, (.2, -.1, .44), (1.2, .8, .7)), sph(.24, roast, (.2, .14, .44), (1.2, .8, .7))]
        for sy in (-1, 1):
            ps.append(sph(.17, roast, (-.3, sy * .3, .3), (1.5, .85, .85), (0, -.5, sy * .5)))
            ps.append(sph(.1, roast, (-.52, sy * .36, .42), (1.5, .8, .8), (0, -.7, sy * .3)))
            ps.append(sph(.11, roast, (.3, sy * .36, .27), (1.6, .6, .55), (0, .2, -sy * .4)))
        bpy.context.view_layer.update(); b = obj('bird', join_mesh(ps), roast); clay(b, .016, 8, .012, .2)
        for sy in (-1, 1): rod((-.6, sy * .38, .5), (-.72, sy * .4, .6), .028, bone, caps=True)
        lem = mat('lemon', '#f2cf2e', .4, sss=.3, bump=.3, bscale=90); lin = mat('lemin', '#f8ec9a', .3, sss=.5, coat=.5)
        for x, y, a in ((.52, -.42, .4), (.62, -.2, 1.2), (-.2, -.56, -.3)):
            sph(.11, lem, (x, y, .11), (1.5, .75, .8), (0, 0, a)); sph(.1, lin, (x, y, .135), (1.45, .7, .55), (0, 0, a))
        for i in range(26):
            a = rnd.uniform(0, 6.28); q = rnd.uniform(.5, .72)
            sph(.03, mat('herb', '#3f7a1e', .6), (q * math.cos(a), q * math.sin(a), .07), (1.6, .9, .25), (0, 0, rnd.uniform(0, 3)), seg=8)
    elif KIND == 'chips':
        chip = mat('chip', '#ecc057', .6, col2='#c9902e', cscale=7, bump=.25, bscale=70, sss=.15)
        bm = bmesh.new(); lo = [bm.verts.new((sx * .2, sy * .12, 0)) for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
        hi = [bm.verts.new((sx * .31, sy * .18, .5 + (.1 if sy > 0 else 0))) for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
        bm.faces.new(lo)
        for i in range(4): bm.faces.new([lo[i], lo[(i + 1) % 4], hi[(i + 1) % 4], hi[i]])
        bx = obj('carton', from_bm(bm), red); so = bx.modifiers.new('so', 'SOLIDIFY'); so.thickness = .012
        box((.34, .004, .16), paper, (0, -.158, .28), (math.radians(-12.5), 0, 0), b=0)
        for i in range(46):
            L = rnd.uniform(.42, .68); x = rnd.uniform(-.23, .23); y = rnd.uniform(-.1, .12)
            box((.042, .042, L), chip, (x * 1.15, y, .22 + L / 2 + rnd.uniform(0, .08)), (rnd.uniform(-.16, .16) + y * .8, rnd.uniform(-.2, .2) + x * .5, rnd.uniform(0, 1.5)), b=.008)
    elif KIND == 'corn':
        corn = mat('corn', '#f0c22e', .35, coat=.5, col2='#7a4312', cscale=5, bump=1, bscale=42, bkind='vor', sss=.15)
        prof = [(0, -.42), (.07, -.41), (.125, -.34), (.14, -.1), (.14, .15), (.12, .34), (.06, .41), (0, .42)]
        for k, (y, a) in enumerate(((-.16, .25), (.2, -.2))):
            subsurf(lathe(prof, corn, loc=(0, y, .16), rot=(0, math.pi / 2, a), seg=40), 1)
            d = Vector((math.cos(a), math.sin(a), 0)); c = Vector((0, y, .16))
            rod(c - d * .62, c + d * .62, .012, mat('skewer', '#c9a56a', .6))
        box((.11, .1, .035), mat('butter', '#f7e08a', .3, sss=.4, coat=.4), (.05, -.16, .31), (0, .05, .4), b=.01)
    elif KIND == 'drink':
        subsurf(lathe([(0, 0), (.15, 0), (.165, .01), (.215, .62), (.225, .64), (0, .64)], paper, seg=48), 1)
        lathe([(.176, .2), (.2, .46)], red, seg=48)
        lid = mat('lid', '#ffffff', .15, trans=.85, alpha=1)
        subsurf(lathe([(.232, .63), (.236, .66), (.2, .7), (.12, .78), (.05, .8), (.03, .8)], lid, seg=48), 1)
        tube([(0.01, 0, .3), (.01, 0, .8), (.02, 0, .98), (.1, 0, 1.06), (.2, 0, 1.08)], .022, red)
    elif KIND == 'rice':
        ricem = mat('rice', '#fbf6e8', .5, sss=.3, bump=1, bscale=95, bkind='vor')
        def top():
            for i in range(30):
                a = rnd.uniform(0, 6.28); q = rnd.uniform(0, .36)
                sph(.022, mat('herb', '#3f7a1e', .6), (q * math.cos(a), q * math.sin(a), .29 + .16 * math.sqrt(max(0, 1 - (q / .47) ** 2))), (1.5, .9, .3), (0, 0, rnd.uniform(0, 3)), seg=8)
        bowl(ricem, top)
    elif KIND == 'tabouli':
        tab = mat('tab', '#4f8a22', .55, col2='#2f5f12', cscale=22, bump=1, bscale=120, bkind='vor')
        def top():
            for i in range(26):
                a = rnd.uniform(0, 6.28); q = rnd.uniform(0, .38)
                box((.045, .045, .04), mat('tomd', '#d2301e', .25, coat=.6), (q * math.cos(a), q * math.sin(a), .29 + .16 * math.sqrt(max(0, 1 - (q / .47) ** 2))), (rnd.uniform(0, 1), rnd.uniform(0, 1), rnd.uniform(0, 1)), b=.01)
            sph(.1, mat('lemon', '#f2cf2e', .4, sss=.3), (.28, -.2, .4), (1.5, .75, .8), (0, .3, .5))
        bowl(tab, top)
    elif KIND == 'sauce':
        subsurf(lathe([(0, 0), (.2, 0), (.215, .01), (.25, .2), (.262, .22), (.25, .22), (.205, .03), (0, .025)], mat('tubp', '#ffffff', .15, trans=.7), seg=48), 1)
        subsurf(lathe([(0, .185), (.1, .19), (.2, .18), (.243, .17)], mat('garlic', '#fdf9ee', .25, sss=.4, coat=.6), seg=48), 1)
        tube([(-.08, 0, .19), (-.03, .05, .2), (.04, .02, .2), (.07, -.04, .195)], .012, mat('oil', '#d9c04a', .2, coat=1))
        for i in range(8): sph(.014, mat('herb', '#3f7a1e', .6), (rnd.uniform(-.14, .14), rnd.uniform(-.14, .14), .195), (1.5, .9, .3), (0, 0, rnd.uniform(0, 3)), seg=8)
    world('#fff1e0', .5)
    area((-2.6, -3.2, 3.2), (0, 0, .3), 2.0, 900, '#fff4e6')
    area((3.2, -1.2, 1.2), (0, 0, .3), 2.0, 220, '#ffe1c2')
    area((1.8, 3.5, 2.0), (0, 0, .4), 1.6, 1000, '#ffc890')
    ext = {'chicken': (1.9, .22), 'chips': (1.35, .42), 'corn': (1.5, .16), 'drink': (1.35, .52), 'rice': (1.25, .2), 'tabouli': (1.25, .2), 'sauce': (.75, .12)}[KIND]
    dist = ext[0] / (2 * math.tan(math.atan(15 / 85))); v = Vector((0, -math.cos(.5), math.sin(.5))) * dist
    camera((v.x, v.y, v.z + ext[1]), (0, 0, ext[1]), 85)

# ---------------------------------------------------------------- the shop tray the food lands on
def tray():
    def rrect(a, b, rad, z, n=10):
        out = []
        for cx, cy, a0 in ((a - rad, b - rad, 0), (-a + rad, b - rad, math.pi / 2), (-a + rad, -b + rad, math.pi), (a - rad, -b + rad, 1.5 * math.pi)):
            for i in range(n + 1):
                t = a0 + math.pi / 2 * i / n; out.append((cx + rad * math.cos(t), cy + rad * math.sin(t), z))
        return out
    A_, B_, RD = 1.2, .75, .2
    prof = [(0, 0), (-.012, .05), (0, .085), (.03, .1), (.06, .09), (.085, .03), (.11, .018)]
    bm = bmesh.new(); rings = [[bm.verts.new(c) for c in rrect(A_ - d, B_ - d, RD - d * .6, z)] for d, z in prof]
    for R0, R1 in zip(rings, rings[1:]):
        n = len(R0)
        for i in range(n): bm.faces.new([R0[i], R0[(i + 1) % n], R1[(i + 1) % n], R1[i]]).smooth = True
    bm.faces.new(rings[-1]); bm.faces.new(list(reversed(rings[0])))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    body = mat('trayp', A.get('col', '#2a2320'), .28, coat=.5, bump=.06, bscale=300)
    o = obj('tray', from_bm(bm), body); bev(o, .004, 2)
    m = bpy.data.materials.new('liner'); m.use_nodes = True
    n, l = m.node_tree.nodes, m.node_tree.links; b = n.get("Principled BSDF"); b.inputs['Roughness'].default_value = .6
    g = n.new('ShaderNodeNewGeometry'); mp = n.new('ShaderNodeMapping'); mp.inputs['Rotation'].default_value = (0, 0, math.pi / 4); l.new(g.outputs['Position'], mp.inputs['Vector'])
    ck = n.new('ShaderNodeTexChecker'); ck.inputs['Scale'].default_value = 9; ck.inputs['Color1'].default_value = hexc('#fbf5e8'); ck.inputs['Color2'].default_value = hexc('#f1c9bd')
    l.new(mp.outputs[0], ck.inputs['Vector']); l.new(ck.outputs[0], b.inputs['Base Color'])
    nz = n.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 3; nz.inputs['Detail'].default_value = 3; l.new(g.outputs['Position'], nz.inputs['Vector'])
    bp = n.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = .25; bp.inputs['Distance'].default_value = .05; l.new(nz.outputs[0], bp.inputs['Height']); l.new(bp.outputs[0], b.inputs['Normal'])
    bm = bmesh.new(); bm.faces.new([bm.verts.new(c) for c in rrect(A_ - .17, B_ - .17, .04, .024, 3)])
    obj('liner', from_bm(bm), m, rot=(0, 0, math.radians(-2.5)))
    world('#fff1e0', .5)
    area((-2.6, -3.2, 3.6), (0, 0, 0), 2.6, 1500, '#fff4e6')
    area((3.2, -1.2, 1.6), (0, 0, 0), 2.0, 300, '#ffe1c2')
    area((1.8, 3.5, 2.2), (0, 0, 0), 2.0, 1200, '#ffc890')
    dist = 1.58 / (2 * math.tan(math.atan(15 / 85))); v = Vector((0, -math.cos(.5), math.sin(.5))) * dist
    camera((v.x, v.y, v.z + .03), (0, 0, .03), 85)

{'burger': burger, 'chili': chili, 'coals': coals, 'food': food, 'tray': tray}[ITEM]()
render(OUT3 + TAG + ".png")
