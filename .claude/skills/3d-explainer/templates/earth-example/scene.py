# Blender scene for "If you fall into Earth". Run: xvfb-run -a blender -b -P scene.py -- --frames A B --out frames [--res 1080 1920] [--samples 16]
import bpy, sys, json, math
from mathutils import Vector, Matrix
argv = sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
def opt(k, n=1, d=None):
    return [float(x) if x.replace('.','',1).lstrip('-').isdigit() else x for x in argv[argv.index(k)+1:argv.index(k)+1+n]] if k in argv else d
F0, F1 = [int(x) for x in opt('--frames', 2, [0, 0])]; OUT = argv[argv.index('--out')+1] if '--out' in argv else 'frames'
RES = [int(x) for x in opt('--res', 2, [1080, 1920])]; SAMPLES = int(opt('--samples', 1, [16])[0]); FPS = 30
AL = json.load(open('align.json')); OFF = 1.5
L = {l['line']: (l['start']+OFF, l['end']+OFF) for l in AL['lines']}
T = dict(s1=0.0, s2=L[1][0], s3=L[4][0], s4=L[5][0], s5=L[6][0], s6=L[7][0], s7=L[8][0], s8=L[9][0], end=60.0)
TW = [w['start']+OFF for w in AL['words'] if w['line'] == 2 and w['i'] == 8][0]
R_CRUST, R_MANTLE, R_OUTER = 0.965, 0.546, 0.19      # layer radii (crust exaggerated: real ~0.5%)

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene; sc.render.engine = 'BLENDER_EEVEE'
sc.render.resolution_x, sc.render.resolution_y = RES; sc.render.resolution_percentage = 100; sc.render.fps = FPS
sc.render.image_settings.file_format = 'PNG'; sc.render.film_transparent = False
e = sc.eevee; e.taa_render_samples = SAMPLES; e.use_bloom = True; e.bloom_intensity = 0.05; e.bloom_threshold = 1.2; e.bloom_radius = 6.0
e.use_gtao = False; e.use_soft_shadows = True
sc.view_settings.view_transform = 'Standard'; sc.view_settings.look = 'None'

def mat(name):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); return m, nt
def N(nt, t, **kw):
    n = nt.nodes.new(t)
    for k, v in kw.items(): setattr(n, k, v)
    return n
def ramp(nt, stops, interp='LINEAR'):
    r = N(nt, 'ShaderNodeValToRGB'); r.color_ramp.interpolation = interp
    el = r.color_ramp.elements
    while len(el) < len(stops): el.new(0.5)
    for i, (p, c) in enumerate(stops): el[i].position = p; el[i].color = c
    return r

# ---- world: deep space + stars
w = bpy.data.worlds.new('W'); sc.world = w; w.use_nodes = True; nt = w.node_tree; nt.nodes.clear()
tc = N(nt, 'ShaderNodeTexCoord'); no = N(nt, 'ShaderNodeTexNoise'); no.inputs['Scale'].default_value = 260; no.inputs['Detail'].default_value = 0
rp = ramp(nt, [(0.72, (0,0,0,1)), (0.80, (1,1,1,1))]); bg = N(nt, 'ShaderNodeBackground'); out = N(nt, 'ShaderNodeOutputWorld')
mix = N(nt, 'ShaderNodeMixRGB', blend_type='ADD'); mix.inputs[0].default_value = 1; mix.inputs[2].default_value = (0.004, 0.006, 0.016, 1)
nt.links.new(tc.outputs['Generated'], no.inputs['Vector']); nt.links.new(no.outputs['Fac'], rp.inputs['Fac'])
nt.links.new(rp.outputs['Color'], mix.inputs[1]); nt.links.new(mix.outputs['Color'], bg.inputs['Color']); bg.inputs['Strength'].default_value = 0.9
nt.links.new(bg.outputs['Background'], out.inputs['Surface'])

# ---- Earth surface material (procedural continents, clouds-free), spun via mapping
sm, nt = mat('surface'); tc = N(nt, 'ShaderNodeTexCoord'); mp = N(nt, 'ShaderNodeMapping')
n1 = N(nt, 'ShaderNodeTexNoise'); n1.inputs['Scale'].default_value = 1.6; n1.inputs['Detail'].default_value = 8; n1.inputs['Roughness'].default_value = 0.55
land = ramp(nt, [(0.0, (0.02, 0.10, 0.30, 1)), (0.49, (0.03, 0.22, 0.52, 1)), (0.50, (0.12, 0.38, 0.12, 1)), (0.60, (0.35, 0.42, 0.18, 1)), (0.70, (0.55, 0.45, 0.28, 1))] , 'LINEAR')
land.color_ramp.elements.new(0.9).color = (0.92, 0.94, 0.96, 1)
pb = N(nt, 'ShaderNodeBsdfPrincipled'); pb.inputs['Roughness'].default_value = 0.6; out = N(nt, 'ShaderNodeOutputMaterial')
nt.links.new(tc.outputs['Object'], mp.inputs['Vector']); nt.links.new(mp.outputs['Vector'], n1.inputs['Vector']); nt.links.new(n1.outputs['Fac'], land.inputs['Fac'])
nt.links.new(land.outputs['Color'], pb.inputs['Base Color']); nt.links.new(pb.outputs['BSDF'], out.inputs['Surface'])
SPIN = mp.inputs['Rotation']

# ---- cross-section material: colours by world-space radius (Earth at origin, radius 1)
cm, nt = mat('cap'); g = N(nt, 'ShaderNodeNewGeometry'); ln = N(nt, 'ShaderNodeVectorMath', operation='LENGTH')
nz = N(nt, 'ShaderNodeTexNoise', noise_dimensions='4D'); nz.inputs['Scale'].default_value = 9; nz.inputs['Detail'].default_value = 6
nz2 = N(nt, 'ShaderNodeTexNoise'); nz2.inputs['Scale'].default_value = 40; nz2.inputs['Detail'].default_value = 3
nt.links.new(g.outputs['Position'], ln.inputs[0]); nt.links.new(g.outputs['Position'], nz.inputs['Vector']); nt.links.new(g.outputs['Position'], nz2.inputs['Vector'])
mulr = N(nt, 'ShaderNodeMath', operation='MULTIPLY_ADD'); mulr.inputs[1].default_value = 0.0; nt.links.new(ln.outputs['Value'], mulr.inputs[0]); mulr.inputs[2].default_value = 0.0
dk = (0.01, 0.005, 0.0, 1)
layers = ramp(nt, [(0.0, (1.0, 0.86, 0.52, 1)), (R_OUTER-0.0005, (1.0, 0.58, 0.14, 1)), (R_OUTER+0.0005, (1.0, 0.86, 0.32, 1)), (R_MANTLE-0.0005, (1.0, 0.56, 0.08, 1)),
                   (R_MANTLE+0.0005, (0.96, 0.40, 0.06, 1)), (R_CRUST-0.0005, (0.58, 0.13, 0.02, 1)), (R_CRUST+0.0005, (0.34, 0.24, 0.16, 1)), (1.0, (0.24, 0.17, 0.11, 1))], 'LINEAR')
bl = ramp(nt, [(R_OUTER-0.0045, (1,1,1,1)), (R_OUTER-0.004, dk), (R_OUTER+0.0035, dk), (R_OUTER+0.004, (1,1,1,1)), (R_MANTLE-0.0045, (1,1,1,1)), (R_MANTLE-0.004, dk), (R_MANTLE+0.0035, dk), (R_MANTLE+0.004, (1,1,1,1)),
                 (R_CRUST-0.0035, (1,1,1,1)), (R_CRUST-0.003, dk), (R_CRUST+0.0025, dk), (R_CRUST+0.003, (1,1,1,1))], 'CONSTANT')
nt.links.new(ln.outputs['Value'], bl.inputs['Fac'])
nt.links.new(ln.outputs['Value'], layers.inputs['Fac'])
mixb = N(nt, 'ShaderNodeMixRGB', blend_type='MULTIPLY'); mixb.inputs[0].default_value = 1.0
mixn = N(nt, 'ShaderNodeMixRGB', blend_type='MULTIPLY'); mixn.inputs[0].default_value = 0.55
nrm = ramp(nt, [(0.3, (0.35, 0.35, 0.35, 1)), (0.7, (1.5, 1.5, 1.5, 1))]); nt.links.new(nz.outputs['Fac'], nrm.inputs['Fac'])
nt.links.new(layers.outputs['Color'], mixb.inputs[1]); nt.links.new(bl.outputs['Color'], mixb.inputs[2]); nt.links.new(mixb.outputs['Color'], mixn.inputs[1]); nt.links.new(nrm.outputs['Color'], mixn.inputs[2])
fine = ramp(nt, [(0.2, (0.72, 0.72, 0.72, 1)), (0.8, (1.28, 1.28, 1.28, 1))]); nt.links.new(nz2.outputs['Fac'], fine.inputs['Fac'])
mixf = N(nt, 'ShaderNodeMixRGB', blend_type='MULTIPLY'); mixf.inputs[0].default_value = 1.0
nt.links.new(mixn.outputs['Color'], mixf.inputs[1]); nt.links.new(fine.outputs['Color'], mixf.inputs[2]); mixn = mixf
em = N(nt, 'ShaderNodeEmission'); out = N(nt, 'ShaderNodeOutputMaterial')
# emission strength by radius (inner core hottest)
strp = ramp(nt, [(0.0, (1.05,)*3+(1,)), (R_OUTER+0.0035, (0.95,)*3+(1,)), (R_MANTLE+0.0035, (0.85,)*3+(1,)), (R_CRUST+0.0025, (0.45,)*3+(1,))], 'CONSTANT')
nt.links.new(ln.outputs['Value'], strp.inputs['Fac'])
sm2 = N(nt, 'ShaderNodeVectorMath', operation='MULTIPLY'); nt.links.new(mixn.outputs['Color'], sm2.inputs[0]); nt.links.new(strp.outputs['Color'], sm2.inputs[1])
nt.links.new(sm2.outputs['Vector'], em.inputs['Color']); em.inputs['Strength'].default_value = 1.0; nt.links.new(em.outputs['Emission'], out.inputs['Surface'])
NOISE_W = nz.inputs['W']

# ---- transparent / atmosphere
tm, nt = mat('clear'); t = N(nt, 'ShaderNodeBsdfTransparent'); o = N(nt, 'ShaderNodeOutputMaterial'); nt.links.new(t.outputs[0], o.inputs[0])
am, nt = mat('atmo'); lw = N(nt, 'ShaderNodeLayerWeight'); lw.inputs['Blend'].default_value = 0.35
ar = ramp(nt, [(0.55, (0, 0, 0, 1)), (1.0, (1, 1, 1, 1))]); em = N(nt, 'ShaderNodeEmission'); em.inputs['Color'].default_value = (0.25, 0.55, 1.0, 1); em.inputs['Strength'].default_value = 2.2
tr = N(nt, 'ShaderNodeBsdfTransparent'); mx = N(nt, 'ShaderNodeMixShader'); o = N(nt, 'ShaderNodeOutputMaterial')
nt.links.new(lw.outputs['Facing'], ar.inputs['Fac']); nt.links.new(ar.outputs['Color'], mx.inputs['Fac']); nt.links.new(tr.outputs[0], mx.inputs[1]); nt.links.new(em.outputs[0], mx.inputs[2]); nt.links.new(mx.outputs[0], o.inputs[0])
am.blend_method = 'BLEND'; am.use_backface_culling = False; am.show_transparent_back = False

def sphere(name, r, m):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=128, ring_count=64, radius=r); o = bpy.context.active_object; o.name = name
    bpy.ops.object.shade_smooth(); o.data.materials.append(m); return o
def cutter(name, m):
    bpy.ops.mesh.primitive_cube_add(size=3, location=(1.5, 1.5, 1.5)); c = bpy.context.active_object; c.name = name; c.data.materials.append(m); return c
def cut(o, c, capmat):
    o.data.transform(Matrix.Rotation(math.radians(7.3), 4, 'X') @ Matrix.Rotation(math.radians(11.7), 4, 'Y') @ Matrix.Rotation(math.radians(5.1), 4, 'Z'))
    md = o.modifiers.new('b', 'BOOLEAN'); md.operation = 'DIFFERENCE'; md.object = c; md.solver = 'EXACT'
    bpy.context.view_layer.objects.active = o; bpy.ops.object.modifier_apply(modifier='b')
    o.data.materials.clear(); o.data.materials.append(o.get('surf')); o.data.materials.append(capmat)   # slot 0 surface, slot 1 cross-section
    me = o.data; eps = 2e-3
    for p in me.polygons:
        c0 = p.center; n = p.normal
        flat = any(abs(c0[k]) < eps and abs(n[k]) > 0.98 for k in range(3))
        p.material_index = 1 if flat else 0
    me.update()
earth = sphere('Earth', 1.0, sm); earth['surf'] = sm; cut(earth, cutter('c1', cm), cm)
atmo = sphere('Atmo', 1.03, am); atmo['surf'] = am; cut(atmo, cutter('c2', tm), tm)
import bmesh
bm_ = bmesh.new(); bm_.from_mesh(atmo.data); bmesh.ops.delete(bm_, geom=[f for f in bm_.faces if f.material_index == 1], context='FACES'); bm_.to_mesh(atmo.data); bm_.free()   # no coplanar atmosphere caps
for o in bpy.data.objects:
    if o.name.startswith('c') and o.name[1:].isdigit(): o.hide_render = True; o.hide_viewport = True

# ---- the faller: little astronaut (capsule body, helmet, glow)
bm, nt = mat('suit'); pb = N(nt, 'ShaderNodeBsdfPrincipled'); pb.inputs['Base Color'].default_value = (0.04, 0.22, 0.85, 1); pb.inputs['Emission Color'].default_value = (0.08, 0.30, 1.0, 1); pb.inputs['Emission Strength'].default_value = 0.55
o = N(nt, 'ShaderNodeOutputMaterial'); nt.links.new(pb.outputs[0], o.inputs[0])
hm, nt = mat('helmet'); pb = N(nt, 'ShaderNodeBsdfPrincipled'); pb.inputs['Base Color'].default_value = (1, 1, 1, 1); pb.inputs['Emission Color'].default_value = (1, 1, 1, 1); pb.inputs['Emission Strength'].default_value = 0.9
o = N(nt, 'ShaderNodeOutputMaterial'); nt.links.new(pb.outputs[0], o.inputs[0])
vm, nt = mat('visor'); pb = N(nt, 'ShaderNodeBsdfPrincipled'); pb.inputs['Base Color'].default_value = (0.02, 0.05, 0.12, 1); pb.inputs['Roughness'].default_value = 0.1
o = N(nt, 'ShaderNodeOutputMaterial'); nt.links.new(pb.outputs[0], o.inputs[0])
fa = bpy.data.objects.new('Faller', None); sc.collection.objects.link(fa)
def part(prim, loc, scale, m, parent):
    getattr(bpy.ops.mesh, prim)(location=loc); o = bpy.context.active_object; o.scale = scale; bpy.ops.object.shade_smooth(); o.data.materials.append(m); o.parent = parent; return o
part('primitive_cylinder_add', (0, 0, -0.55), (0.36, 0.30, 0.55), bm, fa); part('primitive_uv_sphere_add', (0, 0, -1.1), (0.36, 0.30, 0.2), bm, fa)
part('primitive_uv_sphere_add', (0, 0, 0.05), (0.52, 0.5, 0.52), hm, fa); part('primitive_uv_sphere_add', (0, -0.28, 0.08), (0.36, 0.26, 0.28), vm, fa)
part('primitive_cylinder_add', (-0.55, 0, -0.45), (0.12, 0.12, 0.42), bm, fa); part('primitive_cylinder_add', (0.55, 0, -0.45), (0.12, 0.12, 0.42), bm, fa)
bpy.ops.mesh.primitive_torus_add(major_radius=1.0, minor_radius=0.03, major_segments=64, minor_segments=12); ring = bpy.context.active_object
rm_, nt = mat('ringm'); em_ = N(nt, 'ShaderNodeEmission'); em_.inputs['Strength'].default_value = 3.0; o_ = N(nt, 'ShaderNodeOutputMaterial'); nt.links.new(em_.outputs[0], o_.inputs[0]); ring.data.materials.append(rm_); ring.hide_render = True
sun = bpy.data.objects.new('Sun', bpy.data.lights.new('Sun', 'SUN')); sun.data.energy = 4.0; sun.rotation_euler = (math.radians(50), 0, math.radians(35)); sc.collection.objects.link(sun)
cam = bpy.data.objects.new('Cam', bpy.data.cameras.new('Cam')); sc.collection.objects.link(cam); sc.camera = cam; cam.data.lens = 38; cam.data.clip_start = 0.001; cam.data.clip_end = 50

# ---- animation as a pure function of time
D = Vector((1, 1, 1)).normalized(); E1 = Vector((1, -1, 0)).normalized(); E2 = D.cross(E1).normalized()
def ease(x): x = max(0.0, min(1.0, x)); return x*x*(3-2*x)
def lerp(a, b, x): return a + (b-a)*x
def lp(a, b, x): return a.lerp(b, x)
def seg(t, a, b): return (t-a)/(b-a)
def look(c, tgt, roll=0.0):
    c.rotation_euler = (tgt - c.location).to_track_quat('-Z', 'Y').to_euler(); c.rotation_euler.rotate_axis('Z', roll)
def look_up(c, tgt, up):
    f = (tgt - c.location).normalized(); r = f.cross(up).normalized(); u = r.cross(f)
    c.rotation_euler = Matrix(((r.x, u.x, -f.x), (r.y, u.y, -f.y), (r.z, u.z, -f.z))).to_euler()
def faller_r(t):   # radius along the diagonal tunnel
    if t < T['s2']: return 1.0
    if t < T['s3']:                                      # depth 0 -> 12 km on 'twelve' -> 38 km at the end of the crust shot
        d = lerp(0, 12, ease(seg(t, T['s2'], TW))) if t < TW else lerp(12, 38, ease(seg(t, TW, T['s3'])))
        return 1 - d/35*(1-R_CRUST) if d <= 35 else R_CRUST - (d-35)/2865*(R_CRUST-R_MANTLE)
    if t < T['s4']: return lerp(R_CRUST-0.0004, R_MANTLE, ease(seg(t, T['s3'], T['s4'])))
    if t < T['s5']: return lerp(R_MANTLE, R_OUTER, ease(seg(t, T['s4'], T['s5'])))
    if t < T['s6']: return lerp(R_OUTER, 0.02, ease(seg(t, T['s5'], T['s6'])))
    return 0.05
def frame(t):
    r = faller_r(t); M = D*r; sc_f = 0.012                  # faller size (stylised, per shot)
    spin = lerp(0.0, 0.5, t/60.0); SPIN.default_value[2] = spin; NOISE_W.default_value = t*0.35
    atmo.hide_render = not (t < T['s2'] or T['s7'] <= t); ring.hide_render = True
    fa.hide_render = False; vis_fa = True
    c = cam
    if t < T['s2']:                                          # 1 hook: whole Earth, slow push
        u = seg(t, 0, T['s2']); az = math.radians(lerp(-18, 14, ease(u)))
        dirv = Matrix.Rotation(az, 3, 'Z') @ (D*0.93 + Vector((0, 0, 0.12))).normalized()
        c.location = dirv*lerp(3.5, 2.55, ease(u)); look(c, Vector((0, 0, 0))); fa.hide_render = True
    elif t < T['s3']:                                        # 2 crust: look straight at the thin skin at the rim of the cut face
        u = seg(t, T['s2'], T['s3']); sc_f = 0.011; th = math.radians(48); rad = Vector((0, math.sin(th), math.cos(th)))
        rr = faller_r(t) + 0.03*(1-ease(seg(t, T['s2'], T['s2']+0.9))); M = rad*rr + Vector((0.012, 0, 0))
        cy = lerp(0.99, 0.965, ease(u)); c.location = Vector((0.20, 0, 0)) + rad*cy; look_up(c, rad*cy, rad)
    elif t < T['s4']:                                        # 3 mantle: wide view of the glowing wall
        u = seg(t, T['s3'], T['s4']); sc_f = 0.022
        c.location = M + D*lerp(0.30, 0.22, u) + E1*lerp(0.30, 0.17, u) + E2*0.08; look_up(c, M, D)
    elif t < T['s5']:                                        # 4 outer core
        u = seg(t, T['s4'], T['s5']); sc_f = 0.020
        c.location = M + D*lerp(0.24, 0.15, u) + E1*lerp(-0.20, -0.10, u) + E2*lerp(0.1, -0.02, u); look_up(c, M, D)
    elif t < T['s6']:                                        # 5 inner core
        u = seg(t, T['s5'], T['s6']); sc_f = 0.016
        c.location = M + D*lerp(0.20, 0.13, u) + E1*lerp(0.10, 0.06, u) + E2*lerp(-0.05, 0.03, u); look_up(c, M, D)
    elif t < T['s7']:                                        # 6 centre: weightless, camera orbits inside the void
        u = seg(t, T['s6'], T['s7']); a = u*math.pi*1.3 + 0.6; sc_f = 0.022
        c.location = D*0.20 + (E1*math.cos(a) + E2*math.sin(a))*0.075; look_up(c, M, D)
    elif t < T['s8']:                                        # 7 exit: pops out of the far side, camera outside
        u = seg(t, T['s7'], T['s8']); far = -D; sc_f = 0.06
        M = far*lerp(0.985, 1.06, ease(seg(u, 0.15, 0.85))); rs = ease(seg(u, 0.22, 0.95)); ring.hide_render = rs <= 0; ring.location = far*1.0; ring.rotation_euler = far.to_track_quat('Z', 'Y').to_euler(); ring.scale = (0.03+0.30*rs,)*3; 
        em_.inputs['Strength'].default_value = 3.0*(1-rs); c.location = far*1.55 + E1*0.45 + E2*0.12; look_up(c, M + far*0.01, far); atmo.hide_render = False
    else:                                                    # 8 end: pull back to the whole planet
        u = seg(t, T['s8'], 60.0); dirv = (-D*0.8 + Vector((0.3, -0.4, 0.3))).normalized(); fa.hide_render = True
        c.location = dirv*lerp(1.9, 3.4, ease(u)); look(c, Vector((0, 0, 0))); atmo.hide_render = False
    if t >= T['s7'] and t < T['s8']: fa.location = M
    else: fa.location = M
    sun.rotation_euler = (math.radians(50), 0, math.radians(35)) if t < T['s7'] else (D.to_track_quat('-Z', 'Y').to_euler())
    fa.scale = (sc_f,)*3
    # faller tumbles gently; head points outward along the tunnel
    fa.rotation_euler = ((-D if T['s7'] <= t < T['s8'] else (Vector((0, math.sin(math.radians(48)), math.cos(math.radians(48)))) if T['s2'] <= t < T['s3'] else D)).to_track_quat('Z', 'Y')).to_euler(); fa.rotation_euler.rotate_axis('Z', t*0.9)
    cam.data.lens = 38 if not (T['s2'] <= t < T['s3']) else 40

import os; os.makedirs(OUT, exist_ok=True)
for f in range(F0, F1+1):
    frame(f/FPS); sc.render.filepath = f'{OUT}/f_{f:05d}.png'; bpy.ops.render.render(write_still=True)
print('DONE', F0, F1)
