// Jensen Huang scandal explained · 2D case-file film (Hindi). Paper, ink, one accent (#0a84ff = reported / confirmed), red = unproven or denied.
// Page contract: window.render(t), window.DUR, window.EV, window.TEXTS, window.READY.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { clamp, lerp, seg, eio, eo, ei, ss, back, mulberry } from '/core/lib.js';
THREE.ColorManagement.enabled = false;
const V3 = (x, y, z) => new THREE.Vector3(x, y, z); const L_ = Math.log; const ACC_GL = 0x0a84ff;
const SS = +(Q_ => Q_.get('ss') || 1)(new URLSearchParams(location.search)), JIT = +(Q_ => Q_.get('jit') || 4)(new URLSearchParams(location.search));
const Q = new URLSearchParams(location.search);
const TLJ = await (await fetch('timeline.json')).json();
const FILM = TLJ.end, VO = TLJ.vo, DUR_ = TLJ.dur;
const FROM = +(Q.get('from') ?? 0), TO = +(Q.get('to') ?? FILM);
const SUBS = Q.get('subs') !== '0';
const PX = 1920, PY = 1080;
const PAPER = '#f6f5f0', INK = '#141414', GRAPH = '#5a5955', FAINT = '#8a8984', ACC = '#0a84ff', RED = '#c43c32';
const SANS = '"Plex Sans", "Noto Deva", sans-serif', MONO = '"Plex Mono", "Noto Deva", monospace';
const LOGO = new Image(); LOGO.src = 'logo.png'; await LOGO.decode();
const vs = id => VO[id], ve = id => VO[id] + DUR_[id];
// section windows (whole-film seconds)
const SEC = { s1: [0, VO.n1 - 0.3], s2: [VO.n1 - 0.1, VO.a2 - 0.3], s3: [VO.a2 - 0.1, VO.c1 - 0.3], s4: [VO.c1 - 0.1, VO.r1 - 0.3], s5: [VO.r1 - 0.1, VO.p1 - 0.3], s6: [VO.p1 - 0.1, VO.m2 - 0.3],
  s7: [VO.m2 - 0.1, VO.w1 - 0.3], s8: [VO.w1 - 0.1, VO.u1 - 0.3], s9: [VO.u1 - 0.1, VO.z1 - 0.3], s10: [VO.z1 - 0.1, VO.e1 - 0.4] };
const K = { hatch: [VO.e1 - 0.4, VO.e1 + 0.2], irisC: [VO.e1 + 0.2, VO.e1 + 1.0], logo: [VO.e1 + 0.3, VO.e1 + 1.0] };
const T_LIKE = VO.e1 + 0.1, T_SHARE = VO.e1 + 1.0, T_SUB = VO.e1 + 1.95;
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
    for(int i=0;i<16;i++){
      float a = float(i)*0.392699; vec2 d = vec2(cos(a), sin(a));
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

// ---------- 3D helpers ----------
const box = (w, h, d, x, y, z) => new THREE.BoxGeometry(w, h, d).translate(x, y + h / 2, z);
const cyl = (r, h, x, y, z, s = 24, open = false) => new THREE.CylinderGeometry(r, r, h, s, 1, open).translate(x, y + h / 2, z);
function bar(a, b, r = 1.1, sg = 6) { const A = V3(...a), B = V3(...b), d = B.clone().sub(A), len = d.length(); const g = new THREE.CylinderGeometry(r, r, len, sg); g.translate(0, len / 2, 0); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V3(0, 1, 0), d.normalize())); g.translate(A.x, A.y, A.z); return g; }
function clean(g) { g = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k); if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2)); return g; }
function add(group, geos, m) { if (!geos.length) return null; const mesh = new THREE.Mesh(mergeGeometries(geos.map(clean)), m); group.add(mesh); return mesh; }
const grp = () => { const g = new THREE.Group(); root.add(g); g.visible = false; return g; };
// ---------- A: the AI chip, exploded (heat-spreader lid lifts, die and memory stacks rise) ----------
const chipG = grp(), chipPcb = new THREE.Group(), chipDie = new THREE.Group(), chipLid = new THREE.Group(), chipHbm = new THREE.Group(); chipG.add(chipPcb, chipDie, chipLid, chipHbm);
{ add(chipPcb, [box(220, 6, 220, 0, -6, 0)], M.ground);
  const pads = []; for (let i = 0; i < 40; i++) { const o = -97 + i * 5; pads.push(box(3, 1.2, 8, o, 0, 106), box(3, 1.2, 8, o, 0, -106), box(8, 1.2, 3, 106, 0, o), box(8, 1.2, 3, -106, 0, o)); } add(chipPcb, pads, M.metal2);
  const balls = []; for (let i = 0; i < 9; i++) for (let j = 0; j < 9; j++) balls.push(new THREE.SphereGeometry(5, 10, 8).translate(-80 + i * 20, -12, -80 + j * 20)); add(chipPcb, balls, M.metal);
  add(chipPcb, [box(160, 3, 160, 0, 0, 0)], M.white);
  add(chipDie, [box(74, 6, 74, 0, 0, 0)], M.silicon);
  const tr = []; for (let i = 0; i < 4; i++) { tr.push(box(56, 0.6, 1.0, 0, 6.2, -24 + i * 16)); tr.push(box(1.0, 0.6, 56, -24 + i * 16, 6.2, 0)); } add(chipDie, tr, M.dark);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const st = []; for (let k = 0; k < 4; k++) st.push(box(30, 3, 46, sx * 62, k * 4.4, sz * 28)); add(chipHbm, st, M.yellow); }
  add(chipLid, [box(150, 8, 150, 0, 0, 0), box(160, 2, 160, 0, 8, 0)], M.white);
  const fins = []; for (let i = 0; i < 9; i++) fins.push(box(130, 10, 2.6, 0, 10, -60 + i * 15)); add(chipLid, fins, M.metal2); }
function setChip(t) {
  const lift = eio(seg(t, 4.0, 6.4)), l2 = eio(seg(t, 4.6, 6.8)), back_ = eio(seg(t, 17.4, 18.8));
  chipLid.position.set(0, 12 + 110 * lift * (1 - back_), 0); chipLid.rotation.y = 0.35 * lift * (1 - back_);
  chipDie.position.set(0, 8 + 34 * l2 * (1 - back_), 0); chipHbm.position.set(0, 8 + 22 * l2 * (1 - back_), 0);
  chipG.rotation.y = 0.2 * t; chipG.position.y = 0;
}
// ---------- B: the globe, the chip route and the export wall ----------
const GR = 100, globeG = grp();
const LL = (lat, lon, r = GR) => { const a = lat * Math.PI / 180, o = lon * Math.PI / 180; return V3(r * Math.cos(a) * Math.cos(o), r * Math.sin(a), -r * Math.cos(a) * Math.sin(o)); };
const SITES = { us: [38, -100], sg: [3, 104], cn: [34, 108] };
{ add(globeG, [new THREE.SphereGeometry(GR, 56, 40)], M.ground);
  const gr = []; for (const lat of [-60, -30, 0, 30, 60]) { const r = GR * Math.cos(lat * Math.PI / 180); gr.push(new THREE.TorusGeometry(r * 1.003, 0.45, 5, 90).rotateX(Math.PI / 2).translate(0, GR * Math.sin(lat * Math.PI / 180), 0)); }
  for (let k = 0; k < 6; k++) gr.push(new THREE.TorusGeometry(GR * 1.003, 0.45, 5, 90).rotateY(k * Math.PI / 6)); add(globeG, gr, M.mid);
  for (const [k, [la, lo]] of Object.entries(SITES)) { const p = LL(la, lo), n = p.clone().normalize(); const g = new THREE.CylinderGeometry(1.4, 1.4, 22, 8); g.translate(0, 11, 0); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V3(0, 1, 0), n)); g.translate(p.x, p.y, p.z); add(globeG, [g], M.dark);
    const s = new THREE.SphereGeometry(5.5, 14, 10); const q = n.clone().multiplyScalar(GR + 24); s.translate(q.x, q.y, q.z); add(globeG, [s], k === 'cn' ? M.red : M.blue); }
}
function arcPts(a, b, lift = 0.30, n = 40) { const A = LL(...a).normalize(), B = LL(...b).normalize(), om = Math.acos(clamp(A.dot(B), -1, 1)), pts = [];
  for (let i = 0; i <= n; i++) { const u = i / n, v = A.clone().multiplyScalar(Math.sin((1 - u) * om) / Math.sin(om)).add(B.clone().multiplyScalar(Math.sin(u * om) / Math.sin(om))).normalize(); pts.push(v.multiplyScalar(GR * (1.02 + lift * Math.sin(Math.PI * u) * Math.min(1, om)))); } return pts; }
const ARC1 = arcPts(SITES.us, SITES.sg, 0.22), ARC2 = arcPts(SITES.sg, SITES.cn, 0.36, 30);
{ add(globeG, [new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ARC1), 80, 1.5, 6, false)], M.blue);
  const dash = []; for (let i = 0; i < ARC2.length - 2; i += 2) dash.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([ARC2[i], ARC2[i + 1], ARC2[i + 2]]), 4, 1.5, 6, false)); add(globeG, dash, M.red);
  const mid = ARC2[22], nrm = mid.clone().normalize(), tan = ARC2[23].clone().sub(ARC2[21]).normalize();
  const wall = new THREE.Mesh(mergeGeometries([clean(new THREE.BoxGeometry(30, 26, 3))]), M.redHatch); wall.position.copy(mid); wall.up.copy(nrm); wall.lookAt(mid.clone().add(tan)); globeG.add(wall); }
const packs = []; for (let k = 0; k < 4; k++) { const m = add(globeG, [new THREE.BoxGeometry(6, 6, 6)], M.white); packs.push({ m, arc: k < 3 ? ARC1 : ARC2, k }); }
function setGlobe(t) {
  const u0 = Math.max(0, t - SEC.s4[0]);
  for (const p of packs) { const per = p.arc === ARC1 ? 7 : 9, ph = ((u0 * 0.9 + p.k * 2.2) % per) / per, i = Math.min(p.arc.length - 2, Math.floor(ph * (p.arc.length - 1))), q = ph * (p.arc.length - 1) - i;
    p.m.position.copy(p.arc[i]).lerp(p.arc[i + 1], q); p.m.visible = p.arc === ARC1 ? u0 > 1.0 : u0 > 4.0; p.m.rotation.y = t * 2; }
}
// ---------- C: the market fall as 3D candlesticks ----------
const candG = grp(), CND = [];
{ const gl = []; for (let i = 0; i <= 10; i++) gl.push(box(300, 0.5, 0.8, 0, 0, -60 + i * 12)); for (let i = 0; i <= 12; i++) gl.push(box(0.8, 0.5, 120, -150 + i * 25, 0, 0)); add(candG, [box(310, 2, 130, 0, -2, 0)], M.ground); add(candG, gl, M.mid);
  const r = mulberry(11); const N = 26;
  for (let i = 0; i < N; i++) { const u = i / (N - 1), base = 120 - 100 * (u < 0.15 ? ss(u / 0.15) * 0.04 : 0.04 + 0.96 * ss((u - 0.15) / 0.85)), o = base + (r() - 0.35) * 8, cl = base + (r() - 0.6) * 8 - 2, hi = Math.max(o, cl) + r() * 6, lo = Math.min(o, cl) - r() * 6, down = cl < o;
    const g = new THREE.Group(); const body = add(g, [box(7, Math.max(2.5, Math.abs(o - cl)), 7, 0, 0, 0)], down ? M.red : M.blue); body.position.y = Math.min(o, cl);
    add(g, [bar([0, lo, 0], [0, hi, 0], 0.7, 5)], M.dark); g.position.set(-132 + i * 10.2, 0, 0); candG.add(g); CND.push({ g, u, i, top: hi }); }
  add(candG, [bar([-140, 6, -30], [140, 6, -30], 0.6, 5)], M.dark); }
function setCandles(t) { const u0 = (t - VO.m2 - 0.6) / 5.6; if (!Number.isFinite(u0)) return; for (const c of CND) { const k = clamp((u0 - c.u * 0.92) / 0.12); c.g.scale.set(1, Math.max(0.001, back(k, 1.4)), 1); c.g.visible = k > 0.001; } }
// ---------- D: the Capitol dome ----------
const domeG = grp();
{ const prof = [[0, 120], [8, 118], [16, 112], [22, 104], [28, 94], [33, 82], [36, 70], [38, 58]].map(([x, y]) => new THREE.Vector2(x, y)); add(domeG, [new THREE.LatheGeometry(prof, 40)], M.white);
  const rib = []; for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6; rib.push(bar([Math.cos(a) * 38, 58, Math.sin(a) * 38], [Math.cos(a) * 2, 118, Math.sin(a) * 2], 0.6, 4)); } add(domeG, rib, M.dark);
  add(domeG, [cyl(40, 26, 0, 34, 0, 40), cyl(44, 4, 0, 30, 0, 40), cyl(46, 6, 0, 56, 0, 40)], M.white);
  const cols = []; for (let k = 0; k < 16; k++) { const a = k * Math.PI / 8; cols.push(cyl(2.4, 24, Math.cos(a) * 42, 34, Math.sin(a) * 42, 8)); } add(domeG, cols, M.metal2);
  add(domeG, [cyl(8, 10, 0, 118, 0, 12), cone_(6, 16, 0, 126, 0)], M.white);
  add(domeG, [box(150, 34, 70, 0, 0, 0), box(190, 6, 90, 0, -6, 0), box(220, 6, 110, 0, -12, 0), box(250, 6, 130, 0, -18, 0)], M.white);
  const pc = []; for (let k = 0; k < 8; k++) pc.push(cyl(3.2, 30, -70 + k * 20, 0, 40, 10)); add(domeG, pc, M.metal2); add(domeG, [box(160, 6, 14, 0, 30, 40)], M.white);
  add(domeG, [bar([0, 142, 0], [0, 170, 0], 0.8, 5)], M.dark); add(domeG, [box(26, 14, 1.2, 14, 150, 0)], M.red);
  for (const sx of [-1, 1]) add(domeG, [box(70, 24, 60, sx * 120, 0, 0), box(80, 5, 70, sx * 120, 24, 0)], M.white); }
function cone_(r, h, x, y, z) { return new THREE.ConeGeometry(r, h, 10).translate(x, y + h / 2, z); }
// ---------- E: the balance scale: proven (left, heavier) against unproven (right, lighter) ----------
const scaleG = grp(), scaleBeam = new THREE.Group(), panL = new THREE.Group(), panR = new THREE.Group(); scaleG.add(scaleBeam, panL, panR);
{ add(scaleG, [cyl(4, 130, 0, 0, 0, 14), cyl(34, 6, 0, -6, 0, 28), box(110, 6, 60, 0, -12, 0)], M.white); add(scaleG, [new THREE.SphereGeometry(8, 14, 10).translate(0, 134, 0)], M.dark);
  add(scaleBeam, [box(220, 5, 7, 0, -2.5, 0), cyl(3, 14, -110, 0, 0, 8), cyl(3, 14, 110, 0, 0, 8)], M.metal2);
  for (const [P_, col, hat] of [[panL, M.blue, false], [panR, M.redHatch, true]]) { add(P_, [cyl(36, 3, 0, 0, 0, 30), bar([-34, 3, 0], [0, 96, 0], 0.9, 5), bar([34, 3, 0], [0, 96, 0], 0.9, 5), bar([0, 3, 30], [0, 96, 0], 0.9, 5)], M.metal2);
    const bl = hat ? [box(16, 16, 16, 0, 3, 0)] : [box(16, 16, 16, -12, 3, 0), box(16, 16, 16, 12, 3, 6), box(16, 16, 16, 0, 19, 2)]; add(P_, bl, col); } }
function setScale(t) {
  const u = eio(seg(t, VO.z3 - 0.4, VO.z3 + 1.6)), th = 0.26 * u, mid = 134;     // left (proven) goes down
  scaleBeam.position.set(0, mid, 0); scaleBeam.rotation.z = th;
  panL.position.set(-110 * Math.cos(th), mid - 110 * Math.sin(th) - 96, 0); panR.position.set(110 * Math.cos(th), mid + 110 * Math.sin(th) - 96, 0);
}
// ---------- scene switch + cameras ----------
const mainCam = new THREE.PerspectiveCamera(18, PX / PY, 1, 30000);
const tgtV = new THREE.Vector3();
function camFrom(arr, jit, cam = mainCam) {
  const [az, el, ld, lx, ly, lz, ox, oy] = arr; const dist = Math.exp(ld); tgtV.set(lx, ly, lz); const a = az * Math.PI / 180, e = el * Math.PI / 180;
  cam.position.set(tgtV.x + Math.sin(a) * Math.cos(e) * dist, tgtV.y + Math.sin(e) * dist, tgtV.z + Math.cos(a) * Math.cos(e) * dist); cam.up.set(0, 1, 0); cam.lookAt(tgtV);
  cam.near = clamp(dist * 0.02, 0.5, 60); cam.far = 30000; cam.updateMatrixWorld(); cam.setViewOffset(PX, PY, ox + jit[0], oy + jit[1], PX, PY); cam.updateProjectionMatrix(); return cam;
}
const lerpA = (a, b, u) => a + (b - a) * clamp(u);
const lonAz = lon => Math.atan2(Math.cos(lon * Math.PI / 180), -Math.sin(lon * Math.PI / 180)) * 180 / Math.PI;
const W3 = { A: [0, VO.n1 - 0.3], B: SEC.s4, C: SEC.s7, D: SEC.s9, E: SEC.s10 };
function which3D(t) { for (const [k, [a, b]] of Object.entries(W3)) if (t >= a - 0.1 && t <= b + 0.1) return k; return null; }
function show3D(k) { chipG.visible = k === 'A'; globeG.visible = k === 'B'; candG.visible = k === 'C'; domeG.visible = k === 'D'; scaleG.visible = k === 'E'; }
function camAt3(k, t, jit) {
  const u = (a, b) => seg(t, a, b);
  if (k === 'A') return camFrom([lerpA(24, 82, u(0, 19)), lerpA(30, 24, u(0, 19)), L_(1150), 0, 52, 0, -520, 100], jit);
  if (k === 'B') { const t0 = SEC.s4[0]; const a1 = lonAz(-100), a2 = lonAz(104);   // from the US, across to Singapore, then China; the camera turns the globe toward each
    const az = t < t0 + 3.0 ? lerpA(-32, -6, u(t0, t0 + 3.0)) : lerpA(-6, -150, eio(u(t0 + 3.0 + 1.0, t0 + 3.0 + 6.0))); const el = lerpA(26, 14, u(t0 + 4, t0 + 10));
    return camFrom([az + (t > t0 + 9 ? lerpA(0, -12, u(t0 + 9, t0 + 18)) : 0), el, L_(1010), 0, 0, 0, -470, 120], jit); }
  if (k === 'C') return camFrom([lerpA(-34, 24, u(SEC.s7[0], SEC.s7[1])), lerpA(18, 28, u(SEC.s7[0], SEC.s7[1])), L_(900), 0, 66, 0, -330, 80], jit);
  if (k === 'D') return camFrom([lerpA(-26, 34, u(SEC.s9[0], SEC.s9[1])), 10, L_(1100), 0, 90, 0, -700, 100], jit);
  return camFrom([lerpA(-18, 18, u(SEC.s10[0], SEC.s10[1])), 10, L_(1400), 0, 105, 0, 0, 60], jit);
}
function setScene3D(k, t) { show3D(k); if (k === 'A') setChip(t); if (k === 'B') setGlobe(t); if (k === 'C') setCandles(t); if (k === 'E') setScale(t); root.updateMatrixWorld(true); }
const proj3 = (v, cam = mainCam) => { const p = v.clone().project(cam); return [(p.x + 1) / 2 * PX, (1 - p.y) / 2 * PY, p.z]; };
// ---------- 2D: paper, labels, subtitles ----------
const bg = document.getElementById('bg').getContext('2d');
const ov = document.getElementById('ov').getContext('2d');
function proj(v, cam = mainCam) { const p = v.clone().project(cam); return [(p.x + 1) / 2 * PX, (1 - p.y) / 2 * PY, p.z]; }
function drawPaper() {
  bg.fillStyle = PAPER; bg.fillRect(0, 0, PX, PY);
  bg.strokeStyle = 'rgba(20,20,20,0.04)'; bg.lineWidth = 1;
  for (let x = 0; x <= PX; x += 40) { bg.beginPath(); bg.moveTo(x + .5, 0); bg.lineTo(x + .5, PY); bg.stroke(); }
  for (let y = 0; y <= PY; y += 40) { bg.beginPath(); bg.moveTo(0, y + .5); bg.lineTo(PX, y + .5); bg.stroke(); }
  bg.strokeStyle = 'rgba(20,20,20,0.15)';
  for (let x = 40; x < PX; x += 200) for (let y = 40; y < PY; y += 200) { bg.beginPath(); bg.moveTo(x - 5, y + .5); bg.lineTo(x + 6, y + .5); bg.moveTo(x + .5, y - 5); bg.lineTo(x + .5, y + 6); bg.stroke(); }
}
// entry: traced left to right; exit: wiped left to right (out = 0..1)
let CAPTURE = null;                 // window.TEXTS: records the text on screen in this frame (a whole text is reported from its first frame and no longer once its exit starts)
function wipeText(c, text, x, y, p, font, color, spacing = 0, out = 0) {
  if (p <= 0 || out >= 1) return 0;
  if (CAPTURE && out <= 0) { const px = +(/(\d+(?:\.\d+)?)px/.exec(font) || [0, 20])[1]; const w = textW(text, font, spacing); CAPTURE.push({ id: text, text, x0: Math.round(x), y0: Math.round(y - px), x1: Math.round(x + w), y1: Math.round(y + px * 0.3) }); }
  c.save(); c.font = font; c.fillStyle = color; c.textBaseline = 'alphabetic';
  if (spacing) c.letterSpacing = spacing + 'px';
  const w = c.measureText(text).width;
  const x0 = x - 4 + (w + 8) * eio(out), x1 = x - 4 + (w + 8) * eo(p);
  c.beginPath(); c.rect(x0, y - 200, Math.max(0, x1 - x0), 260); c.clip();
  c.fillText(text, x, y); c.restore(); return w;
}
function textW(text, font, spacing = 0) { ov.save(); ov.font = font; if (spacing) ov.letterSpacing = spacing + 'px'; const w = ov.measureText(text).width; ov.restore(); return w; }
function badge(c, x, y, label, p, accent = false, r = 15) {
  if (p <= 0) return;
  const s = back(p, 2.2);
  c.save(); c.translate(x, y); c.scale(s, s); c.beginPath(); c.arc(0, 0, r, 0, Math.PI * 2);
  if (accent) { c.fillStyle = ACC; c.fill(); c.fillStyle = '#fff'; } else { c.fillStyle = PAPER; c.fill(); c.lineWidth = 1.8; c.strokeStyle = INK; c.stroke(); c.fillStyle = INK; }
  c.font = `600 ${r * 1.08}px ${SANS}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(label, 0, 1); c.restore();
}
function dot(c, x, y, col = INK, r = 3.2) { c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fillStyle = col; c.fill(); }
function polyGrow(c, pts, p) {
  if (p <= 0) return null;
  const L = []; let tot = 0; for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); L.push(l); tot += l; }
  let rem = tot * clamp(p); c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); let end = pts[0];
  for (let i = 1; i < pts.length && rem > 0; i++) { const u = Math.min(1, rem / L[i - 1]); end = [lerp(pts[i - 1][0], pts[i][0], u), lerp(pts[i - 1][1], pts[i][1], u)]; c.lineTo(end[0], end[1]); rem -= L[i - 1]; }
  c.stroke(); return end;
}
// labels that follow a part: label placed beside the anchor at (dx, dy), a horizontal run + a leader to the anchor; shown within t0..t1, traced on entry, wiped on exit
function tag(c, t, [t0, t1], anchor, { dx, dy, name, spec, accent = false, bars = null }) {
  const u = t - t0; if (u <= 0 || t >= t1 + 0.45) return;
  const out = seg(t, t1, t1 + 0.4);
  const col = accent ? ACC : INK;
  const nameFont = `600 26px ${SANS}`;
  const nw = textW(name, nameFont, 1.4);
  const left = dx < 0;                      // when the label is left of the anchor, right-align the text to the bend
  const lx = anchor[0] + dx, ly = anchor[1] + dy;
  const tx = left ? lx - nw : lx + 12;
  c.save(); c.globalAlpha = 1 - out * 0.15;
  c.strokeStyle = col; c.lineWidth = 1.3;
  const knee = [left ? lx + 8 : lx, ly - 7];
  polyGrow(c, [anchor, knee, [left ? tx - 10 : tx + nw + 10, ly - 7]].slice(0, 2), seg(u, 0, 0.35) * (1 - out));
  if (seg(u, 0.05, 0.2) > 0 && out < 1) dot(c, anchor[0], anchor[1], col, 3.4 * back(seg(u, 0.02, 0.18), 2));
  wipeText(c, name, tx, ly, seg(u, 0.18, 0.5), nameFont, col, 1.4, out);
  if (spec) wipeText(c, spec, tx, ly + 25, seg(u, 0.3, 0.7), `400 19px ${MONO}`, GRAPH, 0, out);
  if (bars) drawBars(c, tx, ly + (spec ? 40 : 18), bars, seg(u, 0.25, 0.6) * (1 - out));
  c.restore();
}
// signal bars: n = current bar count (may be fractional; bars go hollow one by one as they drop)
function drawBars(c, x, y, n, p) {
  if (p <= 0) return;
  c.save(); c.globalAlpha *= p;
  c.font = `500 12px ${MONO}`; c.fillStyle = FAINT; c.letterSpacing = '2px'; c.fillText('SIGNAL', x, y + 22);
  for (let i = 0; i < 5; i++) {
    const h = 6 + i * 4, bx = x + 74 + i * 11, by = y + 24 - h;
    const f = clamp(n - i);
    c.strokeStyle = INK; c.lineWidth = 1.2; c.strokeRect(bx + .5, by + .5, 7, h);
    if (f > 0) { c.fillStyle = INK; c.fillRect(bx + .5, by + .5 + h * (1 - f), 7, h * f); }
  }
  c.restore();
}
// radiation arcs: outward from the antenna segment, k = strength 0..1
function arcs(c, p, away, t, k) {
  if (k <= 0.01) return;
  const ang = Math.atan2(away[1], away[0]);
  c.save(); c.strokeStyle = ACC;
  for (let i = 0; i < 3; i++) {
    const ph = ((t * 0.8 + i / 3) % 1);
    const r = 26 + ph * 90 * (0.35 + 0.65 * k);
    c.globalAlpha = k * (1 - ph) * 0.9; c.lineWidth = 2.2 * (1 - ph) + 0.6;
    c.beginPath(); c.arc(p[0], p[1], r, ang - 0.8, ang + 0.8); c.stroke();
  }
  c.restore();
}
// dimension line (two screen-space endpoints, offset off along the normal)
function dimLine(c, a, b, off, text, p = 1, al = 1, ticks = 0) {
  if (p <= 0 || al <= 0) return;
  c.save(); c.globalAlpha = al;
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy), nx = -dy / L * off, ny = dx / L * off;
  const A = [a[0] + nx, a[1] + ny], Bp = [b[0] + nx, b[1] + ny];
  const q1 = seg(p, 0, 0.3), q2 = seg(p, 0.15, 0.8), q3 = seg(p, 0.6, 1);
  c.strokeStyle = INK; c.fillStyle = INK; c.lineWidth = 1;
  if (off) { c.beginPath(); c.moveTo(a[0] + nx * 0.15, a[1] + ny * 0.15); c.lineTo(lerp(a[0] + nx * .15, A[0] + nx * .12, q1), lerp(a[1] + ny * .15, A[1] + ny * .12, q1));
    c.moveTo(b[0] + nx * 0.15, b[1] + ny * 0.15); c.lineTo(lerp(b[0] + nx * .15, Bp[0] + nx * .12, q1), lerp(b[1] + ny * .15, Bp[1] + ny * .12, q1)); c.stroke(); }
  const M0 = [(A[0] + Bp[0]) / 2, (A[1] + Bp[1]) / 2];
  c.lineWidth = 1.25; c.beginPath(); c.moveTo(lerp(M0[0], A[0], ss(q2)), lerp(M0[1], A[1], ss(q2))); c.lineTo(lerp(M0[0], Bp[0], ss(q2)), lerp(M0[1], Bp[1], ss(q2))); c.stroke();
  const ux = dx / L, uy = dy / L;
  if (ticks && q2 > 0) { c.lineWidth = 1; for (let i = 0; i <= ticks; i++) { const f = i / ticks; if (Math.abs(f - 0.5) > ss(q2) / 2 + 1e-6) continue; const P0 = [lerp(A[0], Bp[0], f), lerp(A[1], Bp[1], f)], hl = i % 5 === 0 ? 7 : 4; c.beginPath(); c.moveTo(P0[0] - uy * hl, P0[1] + ux * hl); c.lineTo(P0[0] + uy * hl, P0[1] - ux * hl); c.stroke(); } }
  if (q2 >= 1) for (const [P0, s] of [[A, 1], [Bp, -1]]) { c.beginPath(); c.moveTo(P0[0], P0[1]); c.lineTo(P0[0] + s * ux * 11 + uy * 3.5, P0[1] + s * uy * 11 - ux * 3.5); c.lineTo(P0[0] + s * ux * 11 - uy * 3.5, P0[1] + s * uy * 11 + ux * 3.5); c.closePath(); c.fill(); }
  if (q3 > 0 && text) {
    let ang = Math.atan2(dy, dx); if (ang > Math.PI / 2) ang -= Math.PI; if (ang < -Math.PI / 2) ang += Math.PI;
    c.translate(M0[0], M0[1]); c.rotate(ang);
    c.font = `500 24px ${MONO}`; const tw = c.measureText(text).width; c.fillStyle = PAPER; c.fillRect(-tw / 2 - 8, -12, tw + 16, 24);
    c.globalAlpha = al * ss(q3); c.fillStyle = INK; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, 0, 1);
  }
  c.restore();
}
// hatch pattern (the same as the plastic breaks), used for the "through the break" transition
function hatchFill(c, clipFn) {
  c.save(); c.beginPath(); clipFn(c); c.clip('evenodd');
  c.fillStyle = '#e0e0dc'; c.fillRect(0, 0, PX, PY);
  c.strokeStyle = '#8f8f8b'; c.lineWidth = 1.1;
  c.beginPath(); for (let k = -PY; k < PX + PY; k += 5) { c.moveTo(k, 0); c.lineTo(k - PY, PY); } c.stroke();
  c.restore();
}
// ---------- vector icons (line art in the film's paper/ink style), drawn in local coordinates around (0, 0) ----------
const inkS = (c, lw = 3.2, col = INK) => { c.lineWidth = lw; c.strokeStyle = col; c.lineJoin = 'round'; c.lineCap = 'round'; };
function icon(c, x, y, s, p, fn) { if (p <= 0) return; const k = back(clamp(p), 1.8) * s; c.save(); c.translate(x, y); c.scale(k, k); fn(); c.restore(); }
const fillStroke = (c, fill) => { if (fill) { c.fillStyle = fill; c.fill(); } c.stroke(); };
function icoPerson(c, x, y, s, p, { col = INK, fill = '#ffffff', tie = ACC } = {}) {
  icon(c, x, y, s, p, () => { inkS(c, 3.6, col); c.beginPath(); c.arc(0, -36, 26, 0, Math.PI * 2); fillStroke(c, fill);
    c.beginPath(); c.moveTo(-54, 58); c.quadraticCurveTo(-54, 2, 0, 2); c.quadraticCurveTo(54, 2, 54, 58); c.closePath(); fillStroke(c, fill);
    c.beginPath(); c.moveTo(-16, 4); c.lineTo(0, 30); c.lineTo(16, 4); c.stroke(); if (tie) { c.fillStyle = tie; c.beginPath(); c.moveTo(-6, 14); c.lineTo(6, 14); c.lineTo(9, 50); c.lineTo(0, 58); c.lineTo(-9, 50); c.closePath(); c.fill(); } });
}
function icoChip(c, x, y, s, p, { col = INK, fill = '#ffffff', glow = ACC, t = 0 } = {}) {
  icon(c, x, y, s, p, () => { inkS(c, 3.4, col); for (let i = 0; i < 5; i++) { const o = -40 + i * 20; c.beginPath(); c.moveTo(o, -56); c.lineTo(o, -76); c.moveTo(o, 56); c.lineTo(o, 76); c.moveTo(-56, o); c.lineTo(-76, o); c.moveTo(56, o); c.lineTo(76, o); c.stroke(); }
    c.beginPath(); c.roundRect(-56, -56, 112, 112, 12); fillStroke(c, fill); c.beginPath(); c.roundRect(-30, -30, 60, 60, 6); c.fillStyle = glow; c.globalAlpha = .18 + .12 * Math.sin(t * 3); c.fill(); c.globalAlpha = 1; c.stroke();
    c.beginPath(); c.moveTo(-12, -12); c.lineTo(12, -12); c.lineTo(12, 12); c.lineTo(-12, 12); c.closePath(); c.stroke(); });
}
function icoRack(c, x, y, s, p, { col = INK, fill = '#ffffff', t = 0 } = {}) {
  icon(c, x, y, s, p, () => { inkS(c, 3.4, col); c.beginPath(); c.roundRect(-48, -66, 96, 132, 10); fillStroke(c, fill);
    for (let i = 0; i < 4; i++) { c.beginPath(); c.roundRect(-38, -54 + i * 31, 76, 22, 4); fillStroke(c, '#eeeae0'); c.beginPath(); c.arc(24, -43 + i * 31, 4, 0, Math.PI * 2); c.fillStyle = (Math.floor(t * 2 + i) % 2) ? ACC : '#bbb'; c.fill(); c.beginPath(); c.moveTo(-28, -43 + i * 31); c.lineTo(4, -43 + i * 31); c.stroke(); } });
}
function icoBuilding(c, x, y, s, p, { col = INK, fill = '#ffffff', stroke = null } = {}) {
  icon(c, x, y, s, p, () => { inkS(c, 3.4, stroke || col); c.beginPath(); c.moveTo(-76, -22); c.lineTo(0, -74); c.lineTo(76, -22); c.closePath(); fillStroke(c, fill);
    c.beginPath(); c.rect(-70, -22, 140, 12); fillStroke(c, fill); for (let i = 0; i < 4; i++) { c.beginPath(); c.rect(-56 + i * 38, -10, 14, 56); fillStroke(c, fill); }
    c.beginPath(); c.rect(-78, 46, 156, 14); fillStroke(c, fill); c.beginPath(); c.arc(0, -42, 8, 0, Math.PI * 2); c.stroke(); });
}
function icoDome(c, x, y, s, p, { col = INK, fill = '#ffffff' } = {}) {
  icon(c, x, y, s, p, () => { inkS(c, 3.4, col); c.beginPath(); c.rect(-90, 30, 180, 22); fillStroke(c, fill); c.beginPath(); c.rect(-74, 4, 148, 26); fillStroke(c, fill);
    for (let i = 0; i < 7; i++) { c.beginPath(); c.moveTo(-66 + i * 22, 6); c.lineTo(-66 + i * 22, 28); c.stroke(); }
    c.beginPath(); c.rect(-34, -20, 68, 24); fillStroke(c, fill); c.beginPath(); c.arc(0, -20, 40, Math.PI, 0); c.closePath(); fillStroke(c, fill);
    for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(-24 + i * 24, -20); c.quadraticCurveTo(-24 + i * 14, -46, 0, -60); c.stroke(); }
    c.beginPath(); c.moveTo(0, -60); c.lineTo(0, -88); c.stroke(); c.beginPath(); c.moveTo(0, -88); c.lineTo(20, -82); c.lineTo(0, -76); c.fillStyle = RED; c.fill(); });
}
function icoNews(c, x, y, w, h, p, { redact = true, t = 0 } = {}) {
  if (p <= 0) return; const k = back(clamp(p), 1.5); c.save(); c.translate(x + w / 2, y + h / 2); c.scale(k, k); c.translate(-w / 2, -h / 2); inkS(c, 3.2);
  c.beginPath(); c.roundRect(0, 0, w, h, 8); fillStroke(c, '#ffffff'); c.fillStyle = INK; c.fillRect(18, 18, w - 36, 34); c.fillStyle = '#d9d6cc';
  c.fillRect(18, 70, w * .55, 14); c.fillRect(18, 94, w * .42, 14); c.fillStyle = '#e4e1d8'; c.fillRect(w * .62, 70, w * .3, 70); c.fillStyle = '#cfcbc0'; for (let i = 0; i < 7; i++) c.fillRect(18, 130 + i * 22, w - 36, 9);
  if (redact) { c.fillStyle = INK; for (const [a, b, ww] of [[18, 124, w * .5], [18 + w * .22, 168, w * .55], [18, 212, w * .4], [18 + w * .3, 256, w * .5]]) c.fillRect(a, b, ww * Math.min(1, seg(t, 0, 1)), 15); }
  c.restore();
}
function icoWall(c, x, y, w, h, p, { col = RED } = {}) {
  if (p <= 0) return; c.save(); c.globalAlpha = clamp(p); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.fillStyle = '#efdcd8'; c.fillRect(x, y, w, h); inkS(c, 2.4, col);
  const bh = 28; for (let r = 0; r * bh < h; r++) { c.beginPath(); c.moveTo(x, y + r * bh); c.lineTo(x + w, y + r * bh); c.stroke(); for (let k = (r % 2 ? 0 : 1); k * 36 < w + 36; k++) { c.beginPath(); c.moveTo(x + k * 36 - (r % 2 ? 18 : 0), y + r * bh); c.lineTo(x + k * 36 - (r % 2 ? 18 : 0), y + (r + 1) * bh); c.stroke(); } }
  c.restore(); c.save(); c.globalAlpha = clamp(p); inkS(c, 4, col); c.strokeRect(x, y, w, h); c.restore();
}
function icoScales(c, x, y, s, p, tilt = 0, { left = ACC, right = RED } = {}) {
  icon(c, x, y, s, p, () => { inkS(c, 4); c.beginPath(); c.moveTo(0, -80); c.lineTo(0, 62); c.moveTo(-36, 64); c.lineTo(36, 64); c.stroke(); c.beginPath(); c.arc(0, -84, 8, 0, Math.PI * 2); c.fillStyle = INK; c.fill();
    c.save(); c.translate(0, -76); c.rotate(tilt); c.beginPath(); c.moveTo(-96, 0); c.lineTo(96, 0); c.stroke();
    for (const [sx, col] of [[-96, left], [96, right]]) { c.save(); c.translate(sx, 0); c.rotate(-tilt); inkS(c, 2.6); c.beginPath(); c.moveTo(0, 0); c.lineTo(-34, 70); c.moveTo(0, 0); c.lineTo(34, 70); c.stroke(); inkS(c, 4, col); c.beginPath(); c.moveTo(-42, 70); c.quadraticCurveTo(0, 104, 42, 70); c.closePath(); fillStroke(c, col + '33'); c.restore(); }
    c.restore(); });
}
function icoShield(c, x, y, s, p, { col = RED, mark = '?' } = {}) {
  icon(c, x, y, s, p, () => { inkS(c, 4, col); c.setLineDash([10, 7]); c.beginPath(); c.moveTo(0, -66); c.quadraticCurveTo(46, -52, 56, -50); c.lineTo(56, 6); c.quadraticCurveTo(52, 46, 0, 70); c.quadraticCurveTo(-52, 46, -56, 6); c.lineTo(-56, -50); c.quadraticCurveTo(-46, -52, 0, -66); c.closePath(); fillStroke(c, '#fbeceb'); c.setLineDash([]);
    c.font = `700 70px ${SANS}`; c.fillStyle = col; c.textAlign = 'center'; c.fillText(mark, 0, 24); });
}
function icoMag(c, x, y, s, p, { col = INK } = {}) { icon(c, x, y, s, p, () => { inkS(c, 6, col); c.beginPath(); c.arc(-10, -10, 42, 0, Math.PI * 2); fillStroke(c, 'rgba(255,255,255,.55)'); c.beginPath(); c.moveTo(22, 22); c.lineTo(62, 62); c.stroke(); inkS(c, 3, ACC); c.beginPath(); c.arc(-10, -10, 28, 3.6, 5.2); c.stroke(); }); }
function icoPetition(c, x, y, s, p, t = 0) {
  icon(c, x, y, s, p, () => { for (let k = 2; k >= 0; k--) { c.save(); c.translate(k * 8, -k * 6); c.rotate(-0.05 * k); inkS(c, 3); c.beginPath(); c.roundRect(-62, -82, 124, 164, 6); fillStroke(c, '#ffffff'); c.restore(); }
    inkS(c, 2.6, GRAPH); for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(-44, -52 + i * 18); c.lineTo(44, -52 + i * 18); c.stroke(); }
    inkS(c, 3.2, ACC); c.beginPath(); const u = clamp(t); c.moveTo(-44, 52); for (let i = 0; i <= 28 * u; i++) c.lineTo(-44 + i * 3.1, 52 + Math.sin(i * .9) * 8 * (1 - i / 40)); c.stroke(); });
}
function icoSkyline(c, x, y, s, p, { col = INK, fill = '#ffffff' } = {}) {
  icon(c, x, y, s, p, () => { inkS(c, 3.2, col); const bs = [[-74, 70, 30], [-42, 100, 28], [-12, 58, 26], [16, 120, 26], [44, 82, 30]]; bs.forEach(([bx, bh, bw], i) => { c.beginPath(); c.rect(bx, 54 - bh, bw, bh); fillStroke(c, fill); for (let k = 0; k < 4; k++) { c.beginPath(); c.moveTo(bx + 6, 54 - bh + 14 + k * 20); c.lineTo(bx + bw - 6, 54 - bh + 14 + k * 20); c.stroke(); } });
    c.beginPath(); c.moveTo(-84, 54); c.lineTo(84, 54); c.stroke(); });
}
function candles(c, x0, x1, yT, yB, p, seed = 5) {
  const r = mulberry(seed), N = 30; let prev = yT + 20; c.save();
  for (let i = 0; i < N; i++) { const u = i / (N - 1); if (u > p) break; const base = yT + 20 + (yB - yT - 120) * (u < 0.15 ? ss(u / 0.15) * 0.04 : 0.04 + 0.96 * ss((u - 0.15) / 0.85)); const o = base + (r() - .35) * 26, cl = base + (r() - .55) * 26 + 6, hi = Math.min(o, cl) - r() * 16, lo = Math.max(o, cl) + r() * 16, X = lerp(x0, x1, u), down = cl > o;
    inkS(c, 2.4, down ? RED : ACC); c.beginPath(); c.moveTo(X, hi); c.lineTo(X, lo); c.stroke(); c.fillStyle = down ? RED : ACC; c.globalAlpha = .85; c.fillRect(X - 9, Math.min(o, cl), 18, Math.max(6, Math.abs(cl - o))); c.globalAlpha = 1; }
  c.restore();
}
function packets(c, t, pts, t0, t1, col = ACC, n = 3) {
  if (t < t0 || t > t1) return; for (let k = 0; k < n; k++) { const u = (((t - t0) * 0.35 + k / n) % 1), L = pts.length - 1, f = u * L, i = Math.min(L - 1, Math.floor(f)), q = f - i; const x = lerp(pts[i][0], pts[i + 1][0], q), y = lerp(pts[i][1], pts[i + 1][1], q);
    c.save(); c.translate(x, y); inkS(c, 2.4, col); c.fillStyle = '#fff'; c.beginPath(); c.roundRect(-11, -11, 22, 22, 4); fillStroke(c, '#ffffff'); c.fillStyle = col; c.globalAlpha = .5; c.fillRect(-5, -5, 10, 10); c.restore(); }
}
// ---------- text scaling for the diagram layer (subtitles stay unscaled) ----------
let SCALE_ON = false; const FSC = 1.16;
const scaleFont = f => SCALE_ON ? f.replace(/(\d+(?:\.\d+)?)px/, (m, n) => (+n <= 46 ? (+n * FSC).toFixed(1) : n) + 'px') : f;
{ const w0 = wipeText, t0 = textW; wipeText = (c, text, x, y, p, font, color, spacing = 0, out = 0) => w0(c, text, x, y, p, scaleFont(font), color, spacing, out); textW = (text, font, spacing = 0) => t0(text, scaleFont(font), spacing); }
// ---------- drawing helpers ----------
const C = (c, txt, cx, y, p, font, col, spacing = 0, out = 0) => { const w = textW(txt, font, spacing); return wipeText(c, txt, cx - w / 2, y, p, font, col, spacing, out); };
function rbox(c, x, y, w, h, { fill = PAPER, stroke = INK, lw = 2.6, dash = null, r = 14, p = 1 } = {}) {
  if (p <= 0) return; const s = back(clamp(p), 1.6);
  c.save(); c.translate(x + w / 2, y + h / 2); c.scale(s, s); c.translate(-w / 2, -h / 2); c.beginPath(); c.roundRect(0, 0, w, h, r);
  c.fillStyle = fill; c.fill(); c.lineWidth = lw; c.strokeStyle = stroke; if (dash) c.setLineDash(dash); c.stroke(); c.restore();
}
function arrow(c, pts, p, { col = INK, lw = 3.2, dash = null, head = true } = {}) {
  if (p <= 0) return; c.save(); c.strokeStyle = col; c.fillStyle = col; c.lineWidth = lw; c.lineCap = 'round'; c.lineJoin = 'round'; if (dash) c.setLineDash(dash);
  const end = polyGrow(c, pts, p);
  if (head && p >= 0.98 && end) { const a = pts[pts.length - 2], b = pts[pts.length - 1], ang = Math.atan2(b[1] - a[1], b[0] - a[0]); c.setLineDash([]); c.beginPath(); c.moveTo(b[0], b[1]); c.lineTo(b[0] - 16 * Math.cos(ang - 0.4), b[1] - 16 * Math.sin(ang - 0.4)); c.lineTo(b[0] - 16 * Math.cos(ang + 0.4), b[1] - 16 * Math.sin(ang + 0.4)); c.closePath(); c.fill(); }
  c.restore();
}
function circle(c, x, y, r, p, { fill = PAPER, stroke = INK, lw = 3, dash = null } = {}) { if (p <= 0) return; const s = back(clamp(p), 1.8); c.save(); c.translate(x, y); c.scale(s, s); c.beginPath(); c.arc(0, 0, r, 0, Math.PI * 2); c.fillStyle = fill; c.fill(); c.lineWidth = lw; c.strokeStyle = stroke; if (dash) c.setLineDash(dash); c.stroke(); c.restore(); }
function stamp(c, t, t0, x, y, txt, col, size = 54, rot = -6) {
  const p = seg(t, t0, t0 + 0.28); if (p <= 0) return; const s = 1 + (1 - ss(p)) * 1.2; const f = `700 ${size}px ${SANS}`, w = textW(txt, f, 1) + 50;
  c.save(); c.globalAlpha = clamp(p * 2); c.translate(x, y); c.rotate(rot * Math.PI / 180); c.scale(s, s); c.strokeStyle = col; c.lineWidth = 6; c.strokeRect(-w / 2, -size * 0.85, w, size * 1.4);
  c.font = f; c.letterSpacing = '1px'; c.fillStyle = col; c.textAlign = 'center'; c.fillText(txt, 0, size * 0.12); c.restore();
}
const heading = (c, t, t0, txt, sub) => { wipeText(c, txt, 96, 150, seg(t, t0, t0 + 0.7), `700 66px ${SANS}`, INK, -0.5); if (sub) wipeText(c, sub, 98, 196, seg(t, t0 + 0.3, t0 + 0.9), `500 20px ${MONO}`, GRAPH, 1.5); };
const body = (c, t, t0, lines, x, y, size = 34, col = INK, gap = 0.18, lh = 1.5) => lines.forEach((ln, i) => wipeText(c, ln, x, y + i * size * lh, seg(t, t0 + i * gap, t0 + i * gap + 0.7), `400 ${size}px ${SANS}`, col, 0));
// ---------- persistent timeline band ----------
const DAYS = [[0, '29 अक्टूबर', 'रिपोर्ट', 'n1', 1], [14, '12 नवंबर', 'इस्तीफ़ा', 'r1', 1], [22, '20 नवंबर', 'बाज़ार गिरा', 'm2', 1], [25, '23 नवंबर', 'वापसी', 'w2', -1], [26, '24 नवंबर', 'कोई सबूत नहीं', 'u1', 1], [33, '1 दिसंबर', 'कांग्रेस', 'u3', 1]];
const TLX = d => 170 + d / 33 * 1580, TLY = 830;
function timelineBand(c, t) {
  const p = seg(t, VO.h4 - 1.2, VO.h4 + 1.2) * (1 - seg(t, K.hatch[0] - 0.3, K.hatch[0])); if (p <= 0) return;
  c.save(); c.fillStyle = 'rgba(246,245,240,0.96)'; c.fillRect(0, TLY - 62, PX, 150); c.restore();
  c.save(); c.globalAlpha = 1; c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.moveTo(TLX(0) - 20, TLY); c.lineTo(lerp(TLX(0) - 20, TLX(33) + 20, eo(p)), TLY); c.stroke();
  DAYS.forEach(([d, date, lab, vid, side], i) => {
    const t0 = VO[vid] + 0.3, active = t >= t0, pp = seg(t, VO.h4 + 0.3 + i * 0.25, VO.h4 + 0.8 + i * 0.25); if (pp <= 0) return;
    const x = TLX(d); c.save(); c.translate(x, TLY); const s = back(pp, 2) * (active ? 1.0 : 0.7); c.scale(s, s); c.beginPath(); c.arc(0, 0, 11, 0, Math.PI * 2);
    c.fillStyle = active ? ACC : PAPER; c.fill(); c.lineWidth = 3; c.strokeStyle = active ? ACC : INK; c.stroke(); c.restore();
    const a = active ? 1 : 0.55; c.globalAlpha = a;
    const dF = `500 20px ${MONO}`, dw = textW(date, dF, 0.5), f = `600 22px ${SANS}`, lw = textW(lab, f, 0);
    const below = d === 26; const dy = below ? TLY + 44 : TLY - 26, dx = d === 25 ? x - dw + 14 : (below ? x - 14 : x - dw / 2);
    wipeText(c, date, dx, dy, pp, dF, active ? ACC : GRAPH, 0.5);
    const ly = below ? TLY + 80 : TLY + 44, lx = side < 0 ? x - lw + 14 : (below ? x - 14 : x - lw / 2);
    wipeText(c, lab, lx, ly, pp, f, active ? INK : GRAPH, 0); c.globalAlpha = 1;
  });
  c.restore();
}
const fade = (c, t, sec, fn) => { const [a, b] = sec; if (t < a - 0.05 || t > b + 0.05) return; const al = Math.min(1, seg(t, a, a + 0.25) + 0.001) * (1 - seg(t, b - 0.35, b)); c.save(); c.globalAlpha = clamp(al); fn(); c.restore(); };
// ---------- sections ----------
function s1(c, t) {
  const t0 = 0.9, P_ = 70; c.save(); c.globalAlpha = .93; c.fillStyle = PAPER; c.fillRect(70, 190, 760, 430); c.fillStyle = INK; c.fillRect(70, 190, 5, 430); c.restore();
  wipeText(c, 'एनवीडिया के सीईओ', 110, 300, seg(t, t0, t0 + 0.9), `700 80px ${SANS}`, INK, -1);
  wipeText(c, 'जेन्सन हुआंग', 110, 430, seg(t, t0 + 0.5, t0 + 1.4), `700 100px ${SANS}`, ACC, -1);
  wipeText(c, 'जासूसी का आरोप · इस्तीफ़ा · वापसी', 112, 510, seg(t, VO.h3, VO.h3 + 1.0), `500 30px ${MONO}`, GRAPH, 1);
  wipeText(c, '29 अक्टूबर से 1 दिसंबर 2026 का घटनाक्रम', 112, 570, seg(t, VO.h4, VO.h4 + 1.0), `400 30px ${SANS}`, GRAPH, 0);
  const cam = camAt3('A', t, [0, 0]); setChip(t); root.updateMatrixWorld(true);
  tag(c, t, [5.6, 15.5], proj3(chipDie.localToWorld(V3(0, 6, 0))), { dx: 190, dy: -190, name: 'सिलिकॉन डाई', spec: 'असली चिप यहीं है' });
  tag(c, t, [6.4, 16.5], proj3(chipHbm.localToWorld(V3(62, 8, 28))), { dx: 210, dy: 110, name: 'मेमोरी स्टैक', spec: 'HBM' });
  tag(c, t, [4.2, 8.5], proj3(chipLid.localToWorld(V3(40, 10, 40))), { dx: 190, dy: -120, name: 'हीट स्प्रेडर' });
}
function s2(c, t) {
  const a = SEC.s2[0] + 0.3; heading(c, t, a, 'पहला दावा', 'THE NEW YORK TIMES · 29 अक्टूबर 2026');
  rbox(c, 130, 260, 1000, 400, { p: seg(t, a + 0.3, a + 0.9), lw: 3 });
  body(c, t, VO.n3 + 0.4, ['जेन्सन हुआंग एक जासूसी साज़िश', 'के निशाने पर थे, जिसमें चीन की', 'सरकार शामिल थी।'], 170, 340, 44, INK, 1.4);
  wipeText(c, 'स्रोत: अनाम लोग', 170, 620, seg(t, VO.n3 + 2.6, VO.n3 + 3.8), `500 20px ${MONO}`, GRAPH, 0); { const rp = seg(t, VO.n3 + 3.0, VO.n3 + 4.2); if (rp > 0) { c.save(); c.fillStyle = INK; for (const [bx, bw] of [[420, 150], [588, 96], [702, 190], [910, 120]]) c.fillRect(bx, 600, bw * eo(rp), 22); c.restore(); } }
  const p = seg(t, VO.n3 + 4.0, VO.n3 + 4.9); icoPerson(c, 1370, 470, 1.35, p); C(c, 'जेन्सन हुआंग', 1370, 600, p, `600 28px ${SANS}`, INK); const tg = seg(t, VO.n3 + 5.0, VO.n3 + 6.0); if (tg > 0) { c.save(); c.globalAlpha = tg * .9; c.strokeStyle = RED; c.lineWidth = 3; c.setLineDash([9, 7]); for (const r of [120, 80]) { c.beginPath(); c.arc(1370, 470, r * (0.7 + 0.3 * tg), 0, Math.PI * 2); c.stroke(); } c.setLineDash([]); c.beginPath(); c.moveTo(1230, 470); c.lineTo(1510, 470); c.moveTo(1370, 330); c.lineTo(1370, 610); c.stroke(); c.restore(); }
  icoBuilding(c, 1370, 190, 0.8, seg(t, VO.n4, VO.n4 + 0.8), { stroke: RED }); C(c, 'चीन की सरकार', 1370, 268, seg(t, VO.n4 + 0.2, VO.n4 + 1.0), `600 28px ${SANS}`, RED);
  arrow(c, [[1370, 290], [1370, 340]], seg(t, VO.n4 + 0.6, VO.n4 + 1.6), { col: RED, dash: [10, 8] });
  stamp(c, t, VO.n4 + 2.2, 1370, 600, 'अभी दावा', RED, 44, -5);
}
function s3(c, t) {
  const a = SEC.s3[0] + 0.3; heading(c, t, a, 'एलिस हुआंग कौन?', 'ALICE HUANG · MEGASPEED · जेन्सन हुआंग');
  const J = [420, 480], A = [960, 480], M = [1480, 330], S = [1480, 640];
  circle(c, ...J, 88, seg(t, a + 0.4, a + 1.0), { fill: '#eef4ff' }); icoPerson(c, J[0], J[1] + 6, 0.95, seg(t, a + 0.6, a + 1.2)); C(c, 'जेन्सन हुआंग', J[0], J[1] + 130, seg(t, a + 0.6, a + 1.2), `600 28px ${SANS}`, INK);
  circle(c, ...A, 88, seg(t, a + 0.8, a + 1.4), { fill: '#f4f0e6' }); icoPerson(c, A[0], A[1] + 6, 0.95, seg(t, a + 1.0, a + 1.6), { tie: null }); C(c, 'एलिस हुआंग', A[0], A[1] + 130, seg(t, a + 1.0, a + 1.6), `600 28px ${SANS}`, INK);
  icoRack(c, M[0] - 110, M[1] + 6, 0.72, seg(t, a + 2.0, a + 2.8), { t }); C(c, 'मेगास्पीड', M[0] + 50, M[1] - 2, seg(t, a + 2.3, a + 3.0), `700 32px ${SANS}`, INK); C(c, 'सिंगापुर की कंपनी', M[0] + 50, M[1] + 36, seg(t, a + 2.5, a + 3.2), `400 22px ${SANS}`, GRAPH);
  arrow(c, [[A[0] + 92, A[1] - 30], [M[0] - 200, M[1] + 20]], seg(t, a + 3.0, a + 4.0), { head: false }); wipeText(c, 'पूर्व अधिकारी', 1120, 330, seg(t, a + 3.6, a + 4.4), `500 22px ${SANS}`, GRAPH);
  // no relation (text at 41.19)
  const b = VO.a3; wipeText(c, 'कोई रिश्तेदारी नहीं · सिर्फ़ उपनाम एक जैसा', 440, 700, seg(t, b, b + 1.2), `500 24px ${SANS}`, GRAPH);
  // admitted affair (46.4)
  const d = VO.a4 + 2.4; arrow(c, [[J[0] + 92, J[1]], [A[0] - 92, A[1]]], seg(t, d, d + 0.9), { col: ACC, head: false, lw: 4.5 }); C(c, 'विवाहेतर संबंध', 690, 446, seg(t, d + 0.5, d + 1.3), `700 26px ${SANS}`, ACC); C(c, 'उन्होंने ख़ुद माना', 690, 520, seg(t, d + 1.0, d + 1.8), `500 22px ${SANS}`, ACC);
  // suspected recruitment (53.44)
  const e = VO.a5; icoShield(c, S[0] - 130, S[1], 0.72, seg(t, e, e + 0.7)); C(c, 'चीन की', S[0] + 40, S[1] - 14, seg(t, e + 0.2, e + 1.0), `700 28px ${SANS}`, RED); C(c, 'ख़ुफ़िया एजेंसी', S[0] + 40, S[1] + 24, seg(t, e + 0.3, e + 1.1), `700 28px ${SANS}`, RED);
  arrow(c, [[A[0] + 70, A[1] + 56], [S[0] - 200, S[1] - 10]], seg(t, e + 0.8, e + 1.8), { col: RED, dash: [10, 8] }); wipeText(c, 'शक: भर्ती किया', 1090, 640, seg(t, e + 1.4, e + 2.2), `600 24px ${SANS}`, RED);
  stamp(c, t, VO.a6, 1280, 760, 'साबित नहीं', RED, 40, -4);
}
function s4(c, t) {
  const a = SEC.s4[0] + 0.3; heading(c, t, a, 'चिप्स का सवाल', 'NVIDIA · MEGASPEED · चीन');
  const cam = camAt3('B', t, [0, 0]); setGlobe(t); root.updateMatrixWorld(true);
  const sites = [['us', 'एनवीडिया · अमेरिका', a + 0.2, VO.c2 + 1.5, ACC], ['sg', 'मेगास्पीड · सिंगापुर', VO.c2 + 0.2, VO.c2 + 6.5, INK], ['cn', 'चीन', VO.c2 + 2.4, VO.c4 + 4, RED]];
  for (const [k, name, t0, t1, col] of sites) { const pos = globeG.localToWorld(LL(...SITES[k], GR + 24)), nrm = globeG.localToWorld(LL(...SITES[k], GR)).normalize(), vis = nrm.dot(cam.position.clone().sub(pos).normalize()); const al = clamp((vis - 0.05) * 6);
    if (al > 0.01) { c.save(); c.globalAlpha = al; tag(c, t, [t0, t1 + 6], proj3(pos), { dx: 40, dy: -80, name, accent: col === ACC }); c.restore(); } }
  wipeText(c, 'आरोप: चिप्स चीन तक पहुँचाने में मदद', 130, 330, seg(t, VO.c2 + 3.0, VO.c2 + 4.0), `600 32px ${SANS}`, RED);
  wipeText(c, 'अमेरिका की निर्यात पाबंदी', 130, 390, seg(t, VO.c2 + 5.2, VO.c2 + 6.2), `600 32px ${SANS}`, RED);
  const d = VO.c4 + 0.3; rbox(c, 130, 650, 1000, 80, { p: seg(t, d, d + 0.8), lw: 2.4, stroke: GRAPH }); wipeText(c, 'मेगास्पीड: "ये दावे सबूतों पर आधारित नहीं हैं"', 160, 702, seg(t, d + 0.4, d + 1.4), `600 28px ${SANS}`, INK);
}
function s5(c, t) {
  const a = SEC.s5[0] + 0.3; heading(c, t, a, '12 नवंबर: इस्तीफ़ा', 'NVIDIA बोर्ड की घोषणा');
  const L = [420, 470], R = [1260, 470];
  rbox(c, L[0] - 230, L[1] - 95, 460, 190, { p: seg(t, a + 0.5, a + 1.2) }); C(c, 'सीईओ · प्रेसिडेंट · बोर्ड सदस्य', L[0], L[1] - 40, seg(t, a + 0.9, a + 1.8), `500 22px ${SANS}`, GRAPH); C(c, 'जेन्सन हुआंग', L[0], L[1] + 22, seg(t, a + 1.1, a + 2.0), `700 44px ${SANS}`, INK);
  const sp = seg(t, VO.r2 + 4.6, VO.r2 + 5.4); if (sp > 0) { c.save(); c.strokeStyle = RED; c.lineWidth = 8; c.lineCap = 'round'; c.beginPath(); c.moveTo(L[0] - 210, L[1] + 70); c.lineTo(lerp(L[0] - 210, L[0] + 210, eo(sp)), lerp(L[1] + 70, L[1] - 70, eo(sp))); c.stroke(); c.restore(); }
  stamp(c, t, VO.r2 + 5.2, L[0], 690, 'इस्तीफ़ा', RED, 56, -4);
  const k = VO.r3; arrow(c, [[L[0] + 240, L[1]], [R[0] - 244, R[1]]], seg(t, k, k + 1.0), { col: ACC, lw: 4 });
  rbox(c, R[0] - 240, R[1] - 95, 480, 190, { p: seg(t, k + 0.8, k + 1.5), stroke: ACC, lw: 3.4 }); C(c, 'अंतरिम सीईओ', R[0], R[1] - 34, seg(t, k + 1.2, k + 2.0), `500 24px ${SANS}`, ACC); C(c, 'कोलेट क्रेस', R[0], R[1] + 28, seg(t, k + 1.4, k + 2.2), `700 44px ${SANS}`, INK);
}
function s6(c, t) {
  const a = SEC.s6[0] + 0.3; heading(c, t, a, 'क्या साबित हुआ?', 'इसी दिन और उसके बाद की प्रतिक्रियाएँ');
  const cards = [[VO.p2, 'अमेरिकी न्याय विभाग', 'अटॉर्नी जनरल: नतीजे पर नहीं पहुँचे कि एलिस हुआंग जासूस थीं'], [VO.p3, 'सिंगापुर', 'जासूसी की जाँच नहीं की'], [VO.p3 + 3.4, 'चीन', 'आरोप बेबुनियाद']];
  cards.forEach(([t0, who, what], i) => { const x = 130 + i * 580, w = 540; rbox(c, x, 280, w, 330, { p: seg(t, t0, t0 + 0.7) }); wipeText(c, who, x + 28, 344, seg(t, t0 + 0.3, t0 + 1.0), `700 36px ${SANS}`, INK, 0);
    const words = what.split(' '); let line = '', ln = [], f = `400 30px ${SANS}`; words.forEach(w2 => { if (textW(line + ' ' + w2, f, 0) > w - 56 && line) { ln.push(line); line = w2; } else line = (line + ' ' + w2).trim(); }); ln.push(line);
    ln.forEach((l, j) => wipeText(c, l, x + 28, 410 + j * 46, seg(t, t0 + 0.6 + j * 0.2, t0 + 1.4 + j * 0.2), f, GRAPH, 0)); });
  stamp(c, t, VO.p5 + 1.2, 960, 720, 'अब तक आरोप तय नहीं', RED, 54, -3);
}
function s7(c, t) {
  const a = SEC.s7[0] + 0.3; heading(c, t, a, 'बाज़ार पर असर', 'NVIDIA का बाज़ार मूल्य · योजनाबद्ध 3D ग्राफ़');
  const cam = camAt3('C', t, [0, 0]); setCandles(t); root.updateMatrixWorld(true);
  const first = CND[0], last = CND[CND.length - 1];
  tag(c, t, [VO.m2 + 0.4, VO.m2 + 12], proj3(candG.localToWorld(V3(first.g.position.x, first.top + 4, 0))), { dx: 40, dy: -110, name: 'शिखर · 6 अक्टूबर' });
  tag(c, t, [VO.m2 + 5.8, VO.m2 + 12], proj3(candG.localToWorld(V3(last.g.position.x, last.top + 4, 0))), { dx: -60, dy: 150, name: '20 नवंबर', accent: false });
  C(c, '≈ 2.7 ट्रिलियन $', 1560, 330, seg(t, VO.m2 + 6.6, VO.m2 + 7.6), `700 56px ${SANS}`, RED); C(c, 'की गिरावट', 1560, 396, seg(t, VO.m2 + 6.9, VO.m2 + 7.9), `500 34px ${SANS}`, GRAPH);
  wipeText(c, 'गिनाई गई वजहें: ये विवाद · चिप कंपनियों की बिकवाली', 130, 260, seg(t, VO.m3, VO.m3 + 1.2), `600 30px ${SANS}`, GRAPH);
}
function s8(c, t) {
  const a = SEC.s8[0] + 0.3; heading(c, t, a, '23 नवंबर: वापसी', 'बोर्ड ने सभी पद बहाल किए');
  const p = seg(t, VO.w1 + 0.4, VO.w1 + 1.6); C(c, 'इस्तीफ़ा · 12 नवंबर', 420, 360, p, `600 30px ${SANS}`, INK); C(c, 'बहाली · 23 नवंबर', 1500, 360, p, `600 30px ${SANS}`, ACC);
  circle(c, 420, 450, 16, p, { fill: INK }); circle(c, 1500, 450, 16, p, { fill: ACC, stroke: ACC });
  const dp = seg(t, VO.w2 + 0.3, VO.w2 + 1.8); if (dp > 0) dimLine(c, [420, 450], [1500, 450], 0, '11 दिन', dp, 1, 0);
  const b = VO.w3; rbox(c, 200, 570, 700, 200, { p: seg(t, b, b + 0.8) }); C(c, '1.78 लाख+', 550, 665, seg(t, b + 0.4, b + 1.2), `700 64px ${SANS}`, ACC); C(c, 'वापसी की माँग वाले खुले पत्र पर दस्तख़त', 550, 722, seg(t, b + 0.8, b + 1.6), `400 24px ${SANS}`, GRAPH);
  const d = VO.w4; rbox(c, 1020, 570, 700, 200, { p: seg(t, d, d + 0.8), stroke: RED }); C(c, 'दोनों दलों के सांसद', 1370, 665, seg(t, d + 0.4, d + 1.2), `700 42px ${SANS}`, RED); C(c, 'बहाली के फ़ैसले की आलोचना', 1370, 722, seg(t, d + 0.8, d + 1.6), `400 24px ${SANS}`, GRAPH);
}
function s9(c, t) {
  const a = SEC.s9[0] + 0.3; heading(c, t, a, 'ताज़ा स्थिति', 'अमेरिकी कांग्रेस और ख़ुफ़िया एजेंसियाँ');
  rbox(c, 150, 270, 1200, 300, { p: seg(t, a + 0.3, a + 1.0), lw: 3 }); wipeText(c, '24 नवंबर · कांग्रेस के स्टाफ़ को ब्रीफ़िंग', 190, 330, seg(t, a + 0.6, a + 1.6), `500 22px ${MONO}`, GRAPH, 0.5);
  body(c, t, VO.u2 + 0.3, ['इस बात का कोई सबूत नहीं कि चीनी एजेंसी ने', 'एलिस हुआंग को संबंध शुरू करने या', 'जेन्सन हुआंग की जासूसी करने को कहा था'], 190, 400, 38, INK, 1.2);
  const b = VO.u3; rbox(c, 150, 620, 1200, 160, { p: seg(t, b, b + 0.8), stroke: ACC, lw: 3.6 }); wipeText(c, 'अब · अमेरिकी कांग्रेस', 190, 680, seg(t, b + 0.4, b + 1.2), `500 22px ${MONO}`, ACC, 0.5); wipeText(c, 'जेन्सन हुआंग सवालों का सामना कर रहे हैं', 190, 740, seg(t, b + 0.7, b + 1.7), `700 40px ${SANS}`, INK);
  const sp = seg(t, VO.u2 + 7.5, VO.u2 + 8.5); if (sp > 0) circle(c, 1620, 420, 130, sp, { stroke: RED, dash: [10, 8] }), C(c, 'सबूत', 1620, 410, sp, `700 40px ${SANS}`, RED), C(c, 'नहीं मिला', 1620, 460, sp, `700 40px ${SANS}`, RED);
}
function s10(c, t) {
  const a = SEC.s10[0] + 0.3; heading(c, t, a, 'निचोड़', 'क्या माना गया, क्या अब तक साबित नहीं'); camAt3('E', t, [0, 0]);
  const L = [96, 250, 500, 440], R = [1324, 250, 500, 440];
  rbox(c, L[0], L[1], L[2], L[3], { p: seg(t, VO.z1, VO.z1 + 0.7), stroke: ACC, lw: 3.6 }); wipeText(c, 'ख़ुद स्वीकार किया', L[0] + 40, L[1] + 70, seg(t, VO.z2 - 0.4, VO.z2 + 0.5), `700 34px ${SANS}`, ACC); body(c, t, VO.z2 + 0.3, ['निजी (विवाहेतर) संबंध', 'कर्मचारियों को लिखकर माना'], L[0] + 40, L[1] + 150, 32, INK, 0.5);
  rbox(c, R[0], R[1], R[2], R[3], { p: seg(t, VO.z3 - 0.3, VO.z3 + 0.4), stroke: RED, dash: [10, 8], lw: 3.6 }); wipeText(c, 'अभी साबित नहीं', R[0] + 40, R[1] + 70, seg(t, VO.z3, VO.z3 + 0.9), `700 36px ${SANS}`, RED); body(c, t, VO.z3 + 0.7, ['जासूसी का दावा', 'चीनी एजेंसी का निर्देश'], R[0] + 40, R[1] + 150, 32, INK, 0.5);
  wipeText(c, 'जाँच जारी है · हर नए दावे को परखकर मानिए', 130, 765, seg(t, VO.z4, VO.z4 + 1.0), `600 36px ${SANS}`, INK);
}
// ---------- subtitles, end card, frame ----------
// ---------- Subtitles: bottom-left plate, Hindi (the film's language), up to two lines ----------
function wrap(text, font, maxW) {
  const words = text.split(' '), lines = []; let cur = '';
  for (const w of words) { const t = cur ? cur + ' ' + w : w; if (cur && textW(t, font, 0.3) > maxW) { lines.push(cur); cur = w; } else cur = t; }
  lines.push(cur); return lines;
}
function subtitles(c, t) {
  if (!SUBS) return;
  const s = TLJ.subs.find(s => t >= s.t0 && t < s.t1); if (!s) return;
  const a = Math.min(1, (t - s.t0) / 0.12, (s.t1 - t) / 0.12);
  const f = `400 31px ${SANS}`, lines = wrap(s.hi, f, 1640);
  const w = Math.max(...lines.map(l => textW(l, f, 0))), h = 24 + lines.length * 46;
  const y0 = 1040 - h;
  c.save(); c.globalAlpha = clamp(a);
  c.fillStyle = 'rgba(246,245,240,0.9)'; c.fillRect(48, y0, w + 44, h);
  c.fillStyle = INK; c.fillRect(48, y0, 3, h);
  c.font = f; c.fillStyle = INK;
  lines.forEach((l, i) => c.fillText(l, 72, y0 + 16 + 30 + i * 46));
  c.restore();
}
const P = (x, y, z) => proj(V3(x, y, z));
const wp = (L, p) => V3(...p).applyMatrix4(L.g.matrixWorld);
const PL = (L, p) => proj(wp(L, p));
// ---------- Closing frame: logo + LIKE / SHARE / SUBSCRIBE (line-art icons, ink only) ----------
const P_LIKE = ['M8 46 H30 V94 H8 Z', 'M34 94 V48 L50 12 Q62 6 64 20 L58 40 H90 Q102 42 99 54 L92 84 Q90 94 78 94 Z'];
const P_BELL = 'M0 -26 C-20 -26 -27 -6 -27 12 L-34 26 H34 L27 12 C27 -6 20 -26 0 -26 Z';
function drawCard(c, T) {
  const cx = 520, cy = 470, lp = seg(T, K.logo[0], K.logo[1]), R = 215 * back(lp, 1.7);
  if (lp > 0) { c.save(); c.beginPath(); c.arc(cx, cy, Math.max(1, R * 0.985), 0, Math.PI * 2); c.clip(); c.drawImage(LOGO, cx - R, cy - R, 2 * R, 2 * R); c.restore();
    c.save(); c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.arc(cx, cy, R + 8, 0, Math.PI * 2); c.stroke(); c.restore(); }
  { const f = `700 66px ${SANS}`, w = textW('ZAPZAPPER', f, 4); wipeText(c, 'ZAPZAPPER', cx - w / 2, cy + 215 + 92, seg(T, K.logo[1], K.logo[1] + 0.7), f, INK, 4, 0); }
  const rows = [['लाइक', 340, T_LIKE], ['शेयर', 500, T_SHARE], ['सब्सक्राइब', 660, T_SUB]], ix = 1010, tx = 1100;
  rows.forEach(([word, y, t0], k) => {
    const p = seg(T, t0 - 0.05, t0 + 0.4); if (p <= 0) return;
    c.save(); c.strokeStyle = INK; c.lineWidth = 3.2; c.fillStyle = PAPER; const s = back(seg(T, t0 - 0.1, t0 + 0.3), 2);
    c.translate(ix, y - 40); c.scale(1.5 * s, 1.5 * s); c.translate(-52, -52);
    if (k === 0) { const press = Math.sin(Math.PI * seg(T, t0 + 0.05, t0 + 0.45)); c.translate(0, press * 8); P_LIKE.forEach(d => { const q = new Path2D(d); c.fill(q); c.stroke(q); }); }
    if (k === 1) { c.beginPath(); c.moveTo(82, 22); c.lineTo(26, 52); c.lineTo(82, 82); c.stroke(); [[82, 22], [26, 52], [82, 82]].forEach(([x, y2]) => { c.beginPath(); c.arc(x, y2, 15, 0, Math.PI * 2); c.fill(); c.stroke(); }); }
    c.restore();
    wipeText(c, word, tx, y, p, `600 ${word === 'सब्सक्राइब' ? 84 : 100}px ${SANS}`, INK, -1, 0);
    if (k === 2) {   // a pill outline under SUBSCRIBE, pressed once, and the bell rings
      const q = seg(T, t0 + 0.1, t0 + 0.6); if (q > 0) { c.save(); c.strokeStyle = INK; c.lineWidth = 3; const w = textW('सब्सक्राइब', `600 84px ${SANS}`, -1) + 60, h = 130; c.beginPath(); c.roundRect(tx - 30, y - 98, w * eo(q), h, 65); c.stroke(); c.restore(); }
      const bp = seg(T, t0 + 0.2, t0 + 0.55); if (bp > 0) { const bx = tx + textW('सब्सक्राइब', `600 84px ${SANS}`, -1) + 120, by = y - 36, ring = Math.sin((T - t0 - 0.3) * 26) * 0.5 * Math.exp(-(T - t0 - 0.3) * 1.6) * (T > t0 + 0.3 ? 1 : 0);
        c.save(); c.translate(bx, by - 28); c.rotate(ring); c.scale(1.8 * back(bp, 2), 1.8 * back(bp, 2)); c.strokeStyle = INK; c.lineWidth = 2.4; c.fillStyle = PAPER; const bl = new Path2D(P_BELL); c.fill(bl); c.stroke(bl); c.beginPath(); c.arc(0, 34, 7, 0, Math.PI * 2); c.fill(); c.stroke(); c.restore(); }
    }
  });
}

function thumbOverlay(c) {
  SCALE_ON = false;
  c.save(); c.fillStyle = INK; c.fillRect(90, 110, 12, 560); c.restore();
  wipeText(c, 'एनवीडिया के सीईओ', 130, 230, 1, `700 120px ${SANS}`, INK, -1);
  wipeText(c, 'जेन्सन हुआंग', 130, 400, 1, `700 190px ${SANS}`, ACC, -2);
  wipeText(c, 'सच क्या है?', 130, 590, 1, `700 150px ${SANS}`, INK, -1);
  stamp(c, 99, 0, 1380, 800, 'अभी साबित नहीं', RED, 84, -4);
  circle(c, 1500, 330, 150, 1, { stroke: RED, dash: [16, 12], lw: 7 }); C(c, 'जासूसी', 1500, 320, 1, `700 70px ${SANS}`, RED); C(c, 'का दावा?', 1500, 410, 1, `700 70px ${SANS}`, RED);
  const R = 74, cx = 170, cy = 930; c.save(); c.beginPath(); c.arc(cx, cy, R * 0.985, 0, Math.PI * 2); c.clip(); c.drawImage(LOGO, cx - R, cy - R, 2 * R, 2 * R); c.restore();
  c.save(); c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.arc(cx, cy, R + 6, 0, Math.PI * 2); c.stroke(); c.restore();
  c.save(); c.font = `700 46px ${SANS}`; c.letterSpacing = '3px'; c.fillStyle = INK; c.fillText('ZAPZAPPER', 280, 948); c.restore();
}
function frameAt(T) {
  drawPaper(); ov.clearRect(0, 0, PX, PY);
  renderer.setRenderTarget(null); renderer.setClearColor(0xffffff, 0); renderer.clear();
  const glEl = document.getElementById('gl'); const k3 = Q.get('thumb') ? null : which3D(T); glEl.style.opacity = k3 ? clamp(Math.min(seg(T, W3[k3][0] - 0.05, W3[k3][0] + 0.3), 1 - seg(T, W3[k3][1] - 0.35, W3[k3][1]))) : 0;
  if (k3) { renderView('main', { x: 0, y: 0, w: PX, h: PY }, (dt, j) => { const tt = clamp(T + dt, 0, FILM); setScene3D(k3, tt); return { cam: camAt3(k3, tt, j), clip: [] }; }, { guides: false }); setScene3D(k3, T); camAt3(k3, T, [0, 0]); }
  if (Q.get('thumb')) { thumbOverlay(ov); return; }
  if (T < K.hatch[1]) {
    SCALE_ON = true;
    timelineBand(ov, T);
    fade(ov, T, SEC.s1, () => s1(ov, T)); fade(ov, T, SEC.s2, () => s2(ov, T)); fade(ov, T, SEC.s3, () => s3(ov, T)); fade(ov, T, SEC.s4, () => s4(ov, T)); fade(ov, T, SEC.s5, () => s5(ov, T));
    fade(ov, T, SEC.s6, () => s6(ov, T)); fade(ov, T, SEC.s7, () => s7(ov, T)); fade(ov, T, SEC.s8, () => s8(ov, T)); fade(ov, T, SEC.s9, () => s9(ov, T)); fade(ov, T, SEC.s10, () => s10(ov, T));
    SCALE_ON = false;
  } else drawCard(ov, T);
  if (T > K.hatch[0] && T < K.irisC[0]) { ov.save(); ov.globalAlpha = ss(seg(T, K.hatch[0], K.hatch[1])); hatchFill(ov, c => c.rect(0, 0, PX, PY)); ov.restore(); }
  if (T >= K.irisC[0] && T < K.irisC[1]) {
    const o = [520, 470], r = 1700 * ei(seg(T, K.irisC[0], K.irisC[1])) + 2;
    hatchFill(ov, c => { c.rect(0, 0, PX, PY); c.moveTo(o[0] + r, o[1]); c.arc(o[0], o[1], r, 0, Math.PI * 2); });
    ov.save(); ov.strokeStyle = INK; ov.lineWidth = 2; ov.beginPath(); ov.arc(o[0], o[1], r, 0, Math.PI * 2); ov.stroke(); ov.restore();
  }
  subtitles(ov, T);
}
function buildEV() {
  const ev = [];   // sound effects are deliberately sparse and soft: paper ticks, thuds on stamps, air whooshes between sections
  Object.values(SEC).forEach(s => ev.push({ t: s[0] - 0.25, type: 'whoosh', d: 0.6, pan: 0 }));
  [VO.n3 + 4.0, VO.n4 + 0.2, VO.a2 + 0.8, VO.a2 + 3.0, VO.a3, VO.a4 + 2.4, VO.a5, VO.c1 + 0.3, VO.c2 + 0.1, VO.c2 + 2.4, VO.c2 + 5.2, VO.c4 + 0.3, VO.r2 + 4.6, VO.r3, VO.p2, VO.p3, VO.p3 + 3.4, VO.m2 + 6.0, VO.w2 + 0.3, VO.w3, VO.w4, VO.u2 + 0.4, VO.u3, VO.z1, VO.z2 + 0.3, VO.z3 + 0.2, VO.z4].forEach((t, i) => ev.push({ t, type: 'tick', pan: -0.3 + (i % 5) * 0.15 }));
  [VO.n4 + 2.2, VO.a6, VO.r2 + 5.2, VO.p5 + 1.2].forEach(t => ev.push({ t, type: 'seat', pan: 0, v: 0.9 }));
  ev.push({ t: VO.m2 + 0.6, type: 'trace', d: 5.6, pan: 0.2 });
  ev.push({ t: K.hatch[0], type: 'whoosh', d: 0.8, pan: 0 }); ev.push({ t: K.irisC[0], type: 'iris', d: K.irisC[1] - K.irisC[0], pan: -0.2 });
  return ev.filter(e => e.t >= FROM && e.t < TO).sort((a, b) => a.t - b.t).map(e => ({ ...e, t: +(e.t - FROM).toFixed(4) }));
}
window.DUR = +(TO - FROM).toFixed(4);
window.TEXTS = () => [];
window.render = (t) => frameAt(FROM + t);
const fontsToLoad = [`600 20px "Plex Sans"`, `400 20px "Plex Sans"`, `400 20px "Plex Mono"`, `500 20px "Plex Mono"`, `400 20px "Noto Deva"`, `600 20px "Noto Deva"`, `700 20px "Noto Deva"`, `500 20px "Noto Deva"`];
await Promise.all(fontsToLoad.map(f => document.fonts.load(f, 'ABC abc 0123 नदी मेट्रो')));
await document.fonts.ready;
window.EV = buildEV(); window.render(0); window.READY = true;
