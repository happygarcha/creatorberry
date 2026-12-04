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
// ---------- Renderer (dark glowing 3D) ----------
const canvas = document.getElementById('gl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(PX, PY, false); renderer.outputColorSpace = THREE.LinearSRGBColorSpace; renderer.setClearColor(0x02030a, 1);
const scene = new THREE.Scene(); const root = new THREE.Group(); scene.add(root);
// ---------- glow materials (shaders) ----------
const NOISE = `float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}`;
const PV = `uniform float uT; uniform float uWind; uniform float uSz; uniform float uFar; uniform float uK; attribute float aSize; attribute float aAlpha; attribute vec3 aCol; varying vec3 vC; varying float vA;
void main(){ vec3 p = position; if (uWind>0.5){ float w = 22.0*sin(p.y*0.031+1.3)+9.0*sin(p.y*0.11); p.x = mod(p.x + uT*w + 280.0, 560.0) - 280.0; p.z += sin(uT*0.4+p.y*0.05)*8.0; p.y += sin(uT*0.5 + p.x*0.03)*5.0; }
  vec4 mv = modelViewMatrix*vec4(p,1.0); float d=-mv.z; gl_Position = projectionMatrix*mv; gl_PointSize = clamp(aSize*uSz/max(d,1.0), 1.0, 380.0);
  float nf = uFar>0.5 ? 1.0 : smoothstep(40.0,230.0,d)*(1.0-smoothstep(1800.0,3400.0,d)); vC = aCol; vA = aAlpha*nf*uK; }`;
const PF = `varying vec3 vC; varying float vA; void main(){ vec2 q=gl_PointCoord-0.5; float r2=dot(q,q)*4.0; if(r2>1.0) discard; float a=exp(-r2*3.4)*vA; gl_FragColor=vec4(vC,a); }`;
function pointsMat(wind, far) { return new THREE.ShaderMaterial({ vertexShader: PV, fragmentShader: PF, transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, uniforms: { uT: { value: 0 }, uWind: { value: wind }, uSz: { value: 3583 }, uFar: { value: far }, uK: { value: 1 } } }); }
function makePoints(P, C, S, A, wind = 0, far = 0) {
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(P), 3)); g.setAttribute('aCol', new THREE.BufferAttribute(new Float32Array(C), 3)); g.setAttribute('aSize', new THREE.BufferAttribute(new Float32Array(S), 1)); g.setAttribute('aAlpha', new THREE.BufferAttribute(new Float32Array(A), 1));
  const m = new THREE.Points(g, pointsMat(wind, far)); m.frustumCulled = false; root.add(m); return m;
}
const FV = `varying vec3 vN; varying vec3 vV; void main(){ vN = normalize(normalMatrix*normal); vec4 mv = modelViewMatrix*vec4(position,1.0); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }`;
const FF = `uniform vec3 uRim; uniform vec3 uBase; uniform float uPow; uniform float uAmp; uniform float uA; varying vec3 vN; varying vec3 vV; void main(){ float f = pow(1.0-abs(dot(normalize(vN),normalize(vV))), uPow); gl_FragColor = vec4(uBase + uRim*f*uAmp, mix(1.0, f, step(0.5, 1.0-uA))*max(uA,0.0) + step(0.5, uA)*0.0); }`;
function fres(rim, base, pw = 2.2, amp = 1.6, a = 1.0, add = false, depth = true) {
  return new THREE.ShaderMaterial({ vertexShader: FV, fragmentShader: `uniform vec3 uRim; uniform vec3 uBase; uniform float uPow; uniform float uAmp; uniform float uA; varying vec3 vN; varying vec3 vV; void main(){ float f = pow(1.0-abs(dot(normalize(vN),normalize(vV))), uPow); ${add ? 'gl_FragColor = vec4(uRim*uAmp, f*uA);' : 'gl_FragColor = vec4(uBase + uRim*f*uAmp, 1.0);'} }`,
    transparent: add, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending, depthWrite: !add, depthTest: depth, side: add ? THREE.FrontSide : THREE.FrontSide, uniforms: { uRim: { value: new THREE.Color(...rim) }, uBase: { value: new THREE.Color(...base) }, uPow: { value: pw }, uAmp: { value: amp }, uA: { value: a } } });
}
const PLAN = new THREE.ShaderMaterial({ vertexShader: `varying vec3 vP; varying vec3 vN; varying vec3 vV; void main(){ vP=position; vN=normalize(normalMatrix*normal); vec4 mv=modelViewMatrix*vec4(position,1.0); vV=normalize(-mv.xyz); gl_Position=projectionMatrix*mv; }`,
  fragmentShader: `uniform float uT; uniform float uA; uniform float uR; uniform float uRot; uniform float uDim; varying vec3 vP; varying vec3 vN; varying vec3 vV; ${NOISE}
  void main(){ vec3 n=normalize(vP); float L = uRot>0.5 ? vP.x/uR*1.1 : asin(n.y); float lon = uRot>0.5 ? vP.z/uR*3.0 : atan(n.z,n.x);
    float tb = vn(vec2(lon*2.6+uT*0.02, L*13.0)) - 0.5; float b = sin(L*27.0 + tb*4.2) * 0.5 + 0.5; float f = vn(vec2(lon*7.0, L*60.0+tb*8.0));
    vec3 c = mix(vec3(0.95,0.86,0.72), vec3(0.62,0.34,0.17), b); c = mix(c, vec3(0.99,0.95,0.88), smoothstep(0.55,0.9,f)*0.45*(1.0-b)); c = mix(c, vec3(0.45,0.22,0.12), smoothstep(0.7,1.0,b)*0.5);
    float dx=(lon-0.9)*cos(-0.32)/0.34, dy=(L+0.32)/0.12; float sp=smoothstep(1.0,0.45,dx*dx+dy*dy); c=mix(c,vec3(0.82,0.24,0.14),sp*0.9);
    vec3 N=normalize(vN); float dif=clamp(dot(N,normalize(vec3(-0.45,0.55,0.75))),0.0,1.0); float rim=pow(1.0-abs(dot(N,normalize(vV))),3.0);
    vec3 col = c*(0.10+1.0*dif)*uDim + vec3(1.0,0.62,0.28)*rim*0.9; gl_FragColor=vec4(col, uA); }`,
  transparent: true, uniforms: { uT: { value: 0 }, uA: { value: 1 }, uR: { value: 430 }, uRot: { value: 0 }, uDim: { value: 1 } } });
// ---------- helpers ----------
const box = (w, h, d, x, y, z) => new THREE.BoxGeometry(w, h, d).translate(x, y + h / 2, z);
function bar(a, b, r = 0.5, sg = 6) { const A = V3(...a), B = V3(...b), d = B.clone().sub(A), len = d.length(); const g = new THREE.CylinderGeometry(r, r, len, sg); g.translate(0, len / 2, 0); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V3(0, 1, 0), d.normalize())); g.translate(A.x, A.y, A.z); return g; }
function clean(g) { g = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k); if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2)); return g; }
function add(group, geos, m) { if (!geos.length) return null; const mesh = new THREE.Mesh(mergeGeometries(geos.map(clean)), m); mesh.frustumCulled = false; group.add(mesh); return mesh; }
const rng = mulberry(5);
// ---------- palette by depth (schematic) ----------
const BOUND = [0, -80, -200, -320, -440, -900, -1500, -2300];
const STOPS = [[60, [1.0, 0.82, 0.55]], [0, [1.0, 0.80, 0.50]], [-80, [1.0, 0.93, 0.80]], [-200, [0.96, 0.62, 0.30]], [-320, [0.50, 0.85, 1.0]], [-440, [1.0, 0.55, 0.18]], [-900, [1.0, 0.28, 0.10]], [-1500, [0.35, 0.72, 1.0]], [-2300, [1.0, 0.88, 0.55]], [-3100, [1.0, 0.95, 0.80]]];
function colorAt(y) { for (let i = 0; i < STOPS.length - 1; i++) { const [y0, c0] = STOPS[i], [y1, c1] = STOPS[i + 1]; if (y <= y0 && y >= y1) { const u = (y0 - y) / (y0 - y1); return c0.map((v, k) => v + (c1[k] - v) * u); } } return STOPS[STOPS.length - 1][1]; }
// ---------- the atmosphere: glowing particle volume ----------
{ const N = 30000, P = [], C = [], S = [], A = [];
  for (let i = 0; i < N; i++) { const y = 70 - rng() * 3130, x = (rng() - 0.5) * 540, z = (rng() - 0.5) * 520, col = colorAt(y); let s = 7 + rng() * 17, a = 0.07 + rng() * 0.07;
    if (y > 0) a *= Math.max(0, 1 + y / 70) * 0.3; if (y < -1500 && y > -2300) { s = 3 + rng() * 9; a = 0.30 + rng() * 0.25; } if (y < -2300) { s = 14 + rng() * 34; a = 0.06 + rng() * 0.06; }
    P.push(x, y, z); C.push(...col); S.push(s); A.push(a); }
  var cloud = makePoints(P, C, S, A, 1, 0); }
// stars + the planet's huge curved horizon (seen from above the clouds)
{ const P = [], C = [], S = [], A = []; for (let i = 0; i < 5000; i++) { const u = rng() * 2 - 1, th = rng() * Math.PI * 2, r = 40000, s = Math.sqrt(1 - u * u); P.push(r * s * Math.cos(th), Math.abs(u) * r * 0.9 + 600, r * s * Math.sin(th)); const b = 0.5 + rng() * 0.5; C.push(b, b, b * 1.05); S.push(24 + rng() * 40); A.push(0.9); }
  var stars = makePoints(P, C, S, A, 0, 1); }
const horizon = new THREE.Mesh(new THREE.SphereGeometry(60000, 96, 64), PLAN.clone()); horizon.material.uniforms.uR.value = 60000; horizon.material.uniforms.uRot.value = 1; horizon.material.uniforms.uDim.value = 0.32; horizon.position.set(0, -60000, 0); horizon.frustumCulled = false; root.add(horizon);
// layer boundaries: glowing rings that flash as the figure passes
const rings = BOUND.map((y, i) => { const col = colorAt(y - 6), g = new THREE.Group(); for (const R of [130, 280]) { const pts = []; for (let k = 0; k <= 96; k++) pts.push(V3(Math.cos(k / 96 * 6.2832) * R, 0, -12 + Math.sin(k / 96 * 6.2832) * R * 0.9)); const m = new THREE.LineBasicMaterial({ color: new THREE.Color(...col), transparent: true, blending: THREE.AdditiveBlending, depthTest: false, opacity: 0.5 }); const l = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(pts), m); l.frustumCulled = false; g.add(l); } g.position.y = y; root.add(g); return g; });
// metallic hydrogen currents + field arcs; dilute-core blobs
const MBLU = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.35, 0.75, 1.0), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.9 });
const loops = []; for (let i = 0; i < 9; i++) { const m = add(root, [new THREE.TorusGeometry(40 + (i % 3) * 18, 0.9, 6, 70).rotateX(Math.PI / 2).translate(0, -1580 - i * 78, -16)], MBLU); loops.push(m); }
const fieldArcs = add(root, [0, 1, 2, 3].map(k => { const s = k < 2 ? -1 : 1, off = 0.4 + (k % 2) * 0.5; return new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V3(s * 30, -1520, -14), V3(s * (70 + 30 * off), -1280, -14), V3(s * (96 + 10 * off), -1000, -14), V3(s * (72 + 20 * off), -760, -14)]), 24, 1.0, 5, false); }), MBLU);
const GOLD = fres([1.0, 0.8, 0.4], [0.2, 0.1, 0.03], 1.6, 1.6, 1, true);
const blobs = add(root, Array.from({ length: 36 }, () => new THREE.SphereGeometry(3 + rng() * 6, 14, 10).translate((rng() - .5) * 170, -2300 - Math.pow(rng(), 0.7) * 690, -4 - rng() * 22)), GOLD);
// ---------- the falling figure (glowing mannequin) + imagined shield ----------
const FIG = fres([0.45, 0.9, 1.0], [0.05, 0.16, 0.26], 1.6, 2.6), FIGH = fres([1.0, 0.45, 0.15], [0.12, 0.03, 0.01], 1.4, 2.0);
for (const m of [FIG, FIGH]) m.depthTest = false;
const man = new THREE.Group(); root.add(man); const manMeshes = [];
manMeshes.push(add(man, [new THREE.SphereGeometry(2.4, 18, 12).translate(0, 9.2, 0), box(5.6, 7.6, 3.2, 0, 1.2, 0), box(1.7, 7.2, 1.9, -1.3, -7, 0), box(1.7, 7.2, 1.9, 1.3, -7, 0)], FIG));
manMeshes.push(add(man, [box(1.5, 6.6, 1.7, -3.9, 1.6, 0).rotateZ(0.3), box(1.5, 6.6, 1.7, 3.9, 1.6, 0).rotateZ(-0.3)], FIG)); for (const m of manMeshes) m.renderOrder = 20;
const shield = new THREE.Mesh(new THREE.SphereGeometry(23, 40, 28), fres([0.4, 0.9, 1.0], [0, 0, 0], 2.6, 1.0, 0.9, true, false)); shield.renderOrder = 21; shield.frustumCulled = false; root.add(shield);
// entry fireball (particles that trail upward) and radiation-belt particles
let FN = 140, fireP = new Float32Array(FN * 3), fireC = new Float32Array(FN * 3), fireS = new Float32Array(FN), fireA = new Float32Array(FN).fill(0.5);
for (let i = 0; i < FN; i++) fireS[i] = 12 + (i % 7) * 4;
const fire = makePoints(fireP, fireC, fireS, fireA, 0, 0); fire.renderOrder = 15; { const g = fire.geometry.attributes; fireP = g.position.array; fireC = g.aCol.array; fireS = g.aSize.array; fireA = g.aAlpha.array; }
let BN = 120, beltP = new Float32Array(BN * 3), beltC = new Float32Array(BN * 3), beltS = new Float32Array(BN), beltA = new Float32Array(BN).fill(0.8);
for (let i = 0; i < BN; i++) { beltS[i] = 3 + (i % 5) * 1.3; const k = i % 2; beltC.set(k ? [0.6, 0.55, 1.0] : [0.4, 0.95, 1.0], i * 3); }
const belt = makePoints(beltP, beltC, beltS, beltA, 0, 0); belt.renderOrder = 14; { const g = belt.geometry.attributes; beltP = g.position.array; }
// the Galileo probe
const probe = new THREE.Group(); root.add(probe); probe.position.set(-58, -640, -8);
const PRB = fres([0.7, 1.0, 0.9], [0.03, 0.07, 0.06], 1.6, 1.5); PRB.depthTest = false;
add(probe, [new THREE.ConeGeometry(4.5, 7, 16).translate(0, -3.5, 0).rotateX(Math.PI), new THREE.CylinderGeometry(4.5, 3, 4, 16).translate(0, 2, 0), new THREE.SphereGeometry(16, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2).translate(0, 36, 0), ...[-1, 1].flatMap(s => [bar([s * 3, 4, 0], [s * 14, 36, 0], 0.25, 4), bar([0, 4, s * 3], [0, 36, s * 14], 0.25, 4)])], PRB).renderOrder = 18;
// Jupiter (opening shot)
const jup = new THREE.Mesh(new THREE.SphereGeometry(430, 96, 64), PLAN.clone()); jup.position.set(0, 1150, -420); jup.frustumCulled = false; root.add(jup);
const jupGlow = new THREE.Mesh(new THREE.SphereGeometry(470, 64, 40), fres([1.0, 0.6, 0.25], [0, 0, 0], 3.2, 1.0, 0.8, true, true)); jupGlow.position.copy(jup.position); jupGlow.frustumCulled = false; jupGlow.material.side = THREE.BackSide; root.add(jupGlow);
// ---------- the closing cutaway: concentric glowing shells, half planet, with the fall path ----------
const cutG = new THREE.Group(); cutG.position.set(0, -9000, 0); root.add(cutG); const CUTR = 800;
const SHELL = [[1.0, [1.0, 0.82, 0.55]], [0.985, [0.96, 0.62, 0.30]], [0.95, [1.0, 0.55, 0.18]], [0.80, [1.0, 0.28, 0.10]], [0.62, [0.30, 0.65, 1.0]], [0.26, [1.0, 0.85, 0.5]]];
SHELL.forEach(([f, col]) => { const R = CUTR * f, m = new THREE.Mesh(new THREE.SphereGeometry(R, 64, 40, Math.PI, Math.PI), new THREE.MeshBasicMaterial({ color: new THREE.Color(col[0] * 0.55, col[1] * 0.55, col[2] * 0.55), side: THREE.BackSide })); m.frustumCulled = false; cutG.add(m);
  const pts = []; for (let k = 0; k <= 128; k++) pts.push(V3(Math.cos(k / 128 * 6.2832) * R, Math.sin(k / 128 * 6.2832) * R, 0.5)); const l = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: new THREE.Color(...col), transparent: true, blending: THREE.AdditiveBlending, opacity: 0.95 })); l.frustumCulled = false; cutG.add(l); });
const cutGlow = new THREE.Mesh(new THREE.SphereGeometry(CUTR * 1.04, 64, 40), fres([1.0, 0.6, 0.25], [0, 0, 0], 3.0, 1.0, 0.8, true, true)); cutGlow.material.side = THREE.BackSide; cutG.add(cutGlow);
const pathL = new THREE.Line(new THREE.BufferGeometry().setFromPoints([V3(0, CUTR + 260, 1), V3(0, 0, 1)]), new THREE.LineBasicMaterial({ color: 0x66f0ff, transparent: true, blending: THREE.AdditiveBlending, depthTest: false })); pathL.renderOrder = 30; pathL.frustumCulled = false; cutG.add(pathL);
const cutDot = makePoints([0, 0, 2], [0.6, 1, 1], [70], [1], 0, 1); cutG.add(cutDot); root.remove(cutDot); cutDot.renderOrder = 31;
cutG.visible = false;
// ---------- state over the story ----------
const FALL = track([[0, [1150]], [VO.j3, [440]], [VO.j4, [400]], [VO.j5, [330]], [VO.j5 + 5, [40]], [VO.j6, [-10]], [VO.j7, [-110]], [VO.j8, [-270]], [VO.j9, [-470]], [VO.j9 + 9, [-660]], [VO.j10, [-900]], [VO.j11, [-1250]], [VO.j12, [-1500]], [VO.j13, [-1950]], [VO.j14, [-2400]], [VO.j15, [-2880]], [VO.j16, [-2950]], [FILM, [-2950]]]);
const figY = t => FALL(t)[0];
const CROSS = BOUND.map(b => { for (let t = 0; t < FILM; t += 0.05) if (figY(t) <= b) return t; return 1e9; });
const CUTMODE = t => t >= VO.j16 + 0.35;
function setScene(t) {
  const y = figY(t), cm = CUTMODE(t); const fall = !cm;
  for (const o of [cloud, stars, horizon, jup, jupGlow, ...rings, fieldArcs, probe, man, shield, fire, belt].filter(Boolean)) o.visible = fall; loops.forEach(l => l.visible = fall && t >= VO.j12 - 0.5);
  blobs.visible = fall;
  cutG.visible = cm; if (!fall) { cutDot.visible = true; return; }
  cloud.material.uniforms.uT.value = t; horizon.material.uniforms.uT.value = t; jup.material.uniforms.uT.value = t;
  const jf = 1 - seg(t, VO.j3 - 0.5, VO.j3 + 1.6); jup.material.uniforms.uA.value = jf; jup.visible = jf > 0.01; jupGlow.visible = jf > 0.01; jupGlow.material.uniforms.uA.value = 0.8 * jf;
  stars.material.uniforms.uK.value = 1 - seg(t, VO.j6 + 1.0, VO.j6 + 3.0); stars.visible = stars.material.uniforms.uK.value > 0.01;
  const hf = seg(t, VO.j3 - 0.5, VO.j3 + 1.0) * (1 - seg(t, VO.j6 + 2, VO.j6 + 4)); horizon.material.uniforms.uA.value = hf; horizon.visible = hf > 0.01;
  man.position.set(0, y, -12); man.rotation.z = Math.sin(t * 0.8) * 0.45; man.rotation.y = t * 0.6; man.visible = t >= VO.j2 - 0.5;
  const hot = t >= VO.j5 + 2.5 && t < VO.j6 + 3; for (const m of manMeshes) m.material = hot ? FIGH : FIG;
  shield.position.set(0, y + 2, -12); const sh = seg(t, VO.j6 + 1.0, VO.j6 + 2.0) * (1 - seg(t, VO.j16, VO.j16 + 0.4)); shield.visible = sh > 0; shield.material.uniforms.uA.value = 0.9 * sh * (0.85 + 0.15 * Math.sin(t * 5));
  const fk = seg(t, VO.j4 + 3, VO.j5 + 2) * (1 - seg(t, VO.j6 + 2, VO.j7)); fire.visible = fk > 0.01; fire.material.uniforms.uK.value = fk;
  if (fire.visible) for (let i = 0; i < FN; i++) { const u = (i / FN + t * 1.7) % 1, r1 = Math.sin(i * 12.9898) * 0.5 + 0.5, r2 = Math.sin(i * 78.233) * 0.5 + 0.5; fireP[i * 3] = (r1 - 0.5) * (8 + u * 40); fireP[i * 3 + 1] = y + 2 + u * 70; fireP[i * 3 + 2] = -12 + (r2 - 0.5) * 16; const c = u < 0.25 ? [1, 0.95, 0.8] : u < 0.6 ? [1, 0.6, 0.2] : [0.9, 0.2, 0.08]; fireC.set(c, i * 3); fireA[i] = 0.24 * (1 - u); fireS[i] = 6 + 16 * (1 - u) * (0.6 + r1); }
  fire.geometry.attributes.position.needsUpdate = fire.geometry.attributes.aCol.needsUpdate = fire.geometry.attributes.aAlpha.needsUpdate = fire.geometry.attributes.aSize.needsUpdate = true;
  const bo = t >= VO.j3 && t < VO.j4 + 1; belt.visible = bo; if (bo) { for (let i = 0; i < BN; i++) { const a = i * 0.61 + t * (0.8 + (i % 3) * 0.25), R = 60 + (i % 6) * 24; beltP[i * 3] = Math.cos(a) * R; beltP[i * 3 + 1] = y + 20 + Math.sin(a * 2 + i) * 18; beltP[i * 3 + 2] = -12 + Math.sin(a) * R * 0.5; } belt.geometry.attributes.position.needsUpdate = true; }
  probe.visible = t >= VO.j9 - 0.5 && t < VO.j10; probe.rotation.y = t * 0.4;
  loops.forEach((l, i) => { l.rotation.y = t * (0.5 + i * 0.12); }); fieldArcs.visible = t >= VO.j13 - 0.8;
  rings.forEach((g, i) => { const d = t - CROSS[i], fl = d > 0 && d < 1.4 ? 1 - d / 1.4 : 0; g.children.forEach(l => l.material.opacity = 0.35 + 0.65 * fl); });
  renderer.setClearColor(new THREE.Color(...colorAt(y).map(v => v * 0.045 + 0.004)), 1);
  root.updateMatrixWorld(true);
}
// ---------- camera ----------
const mainCam = new THREE.PerspectiveCamera(30, PX / PY, 1, 300000); const tgtV = new THREE.Vector3();
function camFrom(arr, cam = mainCam) {
  const [az, el, ld, lx, ly, lz, oy] = arr; const dist = Math.exp(ld); tgtV.set(lx, ly, lz); const a = az * Math.PI / 180, e = el * Math.PI / 180;
  cam.position.set(tgtV.x + Math.sin(a) * Math.cos(e) * dist, tgtV.y + Math.sin(e) * dist, tgtV.z + Math.cos(a) * Math.cos(e) * dist); cam.up.set(0, 1, 0); cam.lookAt(tgtV);
  cam.near = clamp(dist * 0.02, 0.5, 90); cam.far = 300000; cam.setViewOffset(PX, PY, 0, oy, PX, PY); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); return cam;
}
const lp = (a, b, u) => a + (b - a) * clamp(u);
function camAt(t) {
  const y = figY(t), u = (a, b) => eio(seg(t, a, b)); let az, el, d, ty = y, tx = 0, tz = 0, oy = 150;
  if (CUTMODE(t)) { const k = u(VO.j16 + 0.35, FILM - 3); return camFrom([lp(-12, 14, k), lp(6, 2, k), L_(lp(7800, 6800, k)), 0, -9000 + 40, 0, 120]); }
  if (t < VO.j3) { az = lp(8, -6, u(0, VO.j3)); el = 6; d = lp(3400, 700, u(VO.j2, VO.j3)); ty = lp(1150, 440, u(VO.j2, VO.j3 + 0.5)); tz = lp(-420, 0, u(VO.j2, VO.j3)); }
  else { az = 14 + 8 * Math.sin(t * 0.25); el = 3.5; d = 380 + 30 * Math.sin(t * 0.17); ty = y - 6; }
  return camFrom([az, el, L_(d), tx, ty, tz, oy]);
}
const proj3 = (v) => { const p = v.clone().project(mainCam); return [(p.x + 1) / 2 * PX, (1 - p.y) / 2 * PY, p.z]; };
// ---------- 2D layer: paper, captions, HUD, explainer, fact-check ----------
const font = (w, px, fam = HIN) => `${w} ${px}px ${fam}`;
function tw(txt, f, ls = 0) { c.save(); c.font = f; if (ls) c.letterSpacing = ls + 'px'; const w = c.measureText(txt).width; c.restore(); return w; }
function text(txt, x, y, f, fill, { align = 'left', stroke = null, lw = 8, ls = 0, alpha = 1 } = {}) { c.save(); c.font = f; c.textAlign = align; c.textBaseline = 'alphabetic'; if (ls) c.letterSpacing = ls + 'px'; c.globalAlpha *= alpha; if (stroke) { c.lineJoin = 'round'; c.lineWidth = lw; c.strokeStyle = stroke; c.strokeText(txt, x, y); } c.fillStyle = fill; c.fillText(txt, x, y); c.restore(); }
function rr(x, y, w, h, r, fill, stroke = null, lw = 2) { c.beginPath(); c.roundRect(x, y, w, h, r); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.lineWidth = lw; c.strokeStyle = stroke; c.stroke(); } }
function popIn(p, cx, cy, fn) { if (p <= 0) return; const s = back(clamp(p), 1.8); c.save(); c.translate(cx, cy); c.scale(s, s); c.translate(-cx, -cy); c.globalAlpha *= clamp(p * 3); fn(); c.restore(); }
function drawPaper() { bgc.fillStyle = '#02030a'; bgc.fillRect(0, 0, PX, PY); return; bgc.fillStyle = PAPER; bgc.fillRect(0, 0, PX, PY); bgc.strokeStyle = 'rgba(20,20,20,0.04)'; bgc.lineWidth = 1; for (let x = 0; x <= PX; x += 40) { bgc.beginPath(); bgc.moveTo(x + .5, 0); bgc.lineTo(x + .5, PY); bgc.stroke(); } for (let y = 0; y <= PY; y += 40) { bgc.beginPath(); bgc.moveTo(0, y + .5); bgc.lineTo(PX, y + .5); bgc.stroke(); } }
const CHUNKS = {};
for (const id of Object.keys(WORDS)) { const ws = WORDS[id], out = []; let cur = []; for (const w of ws) { cur.push(w); const len = cur.map(x => x[0]).join(' ').length; if (len >= 15 || /[,।?!:]$/.test(w[0])) { out.push(cur); cur = []; } } if (cur.length) out.push(cur); CHUNKS[id] = out.map((ch, i) => ({ words: ch, t0: ch[0][1], t1: i + 1 < out.length ? out[i + 1][0][1] : ch[ch.length - 1][2] + 0.45 })); }
function captions(t) {
  let ch = null; for (const id of Object.keys(CHUNKS)) for (const k of CHUNKS[id]) if (t >= k.t0 - 0.02 && t < k.t1) ch = k; if (!ch) return;
  const size = 80, f = font(800, size), sp = tw(' ', f), ws = ch.words.map(w => ({ w, wd: tw(w[0], f) })), total = ws.reduce((a, b) => a + b.wd, 0) + sp * (ws.length - 1);
  const lines = total > 900 ? [ws.slice(0, Math.ceil(ws.length / 2)), ws.slice(Math.ceil(ws.length / 2))] : [ws], pop = back(clamp((t - ch.t0) / 0.18), 2);
  c.save(); c.translate(PX / 2, 1500); c.scale(0.92 + 0.08 * pop, 0.92 + 0.08 * pop); c.translate(-PX / 2, -1500);
  lines.forEach((ln, li) => { const lw = ln.reduce((a, b) => a + b.wd, 0) + sp * (ln.length - 1); let x = PX / 2 - lw / 2; const y = 1500 + li * 100;
    for (const { w, wd } of ln) { const cur = t >= w[1] && t < w[2] + 0.02; if (cur) rr(x - 8, y - size * 0.82, wd + 16, size * 1.06, 12, YE); text(w[0], x + wd / 2, y, f, cur ? '#0a0f1a' : '#ffffff', { align: 'center', stroke: cur ? null : 'rgba(2,4,12,0.92)', lw: 14 }); x += wd + sp; } });
  c.restore();
}
function topBar(t) { c.save(); c.beginPath(); c.arc(96, 112, 36, 0, Math.PI * 2); c.clip(); c.drawImage(LOGO, 60, 76, 72, 72); c.restore(); c.beginPath(); c.arc(96, 112, 38, 0, Math.PI * 2); c.lineWidth = 3; c.strokeStyle = '#59c8ff'; c.stroke(); text('ZAPZAPPER', 150, 124, font(700, 32, SANS), '#eaf6ff', { ls: 3 }); text('JUPITER · वन-वे ट्रिप', 1010, 122, font(500, 24, MONO), '#8fb4cc', { align: 'right', ls: 1 }); }


// ---------- layer table (schematic depth; numbers only where measured or modelled, and said so) ----------
const PL = 'rgba(4,8,20,0.80)', EDGE = 'rgba(89,200,255,0.85)', TX = '#eaf6ff', DIM = '#8fb4cc', CY = '#59c8ff', OR = '#ffa05c';
const LINFO = [
  { y0: 1e9, y1: 0, n: 'स्पेस → एटमॉस्फियर', p: '', t: '', note: '' },
  { y0: 0, y1: -80, n: 'अपर हेज़ लेयर', p: '0.1 बार', t: '−161 °C', note: '' },
  { y0: -80, y1: -200, n: 'अमोनिया आइस क्लाउड्स', p: '1 बार (क्लाउड टॉप)', t: '−108 °C', note: 'विंड 539 km/h तक' },
  { y0: -200, y1: -320, n: 'अमोनियम हाइड्रोसल्फ़ाइड क्लाउड्स', p: '', t: '', note: '' },
  { y0: -320, y1: -440, n: 'वॉटर क्लाउड्स', p: '', t: '', note: 'तीनों लेयर ≈ 71 km' },
  { y0: -440, y1: -900, n: 'डीप एटमॉस्फियर', p: '≈ 22 बार (गैलीलियो)', t: '≈ 150 °C', note: 'यहीं गैलीलियो का सिग्नल बंद' },
  { y0: -900, y1: -1500, n: 'डेंस लिक्विड हाइड्रोजन', p: '', t: '', note: 'कोई साफ़ सरफेस नहीं' },
  { y0: -1500, y1: -2300, n: 'लिक्विड मेटैलिक हाइड्रोजन', p: '', t: '', note: 'बिजली की करंट → मैग्नेटिक फ़ील्ड' },
  { y0: -2300, y1: -3001, n: 'धुंधला कोर', p: '≈ 4 से 4.5 करोड़ बार (एस्टिमेट)', t: '≈ 20 से 30 हज़ार K (एस्टिमेट)', note: 'सॉलिड नहीं, घुला हुआ' }];
const layerAt = y => LINFO.find(L => y <= L.y0 && y > L.y1) || LINFO[LINFO.length - 1];
function hud(t) {
  const a = seg(t, VO.j6 - 0.2, VO.j6 + 0.4) * (1 - seg(t, VO.j16 - 0.3, VO.j16 + 0.2)); if (a <= 0 || t < VO.j6) return; const L = layerAt(figY(t)); c.save(); c.globalAlpha = a;
  rr(50, 180, 700, 250, 20, PL, EDGE, 3); text(L.n, 80, 252, font(800, 48), TX);
  if (L.p) text('प्रेशर', 80, 316, font(500, 26, MONO), DIM, { ls: 1 }), text(L.p, 190, 318, font(700, 34), CY);
  if (L.t) text('टेम्परेचर', 80, 366, font(500, 26, MONO), DIM, { ls: 1 }), text(L.t, 190, 368, font(700, 34), L.t.includes('एस्टिमेट') ? OR : TX);
  if (L.note) text(L.note, 80, 412, font(600, 28), DIM); c.restore();
}
function gauge(t) {
  const a = seg(t, VO.j6 - 0.2, VO.j6 + 0.4) * (1 - seg(t, VO.j16 - 0.3, VO.j16 + 0.2)); if (a <= 0) return; c.save(); c.globalAlpha = a;
  const X = 990, Y0 = 250, Y1 = 1250, f = y => Y0 + (Y1 - Y0) * (0 - y) / 3000;
  BOUND.forEach((b, i) => { const y1 = i + 1 < BOUND.length ? BOUND[i + 1] : -3000, col = colorAt(b - 6).map(v => Math.round(v * 255)); c.fillStyle = `rgba(${col[0]},${col[1]},${col[2]},0.55)`; c.fillRect(X - 12, f(b), 24, f(y1) - f(b)); c.strokeStyle = 'rgba(255,255,255,0.35)'; c.lineWidth = 1.5; c.strokeRect(X - 12, f(b), 24, f(y1) - f(b)); });
  const y = clamp(figY(t), -3000, 0); c.fillStyle = '#ffffff'; c.shadowColor = '#59c8ff'; c.shadowBlur = 16; c.beginPath(); c.arc(X, f(y), 12, 0, Math.PI * 2); c.fill(); c.shadowBlur = 0;
  text('स्केल: सिर्फ़ स्कीमैटिक', X + 14, Y1 + 40, font(500, 22), DIM, { align: 'right' }); c.restore();
}
function shieldLabel(t) {
  const a = seg(t, VO.j6 + 1.5, VO.j6 + 2.5) * (1 - seg(t, VO.j16 - 0.3, VO.j16 + 0.2)); if (a <= 0) return; const p = proj3(V3(0, figY(t), -12)); c.save(); c.globalAlpha = a;
  c.strokeStyle = CY; c.lineWidth = 2; c.beginPath(); c.moveTo(p[0] + 70, p[1] - 70); c.lineTo(p[0] + 120, p[1] - 120); c.lineTo(p[0] + 330, p[1] - 120); c.stroke();
  text('इमैजिन्ड शील्ड', p[0] + 130, p[1] - 130, font(700, 30), CY, { stroke: 'rgba(2,4,12,0.9)', lw: 8 }); c.restore();
}
function title(t) {
  const a = seg(t, 0.5, 1.0) * (1 - seg(t, VO.j2 - 0.4, VO.j2)); if (a <= 0) return; c.save(); c.globalAlpha = a; rr(60, 190, 960, 240, 22, PL, EDGE, 3); text('जुपिटर में', 100, 330, font(800, 110), TX); text('गिरे तो?', 100, 410, font(800, 80), OR); c.restore();
}
function noteBar(t) {
  const items = [[VO.j3, VO.j4, 'रेडिएशन: यूरोपा पर भी कुछ घंटों में जानलेवा (ESA)'], [VO.j4, VO.j5, 'स्पीड ≈ 59.5 km/s (एस्केप वेलोसिटी)'], [VO.j5, VO.j6 + 1, 'गैलीलियो: 228 g · ≈ 16,000 °C शॉक वेव']];
  for (const [a, b, s] of items) { const k = seg(t, a, a + 0.4) * (1 - seg(t, b - 0.3, b)); if (k > 0) { c.save(); c.globalAlpha = k; rr(50, 190, 980, 100, 18, PL, OR, 3); text(s, 80, 256, font(700, 40), TX); c.restore(); } }
}
function pullback(t) {
  const a = seg(t, VO.j16 + 0.8, VO.j16 + 1.6); if (a <= 0) return; c.save(); c.globalAlpha = a;
  const labs = [['हेज़ + क्लाउड्स', 0.975], ['डीप एटमॉस्फियर', 0.875], ['लिक्विड हाइड्रोजन', 0.71], ['मेटैलिक हाइड्रोजन', 0.44], ['धुंधला कोर', 0.13]];
  labs.forEach(([n, f], i) => { const p = proj3(V3(0, -9000 + CUTR * f, 1)); popIn(seg(t, VO.j16 + 1.2 + i * 0.4, VO.j16 + 1.7 + i * 0.4), p[0] + 40, p[1], () => { c.strokeStyle = '#ffffff'; c.lineWidth = 2; c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(p[0] + 60, p[1]); c.stroke(); text(n, p[0] + 70, p[1] + 11, font(700, 34), '#ffffff', { stroke: 'rgba(2,4,12,0.9)', lw: 9 }); }); });
  text('स्कीमैटिक स्केल · असली थिकनेस अलग', 540, 1340, font(500, 26), DIM, { align: 'center' }); c.restore();
}
function heart(x, y, s) { c.beginPath(); c.moveTo(x, y + s * 0.9); c.bezierCurveTo(x - s * 1.6, y - s * 0.2, x - s * 0.8, y - s * 1.3, x, y - s * 0.4); c.bezierCurveTo(x + s * 0.8, y - s * 1.3, x + s * 1.6, y - s * 0.2, x, y + s * 0.9); c.closePath(); }
function bell(x, y, s, rot) { c.save(); c.translate(x, y - s); c.rotate(rot); c.translate(0, s); c.beginPath(); c.moveTo(-s, s * 0.7); c.bezierCurveTo(-s, s * 0.7, -s * 0.8, 0, -s * 0.8, -s * 0.4); c.bezierCurveTo(-s * 0.8, -s * 1.1, s * 0.8, -s * 1.1, s * 0.8, -s * 0.4); c.bezierCurveTo(s * 0.8, 0, s, s * 0.7, s, s * 0.7); c.closePath(); c.fill(); c.beginPath(); c.arc(0, s * 0.95, s * 0.25, 0, Math.PI * 2); c.fill(); c.restore(); }
function ctaBtn(p, cx, cy, w, fill, label, icon) { popIn(p, cx, cy, () => { rr(cx - w / 2, cy - 54, w, 108, 54, fill); c.fillStyle = '#ffffff'; icon(cx - w / 2 + 62, cy); text(label, cx + 30, cy + 20, font(800, 56, SANS), '#ffffff', { align: 'center', ls: 3 }); }); }
function ctaCard(t) {
  const a = seg(t, VO.c1 - 0.3, VO.c1 + 0.3); if (a <= 0) return; c.save(); c.globalAlpha = a; c.fillStyle = '#02030a'; c.fillRect(0, 0, PX, PY); const u = t - VO.c1, R = 150 * (1 + 0.03 * Math.sin(u * 5));
  c.save(); c.shadowColor = '#59c8ff'; c.shadowBlur = 40; c.beginPath(); c.arc(540, 500, R, 0, Math.PI * 2); c.clip(); c.drawImage(LOGO, 540 - R, 500 - R, 2 * R, 2 * R); c.restore(); c.beginPath(); c.arc(540, 500, R + 8, 0, Math.PI * 2); c.lineWidth = 4; c.strokeStyle = CY; c.stroke();
  text('ZAPZAPPER', 540, 770, font(800, 86, SANS), TX, { align: 'center', ls: 5 });
  const tL = W('c1', 5) - 0.05, tS = W('c1', 6) - 0.05, tB = W('c1', 8) - 0.05, pulse = k => 1 + 0.035 * Math.sin((t - k) * 7);
  ctaBtn(seg(t, tL, tL + 0.35), 540, 930, 560, '#e0245e', 'LIKE', (x, y) => { const s = 24 * pulse(tL); heart(x, y, s); c.fill(); });
  ctaBtn(seg(t, tS, tS + 0.35), 540, 1070, 560, '#1f7aff', 'SHARE', (x, y) => { c.lineWidth = 9; c.strokeStyle = '#ffffff'; c.lineCap = 'round'; c.lineJoin = 'round'; const k = 6 * Math.sin((t - tS) * 8); c.beginPath(); c.moveTo(x - 22 + k, y); c.lineTo(x + 22 + k, y); c.moveTo(x + 4 + k, y - 18); c.lineTo(x + 24 + k, y); c.lineTo(x + 4 + k, y + 18); c.stroke(); });
  ctaBtn(seg(t, tB, tB + 0.35), 540, 1210, 700, '#e02020', 'SUBSCRIBE', (x, y) => bell(x, y, 22, Math.sin((t - tB) * 12) * 0.35 * Math.exp(-(t - tB) * 0.6)));
  c.restore();
}
function flash(t) { let k = 0; for (const ct of CROSS) { const d = t - ct; if (d > 0 && d < 0.5) k = Math.max(k, (1 - d / 0.5) * 0.28); } const f = Math.abs(t - (VO.j16 + 0.35)); if (f < 0.35) k = Math.max(k, 1 - f / 0.35); if (k > 0) { c.save(); c.globalAlpha = k; c.fillStyle = f < 0.35 ? '#000' : '#ffffff'; c.fillRect(0, 0, PX, PY); c.restore(); } }
const glC = document.getElementById('gl');
function frameAt(T) {
  drawPaper(); c.clearRect(0, 0, PX, PY); const on3 = T < VO.c1 - 0.2; glC.style.opacity = on3 ? 1 : 0;
  if (on3) { setScene(T); camAt(T); renderer.render(scene, mainCam);
    c.save(); c.globalCompositeOperation = 'lighter'; c.filter = 'blur(18px)'; c.globalAlpha = 0.45; c.drawImage(glC, 0, 0); c.filter = 'blur(5px)'; c.globalAlpha = 0.22; c.drawImage(glC, 0, 0); c.restore();
    topBar(T); title(T); noteBar(T); hud(T); gauge(T); shieldLabel(T); pullback(T); flash(T); }
  ctaCard(T); if (T < VO.c1 - 0.1) captions(T);
}
function buildEV() {
  const ev = [{ t: 0.3, type: 'whoosh', d: 0.6, pan: 0 }, { t: VO.j5 + 2, type: 'boom', pan: 0 }, { t: VO.j6 + 1.6, type: 'seat', pan: 0, v: 0.8 }, { t: VO.j9 + 8, type: 'seat', pan: 0, v: 0.9 }, { t: VO.j12, type: 'whoosh', d: 0.8, pan: 0 }, { t: VO.j14, type: 'seat', pan: 0, v: 0.8 }, { t: VO.j16 + 0.2, type: 'whoosh', d: 1.2, pan: 0 }];
  for (const id of ['j7', 'j8', 'j9', 'j10', 'j11', 'j12', 'j14']) ev.push({ t: VO[id], type: 'tick', pan: 0.2 });
  return ev.filter(e => e.t >= FROM && e.t < TO).sort((a, b) => a.t - b.t).map(e => ({ ...e, t: +(e.t - FROM).toFixed(4) }));
}
window.DUR = +(TO - FROM).toFixed(4); window.TEXTS = () => []; window.render = (t) => frameAt(FROM + t);
await Promise.all([[800, 20, 'Noto Deva'], [600, 20, 'Noto Deva'], [700, 20, 'Noto Deva'], [500, 20, 'Noto Deva'], [700, 20, 'Plex Sans'], [500, 20, 'Plex Mono']].map(([w, s, f]) => document.fonts.load(`${w} ${s}px "${f}"`, 'ABC abc 0123 नदी ✓✕')));
await document.fonts.ready; window.EV = buildEV(); window.render(0); window.READY = true;
