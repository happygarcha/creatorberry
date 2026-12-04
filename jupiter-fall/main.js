// Falling into Jupiter: a layer-by-layer 3D line-art Short (Hindi, 9:16). Page contract: window.render(t), DUR, EV, READY.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { clamp, lerp, seg, eio, eo, ei, ss, back, track, mulberry } from '/core/lib.js';
THREE.ColorManagement.enabled = false;
const Q = new URLSearchParams(location.search);
const TLJ = await (await fetch('timeline.json')).json();
const FILM = TLJ.end, VO = TLJ.vo, DU = TLJ.dur, WORDS = TLJ.words;
const FROM = +(Q.get('from') ?? 0), TO = +(Q.get('to') ?? FILM);
const PX = 1080, PY = 1920, SS = +(Q.get('ss') || 1), JIT = +(Q.get('jit') || 4);
const V3 = (x, y, z) => new THREE.Vector3(x, y, z); const L_ = Math.log; const ACC_GL = 0x0a84ff;
const PAPER = '#f6f5f0', INK = '#141414', GRAPH = '#5a5955', FAINT = '#8a8984', ACC = '#0a84ff', RED = '#c43c32', YE = '#ffd84d', GRN = '#1f9d63';
const SANS = '"Plex Sans", "Noto Deva", sans-serif', MONO = '"Plex Mono", "Noto Deva", monospace', HIN = '"Noto Deva", "Plex Sans", sans-serif';
const LOGO = new Image(); LOGO.src = 'logo.png'; await LOGO.decode();
const bgc = document.getElementById('bg').getContext('2d'), c = document.getElementById('ov').getContext('2d');
const W = (id, i = 0) => WORDS[id][Math.min(i, WORDS[id].length - 1)][1];
const BE = id => VO[id] + DU[id];
// ---------- Renderer ----------
const canvas = document.getElementById('gl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: true, premultipliedAlpha: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(PX, PY, false);
renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
renderer.setClearColor(0xffffff, 0);
renderer.autoClear = false;

// ---------- Material: one shader, two modes (0 = greyscale tone, 1 = normal + linear depth) ----------
const U = { uMode: { value: 0 } };
const CTL = { uBuilt: { value: 1e5 } };      // tunnel lining / bore exist only where world x < uBuilt (the boring machine's progress)
const VS = `
#include <clipping_planes_pars_vertex>
varying vec3 vN; varying vec3 vWN; varying vec2 vUv; varying float vVZ; varying vec3 vWP;
void main(){
  vec4 mvPosition = modelViewMatrix * vec4(position,1.);
  vN = normalize(normalMatrix*normal);
  vWN = normalize(mat3(modelMatrix)*normal);
  vUv = uv; vVZ = -mvPosition.z; vWP = (modelMatrix*vec4(position,1.)).xyz;
  gl_Position = projectionMatrix*mvPosition;
  #include <clipping_planes_vertex>
}`;
const FS = `
#include <clipping_planes_pars_fragment>
uniform float uMode; uniform vec3 uColor; uniform float uKind; uniform float uBuilt;
varying vec3 vN; varying vec3 vWN; varying vec2 vUv; varying float vVZ; varying vec3 vWP;
float hatch(float period){ float h = mod(gl_FragCoord.x + gl_FragCoord.y, period); return smoothstep(0.6, 1.6, h) * (1. - smoothstep(2.6, 3.6, h)); }
void main(){
  #include <clipping_planes_fragment>
  if(uMode>0.5){
    vec3 n = normalize(vN); if(!gl_FrontFacing) n = vec3(0.,0.,1.);
    gl_FragColor = vec4(n, vVZ); return;
  }
  if(uKind>11.5){ vec3 c = mix(vec3(.97,.90,.88), uColor, hatch(9.)*.9); gl_FragColor = vec4(c,1.); return; }
  if(uKind>9.5){                                                // 10 = water: accent hatching on a pale tint, on every face
    vec3 c = mix(vec3(.88,.94,1.), uColor, hatch(9.)*.9); gl_FragColor = vec4(c,1.); return;
  }
  if(uKind>8.5){                                                // 9 = bore: the empty inside of the tunnel, plain light
    gl_FragColor = vec4(uColor*(gl_FrontFacing ? .97 : 1.), 1.); return;
  }
  bool lit = (uKind>6.5 && uKind<7.5);
  if(!gl_FrontFacing){                                          // section faces: hatching
    vec3 c = lit ? uColor : mix(vec3(.90), vec3(.34), hatch(10.));
    gl_FragColor = vec4(c,1.); return;
  }
  vec3 n = normalize(vWN);
  vec3 L = normalize(vec3(-.35,1.,.55));
  float d = max(dot(n,L),0.);
  float tone = .82 + .18*d + .03*n.y;
  vec3 col = uColor;
  if(uKind>3.5 && uKind<4.5){ col = mix(vec3(.88), vec3(.56), hatch(10.)); tone = 1.; }
  if(lit) tone = .94 + .06*d;
  gl_FragColor = vec4(col*min(tone,1.0), 1.);
}`;
function mat(hex, kind = 0) {
  return new THREE.ShaderMaterial({ uniforms: { uMode: U.uMode, uBuilt: CTL.uBuilt, uColor: { value: new THREE.Color(hex) }, uKind: { value: kind } },
    vertexShader: VS, fragmentShader: FS, side: THREE.DoubleSide, clipping: true });
}
const RED_GL = 0xc43c32;
const M = {
  ground: mat(0xf2f2ee), plastic: mat(0xe6e6e2, 4), white: mat(0xfbfbf9), metal: mat(0xededea), metal2: mat(0xdcdcd8), dark: mat(0x555553), mid: mat(0x9a9a97),
  silicon: mat(ACC_GL, 10), blue: mat(ACC_GL, 7), red: mat(RED_GL, 7), redHatch: mat(RED_GL, 12), yellow: mat(0xe8e6de),
};

const scene = new THREE.Scene();
const root = new THREE.Group(); scene.add(root);
const GUIDE = 2;
renderer.localClippingEnabled = true;
const unitMats = Object.values(M);          // only the AC unit is cut: the bedroom, the cup and the plant are never clipped
function setClip(p) { for (const m of unitMats) m.clippingPlanes = p.length ? p : null; }
// ---------- Post: tracing + downsampled accumulation ----------
const quadCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
const quadGeo = new THREE.PlaneGeometry(2, 2);
const VQ = `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`;
const edgeMat = new THREE.ShaderMaterial({
  uniforms: { tC: { value: null }, tN: { value: null }, px: { value: new THREE.Vector2() }, rS: { value: 2.7 }, rO: { value: 1.7 }, rC: { value: 1.05 }, thD: { value: 0.0016 }, thO: { value: 0.012 }, thN: { value: 0.12 } },
  vertexShader: VQ,
  fragmentShader: `
  uniform sampler2D tC, tN; uniform vec2 px; uniform float rS, rO, rC, thD, thO, thN; varying vec2 vUv;
  float iz(vec4 s){ return s.a>0. ? 1./s.a : 0.; }
  void main(){
    vec4 c = texture2D(tC, vUv); vec4 n0 = texture2D(tN, vUv); float z0 = iz(n0); bool f0 = n0.a > 0.;
    float hf = abs(c.a - .5) < .2 ? 1. : 0.;
    float dS = 99.;
    for(int i=0;i<8;i++){
      float a = float(i)*0.785398; vec2 d = vec2(cos(a), sin(a));
      for(int k=1;k<=4;k++){ float r = float(k)*rS*0.3; vec2 o = vUv + d*px*r; vec4 s = texture2D(tN, o);
        if((s.a>0.) != f0){ dS = min(dS, r); }
        if(k<=2){ float ca = texture2D(tC, o).a; if(abs(ca - .5) < .2) hf = 1.; } }
    }
    float eS = hf > .5 ? 1. - smoothstep(rS*0.3, rS*0.62, dS) : 1. - smoothstep(rS*0.62, rS*1.12, dS);
    float eO = 0., eC = 0.;
    vec2 dirs[4]; dirs[0]=vec2(1.,0.); dirs[1]=vec2(0.,1.); dirs[2]=vec2(.7071,.7071); dirs[3]=vec2(.7071,-.7071);
    for(int i=0;i<4;i++){
      vec4 a = texture2D(tN, vUv + dirs[i]*px*rO), b = texture2D(tN, vUv - dirs[i]*px*rO);
      if(f0 && a.a>0. && b.a>0.){
        float za = iz(a), zb = iz(b), m = max(z0, max(za, zb));
        eO = max(eO, smoothstep(thO, thO*1.8, abs(za + zb - 2.*z0) / m));
      }
      vec4 a2 = texture2D(tN, vUv + dirs[i]*px*rC), b2 = texture2D(tN, vUv - dirs[i]*px*rC);
      if(f0 && a2.a>0. && b2.a>0.){
        float za = iz(a2), zb = iz(b2), m = max(z0, max(za, zb));
        eC = max(eC, smoothstep(thD, thD*2.2, abs(za + zb - 2.*z0) / m));
        eC = max(eC, smoothstep(thN, thN*1.8, 1.-dot(n0.xyz, a2.xyz)));
        eC = max(eC, smoothstep(thN, thN*1.8, 1.-dot(n0.xyz, b2.xyz)));
      }
    }
    vec3 inkS = vec3(.078), inkO = vec3(.11), inkC = vec3(.25);
    float wS = eS, wO = eO*.95, wC = eC*.78;
    if(hf > .5){ wO *= .8; wC *= .75; inkS = vec3(.30); inkO = vec3(.36); inkC = vec3(.52); }
    float e = max(wS, max(wO, wC));
    vec3 ink = wS >= max(wO, wC) ? inkS : (wO >= wC ? inkO : inkC);
    vec3 col = mix(c.rgb, ink, e);
    float al = max(c.a > .01 ? 1. : 0., e);
    gl_FragColor = vec4(col*al, al);
  }`, depthTest: false, depthWrite: false, blending: THREE.NoBlending });
const downMat = new THREE.ShaderMaterial({
  uniforms: { tE: { value: null }, px: { value: new THREE.Vector2() }, w: { value: 1 } },
  vertexShader: VQ,
  fragmentShader: `
  uniform sampler2D tE; uniform vec2 px; uniform float w; varying vec2 vUv;
  void main(){
    vec4 s = texture2D(tE, vUv + px*vec2(.5,.5)) + texture2D(tE, vUv + px*vec2(-.5,.5)) + texture2D(tE, vUv + px*vec2(.5,-.5)) + texture2D(tE, vUv + px*vec2(-.5,-.5));
    gl_FragColor = s*.25*w;
  }`, depthTest: false, depthWrite: false, transparent: true,
  blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor });
const copyMat = new THREE.ShaderMaterial({
  uniforms: { tA: { value: null }, circ: { value: new THREE.Vector3() }, size: { value: new THREE.Vector2() }, fadeA: { value: new THREE.Vector2() }, fadeB: { value: new THREE.Vector2() }, fadeOn: { value: 0 } }, vertexShader: VQ,
  fragmentShader: `uniform sampler2D tA; uniform vec3 circ; uniform vec2 size; uniform vec2 fadeA, fadeB; uniform float fadeOn; varying vec2 vUv;
  void main(){ vec4 s = texture2D(tA, vUv); s = vec4(min(s.rgb, vec3(s.a)), min(s.a, 1.));
    if(fadeOn > .5){ vec2 p = vec2(vUv.x, 1. - vUv.y)*size; vec2 ab = fadeB - fadeA; float u = dot(p - fadeA, ab) / dot(ab, ab); s *= 1. - smoothstep(0., 1., u); }
    if(circ.z > 0.){ float d = distance(vUv*size, circ.xy); if(d > circ.z) discard;
      vec3 paper = vec3(.965,.961,.941); gl_FragColor = vec4(s.rgb + paper*(1.-s.a), 1.); return; }
    gl_FragColor = s; }`,
  depthTest: false, depthWrite: false, blending: THREE.NoBlending });
const quad = new THREE.Mesh(quadGeo, edgeMat); const quadScene = new THREE.Scene(); quadScene.add(quad);
const RT = {};
function targets(key, w, h) {
  if (RT[key]) return RT[key];
  const lin = { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter };
  RT[key] = {
    c: new THREE.WebGLRenderTarget(w * SS, h * SS, { type: THREE.UnsignedByteType, ...lin }),
    n: new THREE.WebGLRenderTarget(w * SS, h * SS, { type: THREE.FloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }),
    e: new THREE.WebGLRenderTarget(w * SS, h * SS, { type: THREE.UnsignedByteType, ...lin }),
    a: new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, ...lin }),
  };
  return RT[key];
}
function pass(t, cam, opt, wgt) {
  setClip(opt.clip || []);
  U.uMode.value = 1; cam.layers.set(0);
  scene.traverse(o => { if (o.userData.noND) o.visible = false; });
  renderer.setRenderTarget(t.n); renderer.setClearColor(0x000000, 0); renderer.clear(); renderer.render(scene, cam);
  scene.traverse(o => { if (o.userData.noND) o.visible = true; });
  U.uMode.value = 0; cam.layers.set(0); if (opt.guides) cam.layers.enable(GUIDE);
  renderer.setRenderTarget(t.c); renderer.setClearColor(0xffffff, 0); renderer.clear(); renderer.render(scene, cam);
  setClip([]);
  quad.material = edgeMat; edgeMat.uniforms.tC.value = t.c.texture; edgeMat.uniforms.tN.value = t.n.texture;
  edgeMat.uniforms.px.value.set(1 / t.c.width, 1 / t.c.height);
  renderer.setRenderTarget(t.e); renderer.clear(); renderer.render(quadScene, quadCam);
  quad.material = downMat; downMat.uniforms.tE.value = t.e.texture; downMat.uniforms.px.value.set(1 / t.e.width, 1 / t.e.height); downMat.uniforms.w.value = wgt;
  renderer.setRenderTarget(t.a); renderer.render(quadScene, quadCam);
}
const JOFF = [[-0.125, -0.375], [0.375, -0.125], [0.125, 0.375], [-0.375, 0.125], [0, 0], [0.25, 0.25], [-0.25, 0.25], [0.25, -0.25]];
const SHUTTER = 0.12 / 24;
// rect: screen pixels (origin top left); setup(dt, jitter) poses the scene and returns the camera
function renderView(key, rect, setup, opt = {}) {
  const t = targets(`${key}-${rect.w}x${rect.h}`, rect.w, rect.h);     // targets cached by size: as the magnifier grows it can't reuse a smaller target
  renderer.setRenderTarget(t.a); renderer.setClearColor(0x000000, 0); renderer.clear();
  for (let k = 0; k < JIT; k++) {
    const dt = JIT > 1 ? (k / (JIT - 1) - 0.5) * SHUTTER : 0;
    const r = setup(dt, JOFF[k % JOFF.length]);
    pass(t, r.cam, { ...opt, clip: r.clip || [] }, 1 / JIT);
  }
  quad.material = copyMat; copyMat.uniforms.tA.value = t.a.texture;
  copyMat.uniforms.fadeOn.value = 0;
  copyMat.uniforms.size.value.set(rect.w, rect.h); copyMat.uniforms.circ.value.set(rect.w / 2, rect.h / 2, opt.circle ? rect.w / 2 : 0);
  renderer.setRenderTarget(null); renderer.setViewport(rect.x, PY - rect.y - rect.h, rect.w, rect.h); renderer.setScissor(rect.x, PY - rect.y - rect.h, rect.w, rect.h); renderer.setScissorTest(true);
  renderer.render(quadScene, quadCam); renderer.setScissorTest(false); renderer.setViewport(0, 0, PX, PY);
}

// ---------- helpers ----------
const box = (w, h, d, x, y, z) => new THREE.BoxGeometry(w, h, d).translate(x, y + h / 2, z);
const cylY = (r, h, x, y, z, s = 20) => new THREE.CylinderGeometry(r, r, h, s).translate(x, y + h / 2, z);
function bar(a, b, r = 0.5, sg = 6) { const A = V3(...a), B = V3(...b), d = B.clone().sub(A), len = d.length(); const g = new THREE.CylinderGeometry(r, r, len, sg); g.translate(0, len / 2, 0); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V3(0, 1, 0), d.normalize())); g.translate(A.x, A.y, A.z); return g; }
function clean(g) { g = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k); if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2)); return g; }
function add(group, geos, m) { if (!geos.length) return null; const mesh = new THREE.Mesh(mergeGeometries(geos.map(clean)), m); group.add(mesh); return mesh; }
const rng = mulberry(5);
// ---------- the column: layers (schematic, log-like scale), cut open by the section plane ----------
const LAY = [
  { id: 'haze', y0: 0, y1: -80, mat: M.ground }, { id: 'nh3', y0: -80, y1: -200, mat: M.plastic }, { id: 'nh4sh', y0: -200, y1: -320, mat: M.ground }, { id: 'water', y0: -320, y1: -440, mat: M.silicon },
  { id: 'deep', y0: -440, y1: -900, mat: M.plastic }, { id: 'h2', y0: -900, y1: -1500, mat: M.ground }, { id: 'metal', y0: -1500, y1: -2300, mat: M.redHatch }, { id: 'core', y0: -2300, y1: -3000, mat: M.plastic }];
const colG = new THREE.Group(); root.add(colG);
for (const L of LAY) { add(colG, [box(200, L.y0 - L.y1, 70, 0, L.y1, 0)], L.mat); add(colG, [box(200.4, 1.4, 70.4, 0, L.y1 - 0.4, 0)], M.dark); }
add(colG, [box(200, 3, 70, 0, -3000, 0)], M.dark);
{ const dots = []; for (let i = 0; i < 70; i++) { const y = -2300 - Math.pow(rng(), 0.7) * 690, r = 2.2 + rng() * (3 + (2300 + y) / -160); dots.push(new THREE.SphereGeometry(r, 10, 8).translate((rng() - .5) * 170, y, -4 - rng() * 22)); } add(colG, dots, M.mid); }   // dilute core: heavy-element blobs
// metallic hydrogen: current loops (accent) and the field lines that leave the layer
const loops = []; for (let i = 0; i < 9; i++) { const m = add(colG, [new THREE.TorusGeometry(40 + (i % 3) * 18, 0.7, 6, 60).rotateX(Math.PI / 2).translate(0, -1580 - i * 78, -16)], M.blue); loops.push(m); }
const fieldArcs = add(colG, [0, 1, 2, 3].map(k => { const s = k < 2 ? -1 : 1, off = 0.4 + (k % 2) * 0.5; return new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V3(s * 30, -1520, -14), V3(s * (70 + 30 * off), -1280, -14), V3(s * (96 + 10 * off), -1000, -14), V3(s * (72 + 20 * off), -760, -14)]), 24, 0.8, 5, false); }), M.blue);
// ---------- the falling figure (a mannequin), the radiation belt, entry streaks, the Galileo probe ----------
const man = new THREE.Group(); root.add(man); const manMeshes = [];
manMeshes.push(add(man, [new THREE.SphereGeometry(2.4, 14, 10).translate(0, 9.2, 0), box(5.6, 7.6, 3.2, 0, 1.2, 0), box(1.7, 7.2, 1.9, -1.3, -7, 0), box(1.7, 7.2, 1.9, 1.3, -7, 0)], M.white));
manMeshes.push(add(man, [box(1.5, 6.6, 1.7, -3.9, 1.6, 0).rotateZ(0.3), box(1.5, 6.6, 1.7, 3.9, 1.6, 0).rotateZ(-0.3)], M.white));
const streaks = add(root, Array.from({ length: 9 }, (_, i) => bar([-14 + i * 3.5, 14 + (i % 3) * 9, -9], [-14 + i * 3.5, 44 + (i % 4) * 14, -9], 0.35, 4)), M.red);
const belt = []; for (let i = 0; i < 24; i++) belt.push({ m: add(root, [new THREE.SphereGeometry(1.5, 8, 6)], M.red), a: i * 0.7, r: 26 + (i % 5) * 7, y: (i % 7 - 3) * 6 });
const probe = new THREE.Group(); root.add(probe); probe.position.set(-58, -640, -8);
add(probe, [new THREE.ConeGeometry(4.5, 7, 16).translate(0, -3.5, 0).rotateX(Math.PI), new THREE.CylinderGeometry(4.5, 3, 4, 16).translate(0, 2, 0)], M.white);
add(probe, [new THREE.SphereGeometry(16, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2).translate(0, 36, 0), ...[-1, 1].flatMap(s => [bar([s * 3, 4, 0], [s * 14, 36, 0], 0.25, 4), bar([0, 4, s * 3], [0, 36, s * 14], 0.25, 4)])], M.metal2);
// ---------- Jupiter (opening shot): bands, the Great Red Spot ----------
const jup = new THREE.Group(); root.add(jup); jup.position.set(0, 1150, -420);
{ add(jup, [new THREE.SphereGeometry(430, 56, 40)], M.ground); const bands = []; for (const la of [-62, -42, -24, -8, 10, 28, 48, 66]) bands.push(new THREE.TorusGeometry(430 * Math.cos(la * Math.PI / 180) * 1.002, 2.2, 5, 90).rotateX(Math.PI / 2).translate(0, 430 * Math.sin(la * Math.PI / 180), 0)); add(jup, bands, M.mid); add(jup, [new THREE.SphereGeometry(50, 16, 10).scale(1.5, 0.8, 0.4).translate(120, -90, 418)], M.red); }
// ---------- state over the story ----------
const FALL = track([[0, [1150]], [VO.j3, [440]], [VO.j4, [400]], [VO.j5, [330]], [VO.j5 + 5, [40]], [VO.j6, [-10]], [VO.j7, [-110]], [VO.j8, [-270]], [VO.j9, [-470]], [VO.j9 + 9, [-660]], [VO.j10, [-900]], [VO.j11, [-1250]], [VO.j12, [-1500]], [VO.j13, [-1950]], [VO.j14, [-2400]], [VO.j15, [-2880]], [VO.j16, [-2950]], [FILM, [-2950]]]);
const figY = t => FALL(t)[0];
function setScene(t) {
  const y = figY(t); man.position.set(0, y, -12); man.rotation.z = Math.sin(t * 0.8) * 0.45; man.rotation.y = t * 0.6; man.visible = t >= VO.j2 - 0.5;
  const hot = t >= VO.j5 + 2.5 && t < VO.j6 + 3; for (const m of manMeshes) m.material = hot ? M.red : M.white;
  streaks.visible = t >= VO.j4 + 3 && t < VO.j7 + 0.5; streaks.position.set(0, y - 8, 0);
  for (const b of belt) { const on = t >= VO.j3 && t < VO.j4 + 1; b.m.visible = on; if (on) { const a = b.a + t * (0.9 + (b.r % 3) * 0.2); b.m.position.set(Math.cos(a) * b.r, 430 + b.y + Math.sin(t * 3 + b.a) * 3, -12 + Math.sin(a) * 12); } }
  probe.visible = t >= VO.j9 - 0.5 && t < VO.j10; probe.rotation.y = t * 0.4;
  loops.forEach((l, i) => { l.visible = t >= VO.j12 - 0.5; l.rotation.y = t * (0.5 + i * 0.12); }); fieldArcs.visible = t >= VO.j13 - 0.8;
  root.updateMatrixWorld(true);
}
// ---------- camera ----------
const mainCam = new THREE.PerspectiveCamera(30, PX / PY, 1, 60000); const tgtV = new THREE.Vector3();
function camFrom(arr, jit, cam = mainCam) {
  const [az, el, ld, lx, ly, lz, ox, oy] = arr; const dist = Math.exp(ld); tgtV.set(lx, ly, lz); const a = az * Math.PI / 180, e = el * Math.PI / 180;
  cam.position.set(tgtV.x + Math.sin(a) * Math.cos(e) * dist, tgtV.y + Math.sin(e) * dist, tgtV.z + Math.cos(a) * Math.cos(e) * dist); cam.up.set(0, 1, 0); cam.lookAt(tgtV);
  cam.near = clamp(dist * 0.02, 0.5, 90); cam.far = 60000; cam.updateMatrixWorld(); cam.setViewOffset(PX, PY, ox + jit[0], oy + jit[1], PX, PY); cam.updateProjectionMatrix(); return cam;
}
const lp = (a, b, u) => a + (b - a) * clamp(u);
function camAt(t, jit = [0, 0]) {
  const y = figY(t), u = (a, b) => eio(seg(t, a, b)); let az, el, d, ty = y, tx = 0, tz = 0, oy = 150;
  if (t < VO.j3) { az = lp(8, -6, u(0, VO.j3)); el = 6; d = lp(2700, 700, u(VO.j2, VO.j3)); ty = lp(1150, 440, u(VO.j2, VO.j3 + 0.5)); tz = lp(-420, 0, u(VO.j2, VO.j3)); }
  else if (t < VO.j16) { az = 14 + 8 * Math.sin(t * 0.25); el = 3.5; d = 520 + 40 * Math.sin(t * 0.17); ty = y - 6; }
  else { const k = u(VO.j16, FILM - 5.0); az = lp(14, 24, k); el = lp(4, 9, k); d = lp(520, 4300, k); ty = lp(y, -1450, k); }
  return camFrom([az, el, L_(d), tx, ty, tz, 0, oy], jit);
}
const proj3 = (v) => { const p = v.clone().project(mainCam); return [(p.x + 1) / 2 * PX, (1 - p.y) / 2 * PY, p.z]; };
// ---------- 2D layer: paper, captions, HUD, explainer, fact-check ----------
const font = (w, px, fam = HIN) => `${w} ${px}px ${fam}`;
function tw(txt, f, ls = 0) { c.save(); c.font = f; if (ls) c.letterSpacing = ls + 'px'; const w = c.measureText(txt).width; c.restore(); return w; }
function text(txt, x, y, f, fill, { align = 'left', stroke = null, lw = 8, ls = 0, alpha = 1 } = {}) { c.save(); c.font = f; c.textAlign = align; c.textBaseline = 'alphabetic'; if (ls) c.letterSpacing = ls + 'px'; c.globalAlpha *= alpha; if (stroke) { c.lineJoin = 'round'; c.lineWidth = lw; c.strokeStyle = stroke; c.strokeText(txt, x, y); } c.fillStyle = fill; c.fillText(txt, x, y); c.restore(); }
function rr(x, y, w, h, r, fill, stroke = null, lw = 2) { c.beginPath(); c.roundRect(x, y, w, h, r); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.lineWidth = lw; c.strokeStyle = stroke; c.stroke(); } }
function popIn(p, cx, cy, fn) { if (p <= 0) return; const s = back(clamp(p), 1.8); c.save(); c.translate(cx, cy); c.scale(s, s); c.translate(-cx, -cy); c.globalAlpha *= clamp(p * 3); fn(); c.restore(); }
function drawPaper() { bgc.fillStyle = PAPER; bgc.fillRect(0, 0, PX, PY); bgc.strokeStyle = 'rgba(20,20,20,0.04)'; bgc.lineWidth = 1; for (let x = 0; x <= PX; x += 40) { bgc.beginPath(); bgc.moveTo(x + .5, 0); bgc.lineTo(x + .5, PY); bgc.stroke(); } for (let y = 0; y <= PY; y += 40) { bgc.beginPath(); bgc.moveTo(0, y + .5); bgc.lineTo(PX, y + .5); bgc.stroke(); } }
const CHUNKS = {};
for (const id of Object.keys(WORDS)) { const ws = WORDS[id], out = []; let cur = []; for (const w of ws) { cur.push(w); const len = cur.map(x => x[0]).join(' ').length; if (len >= 15 || /[,।?!:]$/.test(w[0])) { out.push(cur); cur = []; } } if (cur.length) out.push(cur); CHUNKS[id] = out.map((ch, i) => ({ words: ch, t0: ch[0][1], t1: i + 1 < out.length ? out[i + 1][0][1] : ch[ch.length - 1][2] + 0.45 })); }
function captions(t) {
  let ch = null; for (const id of Object.keys(CHUNKS)) for (const k of CHUNKS[id]) if (t >= k.t0 - 0.02 && t < k.t1) ch = k; if (!ch) return;
  const size = 80, f = font(800, size), sp = tw(' ', f), ws = ch.words.map(w => ({ w, wd: tw(w[0], f) })), total = ws.reduce((a, b) => a + b.wd, 0) + sp * (ws.length - 1);
  const lines = total > 900 ? [ws.slice(0, Math.ceil(ws.length / 2)), ws.slice(Math.ceil(ws.length / 2))] : [ws], pop = back(clamp((t - ch.t0) / 0.18), 2);
  c.save(); c.translate(PX / 2, 1500); c.scale(0.92 + 0.08 * pop, 0.92 + 0.08 * pop); c.translate(-PX / 2, -1500);
  lines.forEach((ln, li) => { const lw = ln.reduce((a, b) => a + b.wd, 0) + sp * (ln.length - 1); let x = PX / 2 - lw / 2; const y = 1500 + li * 100;
    for (const { w, wd } of ln) { const cur = t >= w[1] && t < w[2] + 0.02; if (cur) rr(x - 8, y - size * 0.82, wd + 16, size * 1.06, 12, YE); text(w[0], x + wd / 2, y, f, INK, { align: 'center', stroke: cur ? null : 'rgba(246,245,240,0.95)', lw: 12 }); x += wd + sp; } });
  c.restore();
}
function topBar(t) { c.save(); c.beginPath(); c.arc(96, 112, 36, 0, Math.PI * 2); c.clip(); c.drawImage(LOGO, 60, 76, 72, 72); c.restore(); c.beginPath(); c.arc(96, 112, 38, 0, Math.PI * 2); c.lineWidth = 3; c.strokeStyle = INK; c.stroke(); text('ZAPZAPPER', 150, 124, font(700, 32, SANS), INK, { ls: 3 }); text('JUPITER · एक तरफ़ा सफ़र', 1010, 122, font(500, 24, MONO), GRAPH, { align: 'right', ls: 1 }); }

// ---------- layer table (schematic depth; numbers only where measured or modelled, and said so) ----------
const LINFO = [
  { y0: 1e9, y1: 0, n: 'अंतरिक्ष → वायुमंडल', p: '', t: '', note: '' },
  { y0: 0, y1: -80, n: 'ऊपरी धुंध', p: '0.1 बार', t: '−161 °C', note: '' },
  { y0: -80, y1: -200, n: 'अमोनिया बर्फ़ के बादल', p: '1 बार (बादलों की चोटी)', t: '−108 °C', note: 'हवाएँ 539 km/h तक' },
  { y0: -200, y1: -320, n: 'अमोनियम हाइड्रोसल्फ़ाइड बादल', p: '', t: '', note: '' },
  { y0: -320, y1: -440, n: 'पानी के बादल', p: '', t: '', note: 'तीनों परतें ≈ 71 km' },
  { y0: -440, y1: -900, n: 'गहरा वायुमंडल', p: '≈ 22 बार (गैलीलियो)', t: '≈ 150 °C', note: 'यहीं गैलीलियो का संकेत बंद' },
  { y0: -900, y1: -1500, n: 'घना तरल हाइड्रोजन', p: '', t: '', note: 'कोई साफ़ सतह नहीं' },
  { y0: -1500, y1: -2300, n: 'तरल धात्विक हाइड्रोजन', p: '', t: '', note: 'बिजली की धाराएँ → चुंबकीय क्षेत्र' },
  { y0: -2300, y1: -3001, n: 'धुंधला कोर', p: '≈ 4 से 4.5 करोड़ बार (अनुमान)', t: '≈ 20 से 30 हज़ार K (अनुमान)', note: 'ठोस नहीं, घुला हुआ' }];
const layerAt = y => LINFO.find(L => y <= L.y0 && y > L.y1) || LINFO[LINFO.length - 1];
function hud(t) {
  const a = seg(t, VO.j6 - 0.2, VO.j6 + 0.4) * (1 - seg(t, VO.j16 + 2.0, VO.j16 + 2.6)); if (a <= 0 || t < VO.j6) return; const L = layerAt(figY(t)); c.save(); c.globalAlpha = a;
  rr(50, 180, 700, 250, 20, 'rgba(246,245,240,0.94)', INK, 3); text(L.n, 80, 252, font(800, 48), INK);
  if (L.p) text('दबाव', 80, 316, font(500, 26, MONO), GRAPH, { ls: 1 }), text(L.p, 190, 318, font(700, 34), ACC);
  if (L.t) text('ताप', 80, 366, font(500, 26, MONO), GRAPH, { ls: 1 }), text(L.t, 190, 368, font(700, 34), L.t.includes('अनुमान') ? RED : INK);
  if (L.note) text(L.note, 80, 412, font(600, 28), GRAPH); c.restore();
}
function gauge(t) {
  const a = seg(t, VO.j6 - 0.2, VO.j6 + 0.4) * (1 - seg(t, VO.j16, VO.j16 + 1.2)); if (a <= 0) return; c.save(); c.globalAlpha = a;
  const X = 990, Y0 = 250, Y1 = 1250, f = y => Y0 + (Y1 - Y0) * (0 - y) / 3000; const cols = ['#e7e5dd', '#d8d6cd', '#e7e5dd', 'rgba(10,132,255,0.3)', '#d8d6cd', '#e7e5dd', 'rgba(196,60,50,0.28)', '#c8c5ba'];
  LAY.forEach((L, i) => { rr(X - 14, f(L.y0), 28, f(L.y1) - f(L.y0), 4, cols[i], INK, 2); }); const y = clamp(figY(t), -3000, 0); c.fillStyle = RED; c.beginPath(); c.arc(X, f(y), 13, 0, Math.PI * 2); c.fill(); c.lineWidth = 3; c.strokeStyle = PAPER; c.stroke();
  text('पैमाना योजनाबद्ध', X + 14, Y1 + 40, font(500, 22), GRAPH, { align: 'right' }); c.restore();
}
function shield(t) {
  const a = seg(t, VO.j6 + 1.5, VO.j6 + 2.5) * (1 - seg(t, VO.j16, VO.j16 + 1.0)); if (a <= 0) return; const p = proj3(V3(0, figY(t), -12)); c.save(); c.globalAlpha = a; c.strokeStyle = ACC; c.lineWidth = 4; c.setLineDash([14, 10]); c.beginPath(); c.arc(p[0], p[1], 150, 0, Math.PI * 2); c.stroke(); c.setLineDash([]);
  text('काल्पनिक कवच', p[0] + 140, p[1] - 150, font(700, 30), ACC, { align: 'left', stroke: 'rgba(246,245,240,0.9)', lw: 8 }); c.restore();
}
function title(t) {
  const a = seg(t, 0.5, 1.0) * (1 - seg(t, VO.j2 - 0.4, VO.j2)); if (a <= 0) return; c.save(); c.globalAlpha = a; rr(60, 190, 960, 240, 22, 'rgba(246,245,240,0.94)', INK, 3); text('जुपिटर में', 100, 330, font(800, 110), INK); text('गिरे तो?', 100, 410, font(800, 80), RED); c.restore();
}
function noteBar(t) {
  const items = [[VO.j3, VO.j4, 'रेडिएशन: यूरोपा पर भी कुछ घंटों में जानलेवा (ESA)'], [VO.j4, VO.j5, 'गिरने की गति ≈ 59.5 km/s (भागने की गति)'], [VO.j5, VO.j6 + 1, 'गैलीलियो: 228 g · ≈ 16,000 °C शॉक वेव']];
  for (const [a, b, s] of items) { const k = seg(t, a, a + 0.4) * (1 - seg(t, b - 0.3, b)); if (k > 0) { c.save(); c.globalAlpha = k; rr(50, 190, 980, 100, 18, 'rgba(246,245,240,0.94)', RED, 3); text(s, 80, 256, font(700, 40), INK); c.restore(); } }
}
function pullback(t) {
  const a = seg(t, VO.j16 + 1.0, VO.j16 + 2.0); if (a <= 0) return; c.save(); c.globalAlpha = a;
  const labs = [['धुंध + बादल', 0, -440], ['गहरा वायुमंडल', -440, -900], ['तरल हाइड्रोजन', -900, -1500], ['धात्विक हाइड्रोजन', -1500, -2300], ['धुंधला कोर', -2300, -3000]];
  labs.forEach(([n, y0, y1], i) => { const p = proj3(V3(100, (y0 + y1) / 2, 0)); popIn(seg(t, VO.j16 + 1.4 + i * 0.4, VO.j16 + 1.9 + i * 0.4), p[0] + 40, p[1], () => { c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(p[0] + 40, p[1]); c.stroke(); text(n, p[0] + 48, p[1] + 10, font(700, 34), INK, { stroke: 'rgba(246,245,240,0.92)', lw: 8 }); }); }); c.restore();
}
function ctaCard(t) {
  const a = seg(t, VO.c1 - 0.3, VO.c1 + 0.3); if (a <= 0) return; c.save(); c.globalAlpha = a; c.fillStyle = PAPER; c.fillRect(0, 0, PX, PY); const u = t - VO.c1, R = 190 * (1 + 0.03 * Math.sin(u * 5));
  c.save(); c.beginPath(); c.arc(540, 760, R, 0, Math.PI * 2); c.clip(); c.drawImage(LOGO, 540 - R, 760 - R, 2 * R, 2 * R); c.restore(); c.beginPath(); c.arc(540, 760, R + 8, 0, Math.PI * 2); c.lineWidth = 4; c.strokeStyle = INK; c.stroke();
  text('ZAPZAPPER', 540, 1100, font(800, 100, SANS), INK, { align: 'center', ls: 5 }); const s = 1 + 0.04 * Math.sin(u * 6); c.save(); c.translate(540, 1240); c.scale(s, s); rr(-210, -56, 420, 112, 56, INK); text('FOLLOW', 0, 24, font(800, 58, SANS), PAPER, { align: 'center', ls: 3 }); c.restore(); c.restore();
}
const secClip = new THREE.Plane(V3(0, 0, -1), 0);
function frameAt(T) {
  drawPaper(); renderer.setRenderTarget(null); renderer.setClearColor(0xffffff, 0); renderer.clear(); c.clearRect(0, 0, PX, PY);
  const on3 = T < VO.c1 - 0.2; document.getElementById('gl').style.opacity = on3 ? clamp(seg(T, 0, 0.3)) * (1 - seg(T, VO.c1 - 0.5, VO.c1 - 0.2)) : 0;
  if (on3) { renderView('main', { x: 0, y: 0, w: PX, h: PY }, (dt, j) => { const tt = clamp(T + dt, 0, FILM); setScene(tt); return { cam: camAt(tt, j), clip: [secClip] }; }, { guides: false }); setScene(T); camAt(T); }
  if (T < VO.c1 - 0.2) { topBar(T); title(T); noteBar(T); hud(T); gauge(T); shield(T); pullback(T); }
  ctaCard(T); if (T < VO.c1 - 0.1) captions(T);
}
function buildEV() {
  const ev = [{ t: 0.3, type: 'whoosh', d: 0.6, pan: 0 }, { t: VO.j5 + 2, type: 'boom', pan: 0 }, { t: VO.j6 + 1.6, type: 'seat', pan: 0, v: 0.8 }, { t: VO.j9 + 8, type: 'seat', pan: 0, v: 0.9 }, { t: VO.j12, type: 'whoosh', d: 0.8, pan: 0 }, { t: VO.j14, type: 'seat', pan: 0, v: 0.8 }, { t: VO.j16 + 1, type: 'whoosh', d: 1.2, pan: 0 }];
  for (const id of ['j7', 'j8', 'j9', 'j10', 'j11', 'j12', 'j14']) ev.push({ t: VO[id], type: 'tick', pan: 0.2 });
  return ev.filter(e => e.t >= FROM && e.t < TO).sort((a, b) => a.t - b.t).map(e => ({ ...e, t: +(e.t - FROM).toFixed(4) }));
}
window.DUR = +(TO - FROM).toFixed(4); window.TEXTS = () => []; window.render = (t) => frameAt(FROM + t);
await Promise.all([[800, 20, 'Noto Deva'], [600, 20, 'Noto Deva'], [700, 20, 'Noto Deva'], [500, 20, 'Noto Deva'], [700, 20, 'Plex Sans'], [500, 20, 'Plex Mono']].map(([w, s, f]) => document.fonts.load(`${w} ${s}px "${f}"`, 'ABC abc 0123 नदी ✓✕')));
await document.fonts.ready; window.EV = buildEV(); window.render(0); window.READY = true;
