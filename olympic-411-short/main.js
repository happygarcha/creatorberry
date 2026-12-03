// Olympic Airways 411 (9 Aug 1978): a verified, 3D line-art Short (Hindi, 9:16). Page contract: window.render(t), DUR, EV, READY.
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
const cylX = (r, len, x, y, z, s = 24) => new THREE.CylinderGeometry(r, r, len, s).rotateZ(Math.PI / 2).translate(x, y, z);
function bar(a, b, r = 0.5, sg = 6) { const A = V3(...a), B = V3(...b), d = B.clone().sub(A), len = d.length(); const g = new THREE.CylinderGeometry(r, r, len, sg); g.translate(0, len / 2, 0); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V3(0, 1, 0), d.normalize())); g.translate(A.x, A.y, A.z); return g; }
function clean(g) { g = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k); if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2)); return g; }
function add(group, geos, m) { if (!geos.length) return null; const mesh = new THREE.Mesh(mergeGeometries(geos.map(clean)), m); group.add(mesh); return mesh; }
function planform(pts, thick, y) {          // polygon in (x, z) -> thin wing-like slab, mirrored to both sides
  const out = []; for (const sd of [1, -1]) { const sh = new THREE.Shape(); pts.forEach(([x, z], i) => i ? sh.lineTo(x, -z) : sh.moveTo(x, -z)); const g = new THREE.ExtrudeGeometry(sh, { depth: thick, bevelEnabled: false }); g.rotateX(-Math.PI / 2); g.scale(1, 1, sd); g.translate(0, y, 0); out.push(g); } return out; }
const rng = mulberry(1978);
// ---------- the Boeing 747 (nose toward +x, right wing toward +z); wheels touch y = 0 when plane.position.y = 0 ----------
const plane = new THREE.Group(); root.add(plane); const PL = new THREE.Group(); plane.add(PL); PL.position.y = 7.6;
const eng = [], gearG = new THREE.Group(); PL.add(gearG);
{ const fus = [cylX(3.3, 54, -3, 0, 0, 28), new THREE.SphereGeometry(3.3, 20, 14).scale(2.2, 1, 1).translate(24, 0, 0), new THREE.CylinderGeometry(0.9, 3.3, 17, 24).rotateZ(Math.PI / 2).translate(-38.5, 1.6, 0), new THREE.SphereGeometry(3, 18, 12).scale(3.4, 0.95, 0.95).translate(13, 3.4, 0)];
  add(PL, fus, M.white);
  add(PL, [box(2.6, 0.9, 3.2, 27.5, 2.6, 0), box(2.6, 0.9, 3.2, 22, 4.3, 0)], M.dark);
  add(PL, [...planform([[9, 3], [-12, 33], [-19, 33], [-9, 3]], 0.9, -1.8), ...planform([[-33, 2], [-43, 13], [-47, 13], [-42, 2]], 0.6, 0.2)], M.white);
  const fin = new THREE.Shape(); [[-27, 2.4], [-40, 2.4], [-48, 19], [-40, 19]].forEach(([x, y], i) => i ? fin.lineTo(x, y) : fin.moveTo(x, y)); add(PL, [new THREE.ExtrudeGeometry(fin, { depth: 0.8, bevelEnabled: false }).translate(0, 0, -0.4)], M.white);
  for (const [z, x, id] of [[-22, -3, 1], [-11.5, 3, 2], [11.5, 3, 3], [22, -3, 4]]) { const m = add(PL, [cylX(1.55, 7, x, -3.6, z, 16), cylX(1.0, 2, x + 4.2, -3.6, z, 12)], M.white); add(PL, [bar([x, -1.8, z], [x, -3.2, z], 0.45)], M.metal2); eng[id] = m; }
  add(gearG, [bar([20, -3, 0], [20, -7.2, 0], 0.4), bar([-4, -3, 4.5], [-4, -7.2, 4.5], 0.45), bar([-4, -3, -4.5], [-4, -7.2, -4.5], 0.45), bar([-4, -3, 8], [-4, -7.2, 8], 0.45), bar([-4, -3, -8], [-4, -7.2, -8], 0.45), ...[[20, 0], [-4, 4.5], [-4, -4.5], [-4, 8], [-4, -8]].map(([x, z]) => new THREE.CylinderGeometry(1.0, 1.0, 1.0, 14).rotateX(Math.PI / 2).translate(x, -7.4, z))], M.dark); }
const smoke = []; { for (let i = 0; i < 16; i++) { const m = add(plane, [new THREE.SphereGeometry(1, 10, 8)], M.mid); smoke.push({ m, i }); } }
const waterJet = add(PL, [bar([-8, 2, 11.5], [2, -3, 11.5], 0.35)], M.blue); waterJet.visible = false;     // the water-injection line to engine 3
// ---------- engine 3 cutaway (the signature shot): nacelle, fan, core, and the one accent: the water-injection path ----------
const engG = new THREE.Group(); root.add(engG); engG.visible = false; engG.position.set(0, 0, 0);
const engFan = new THREE.Group(); engG.add(engFan); const engWater = [];
{ const x = (r, len, x0, s = 40, open = false) => new THREE.CylinderGeometry(r, r, len, s, 1, open).rotateZ(Math.PI / 2).translate(x0, 0, 0);
  add(engG, [x(44, 150, 0, 48, true), x(46, 4, -74, 48, true)], M.white);                                  // nacelle shell (cut open by the section plane)
  add(engG, [x(16, 90, 6, 32), x(21, 30, -28, 32), x(14, 34, 52, 32)], M.metal2);                           // core: compressor, combustor, turbine
  for (let i = 0; i < 5; i++) add(engG, [x(26 - i * 2.4, 3, -14 + i * 11, 36)], M.metal);                   // compressor stages
  const bl = []; for (let k = 0; k < 26; k++) { const a = k * Math.PI * 2 / 26; bl.push(new THREE.BoxGeometry(5, 40, 1.2).translate(0, 22, 0).rotateX(a).translate(-60, 0, 0)); } add(engFan, bl, M.white); add(engFan, [x(8, 6, -60, 20)], M.dark);
  add(engG, [new THREE.TorusGeometry(24, 1.8, 10, 40).rotateY(Math.PI / 2).translate(-34, 0, 0)], M.dark);   // the injection ring (dark: idle)
  const ring = add(engG, [new THREE.TorusGeometry(24, 1.8, 10, 40).rotateY(Math.PI / 2).translate(-34, 0, 0)], M.blue); engWater.push(ring); ring.userData.kind = 'ring';
  const line = add(engG, [bar([-34, 24, 0], [-34, 44.5, 0], 1.3), bar([-34, 44.5, 0], [-8, 62, 0], 1.3), bar([-8, 62, 0], [30, 62, 0], 1.3)], M.blue); engWater.push(line); line.userData.kind = 'line';
  const nz = []; for (let k = 0; k < 12; k++) { const a = k * Math.PI * 2 / 12; nz.push(bar([-34, Math.cos(a) * 23, Math.sin(a) * 23], [-34, Math.cos(a) * 14, Math.sin(a) * 14], 0.8, 5)); } const spray = add(engG, nz, M.blue); engWater.push(spray); spray.userData.kind = 'spray'; }
const drops = []; for (let i = 0; i < 36; i++) drops.push(add(engG, [new THREE.SphereGeometry(1.1, 8, 6)], M.blue));
function setEng(t) {
  const on = t >= VO.e2 - 0.3 && t < VO.m1 - 0.3; engG.visible = on; const pumpsOn = t < VO.e2 + 5.2, u = t - VO.e2;
  engFan.rotation.x = pumpsOn ? t * 3.2 : Math.max(0, 3.2 * (VO.e2 + 5.2) - (t - VO.e2 - 5.2) * 0.4);
  engWater[0].material = pumpsOn ? M.blue : M.mid; engWater[1].visible = u > 0.4; engWater[2].visible = pumpsOn && u > 1.2;
  drops.forEach((d, i) => { const ph = ((t * 0.9 + i / drops.length) % 1), a = i * 2.399, r = lerp(23, 15, ph); d.visible = pumpsOn && u > 1.2 && ph > 0.02; d.position.set(-34 + ph * 18, Math.cos(a) * r, Math.sin(a) * r); });
}
// ---------- the world ----------
const world = new THREE.Group(); root.add(world);
add(world, [box(14000, 1, 9000, 4500, -1.05, 0)], M.ground);
add(world, [box(4300, 0.5, 60, 300, -0.05, 0)], M.metal2);
{ const dash = []; for (let x = -1800; x < 2400; x += 90) dash.push(box(40, 0.2, 2, x, 0.4, 0)); add(world, dash, M.white);
  const term = []; for (let i = 0; i < 6; i++) term.push(box(120, 18 + (i % 3) * 7, 50, -1500 + i * 150, 0, -190)); add(world, term, M.plastic); }
{ const bl = []; for (let x = 1560; x < 6400; x += 88) for (let z = -1400; z < 1400; z += 88) { if (rng() < 0.16 || (x > 4400 && z > 300)) continue; const h = 10 + rng() * 16; bl.push(box(28 + rng() * 8, h, 28 + rng() * 8, x + rng() * 10, 0, z + rng() * 10)); } add(world, bl, M.plastic); }
add(world, [new THREE.ConeGeometry(190, 61, 28).translate(2300, 30.5, 110)], M.ground);                     // Pani Hill, about 61 m
{ const prof = [[0, 469], [150, 420], [350, 320], [650, 200], [1000, 100], [1400, 30], [1800, 0]].map(([x, y]) => new THREE.Vector2(x, y)); const m = new THREE.LatheGeometry(prof, 36); m.translate(6400, 0, -1900); add(world, [m], M.ground);
  const rd = []; for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6; rd.push(bar([6400 + Math.cos(a) * 50, 462, -1900 + Math.sin(a) * 50], [6400 + Math.cos(a) * 900, 230, -1900 + Math.sin(a) * 900], 1.4, 4)); } add(world, rd, M.mid); }  // Mount Aigaleo, 469 m
add(world, [box(9000, 1, 6000, 8500, -0.8, 3200)], M.silicon);                                               // the sea to the south-east
// ---------- flight-path ribbon (revealed as the plane flies) ----------
const ribbon = [];
// ---------- plane state over the story ----------
const FLIGHT = track([[14.5, [-900, 0, 0, 0, 0, 0]], [33.5, [-900, 0, 0, 0, 0, 0]], [35.2, [-880, 0, 0, 0, 0, 0]], [37.5, [0, 0, 0, 0, 0, 0]], [38.2, [90, 0, 0, 0, 0, 0]], [39.2, [230, 5, 0, 0, 9, 0]], [41.4, [420, 11, 0, 0, 9, 0]], [50, [800, 13, 0, 0, 5, 0]],
  [58.6, [1230, 11, 0, 0, 4, 0]], [62, [1500, 22, 0, 0, 5, 0]], [67, [1900, 52, 0, 0, 6, 0]], [70, [2300, 64, 0, 0, 3, 0]], [75.4, [2750, 56, 0, 0, 0, 0]], [80, [3200, 55, 0, 0, -3, 0]], [85.9, [3650, 55, 0, 0, -2, 0]], [92, [4100, 56, 0, 0, -2, 0]],
  [100.7, [4700, 60, 0, 0, 0, 0]], [105, [5000, 72, 60, 14, 3, 9]], [109.9, [5300, 95, 230, 28, 4, 12]], [113.7, [5500, 105, 380, 36, 3, 10]]]);
const LAND = track([[113.8, [-2400, 120, -20, 0, -4, 0]], [117, [-1200, 45, -4, 0, -3, 0]], [119.5, [-250, 9, 0, 0, 2, 0]], [120.4, [80, 0, 0, 0, 3, 0]], [121.4, [350, 0, 0, 0, 0, 0]], [170, [700, 0, 0, 0, 0, 0]]]);
const HOOK = track([[0, [2750, 57, 8, 0, 0, 0]], [14.5, [3500, 57, 8, 0, 0, 0]]]);
function planeState(t) { return t < 14.5 ? HOOK(t) : (t < 113.8 ? FLIGHT(t) : LAND(t)); }
function setPlane(t) {
  setEng(t); const engOn = engG.visible; plane.visible = !engOn; world.visible = !engOn;
  const s = planeState(t); const [x, y, z, yaw, pitch, roll] = s; plane.position.set(x, y, z); plane.rotation.set(0, 0, 0); plane.rotation.order = 'YZX'; plane.rotation.y = -yaw * Math.PI / 180; plane.rotation.z = pitch * Math.PI / 180; plane.rotation.x = roll * Math.PI / 180;
  const fail = t >= VO.e1; eng[3].material = fail ? M.red : M.white; waterJet.visible = t >= VO.e2 && t < VO.e2 + 7;
  const gp = t < VO.m1 ? 1 : 1 - eio(seg(t, VO.m1 + 0.3, VO.m1 + 2.2)); const landing = t >= 113.8 ? eio(seg(t, 114.5, 116.5)) : 0; const g2 = t >= 113.8 ? Math.max(gp, landing) : gp; gearG.scale.set(1, Math.max(0.001, g2), 1); gearG.position.y = (1 - g2) * 3;
  for (const sm of smoke) { const u = (t - VO.e1 - sm.i * 0.35); const on = fail && t < 113.8 && u > 0; sm.m.visible = on; if (on) { const a = (u % 5.6) / 5.6; sm.m.position.set(-8 - a * 30 - sm.i * 0.4, 7.6 - 3.6 + a * 6, 11.5 + Math.sin(sm.i) * 1.2); sm.m.scale.setScalar(0.8 + a * 3.2); sm.m.visible = on && a < 0.98; } }
  return s;
}
// ---------- cameras ----------
const mainCam = new THREE.PerspectiveCamera(30, PX / PY, 1, 40000); const tgtV = new THREE.Vector3();
function camFrom(arr, jit, cam = mainCam) {
  const [az, el, ld, lx, ly, lz, ox, oy] = arr; const dist = Math.exp(ld); tgtV.set(lx, ly, lz); const a = az * Math.PI / 180, e = el * Math.PI / 180;
  cam.position.set(tgtV.x + Math.sin(a) * Math.cos(e) * dist, tgtV.y + Math.sin(e) * dist, tgtV.z + Math.cos(a) * Math.cos(e) * dist); cam.up.set(0, 1, 0); cam.lookAt(tgtV);
  cam.near = clamp(dist * 0.02, 0.5, 60); cam.far = 40000; cam.updateMatrixWorld(); cam.setViewOffset(PX, PY, ox + jit[0], oy + jit[1], PX, PY); cam.updateProjectionMatrix(); return cam;
}
const lp = (a, b, u) => a + (b - a) * clamp(u);
function camAt(t, jit = [0, 0]) {
  if (t >= VO.e2 - 0.3 && t < VO.m1 - 0.3) { const u = eio(seg(t, VO.e2 - 0.3, VO.m1 - 0.3)); return camFrom([lp(18, -35, u), lp(10, 22, u), L_(620), -10, 4, 0, 0, -260], jit); }
  const s = planeState(t), px = s[0], py = s[1] + 4, pz = s[2], u = (a, b) => eio(seg(t, a, b));
  let az, el, d, ox = 0, oy = 120, tx = px, ty = py, tz = pz;
  if (t < VO.h2) { az = lp(25, 80, u(0, VO.h2)); el = 10; d = 150; }
  else if (t < VO.p1) { az = lp(-40, -15, u(VO.h2, VO.p1)); el = 9; d = 170; }
  else if (t < VO.p2) { az = lp(-30, -8, u(VO.p1, VO.p2)); el = 7; d = 150; }
  else if (t < VO.e1) { az = lp(14, 3, u(VO.p2, VO.e1)); el = 6; d = lp(210, 150, u(VO.p2, VO.e1)); }
  else if (t < VO.e2) { az = lp(55, 70, u(VO.e1, VO.e2)); el = 9; d = lp(95, 70, u(VO.e1, VO.e2)); tz = pz + 11; ty = py - 1; tx = px - 2; }
  else if (t < VO.m1) { az = lp(70, 20, u(VO.e2, VO.m1)); el = 8; d = lp(110, 150, u(VO.e2, VO.m1)); oy = -250; }
  else if (t < VO.m2) { az = lp(32, 40, u(VO.m1, VO.m2)); el = 3; d = 62; ty = py - 5; tx = px + 12; }
  else if (t < VO.m3) { az = lp(20, 8, u(VO.m2, VO.m3)); el = 4; d = 140; ty = py - 10; }
  else if (t < VO.m4) { az = lp(12, -30, u(VO.m3, VO.m4)); el = 6; d = 130; ty = py - 8; }
  else if (t < VO.m5) { az = -88; el = lp(10, 14, u(VO.m4, VO.m5)); d = 120; tx = px + 40; ty = py - 8; }
  else if (t < VO.m6) { az = lp(-70, 25, u(VO.m5, VO.m6)); el = lp(32, 74, u(VO.m5, VO.m6)); d = lp(500, 1500, u(VO.m5, VO.m6)); tx = px + 150; tz = pz + 40; ty = 0; }
  else if (t < VO.f1) { az = 25; el = 74; d = 1500; tx = 4900; ty = 0; tz = 160; }
  else if (t < VO.f2) { az = lp(10, 32, u(VO.f1, VO.f2)); el = 7; d = lp(180, 120, u(VO.f1, VO.f2)); }
  else { az = lp(30, 150, u(VO.f2, FILM)); el = 12; d = 150; ty = py; oy = -430; }
  const KD = (t < VO.m5 || t >= VO.f1) ? 1.9 : 1.0; return camFrom([az, el, L_(d * KD), tx, ty, tz, ox, oy], jit);
}
const which3D = t => (t >= 0 && t < VO.c1 - 0.3) ? 1 : 0;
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
function topBar(t) { c.save(); c.beginPath(); c.arc(96, 112, 36, 0, Math.PI * 2); c.clip(); c.drawImage(LOGO, 60, 76, 72, 72); c.restore(); c.beginPath(); c.arc(96, 112, 38, 0, Math.PI * 2); c.lineWidth = 3; c.strokeStyle = INK; c.stroke(); text('ZAPZAPPER', 150, 124, font(700, 32, SANS), INK, { ls: 3 }); text('OLYMPIC 411 · 9 AUG 1978', 1010, 122, font(500, 24, MONO), GRAPH, { align: 'right', ls: 1 }); }
const SPEED = track([[75.4, [262]], [80, [258]], [84, [254]], [92, [254]], [98, [262]], [100.7, [268]], [105, [285]]]);
function hud(t) {
  const a = seg(t, VO.e1 - 0.5, VO.e1 + 0.3) * (1 - seg(t, VO.f1 - 0.4, VO.f1)); if (a <= 0) return; const s = planeState(t), alt = Math.round(s[1] * 3.281);
  c.save(); c.globalAlpha = a; rr(60, 190, 300, 150, 18, 'rgba(246,245,240,0.92)', INK, 3); text('ALT', 84, 232, font(500, 24, MONO), GRAPH, { ls: 2 }); text(alt + ' ft', 84, 300, font(800, 60, SANS), INK); text(Math.round(s[1]) + ' m', 330, 320, font(500, 26, MONO), GRAPH, { align: 'right' });
  if (t >= VO.m3) { const v = SPEED(Math.min(t, 105))[0], mph = Math.round(v / 1.609); rr(690, 190, 330, 150, 18, 'rgba(246,245,240,0.92)', mph <= 160 ? RED : INK, 3); text('SPEED', 714, 232, font(500, 24, MONO), GRAPH, { ls: 2 }); text(mph + ' mph', 996, 232, font(600, 26, MONO), GRAPH, { align: 'right' }); text(Math.round(v) + ' km/h', 714, 304, font(800, 50, SANS), mph <= 160 ? RED : INK); }
  c.restore();
}
function weightBar(t) {
  const a = seg(t, VO.p1, VO.p1 + 0.5) * (1 - seg(t, VO.p2 + 2.5, VO.p2 + 3.0)); if (a <= 0) return; c.save(); c.globalAlpha = a; const x0 = 90, x1 = 990, y = 560;
  text('टेकऑफ़ वज़न', 90, 470, font(700, 44), INK); rr(x0, y, x1 - x0, 46, 23, null, INK, 3); const fill = (x1 - x0) * 0.992 * eo(seg(t, VO.p1 + 0.6, VO.p1 + 2.6)); rr(x0 + 3, y + 3, Math.max(0, fill - 6), 40, 20, ACC);
  text('350 टन', x0, y + 110, font(800, 56), ACC); text('सीमा 353 टन', x1, y + 110, font(700, 40), RED, { align: 'right' }); c.restore();
}
function waterCard(t) {
  const a0 = VO.e2 - 0.1, a1 = VO.m1 - 0.4, a = seg(t, a0, a0 + 0.4) * (1 - seg(t, a1, a1 + 0.4)); if (a <= 0) return; c.save(); c.globalAlpha = a;
  rr(70, 190, 940, 520, 26, 'rgba(246,245,240,0.95)', INK, 3); text('WATER INJECTION', 110, 262, font(700, 40, MONO), INK, { ls: 2 });
  const off = t >= VO.e2 + 5.2; for (const [i, lab, x] of [[3, 'ENG 3', 240], [2, 'ENG 2', 540], [4, 'ENG 4', 800]]) { const on = !(off && i !== 3 ? true : false); }
  const flowLost = t >= VO.e1;                   // the WATER FLOW light of engine 3 goes out because the engine is dead
  const lights = [['ENG 1', 150, false], ['ENG 2', 370, false], ['ENG 3', 590, true], ['ENG 4', 810, false]];
  lights.forEach(([lab, x, dead]) => { const lit = dead ? !flowLost : !off; rr(x - 80, 310, 160, 90, 16, lit ? 'rgba(10,132,255,0.16)' : '#e4e2da', lit ? ACC : GRAPH, 3); text('WATER', x, 350, font(700, 26, SANS), lit ? ACC : FAINT, { align: 'center' }); text('FLOW', x, 384, font(700, 26, SANS), lit ? ACC : FAINT, { align: 'center' }); text(lab, x, 436, font(500, 24, MONO), GRAPH, { align: 'center' }); });
  const tg = off ? 1 : 0; rr(110, 500, 190, 80, 40, off ? '#d7d4cb' : ACC, INK, 3); c.beginPath(); c.arc(off ? 150 : 260, 540, 30, 0, Math.PI * 2); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 3; c.strokeStyle = INK; c.stroke(); text(off ? 'पंप बंद' : 'पंप चालू', 330, 556, font(800, 50), off ? RED : ACC);
  const n = seg(t, VO.e2 + 1.0, VO.e2 + 2.6); if (n > 0) text('इंजन 3 की लाइट बुझी, इंजीनियर ने समझा: पानी ख़त्म', 110, 636, font(600, 32), INK, { alpha: n });
  c.restore();
}
function miniMap(t) {
  const a = seg(t, VO.m4, VO.m4 + 0.5) * (1 - seg(t, VO.f1 - 0.4, VO.f1)); if (a <= 0) return; c.save(); c.globalAlpha = a; const X = 640, Y = 380, w = 380, h = 380, sx = x => X + 10 + (x / 7000) * (w - 20), sz = z => Y + 10 + ((z + 2600) / 4400) * (h - 20);
  rr(X, Y, w, h, 18, 'rgba(246,245,240,0.95)', INK, 3); c.save(); c.beginPath(); c.roundRect(X, Y, w, h, 18); c.clip();
  c.fillStyle = 'rgba(10,132,255,0.16)'; c.beginPath(); c.moveTo(sx(4300), sz(300)); c.lineTo(sx(7000), sz(300)); c.lineTo(sx(7000), sz(1800)); c.lineTo(sx(4300), sz(1800)); c.fill();
  c.strokeStyle = GRAPH; c.lineWidth = 2; c.fillStyle = 'rgba(20,20,20,0.10)'; c.beginPath(); c.ellipse(sx(6400), sz(-1900), (1800 / 7000) * (w - 20), (1800 / 4400) * (h - 20), 0, 0, Math.PI * 2); c.fill(); c.stroke();
  text('एगालियो 469 m', sx(6400) - 30, sz(-1900) + 8, font(700, 22), INK, { align: 'center' });
  c.strokeStyle = '#c9c6bb'; c.lineWidth = 5; c.beginPath(); c.moveTo(sx(-1800), sz(0)); c.lineTo(sx(2400), sz(0)); c.stroke();
  const pts = []; for (let tt = 37.5; tt <= Math.min(t, VO.f1 - 0.1); tt += 0.8) { const p = planeState(tt); pts.push([sx(p[0]), sz(p[2])]); } c.strokeStyle = RED; c.lineWidth = 4; c.setLineDash([8, 6]); c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.stroke(); c.setLineDash([]);
  const s = planeState(Math.min(t, VO.f1 - 0.1)); c.fillStyle = INK; c.beginPath(); c.arc(sx(s[0]), sz(s[2]), 9, 0, Math.PI * 2); c.fill(); c.restore();
  text('उड़ान का रास्ता', X + 16, Y + h + 34, font(600, 26), GRAPH); c.restore();
}
function gaugeRing(t) {
  const a = seg(t, VO.m6, VO.m6 + 0.4) * (1 - seg(t, VO.f1 - 0.3, VO.f1)); if (a <= 0) return; c.save(); c.globalAlpha = a; const u = clamp((t - VO.m6) / (VO.f1 - VO.m6 - 0.4)); c.lineWidth = 16; c.strokeStyle = 'rgba(20,20,20,0.12)'; c.beginPath(); c.arc(540, 520, 150, 0, Math.PI * 2); c.stroke(); c.strokeStyle = RED; c.lineCap = 'round'; c.beginPath(); c.arc(540, 520, 150, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * u); c.stroke();
  text('93', 540, 556, font(800, 120, SANS), RED, { align: 'center' }); text('सेकंड', 540, 660, font(700, 40), INK, { align: 'center' }); c.restore();
}
function verified(t) {
  const a = seg(t, VO.f1, VO.f1 + 0.4) * (1 - seg(t, VO.f2 - 0.3, VO.f2)); if (a <= 0) return; c.save(); c.globalAlpha = a; rr(60, 180, 960, 620, 24, 'rgba(246,245,240,0.94)', INK, 3); text('सत्यापित ✓', 100, 252, font(800, 54), GRN);
  ['9 अगस्त 1978 · फ़्लाइट 411', '418 लोग, कोई मौत नहीं', 'इंजन 3 बंद, 9 सेकंड बाद पंप बंद', 'पहाड़ी: 209 ft · न्यूनतम 158 mph', 'बोइंग के सिमुलेशन: हर बार क्रैश*'].forEach((s, i) => { const p = seg(t, VO.f1 + 0.5 + i * 0.55, VO.f1 + 0.9 + i * 0.55); popIn(p, 100, 330 + i * 92, () => { text('✓', 100, 340 + i * 92, font(800, 44, SANS), GRN); text(s, 160, 340 + i * 92, font(600, 38), INK); }); });
  text('* रिपोर्टेड, विकिपीडिया के हवाले से', 100, 780, font(500, 26, MONO), GRAPH); c.restore();
}
function checkCard(t, id, q, verdict, mark, col, note, y) {
  const a0 = VO[id] + 0.2, a = seg(t, a0, a0 + 0.4); if (a <= 0) return; const out = 1 - seg(t, (id === 'f4' ? VO.c1 - 0.6 : nextStart(id) - 0.3), (id === 'f4' ? VO.c1 - 0.3 : nextStart(id))); c.save(); c.globalAlpha = a * out;
  rr(60, y, 960, 270, 26, 'rgba(246,245,240,0.95)', INK, 3); text(q, 96, y + 70, font(700, 40), INK); const p = seg(t, a0 + 0.6, a0 + 1.0); popIn(p, 130, y + 175, () => { c.beginPath(); c.arc(130, y + 175, 52, 0, Math.PI * 2); c.fillStyle = col; c.fill(); text(mark, 130, y + 196, font(800, 66, SANS), '#fff', { align: 'center' }); });
  text(verdict, 210, y + 160, font(800, 52), col); text(note, 210, y + 222, font(500, 30), INK); c.restore();
}
const nextStart = id => ({ f2: VO.f3, f3: VO.f4 })[id];
function factCards(t) {
  checkCard(t, 'f2', 'क्या यह "ग़ैरक़ानूनी" चाल थी?', 'नहीं', '✕', RED, 'मैन्युअल की प्रक्रिया के ख़िलाफ़, क़ानून के नहीं', 200);
  checkCard(t, 'f3', 'क्या सिर्फ़ नियम तोड़ने से बचा?', 'साबित नहीं', '?', '#d98a00', 'बोइंग: वजह पंप बंद; थ्रस्ट बढ़ते ही सामान्य चढ़ाई', 200);
  checkCard(t, 'f4', 'उसी शाम NY की उड़ान?', 'पुष्ट नहीं', '?', '#d98a00', 'लोकप्रिय स्रोतों में है, आधिकारिक नहीं', 200);
  checkCard(t, 'f4', 'विमान पहाड़ से टकराया?', 'ग़लत', '✕', RED, 'विमान सुरक्षित एथेंस लौटा', 500);
}
function hookText(t) {
  const a = (1 - seg(t, VO.h2 - 0.5, VO.h2)); if (a <= 0) return; c.save(); c.globalAlpha = a; const p = seg(t, 0.4, 0.9);
  popIn(p, 540, 320, () => { c.save(); c.globalAlpha *= 0.95; rr(60, 190, 960, 250, 22, 'rgba(246,245,240,0.92)', INK, 3); c.restore(); text('747', 90, 330, font(800, 150, SANS), INK, { ls: -4 }); text('इंजन फ़ेल. छतों के ऊपर.', 350, 300, font(800, 52), RED); text('418 जानें.', 350, 370, font(800, 60), INK); });
  c.restore();
}
function ctaCard(t) {
  const a = seg(t, VO.c1 - 0.3, VO.c1 + 0.3); if (a <= 0) return; c.save(); c.globalAlpha = a; c.fillStyle = PAPER; c.fillRect(0, 0, PX, PY); const u = t - VO.c1, R = 190 * (1 + 0.03 * Math.sin(u * 5));
  c.save(); c.beginPath(); c.arc(540, 760, R, 0, Math.PI * 2); c.clip(); c.drawImage(LOGO, 540 - R, 760 - R, 2 * R, 2 * R); c.restore(); c.beginPath(); c.arc(540, 760, R + 8, 0, Math.PI * 2); c.lineWidth = 4; c.strokeStyle = INK; c.stroke();
  text('ZAPZAPPER', 540, 1100, font(800, 100, SANS), INK, { align: 'center', ls: 5 }); const s = 1 + 0.04 * Math.sin(u * 6); c.save(); c.translate(540, 1240); c.scale(s, s); rr(-210, -56, 420, 112, 56, INK); text('FOLLOW', 0, 24, font(800, 58, SANS), PAPER, { align: 'center', ls: 3 }); c.restore(); c.restore();
}
const engClip = new THREE.Plane(V3(0, 0, -1), 0);
function frameAt(T) {
  drawPaper(); renderer.setRenderTarget(null); renderer.setClearColor(0xffffff, 0); renderer.clear(); c.clearRect(0, 0, PX, PY);
  const on3 = which3D(T); document.getElementById('gl').style.opacity = on3 ? clamp(seg(T, 0, 0.3)) * (1 - seg(T, VO.c1 - 0.4, VO.c1 - 0.1)) : 0;
  if (on3 && !Q.get('no3d')) { renderView('main', { x: 0, y: 0, w: PX, h: PY }, (dt, j) => { const tt = clamp(T + dt, 0, FILM); setPlane(tt); return { cam: camAt(tt, j), clip: engG.visible ? [engClip] : [] }; }, { guides: false }); setPlane(T); camAt(T); }
  if (T < VO.c1 - 0.2) { topBar(T); hookText(T); weightBar(T); hud(T); waterCard(T); miniMap(T); gaugeRing(T); verified(T); factCards(T); }
  ctaCard(T); if (T < VO.c1 - 0.1) captions(T);
}
function buildEV() {
  const ev = [{ t: 0.3, type: 'whoosh', d: 0.6, pan: 0 }, { t: VO.h2 - 0.1, type: 'iris', d: 0.6, pan: 0 }, { t: VO.e1, type: 'boom', pan: 0 }, { t: VO.e2 + 5.2, type: 'seat', pan: 0, v: 0.9 }, { t: VO.m1 + 0.4, type: 'seat', pan: 0, v: 0.8 }, { t: VO.f1 - 0.1, type: 'whoosh', d: 0.6, pan: 0 }, { t: 120.4, type: 'seat', pan: 0, v: 0.9 }];
  for (const id of ['f2', 'f3', 'f4']) ev.push({ t: VO[id] + 0.8, type: 'seat', pan: 0, v: 0.8 }); [VO.p1 + 0.6, VO.m3, VO.m6].forEach(t => ev.push({ t, type: 'tick', pan: 0.2 }));
  return ev.filter(e => e.t >= FROM && e.t < TO).sort((a, b) => a.t - b.t).map(e => ({ ...e, t: +(e.t - FROM).toFixed(4) }));
}
window.DUR = +(TO - FROM).toFixed(4); window.TEXTS = () => []; window.render = (t) => frameAt(FROM + t);
await Promise.all([[800, 20, 'Noto Deva'], [600, 20, 'Noto Deva'], [700, 20, 'Noto Deva'], [500, 20, 'Noto Deva'], [700, 20, 'Plex Sans'], [500, 20, 'Plex Mono']].map(([w, s, f]) => document.fonts.load(`${w} ${s}px "${f}"`, 'ABC abc 0123 नदी ✓✕')));
await document.fonts.ready; window.EV = buildEV(); window.render(0); window.READY = true;
