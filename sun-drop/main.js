// Falling into the Sun: a layer-by-layer glowing 3D Short (English, 9:16). Page contract: window.render(t), DUR, EV, READY.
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
void main(){ vec3 p = position; if (uWind>0.5){ float cz = (p.y < -1000.0 && p.y > -2400.0) ? 0.12 : 1.0; float w = cz*(22.0*sin(p.y*0.031+1.3)+9.0*sin(p.y*0.11)); p.x = mod(p.x + uT*w + 280.0, 560.0) - 280.0; p.z += sin(uT*0.4+p.y*0.05)*8.0*cz; p.y += (p.y < -60.0 && p.y > -1000.0) ? 26.0*sin(uT*0.6+p.x*0.02+p.z*0.025) : sin(uT*0.5 + p.x*0.03)*5.0*cz; }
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

const SUNM = new THREE.ShaderMaterial({ vertexShader: `varying vec3 vP; varying vec3 vN; varying vec3 vV; void main(){ vP=position; vN=normalize(normalMatrix*normal); vec4 mv=modelViewMatrix*vec4(position,1.0); vV=normalize(-mv.xyz); gl_Position=projectionMatrix*mv; }`,
  fragmentShader: `uniform float uT; uniform float uA; uniform float uR; uniform float uRot; uniform float uDim; varying vec3 vP; varying vec3 vN; varying vec3 vV; ${NOISE}
  void main(){ vec3 n=normalize(vP); vec2 g = uRot>0.5 ? vP.xz/uR*60.0 : vec2(atan(n.z,n.x)*3.0, asin(n.y)*3.0);
    float gr = vn(g*8.0+uT*0.12)*0.55 + vn(g*21.0-uT*0.17)*0.45; float big = vn(g*1.6+3.0);
    float spot = smoothstep(0.17,0.09, vn(g*2.2+7.0)); float spot2 = smoothstep(0.15,0.08, vn(g*3.1+19.0));
    vec3 c = mix(vec3(1.0,0.42,0.07), vec3(1.0,0.93,0.58), smoothstep(0.25,0.8,gr)); c = mix(c, vec3(1.0,0.62,0.18), smoothstep(0.55,0.8,big)*0.35);
    c *= 1.0 - 0.8*max(spot,spot2);
    float mu = clamp(dot(normalize(vN),normalize(vV)),0.0,1.0); c *= 0.30 + 0.70*pow(mu,0.55);
    gl_FragColor=vec4(c*uDim*1.25, uA); }`,
  transparent: true, uniforms: { uT: { value: 0 }, uA: { value: 1 }, uR: { value: 430 }, uRot: { value: 0 }, uDim: { value: 1 } } });
// ---------- helpers ----------
const box = (w, h, d, x, y, z) => new THREE.BoxGeometry(w, h, d).translate(x, y + h / 2, z);
function bar(a, b, r = 0.5, sg = 6) { const A = V3(...a), B = V3(...b), d = B.clone().sub(A), len = d.length(); const g = new THREE.CylinderGeometry(r, r, len, sg); g.translate(0, len / 2, 0); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V3(0, 1, 0), d.normalize())); g.translate(A.x, A.y, A.z); return g; }
function clean(g) { g = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k); if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2)); return g; }
function add(group, geos, m) { if (!geos.length) return null; const mesh = new THREE.Mesh(mergeGeometries(geos.map(clean)), m); mesh.frustumCulled = false; group.add(mesh); return mesh; }
const rng = mulberry(5);
const hh = (a, b) => { const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return x - Math.floor(x); };
// ---------- palette by depth (schematic layer column) ----------
// corona 400..60 | chromosphere 60..0 | photosphere 0..-60 | convection zone -60..-1000 | radiative zone -1000..-2400 | core below
const BOUND = [400, 60, 0, -60, -1000, -2400];
const STOPS = [[420, [0.55, 0.75, 1.0]], [400, [0.55, 0.75, 1.0]], [60, [0.78, 0.9, 1.0]], [59, [1.0, 0.33, 0.45]], [1, [1.0, 0.42, 0.4]], [0, [1.0, 0.97, 0.75]], [-60, [1.0, 0.95, 0.7]], [-61, [1.0, 0.5, 0.12]], [-999, [1.0, 0.55, 0.15]], [-1000, [1.0, 0.82, 0.35]], [-2399, [1.0, 0.85, 0.4]], [-2400, [1.0, 0.9, 0.6]], [-3100, [1.0, 0.95, 0.75]]];
function colorAt(y) { if (y >= STOPS[0][0]) return STOPS[0][1]; for (let i = 0; i < STOPS.length - 1; i++) { const [y0, c0] = STOPS[i], [y1, c1] = STOPS[i + 1]; if (y <= y0 && y >= y1) { const u = (y0 - y) / (y0 - y1); return c0.map((v, k) => v + (c1[k] - v) * u); } } return STOPS[STOPS.length - 1][1]; }
// ---------- the solar interior: glowing particle volume, density and size per layer ----------
{ const LAY = [[400, 60, 0.13, [9, 24], [0.03, 0.07]], [60, 0, 0.08, [3, 7], [0.14, 0.28]], [0, -60, 0.10, [2, 5], [0.2, 0.36]], [-60, -1000, 0.30, [7, 24], [0.06, 0.13]], [-1000, -2400, 0.22, [3, 12], [0.20, 0.40]], [-2400, -3100, 0.17, [10, 30], [0.07, 0.13]]];
  const NT = 34000, P = [], C = [], S = [], A = [];
  for (const [y0, y1, fr, sz, al] of LAY) for (let i = 0, n = Math.round(NT * fr); i < n; i++) { const y = y0 + (y1 - y0) * rng(), x = (rng() - 0.5) * 540, z = (rng() - 0.5) * 520, col = colorAt(y); P.push(x, y, z); C.push(...col); S.push(sz[0] + rng() * (sz[1] - sz[0])); A.push(al[0] + rng() * (al[1] - al[0])); }
  var cloud = makePoints(P, C, S, A, 1, 0); }
// stars
{ const P = [], C = [], S = [], A = []; for (let i = 0; i < 5000; i++) { const u = rng() * 2 - 1, th = rng() * Math.PI * 2, r = 40000, s = Math.sqrt(1 - u * u); P.push(r * s * Math.cos(th), Math.abs(u) * r * 0.9 + 600, r * s * Math.sin(th)); const b = 0.5 + rng() * 0.5; C.push(b, b, b * 1.05); S.push(24 + rng() * 40); A.push(0.9); }
  var stars = makePoints(P, C, S, A, 0, 1); }
// the Sun's surface seen from above the corona (a huge bowl)
const horizon = new THREE.Mesh(new THREE.SphereGeometry(60000, 96, 64), SUNM.clone()); horizon.material.uniforms.uR.value = 60000; horizon.material.uniforms.uRot.value = 1; horizon.material.uniforms.uDim.value = 0.75; horizon.position.set(0, -60000, 0); horizon.frustumCulled = false; root.add(horizon);
// layer boundaries: glowing rings that flash as the figure passes
const rings = BOUND.map((y, i) => { const col = colorAt(y - 6), g = new THREE.Group(); for (const R of [130, 280]) { const pts = []; for (let k = 0; k <= 96; k++) pts.push(V3(Math.cos(k / 96 * 6.2832) * R, 0, -12 + Math.sin(k / 96 * 6.2832) * R * 0.9)); const m = new THREE.LineBasicMaterial({ color: new THREE.Color(...col), transparent: true, blending: THREE.AdditiveBlending, depthTest: false, opacity: 0.5 }); const l = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(pts), m); l.frustumCulled = false; g.add(l); } g.position.y = y; root.add(g); return g; });
// photons bouncing in the radiative zone, fusion sparks in the core, speed streaks / solar wind
function dots(n, col, sz, al) { const C = []; for (let i = 0; i < n; i++) C.push(...col); const m = makePoints(new Array(n * 3).fill(0), C, new Array(n).fill(sz), new Array(n).fill(al), 0, 0); m.renderOrder = 16; const g = m.geometry.attributes; return { m, P: g.position.array, A: g.aAlpha.array, S: g.aSize.array, g }; }
const PHN = 80, PH = dots(PHN, [1.0, 0.92, 0.55], 6, 0.85), SPN = 110, SPK = dots(SPN, [0.85, 0.95, 1.0], 12, 0.9), STN = 160, STR = dots(STN, [0.7, 0.85, 1.0], 3.2, 0.8);
// ---------- the falling figure (glowing mannequin) + imagined shield ----------
const FIG = fres([0.45, 0.9, 1.0], [0.05, 0.16, 0.26], 1.6, 2.6), FIGH = fres([1.0, 0.45, 0.15], [0.12, 0.03, 0.01], 1.4, 2.0);
for (const m of [FIG, FIGH]) m.depthTest = false;
const man = new THREE.Group(); root.add(man); const manMeshes = [];
manMeshes.push(add(man, [new THREE.SphereGeometry(2.4, 18, 12).translate(0, 9.2, 0), box(5.6, 7.6, 3.2, 0, 1.2, 0), box(1.7, 7.2, 1.9, -1.3, -7, 0), box(1.7, 7.2, 1.9, 1.3, -7, 0)], FIG));
manMeshes.push(add(man, [box(1.5, 6.6, 1.7, -3.9, 1.6, 0).rotateZ(0.3), box(1.5, 6.6, 1.7, 3.9, 1.6, 0).rotateZ(-0.3)], FIG)); for (const m of manMeshes) m.renderOrder = 20;
const shield = new THREE.Mesh(new THREE.SphereGeometry(23, 40, 28), fres([1.0, 0.85, 0.4], [0, 0, 0], 2.6, 1.0, 0.9, true, false)); shield.renderOrder = 21; shield.frustumCulled = false; root.add(shield);
// entry fireball
let FN = 140, fireP = new Float32Array(FN * 3), fireC = new Float32Array(FN * 3), fireS = new Float32Array(FN), fireA = new Float32Array(FN).fill(0.5);
for (let i = 0; i < FN; i++) fireS[i] = 12 + (i % 7) * 4;
const fire = makePoints(fireP, fireC, fireS, fireA, 0, 0); fire.renderOrder = 15; { const g = fire.geometry.attributes; fireP = g.position.array; fireC = g.aCol.array; fireS = g.aSize.array; fireA = g.aAlpha.array; }
// NASA Parker Solar Probe (schematic): heat shield disc facing the Sun, body, two solar wings
const probe = new THREE.Group(); root.add(probe);
const PRB = fres([0.8, 0.95, 1.0], [0.04, 0.07, 0.10], 1.6, 1.5); PRB.depthTest = false;
add(probe, [new THREE.CylinderGeometry(11, 11, 1.2, 40).translate(0, 0, 0), new THREE.CylinderGeometry(2.6, 4.4, 14, 14).translate(0, 8, 0), new THREE.CylinderGeometry(3.2, 3.2, 3, 14).translate(0, 17, 0), box(1.2, 8, 0.3, -9, 5, 0).rotateZ(0.5), box(1.2, 8, 0.3, 9, 5, 0).rotateZ(-0.5)], PRB).renderOrder = 18;
// the Sun (opening shot): granulation, sunspots, limb darkening, glow, prominence arcs
const sun = new THREE.Mesh(new THREE.SphereGeometry(430, 96, 64), SUNM.clone()); sun.position.set(0, 1150, -420); sun.frustumCulled = false; root.add(sun);
const sunGlow = new THREE.Mesh(new THREE.SphereGeometry(470, 64, 40), fres([1.0, 0.6, 0.2], [0, 0, 0], 3.0, 1.0, 0.8, true, true)); sunGlow.position.copy(sun.position); sunGlow.frustumCulled = false; sunGlow.material.side = THREE.BackSide; root.add(sunGlow);
const sunGlow2 = new THREE.Mesh(new THREE.SphereGeometry(640, 64, 40), fres([0.55, 0.78, 1.0], [0, 0, 0], 2.2, 1.0, 0.45, true, true)); sunGlow2.position.copy(sun.position); sunGlow2.frustumCulled = false; sunGlow2.material.side = THREE.BackSide; root.add(sunGlow2);
const ORG = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.0, 0.55, 0.2), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.85 });
const flares = add(root, [[0.5, 0.2, 1.22], [2.35, 0.17, 1.17], [3.6, 0.22, 1.26], [5.4, 0.16, 1.15], [1.45, 0.14, 1.12]].map(([a0, da, hgt]) => { const R = 430, pt = (a, k) => V3(Math.cos(a) * R * k, 1150 + Math.sin(a) * R * k, -420 + 4); return new THREE.TubeGeometry(new THREE.CatmullRomCurve3([pt(a0, 0.985), pt(a0 + da * 0.3, hgt), pt(a0 + da * 0.7, hgt), pt(a0 + da, 0.985)]), 24, 2.2, 6, false); }), ORG);
// ---------- the closing cutaway: concentric glowing shells, with the light's way out ----------
const cutG = new THREE.Group(); cutG.position.set(0, -9000, 0); root.add(cutG); const CUTR = 800;
const SHELL = [[1.0, [1.0, 0.93, 0.65]], [0.985, [1.0, 0.5, 0.15]], [0.70, [1.0, 0.78, 0.3]], [0.25, [1.0, 0.95, 0.75]]];
SHELL.forEach(([f, col]) => { const R = CUTR * f, m = new THREE.Mesh(new THREE.SphereGeometry(R, 64, 40, Math.PI, Math.PI), new THREE.MeshBasicMaterial({ color: new THREE.Color(col[0] * 0.55, col[1] * 0.55, col[2] * 0.55), side: THREE.BackSide })); m.frustumCulled = false; cutG.add(m);
  const pts = []; for (let k = 0; k <= 128; k++) pts.push(V3(Math.cos(k / 128 * 6.2832) * R, Math.sin(k / 128 * 6.2832) * R, 0.5)); const l = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: new THREE.Color(...col), transparent: true, blending: THREE.AdditiveBlending, opacity: 0.95 })); l.frustumCulled = false; cutG.add(l); });
const cutGlow = new THREE.Mesh(new THREE.SphereGeometry(CUTR * 1.04, 64, 40), fres([1.0, 0.65, 0.3], [0, 0, 0], 3.0, 1.0, 0.8, true, true)); cutGlow.material.side = THREE.BackSide; cutG.add(cutGlow);
const cutGlow2 = new THREE.Mesh(new THREE.SphereGeometry(CUTR * 1.35, 64, 40), fres([0.55, 0.78, 1.0], [0, 0, 0], 2.2, 1.0, 0.4, true, true)); cutGlow2.material.side = THREE.BackSide; cutG.add(cutGlow2);
// a packet of light: random walk from the core to the surface, then a straight run to Earth
const PN = 110, PATH = []; for (let k = 0; k <= PN; k++) { const u = k / PN, r = CUTR * 0.97 * Math.pow(u, 0.85), th = Math.PI / 2 + (1 - u) * (hh(k, 3) - 0.5) * 3.2; PATH.push(k === PN ? V3(0, CUTR * 0.99, 2) : V3(Math.cos(th) * r, Math.sin(th) * r, 2)); }
const pathGeo = new THREE.BufferGeometry().setFromPoints(PATH); const pathL = new THREE.Line(pathGeo, new THREE.LineBasicMaterial({ color: 0xffe9a0, transparent: true, blending: THREE.AdditiveBlending, depthTest: false })); pathL.renderOrder = 30; pathL.frustumCulled = false; const pathG = new THREE.Group(); [[0, 0], [3, 0], [-3, 0], [0, 3], [0, -3]].forEach(([dx, dy]) => { const l = pathL.clone(); l.position.set(dx, dy, 0); pathG.add(l); }); cutG.add(pathG);
const EARTH_Y = CUTR * 1.5; const strGeo = new THREE.BufferGeometry().setFromPoints([V3(0, CUTR * 0.99, 2), V3(0, CUTR * 0.99, 2)]); const strL = new THREE.Line(strGeo, new THREE.LineBasicMaterial({ color: 0xbfe6ff, transparent: true, blending: THREE.AdditiveBlending, depthTest: false })); strL.renderOrder = 30; strL.frustumCulled = false; const strG = new THREE.Group(); [[0, 0], [3, 0], [-3, 0]].forEach(([dx, dy]) => { const l = strL.clone(); l.position.set(dx, dy, 0); strG.add(l); }); cutG.add(strG);
const cutDot = makePoints([0, 0, 3], [1, 0.95, 0.7], [70], [1], 0, 1); cutG.add(cutDot); root.remove(cutDot); cutDot.renderOrder = 31;
const earthDot = makePoints([0, EARTH_Y, 3], [0.45, 0.75, 1.0], [95], [1], 0, 1); cutG.add(earthDot); root.remove(earthDot); earthDot.renderOrder = 31;
cutG.visible = false;
// ---------- state over the story ----------
const FALL = track([[0, [1150]], [VO.s3, [440]], [VO.s4 - 0.5, [405]], [VO.s4 + 1.0, [380]], [VO.s4b, [170]], [VO.s5, [62]], [VO.s5 + 4, [0]], [VO.s6, [-25]], [VO.s7 - 0.5, [-55]], [VO.s7 + 1.0, [-95]], [VO.s8 - 0.5, [-1000]], [VO.s9 - 0.5, [-2400]], [VO.s10, [-2950]], [FILM, [-2950]]]);
const figY = t => FALL(t)[0];
const CROSS = BOUND.map(b => { for (let t = 0; t < FILM; t += 0.05) if (figY(t) <= b) return t; return 1e9; });
const CUT0 = VO.s11 + 0.35, CUTMODE = t => t >= CUT0;
const T_ZZ0 = W('s11', 0) + 0.4, T_ZZ1 = W('s11', 12) + 0.2, T_EARTH = W('s11', 23) + 0.5;
function setScene(t) {
  const y = figY(t), cm = CUTMODE(t); const fall = !cm;
  for (const o of [cloud, stars, horizon, sun, sunGlow, sunGlow2, flares, ...rings, probe, man, shield, fire, PH.m, SPK.m, STR.m].filter(Boolean)) o.visible = fall;
  cutG.visible = cm; if (!fall) {
    const zu = seg(t, T_ZZ0, T_ZZ1), cnt = Math.floor(zu * PN) + 1, fpos = zu * PN, k0 = Math.min(Math.floor(fpos), PN - 1), fr = fpos - k0; pathGeo.setDrawRange(0, Math.max(2, Math.min(PN + 1, cnt + 1)));
    const hp = zu >= 1 ? PATH[PN] : PATH[k0].clone().lerp(PATH[k0 + 1], fr); const su = seg(t, T_ZZ1, T_EARTH); const ey = CUTR * 0.99 + (EARTH_Y - CUTR * 0.99) * su;
    strGeo.attributes.position.setXYZ(1, 0, ey, 2); strGeo.attributes.position.needsUpdate = true; strG.visible = su > 0;
    cutDot.position.set(hp.x, su > 0 ? ey : hp.y, 3); cutDot.visible = t >= T_ZZ0 - 0.2; earthDot.visible = t >= T_ZZ1; pathG.visible = t >= T_ZZ0; return; }
  cloud.material.uniforms.uT.value = t; horizon.material.uniforms.uT.value = t; sun.material.uniforms.uT.value = t;
  const jf = 1 - seg(t, VO.s3 - 0.5, VO.s3 + 1.6); sun.material.uniforms.uA.value = jf; for (const o of [sun, sunGlow, sunGlow2, flares]) o.visible = jf > 0.01; sunGlow.material.uniforms.uA.value = 0.8 * jf; sunGlow2.material.uniforms.uA.value = 0.45 * jf; ORG.opacity = 0.85 * jf;
  stars.material.uniforms.uK.value = 1 - seg(t, VO.s4, VO.s4 + 3.0); stars.visible = stars.material.uniforms.uK.value > 0.01;
  const hf = seg(t, VO.s3 - 0.5, VO.s3 + 1.0) * clamp((y + 30) / 40); horizon.material.uniforms.uA.value = hf; horizon.visible = hf > 0.01;
  man.position.set(0, y, -12); man.rotation.z = Math.sin(t * 0.8) * 0.45; man.rotation.y = t * 0.6; man.visible = t >= VO.s2 - 0.5;
  const hot = t >= VO.s5 + 1.0 && t < VO.s6 + 2; for (const m of manMeshes) m.material = hot ? FIGH : FIG;
  shield.position.set(0, y + 2, -12); const sh = seg(t, VO.s6 + 1.0, VO.s6 + 2.0); shield.visible = sh > 0; shield.material.uniforms.uA.value = 0.9 * sh * (0.85 + 0.15 * Math.sin(t * 5));
  const fk = seg(t, VO.s5 + 0.5, VO.s5 + 2.5) * (1 - seg(t, VO.s6 + 1.5, VO.s6 + 2.5)); fire.visible = fk > 0.01; fire.material.uniforms.uK.value = fk;
  if (fire.visible) for (let i = 0; i < FN; i++) { const u = (i / FN + t * 1.7) % 1, r1 = Math.sin(i * 12.9898) * 0.5 + 0.5, r2 = Math.sin(i * 78.233) * 0.5 + 0.5; fireP[i * 3] = (r1 - 0.5) * (8 + u * 40); fireP[i * 3 + 1] = y + 2 + u * 70; fireP[i * 3 + 2] = -12 + (r2 - 0.5) * 16; const c = u < 0.25 ? [1, 0.95, 0.8] : u < 0.6 ? [1, 0.6, 0.2] : [0.9, 0.2, 0.08]; fireC.set(c, i * 3); fireA[i] = 0.24 * (1 - u); fireS[i] = 6 + 16 * (1 - u) * (0.6 + r1); }
  fire.geometry.attributes.position.needsUpdate = fire.geometry.attributes.aCol.needsUpdate = fire.geometry.attributes.aAlpha.needsUpdate = fire.geometry.attributes.aSize.needsUpdate = true;
  // speed streaks (the fall) and solar wind streaming outward (both rush upward past the figure)
  const so = (t >= VO.s3 && t < VO.s4 + 1) || (t >= VO.s4b - 1 && t < VO.s5 + 1); STR.m.visible = so && fall;
  if (STR.m.visible) { const sp = t < VO.s4 + 2 ? 900 : 380; for (let i = 0; i < STN; i++) { const yy = y - 300 + ((i * 37.7 + t * sp) % 700), a = hh(i, 5) * 6.2832, rr = 40 + hh(i, 9) * 110; STR.P[i * 3] = Math.cos(a) * rr; STR.P[i * 3 + 1] = yy; STR.P[i * 3 + 2] = -12 + Math.sin(a) * rr * 0.6; STR.A[i] = 0.55 * (1 - Math.abs((yy - y) / 400)); } STR.g.position.needsUpdate = STR.g.aAlpha.needsUpdate = true; }
  const pv = t >= VO.s4 + 3 && t < VO.s4b + 1.5; probe.visible = pv; probe.position.set(-34, y + 42, -10); probe.rotation.y = t * 0.5; probe.rotation.z = 0;
  const inRad = y < -940 && y > -2450; PH.m.visible = inRad && fall;
  if (PH.m.visible) for (let i = 0; i < PHN; i++) { const q = t * 2.2 + i * 0.31, s = Math.floor(q), f = ss(q - s); const a = (k) => [(hh(i, k) - 0.5) * 340, (hh(i, k + 40) - 0.5) * 520, (hh(i, k + 80) - 0.5) * 220]; const p0 = a(s), p1 = a(s + 1); PH.P[i * 3] = p0[0] + (p1[0] - p0[0]) * f; PH.P[i * 3 + 1] = y + p0[1] + (p1[1] - p0[1]) * f; PH.P[i * 3 + 2] = -12 + p0[2] + (p1[2] - p0[2]) * f; PH.A[i] = 0.85; } PH.g.position.needsUpdate = true;
  const inCore = y < -2330; SPK.m.visible = inCore && fall;
  if (SPK.m.visible) for (let i = 0; i < SPN; i++) { const ph = Math.sin(t * 3.4 + i * 1.7), pk = Math.pow(Math.max(0, ph), 6); SPK.P[i * 3] = (hh(i, 1) - 0.5) * 300; SPK.P[i * 3 + 1] = y + (hh(i, 2) - 0.5) * 520; SPK.P[i * 3 + 2] = -12 + (hh(i, 3) - 0.5) * 200; SPK.A[i] = pk * 0.95; SPK.S[i] = 10 + pk * 18; } SPK.g.position.needsUpdate = SPK.g.aAlpha.needsUpdate = SPK.g.aSize.needsUpdate = true;
  flares.rotation.z = 0;
  rings.forEach((g, i) => { const d = t - CROSS[i], fl = d > 0 && d < 1.4 ? 1 - d / 1.4 : 0; g.children.forEach(l => l.material.opacity = 0.35 + 0.65 * fl); });
  const k = y > 0 ? 0.04 : 0.10; renderer.setClearColor(new THREE.Color(...colorAt(y).map(v => v * k + 0.004)), 1);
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
  if (CUTMODE(t)) { const k = u(CUT0, FILM - 3); return camFrom([lp(-12, 14, k), lp(6, 2, k), L_(lp(6300, 5900, k)), 0, -9000 + 135, 0, 120]); }
  if (t < VO.s3) { az = lp(8, -6, u(0, VO.s3)); el = 6; d = lp(3400, 700, u(VO.s2, VO.s3)); ty = lp(1150, 440, u(VO.s2, VO.s3 + 0.5)); tz = lp(-420, 0, u(VO.s2, VO.s3)); }
  else { az = 14 + 8 * Math.sin(t * 0.25); el = 3.5; d = 380 + 30 * Math.sin(t * 0.17); ty = y - 6; }
  return camFrom([az, el, L_(d), tx, ty, tz, oy]);
}
const proj3 = (v) => { const p = v.clone().project(mainCam); return [(p.x + 1) / 2 * PX, (1 - p.y) / 2 * PY, p.z]; };
// ---------- 2D layer: paper, captions, HUD, explainer, fact-check ----------
const font = (w, px, fam = SANS) => `${w} ${px}px ${fam}`;
function tw(txt, f, ls = 0) { c.save(); c.font = f; if (ls) c.letterSpacing = ls + 'px'; const w = c.measureText(txt).width; c.restore(); return w; }
function text(txt, x, y, f, fill, { align = 'left', stroke = null, lw = 8, ls = 0, alpha = 1 } = {}) { c.save(); c.font = f; c.textAlign = align; c.textBaseline = 'alphabetic'; if (ls) c.letterSpacing = ls + 'px'; c.globalAlpha *= alpha; if (stroke) { c.lineJoin = 'round'; c.lineWidth = lw; c.strokeStyle = stroke; c.strokeText(txt, x, y); } c.fillStyle = fill; c.fillText(txt, x, y); c.restore(); }
function rr(x, y, w, h, r, fill, stroke = null, lw = 2) { c.beginPath(); c.roundRect(x, y, w, h, r); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.lineWidth = lw; c.strokeStyle = stroke; c.stroke(); } }
function popIn(p, cx, cy, fn) { if (p <= 0) return; const s = back(clamp(p), 1.8); c.save(); c.translate(cx, cy); c.scale(s, s); c.translate(-cx, -cy); c.globalAlpha *= clamp(p * 3); fn(); c.restore(); }
function drawPaper() { bgc.fillStyle = '#02030a'; bgc.fillRect(0, 0, PX, PY); return; bgc.fillStyle = PAPER; bgc.fillRect(0, 0, PX, PY); bgc.strokeStyle = 'rgba(20,20,20,0.04)'; bgc.lineWidth = 1; for (let x = 0; x <= PX; x += 40) { bgc.beginPath(); bgc.moveTo(x + .5, 0); bgc.lineTo(x + .5, PY); bgc.stroke(); } for (let y = 0; y <= PY; y += 40) { bgc.beginPath(); bgc.moveTo(0, y + .5); bgc.lineTo(PX, y + .5); bgc.stroke(); } }
const CHUNKS = {};
for (const id of Object.keys(WORDS)) { const ws = WORDS[id], out = []; let cur = []; for (const w of ws) { cur.push(w); const len = cur.map(x => x[0]).join(' ').length; if (len >= 15 || /[,.?!:;]$/.test(w[0])) { out.push(cur); cur = []; } } if (cur.length) out.push(cur); CHUNKS[id] = out.map((ch, i) => ({ words: ch, t0: ch[0][1], t1: i + 1 < out.length ? out[i + 1][0][1] : ch[ch.length - 1][2] + 0.45 })); }
function captions(t) {
  let ch = null; for (const id of Object.keys(CHUNKS)) for (const k of CHUNKS[id]) if (t >= k.t0 - 0.02 && t < k.t1) ch = k; if (!ch) return;
  const size = 80, f = font(800, size), sp = tw(' ', f), ws = ch.words.map(w => ({ w, wd: tw(w[0], f) })), total = ws.reduce((a, b) => a + b.wd, 0) + sp * (ws.length - 1);
  const lines = total > 900 ? [ws.slice(0, Math.ceil(ws.length / 2)), ws.slice(Math.ceil(ws.length / 2))] : [ws], pop = back(clamp((t - ch.t0) / 0.18), 2);
  c.save(); c.translate(PX / 2, 1500); c.scale(0.92 + 0.08 * pop, 0.92 + 0.08 * pop); c.translate(-PX / 2, -1500);
  lines.forEach((ln, li) => { const lw = ln.reduce((a, b) => a + b.wd, 0) + sp * (ln.length - 1); let x = PX / 2 - lw / 2; const y = 1500 + li * 100;
    for (const { w, wd } of ln) { const cur = t >= w[1] && t < w[2] + 0.02; if (cur) rr(x - 8, y - size * 0.82, wd + 16, size * 1.06, 12, YE); text(w[0], x + wd / 2, y, f, cur ? '#0a0f1a' : '#ffffff', { align: 'center', stroke: cur ? null : 'rgba(2,4,12,0.92)', lw: 14 }); x += wd + sp; } });
  c.restore();
}
function topBar(t) { c.save(); c.beginPath(); c.arc(96, 112, 36, 0, Math.PI * 2); c.clip(); c.drawImage(LOGO, 60, 76, 72, 72); c.restore(); c.beginPath(); c.arc(96, 112, 38, 0, Math.PI * 2); c.lineWidth = 3; c.strokeStyle = '#59c8ff'; c.stroke(); text('ZAPZAPPER', 150, 124, font(700, 32, SANS), '#eaf6ff', { ls: 3 }); text('THE SUN · ONE-WAY TRIP', 1010, 122, font(500, 24, MONO), '#8fb4cc', { align: 'right', ls: 1 }); }


// ---------- layer table (schematic depth; numbers only where measured or modelled, and said so) ----------
const PL = 'rgba(4,8,20,0.80)', EDGE = 'rgba(89,200,255,0.85)', TX = '#eaf6ff', DIM = '#8fb4cc', CY = '#59c8ff', OR = '#ffa05c';
const LINFO = [
  { y0: 1e9, y1: 400, n: 'Approaching the Sun', p: '', t: '', note: '' },
  { y0: 400, y1: 60, n: 'Corona', p: '', t: 'Over 1 million °C', note: 'Hotter than the surface below' },
  { y0: 60, y1: 0, n: 'Chromosphere', p: '', t: 'Tens of thousands of °C', note: 'A thin, reddish layer' },
  { y0: 0, y1: -60, n: 'Photosphere', p: '', t: '≈ 5,500 °C', note: 'The visible "surface" · ≈ 400 km thick' },
  { y0: -60, y1: -1000, n: 'Convection zone', p: '', t: '≈ 2 million °C at the base', note: 'Plasma rises, cools and sinks' },
  { y0: -1000, y1: -2400, n: 'Radiative zone', p: '', t: '', note: 'Light takes ≈ 170,000 years to climb out' },
  { y0: -2400, y1: -3101, n: 'Core', p: '≈ 250 billion atm', t: '≈ 15 million °C', note: 'Hydrogen fuses into helium' }];
const layerAt = y => LINFO.find(L => y <= L.y0 && y > L.y1) || LINFO[LINFO.length - 1];
function hud(t) {
  const a = seg(t, VO.s4 + 0.1, VO.s4 + 0.6) * (1 - seg(t, CUT0 - 0.3, CUT0 + 0.2)); if (a <= 0 || t < VO.s4) return; const L = layerAt(figY(t)); c.save(); c.globalAlpha = a;
  rr(50, 180, 760, 250, 20, PL, EDGE, 3); text(L.n, 80, 252, font(800, 52), TX);
  if (L.p) text('PRESSURE', 80, 316, font(500, 24, MONO), DIM, { ls: 1 }), text(L.p, 270, 318, font(700, 34), CY);
  if (L.t) text('TEMP', 80, 366, font(500, 24, MONO), DIM, { ls: 1 }), text(L.t, 270, 368, font(700, 34), TX);
  if (L.note) text(L.note, 80, 412, font(600, 27), DIM); c.restore();
}
function gauge(t) {
  const a = seg(t, VO.s4 + 0.1, VO.s4 + 0.6) * (1 - seg(t, CUT0 - 0.3, CUT0 + 0.2)); if (a <= 0) return; c.save(); c.globalAlpha = a;
  const X = 990, Y0 = 620, Y1 = 1250, f = y => Y0 + (Y1 - Y0) * (420 - y) / 3520;
  BOUND.forEach((b, i) => { const y1 = i + 1 < BOUND.length ? BOUND[i + 1] : -3100, col = colorAt(b - 6).map(v => Math.round(v * 255)); c.fillStyle = `rgba(${col[0]},${col[1]},${col[2]},0.55)`; c.fillRect(X - 12, f(b), 24, f(y1) - f(b)); c.strokeStyle = 'rgba(255,255,255,0.35)'; c.lineWidth = 1.5; c.strokeRect(X - 12, f(b), 24, f(y1) - f(b)); });
  const y = clamp(figY(t), -3100, 420); c.fillStyle = '#ffffff'; c.shadowColor = '#59c8ff'; c.shadowBlur = 16; c.beginPath(); c.arc(X, f(y), 12, 0, Math.PI * 2); c.fill(); c.shadowBlur = 0;
  text('SCHEMATIC SCALE', X + 14, Y1 + 40, font(500, 22), DIM, { align: 'right' }); c.restore();
}
function shieldLabel(t) {
  const a = seg(t, VO.s6 + 1.5, VO.s6 + 2.5) * (1 - seg(t, CUT0 - 0.3, CUT0 + 0.2)); if (a <= 0) return; const p = proj3(V3(0, figY(t), -12)); c.save(); c.globalAlpha = a;
  c.strokeStyle = CY; c.lineWidth = 2; c.beginPath(); c.moveTo(p[0] + 70, p[1] - 70); c.lineTo(p[0] + 120, p[1] - 120); c.lineTo(p[0] + 330, p[1] - 120); c.stroke();
  text('IMAGINED SHIELD', p[0] + 130, p[1] - 130, font(700, 30), CY, { stroke: 'rgba(2,4,12,0.9)', lw: 8 }); c.restore();
}
function title(t) {
  const a = seg(t, 0.5, 1.0) * (1 - seg(t, VO.s2 - 0.4, VO.s2)); if (a <= 0) return; c.save(); c.globalAlpha = a; rr(60, 190, 960, 240, 22, PL, EDGE, 3); text('Falling into', 100, 318, font(800, 84), TX); text('the Sun', 100, 410, font(800, 110), OR); c.restore();
}
function noteBar(t) {
  const items = [[VO.s3, VO.s4, 'Start: ≈ 150 million km away · ≈ 600 km/s at the Sun'], [VO.s4 + 3, VO.s4b, 'Parker Solar Probe · 2021 · ≈ 700,000 km/h'], [VO.s4b, VO.s5, 'Solar wind: hundreds of km/s'], [VO.s5, VO.s6, 'Photosphere ≈ 5,500 °C · hot enough to boil carbon']];
  for (const [a, b, s] of items) { const k = seg(t, a, a + 0.4) * (1 - seg(t, b - 0.3, b)); if (k > 0) { const y0 = t < VO.s4 ? 190 : 450; c.save(); c.globalAlpha = k; rr(50, y0, 980, 100, 18, PL, OR, 3); text(s, 80, y0 + 66, font(700, 38), TX); c.restore(); } }
}
function probeLabel(t) {
  const a = seg(t, VO.s4 + 3.5, VO.s4 + 4.5) * (1 - seg(t, VO.s4b + 0.8, VO.s4b + 1.5)); if (a <= 0) return; const p = proj3(V3(-34, figY(t) + 42, -10)); c.save(); c.globalAlpha = a;
  c.strokeStyle = CY; c.lineWidth = 2; c.beginPath(); c.moveTo(p[0], p[1] + 40); c.lineTo(p[0] - 30, p[1] + 90); c.lineTo(p[0] + 330, p[1] + 90); c.stroke();
  text('PARKER SOLAR PROBE', p[0] - 20, p[1] + 80, font(700, 28), CY, { stroke: 'rgba(2,4,12,0.9)', lw: 8 }); c.restore();
}
function pullback(t) {
  const a = seg(t, CUT0 + 0.5, CUT0 + 1.2); if (a <= 0) return; c.save(); c.globalAlpha = a;
  const labs = [['Core', '≈ 15 million °C', 0.12, W('s11', 0)], ['Radiative zone', '≈ 170,000 years out', 0.45, W('s11', 6)], ['Convection zone', '≈ 2 million °C at the base', 0.72, W('s11', 10)], ['Photosphere', '≈ 5,500 °C', 0.93, W('s11', 12)]];
  labs.forEach(([n, v, f, tt0]) => { const p = proj3(V3(0, -9000 - CUTR * f, 1)); popIn(seg(t, tt0 - 0.2, tt0 + 0.3), p[0] + 40, p[1], () => { c.strokeStyle = '#ffffff'; c.lineWidth = 2; c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(p[0] + 60, p[1]); c.stroke(); text(n, p[0] + 70, p[1] + 4, font(700, 36), '#ffffff', { stroke: 'rgba(2,4,12,0.9)', lw: 9 }); text(v, p[0] + 70, p[1] + 40, font(600, 26), '#ffe9a0', { stroke: 'rgba(2,4,12,0.9)', lw: 7 }); }); });
  const pe = proj3(V3(0, -9000 + EARTH_Y, 3)), ps = proj3(V3(0, -9000 + CUTR, 3));
  popIn(seg(t, T_ZZ1, T_ZZ1 + 0.4), pe[0] + 50, pe[1], () => { text('EARTH', pe[0] + 60, pe[1] + 8, font(800, 38), '#bfe6ff', { stroke: 'rgba(2,4,12,0.9)', lw: 9 }); });
  popIn(seg(t, T_ZZ1, T_ZZ1 + 0.4), (pe[0] + ps[0]) / 2 + 80, (pe[1] + ps[1]) / 2, () => { text('≈ 8 minutes', (pe[0] + ps[0]) / 2 + 30, (pe[1] + ps[1]) / 2 + 8, font(700, 34), '#bfe6ff', { stroke: 'rgba(2,4,12,0.9)', lw: 9 }); });
  text('SCHEMATIC SCALE · REAL LAYER SIZES DIFFER', 540, 1700, font(500, 24), DIM, { align: 'center' }); c.restore();
}
function heart(x, y, s) { c.beginPath(); c.moveTo(x, y + s * 0.9); c.bezierCurveTo(x - s * 1.6, y - s * 0.2, x - s * 0.8, y - s * 1.3, x, y - s * 0.4); c.bezierCurveTo(x + s * 0.8, y - s * 1.3, x + s * 1.6, y - s * 0.2, x, y + s * 0.9); c.closePath(); }
function bell(x, y, s, rot) { c.save(); c.translate(x, y - s); c.rotate(rot); c.translate(0, s); c.beginPath(); c.moveTo(-s, s * 0.7); c.bezierCurveTo(-s, s * 0.7, -s * 0.8, 0, -s * 0.8, -s * 0.4); c.bezierCurveTo(-s * 0.8, -s * 1.1, s * 0.8, -s * 1.1, s * 0.8, -s * 0.4); c.bezierCurveTo(s * 0.8, 0, s, s * 0.7, s, s * 0.7); c.closePath(); c.fill(); c.beginPath(); c.arc(0, s * 0.95, s * 0.25, 0, Math.PI * 2); c.fill(); c.restore(); }
function ctaBtn(p, cx, cy, w, fill, label, icon) { popIn(p, cx, cy, () => { rr(cx - w / 2, cy - 54, w, 108, 54, fill); c.fillStyle = '#ffffff'; icon(cx - w / 2 + 62, cy); text(label, cx + 30, cy + 20, font(800, 56, SANS), '#ffffff', { align: 'center', ls: 3 }); }); }
function ctaCard(t) {
  const a = seg(t, VO.c1 - 0.3, VO.c1 + 0.3); if (a <= 0) return; c.save(); c.globalAlpha = a; c.fillStyle = '#02030a'; c.fillRect(0, 0, PX, PY); const u = t - VO.c1, R = 150 * (1 + 0.03 * Math.sin(u * 5));
  c.save(); c.shadowColor = '#59c8ff'; c.shadowBlur = 40; c.beginPath(); c.arc(540, 500, R, 0, Math.PI * 2); c.clip(); c.drawImage(LOGO, 540 - R, 500 - R, 2 * R, 2 * R); c.restore(); c.beginPath(); c.arc(540, 500, R + 8, 0, Math.PI * 2); c.lineWidth = 4; c.strokeStyle = CY; c.stroke();
  text('ZAPZAPPER', 540, 770, font(800, 86, SANS), TX, { align: 'center', ls: 5 });
  const tL = W('c1', 0) - 0.05, tS = W('c1', 1) - 0.05, tB = W('c1', 3) - 0.05, pulse = k => 1 + 0.035 * Math.sin((t - k) * 7);
  ctaBtn(seg(t, tL, tL + 0.35), 540, 930, 560, '#e0245e', 'LIKE', (x, y) => { const s = 24 * pulse(tL); heart(x, y, s); c.fill(); });
  ctaBtn(seg(t, tS, tS + 0.35), 540, 1070, 560, '#1f7aff', 'SHARE', (x, y) => { c.lineWidth = 9; c.strokeStyle = '#ffffff'; c.lineCap = 'round'; c.lineJoin = 'round'; const k = 6 * Math.sin((t - tS) * 8); c.beginPath(); c.moveTo(x - 22 + k, y); c.lineTo(x + 22 + k, y); c.moveTo(x + 4 + k, y - 18); c.lineTo(x + 24 + k, y); c.lineTo(x + 4 + k, y + 18); c.stroke(); });
  ctaBtn(seg(t, tB, tB + 0.35), 540, 1210, 700, '#e02020', 'SUBSCRIBE', (x, y) => bell(x, y, 22, Math.sin((t - tB) * 12) * 0.35 * Math.exp(-(t - tB) * 0.6)));
  text('FOR THE NEXT PLANET', 540, 1380, font(600, 32, SANS), DIM, { align: 'center', ls: 4 });
  c.restore();
}
function flash(t) { let k = 0; for (const ct of CROSS) { const d = t - ct; if (d > 0 && d < 0.5) k = Math.max(k, (1 - d / 0.5) * 0.28); } const f = Math.abs(t - CUT0); if (f < 0.35) k = Math.max(k, 1 - f / 0.35); if (k > 0) { c.save(); c.globalAlpha = k; c.fillStyle = f < 0.35 ? '#000' : '#ffffff'; c.fillRect(0, 0, PX, PY); c.restore(); } }
const glC = document.getElementById('gl');
function frameAt(T) {
  drawPaper(); c.clearRect(0, 0, PX, PY); const on3 = T < VO.c1 - 0.2; glC.style.opacity = on3 ? 1 : 0;
  if (on3) { setScene(T); camAt(T); renderer.render(scene, mainCam);
    c.save(); c.globalCompositeOperation = 'lighter'; c.filter = 'blur(18px)'; c.globalAlpha = 0.45; c.drawImage(glC, 0, 0); c.filter = 'blur(5px)'; c.globalAlpha = 0.22; c.drawImage(glC, 0, 0); c.restore();
    topBar(T); title(T); noteBar(T); probeLabel(T); hud(T); gauge(T); shieldLabel(T); pullback(T); flash(T); }
  ctaCard(T); if (T < VO.c1 - 0.1) captions(T);
}
function buildEV() {
  const ev = [{ t: 0.3, type: 'whoosh', d: 0.6, pan: 0 }, { t: VO.s3, type: 'whoosh', d: 1.0, pan: 0 }, { t: VO.s5 + 1.5, type: 'boom', pan: 0 }, { t: VO.s6 + 1.6, type: 'seat', pan: 0, v: 0.8 }, { t: VO.s7, type: 'whoosh', d: 0.8, pan: 0 }, { t: VO.s9, type: 'seat', pan: 0, v: 0.9 }, { t: CUT0 - 0.2, type: 'whoosh', d: 1.2, pan: 0 }];
  for (const id of ['s4', 's5', 's7', 's8', 's9']) ev.push({ t: VO[id], type: 'tick', pan: 0.2 });
  return ev.filter(e => e.t >= FROM && e.t < TO).sort((a, b) => a.t - b.t).map(e => ({ ...e, t: +(e.t - FROM).toFixed(4) }));
}
window.DUR = +(TO - FROM).toFixed(4); window.TEXTS = () => []; window.render = (t) => frameAt(FROM + t);
await Promise.all([[800, 20, 'Plex Sans'], [600, 20, 'Plex Sans'], [700, 20, 'Plex Sans'], [500, 20, 'Plex Sans'], [500, 20, 'Plex Mono']].map(([w, s, f]) => document.fonts.load(`${w} ${s}px "${f}"`, 'ABC abc 0123 नदी ✓✕')));
await document.fonts.ready; window.EV = buildEV(); window.render(0); window.READY = true;
