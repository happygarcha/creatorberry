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
void main(){ vec3 p = position; if (uWind>0.5){ float yy=p.y; float cz = (yy < -2000.0 || yy > -150.0) ? 0.0 : 1.0; float w = cz*(22.0*sin(yy*0.031+1.3)+9.0*sin(yy*0.11)); p.x = mod(p.x + uT*w + 280.0, 560.0) - 280.0; float sw = (yy < -600.0 && yy > -2000.0) ? 1.0 : 0.0;
    p.z += sin(uT*0.4+yy*0.05)*8.0*cz + sw*30.0*cos(uT*0.9+yy*0.017+p.x*0.01); p.x += sw*24.0*sin(uT*0.7+yy*0.021+p.z*0.012); p.y += (yy < -150.0 && yy > -600.0) ? 22.0*sin(uT*0.6+p.x*0.02+p.z*0.025) : sin(uT*0.5 + p.x*0.03)*5.0*cz; }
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

// ---- Mercury: procedural crater height map (generated once), lit with a raking sun ----
function genMercTex(W = 1024) {
  const H = new Float32Array(W * W), A = new Float32Array(W * W), r = mulberry(77), cr = [];
  for (let i = 0; i < 14; i++) cr.push([r(), r(), 70 + r() * 90]); for (let i = 0; i < 80; i++) cr.push([r(), r(), 20 + r() * 40]); for (let i = 0; i < 700; i++) cr.push([r(), r(), 3.5 + r() * 14]);
  for (const [cx, cy, R] of cr) { const px = Math.floor(cx * W), py = Math.floor(cy * W), ext = Math.ceil(R * 2.6), sc = Math.min(1, 0.3 + R / 60);
    for (let dy = -ext; dy <= ext; dy++) for (let dx = -ext; dx <= ext; dx++) { const d = Math.hypot(dx, dy) / R; if (d > 2.6) continue; const k = (((py + dy) % W + W) % W) * W + (((px + dx) % W + W) % W); let h = 0; if (d < 1) h = -(1 - d * d) * 0.9 * sc; h += Math.exp(-Math.pow((d - 1.05) * 4.0, 2)) * 0.45 * sc; H[k] += h; if (d > 1) A[k] += Math.exp(-(d - 1) * 1.6) * 0.5 * Math.min(1, R / 50); } }
  const D = new Uint8Array(W * W * 4); for (let k = 0; k < W * W; k++) { D[k * 4] = Math.max(0, Math.min(255, 128 + (H[k] + (r() - 0.5) * 0.06) * 120)); D[k * 4 + 1] = Math.max(0, Math.min(255, A[k] * 255)); D[k * 4 + 2] = 0; D[k * 4 + 3] = 255; }
  const t = new THREE.DataTexture(D, W, W, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t;
}
const MERC_TEX = genMercTex();
const MERC = new THREE.ShaderMaterial({ vertexShader: `varying vec3 vP; varying vec3 vN; varying vec3 vV; void main(){ vP=position; vN=normalize(normalMatrix*normal); vec4 mv=modelViewMatrix*vec4(position,1.0); vV=normalize(-mv.xyz); gl_Position=projectionMatrix*mv; }`,
  fragmentShader: `uniform sampler2D uTex; uniform float uA; uniform float uRot; uniform float uDay; uniform float uSl; uniform vec2 uLd; uniform float uDim; varying vec3 vP; varying vec3 vN; varying vec3 vV;
  void main(){ vec3 n=normalize(vP); vec2 uv; vec2 ld; float lit;
    if (uRot>0.5){ uv = vP.xz/2000.0; ld = uLd; lit = uDay; }
    else { uv = vec2(atan(n.z,n.x)/6.2832+0.5, asin(n.y)/3.1416+0.5)*vec2(2.0,1.0)*1.6; ld = vec2(-0.7,0.7); vec3 L = normalize(vec3(-1.0,0.35,0.55)); lit = smoothstep(-0.05,0.35,dot(normalize(vN),L)); }
    vec4 t0 = texture2D(uTex, uv); float h1 = texture2D(uTex, uv + ld*0.0035).r; float slope = (t0.r - h1)*uSl;
    vec3 alb = mix(vec3(0.30,0.28,0.27), vec3(0.66,0.62,0.57), clamp(t0.g*1.7 + (t0.r-0.5)*0.35, 0.0, 1.0));
    float shade = clamp(0.62 + slope, 0.0, 1.7); float mu = clamp(dot(normalize(vN),normalize(vV)),0.0,1.0);
    vec3 col = alb*(0.012 + lit*(0.30+shade*0.85))*uDim; if (uRot<0.5) col += vec3(1.0,0.75,0.45)*pow(1.0-mu,3.0)*0.35*lit;
    gl_FragColor=vec4(col, uA); }`,
  transparent: true, uniforms: { uTex: { value: MERC_TEX }, uA: { value: 1 }, uRot: { value: 0 }, uDay: { value: 1 }, uSl: { value: 3.0 }, uLd: { value: new THREE.Vector2(0, -1) }, uDim: { value: 1 } } });
// ---------- helpers ----------
const box = (w, h, d, x, y, z) => new THREE.BoxGeometry(w, h, d).translate(x, y + h / 2, z);
function clean(g) { g = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k); if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2)); return g; }
function add(group, geos, m) { if (!geos.length) return null; const mesh = new THREE.Mesh(mergeGeometries(geos.map(clean)), m); mesh.frustumCulled = false; group.add(mesh); return mesh; }
const rng = mulberry(5);
const hh = (a, b) => { const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return x - Math.floor(x); };
// ---------- the shaft (schematic depths): crust 0..-150 | mantle -150..-600 | liquid outer core -600..-2000 | solid inner core below ----------
const BOUND = [0, -150, -600, -2000];
const STOPS = [[0, [0.82, 0.76, 0.66]], [-149, [0.72, 0.66, 0.58]], [-151, [0.95, 0.42, 0.18]], [-599, [1.0, 0.5, 0.2]], [-601, [0.62, 0.8, 1.0]], [-1999, [0.75, 0.88, 1.0]], [-2001, [1.0, 0.92, 0.7]], [-3100, [1.0, 0.97, 0.88]]];
function colorAt(y) { if (y >= STOPS[0][0]) return STOPS[0][1]; for (let i = 0; i < STOPS.length - 1; i++) { const [y0, c0] = STOPS[i], [y1, c1] = STOPS[i + 1]; if (y <= y0 && y >= y1) { const u = (y0 - y) / (y0 - y1); return c0.map((v, k) => v + (c1[k] - v) * u); } } return STOPS[STOPS.length - 1][1]; }
{ const LAY = [[0, -150, 0.20, [3, 8], [0.22, 0.42]], [-150, -600, 0.22, [6, 18], [0.07, 0.14]], [-600, -2000, 0.38, [5, 16], [0.10, 0.22]], [-2000, -3100, 0.20, [9, 26], [0.07, 0.13]]];
  const NT = 34000, P = [], C = [], S = [], A = [];
  for (const [y0, y1, fr, sz, al] of LAY) for (let i = 0, n = Math.round(NT * fr); i < n; i++) { const y = y0 + (y1 - y0) * rng(), x = (rng() - 0.5) * 540, z = (rng() - 0.5) * 520, col = colorAt(y); P.push(x, y, z); C.push(...col); S.push(sz[0] + rng() * (sz[1] - sz[0])); A.push(al[0] + rng() * (al[1] - al[0])); }
  var cloud = makePoints(P, C, S, A, 1, 0); }
{ const P = [], C = [], S = [], A = []; for (let i = 0; i < 6000; i++) { const u = rng() * 2 - 1, th = rng() * Math.PI * 2, r = 40000, s = Math.sqrt(1 - u * u); P.push(r * s * Math.cos(th), Math.abs(u) * r * 0.9 + 200, r * s * Math.sin(th)); const b = 0.5 + rng() * 0.5; C.push(b, b, b * 1.05); S.push(22 + rng() * 40); A.push(0.9); }
  var stars = makePoints(P, C, S, A, 0, 1); }
// cracks in the crust
const crackG = new THREE.Group(); root.add(crackG);
{ const pos = []; for (let k = 0; k < 110; k++) { let x = (rng() - 0.5) * 520, y = -rng() * 140, z = -12 + (rng() - 0.5) * 320; for (let s = 0; s < 6; s++) { const nx = x + (rng() - 0.5) * 70, ny = y - 8 - rng() * 26, nz = z + (rng() - 0.5) * 40; pos.push(x, y, z, nx, Math.max(ny, -148), nz); x = nx; y = Math.max(ny, -148); z = nz; } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); var cracks = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: new THREE.Color(1.0, 0.92, 0.78), transparent: true, blending: THREE.AdditiveBlending, depthTest: false, opacity: 0.55 })); cracks.frustumCulled = false; crackG.add(cracks); }
// the ground (a giant cratered bowl) and a ground ring with a hole for the polar crater
const groundMat = MERC.clone(); groundMat.uniforms.uRot.value = 1;
const horizon = new THREE.Mesh(new THREE.SphereGeometry(60000, 128, 64), groundMat); horizon.position.set(0, -60000, 0); horizon.frustumCulled = false; root.add(horizon);
const ringMat = MERC.clone(); ringMat.uniforms.uRot.value = 1;
const gring = new THREE.Mesh(new THREE.RingGeometry(58, 30000, 96, 1).rotateX(-Math.PI / 2), ringMat); gring.position.set(0, 0, -95); gring.frustumCulled = false; gring.visible = false; root.add(gring);
// polar crater: dark bowl + water-ice glints
const CZ = -95;
const bowlG = new THREE.SphereGeometry(60, 56, 24, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2); bowlG.scale(1, 0.55, 1);
{ const pos = bowlG.attributes.position, col = []; for (let i = 0; i < pos.count; i++) { const k = Math.min(1, Math.hypot(pos.getX(i), pos.getZ(i)) / 60); col.push(0.02 + 0.2 * k * k, 0.02 + 0.19 * k * k, 0.03 + 0.2 * k * k); } bowlG.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); }
const bowl = new THREE.Mesh(bowlG, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide })); bowl.position.set(0, 0, CZ); bowl.frustumCulled = false; root.add(bowl);
const rimL = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(Array.from({ length: 97 }, (_, k) => V3(Math.cos(k / 96 * 6.2832) * 60, 0.4, CZ + Math.sin(k / 96 * 6.2832) * 60))), new THREE.LineBasicMaterial({ color: 0xcfd6e0, transparent: true, blending: THREE.AdditiveBlending, opacity: 0.55 })); rimL.frustumCulled = false; root.add(rimL);
const ICN = 300, ICE = dots(ICN, [0.65, 0.92, 1.0], 4, 0.9), iceGlow = makePoints([0, -22, CZ], [0.35, 0.7, 1.0], [150], [0.5], 0, 1); iceGlow.renderOrder = 13;
{ for (let i = 0; i < ICN; i++) { const a = hh(i, 1) * 6.2832, r = Math.sqrt(hh(i, 2)) * 34; ICE.P[i * 3] = Math.cos(a) * r; ICE.P[i * 3 + 1] = -22 + (r / 34) * 6 + hh(i, 3) * 2; ICE.P[i * 3 + 2] = CZ + Math.sin(a) * r; } ICE.g.position.needsUpdate = true; }
// the sun in the sky, shock rings and dust at touchdown
const SUNP = dots(1, [1.0, 0.93, 0.75], 520, 1.0);
const shockG = new THREE.Group(); root.add(shockG); for (let i = 0; i < 3; i++) { const pts = Array.from({ length: 97 }, (_, k) => V3(Math.cos(k / 96 * 6.2832), 0.6, Math.sin(k / 96 * 6.2832) * 0.75)); const l = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0xffe6b8, transparent: true, blending: THREE.AdditiveBlending, depthTest: false, opacity: 0 })); l.frustumCulled = false; shockG.add(l); }
const DN = 260, DUST = dots(DN, [0.85, 0.77, 0.64], 7, 0.5), STN = 160, STR = dots(STN, [0.8, 0.88, 1.0], 3.2, 0.8);
// layer boundaries: glowing rings that flash as the figure passes
const rings = BOUND.map((y, i) => { const col = colorAt(y - 6), g = new THREE.Group(); for (const R of [130, 280]) { const pts = []; for (let k = 0; k <= 96; k++) pts.push(V3(Math.cos(k / 96 * 6.2832) * R, 0, -12 + Math.sin(k / 96 * 6.2832) * R * 0.9)); const m = new THREE.LineBasicMaterial({ color: new THREE.Color(...col), transparent: true, blending: THREE.AdditiveBlending, depthTest: false, opacity: 0.5 }); const l = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(pts), m); l.frustumCulled = false; g.add(l); } g.position.y = y; root.add(g); return g; });
function dots(n, col, sz, al) { const C = []; for (let i = 0; i < n; i++) C.push(...col); const m = makePoints(new Array(n * 3).fill(0), C, new Array(n).fill(sz), new Array(n).fill(al), 0, 0); m.renderOrder = 16; const g = m.geometry.attributes; return { m, P: g.position.array, A: g.aAlpha.array, S: g.aSize.array, g }; }
// outer core: swirling metal rings + magnetic field arcs; inner core: a crystal lattice
const MBLU = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.55, 0.82, 1.0), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.9 });
const loops = []; for (let i = 0; i < 9; i++) loops.push(add(root, [new THREE.TorusGeometry(46 + (i % 3) * 20, 1.0, 6, 70).rotateX(Math.PI / 2).translate(0, -720 - i * 150, -16)], MBLU));
const fieldArcs = add(root, [0, 1, 2, 3].map(k => { const s = k < 2 ? -1 : 1, off = 0.4 + (k % 2) * 0.5; return new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V3(s * 30, -1980, -14), V3(s * (80 + 30 * off), -1700, -14), V3(s * (112 + 10 * off), -1350, -14), V3(s * (84 + 20 * off), -1000, -14)]), 24, 1.2, 5, false); }), MBLU);
const latt = new THREE.Group(); root.add(latt); latt.position.set(0, -2560, -14);
{ const mat = new THREE.LineBasicMaterial({ color: 0xfff0c0, transparent: true, blending: THREE.AdditiveBlending, depthTest: false, opacity: 0.9 }); for (const [R, d] of [[80, 1], [48, 0]]) { const l = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(R, d)), mat); l.frustumCulled = false; latt.add(l); } }
const latGlow = makePoints([0, -2560, -14], [1.0, 0.92, 0.65], [420], [0.45], 0, 1);
const PHN = 80, PH = dots(PHN, [0.85, 0.95, 1.0], 5, 0.85), SPN = 110, SPK = dots(SPN, [1.0, 0.95, 0.8], 12, 0.9);
// ---------- the falling figure (glowing mannequin) + imagined suit ----------
const FIG = fres([0.45, 0.9, 1.0], [0.05, 0.16, 0.26], 1.6, 2.6), FIGH = fres([1.0, 0.45, 0.15], [0.12, 0.03, 0.01], 1.4, 2.0);
for (const m of [FIG, FIGH]) { m.depthTest = false; m.transparent = true; }
const man = new THREE.Group(); root.add(man); const manMeshes = [];
manMeshes.push(add(man, [new THREE.SphereGeometry(2.4, 18, 12).translate(0, 9.2, 0), box(5.6, 7.6, 3.2, 0, 1.2, 0), box(1.7, 7.2, 1.9, -1.3, -7, 0), box(1.7, 7.2, 1.9, 1.3, -7, 0)], FIG));
manMeshes.push(add(man, [box(1.5, 6.6, 1.7, -3.9, 1.6, 0).rotateZ(0.3), box(1.5, 6.6, 1.7, 3.9, 1.6, 0).rotateZ(-0.3)], FIG)); for (const m of manMeshes) m.renderOrder = 20;
const shield = new THREE.Mesh(new THREE.SphereGeometry(23, 40, 28), fres([0.7, 0.9, 1.0], [0, 0, 0], 2.6, 1.0, 0.9, true, false)); shield.renderOrder = 21; shield.frustumCulled = false; root.add(shield);
// Mercury (opening shot): cratered globe, sunlit from the left
const merc = new THREE.Mesh(new THREE.SphereGeometry(430, 128, 80), MERC.clone()); merc.position.set(0, 1150, -420); merc.frustumCulled = false; root.add(merc);
const mGlow = new THREE.Mesh(new THREE.SphereGeometry(446, 64, 40), fres([1.0, 0.75, 0.45], [0, 0, 0], 4.0, 0.6, 0.4, true, true)); mGlow.position.copy(merc.position); mGlow.frustumCulled = false; mGlow.material.side = THREE.BackSide; root.add(mGlow);
const sunFar = makePoints([-1700, 1700, -900], [1.0, 0.93, 0.75], [700], [1.0], 0, 1); sunFar.renderOrder = 12;
// ---------- the closing cutaway: concentric shells drawn to (approximately) true proportions ----------
const cutG = new THREE.Group(); cutG.position.set(0, -9000, 0); root.add(cutG); const CUTR = 800;
const SHELL = [[1.0, [0.78, 0.72, 0.62]], [0.986, [0.95, 0.42, 0.18]], [0.82, [0.62, 0.8, 1.0]], [0.41, [1.0, 0.94, 0.75]]];
SHELL.forEach(([f, col]) => { const R = CUTR * f, m = new THREE.Mesh(new THREE.SphereGeometry(R, 64, 40, Math.PI, Math.PI), new THREE.MeshBasicMaterial({ color: new THREE.Color(col[0] * 0.55, col[1] * 0.55, col[2] * 0.55), side: THREE.BackSide })); m.frustumCulled = false; cutG.add(m);
  const pts = []; for (let k = 0; k <= 128; k++) pts.push(V3(Math.cos(k / 128 * 6.2832) * R, Math.sin(k / 128 * 6.2832) * R, 0.5)); const l = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: new THREE.Color(...col), transparent: true, blending: THREE.AdditiveBlending, opacity: 0.95 })); l.frustumCulled = false; cutG.add(l); });
const cutGlow = new THREE.Mesh(new THREE.SphereGeometry(CUTR * 1.04, 64, 40), fres([0.9, 0.85, 0.75], [0, 0, 0], 3.2, 1.0, 0.6, true, true)); cutGlow.material.side = THREE.BackSide; cutG.add(cutGlow);
cutG.visible = false;
// ---------- state over the story ----------
const smoothstep = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
let SUNK = 0, SUNPOS = null;
const T_NIGHT0 = W('m3', 14), T_NIGHT1 = W('m3', 25), LAND = 14;
const FALL = track([[0, [1150]], [VO.m2, [1100]], [VO.m3 - 5, [380]], [VO.m3 - 1.0, [60]], [VO.m3, [LAND]], [VO.m7 - 0.4, [LAND]], [VO.m7 + 4, [-45]], [VO.m7b, [-95]], [VO.m8 - 0.3, [-148]], [VO.m8, [-160]], [VO.m9 - 0.3, [-590]], [VO.m9, [-620]], [VO.m11 - 0.4, [-1990]], [VO.m11, [-2020]], [VO.m12, [-2950]], [FILM, [-2950]]]);
const figY = t => FALL(t)[0] + (t > VO.m3 && t < VO.m3 + 2.5 ? 7 * Math.exp(-(t - VO.m3) * 2.2) * Math.abs(Math.sin((t - VO.m3) * 4.2)) : 0);
const CROSS = BOUND.map(b => { for (let t = 0; t < FILM; t += 0.05) if (FALL(t)[0] <= b) return t; return 1e9; });
const CUT0 = VO.m12 + 0.35, CUTMODE = t => t >= CUT0;
// time of day (cycles): sun up at touchdown, sets for the "night side", then a fast time-lapse of two long days
const SUNU = t => { const e = x => x * x * (3 - 2 * x); if (t < T_NIGHT0) return 0.2; if (t < T_NIGHT1) return 0.2 + 0.55 * e(clamp((t - T_NIGHT0) / (T_NIGHT1 - T_NIGHT0))); if (t < VO.m4) return 0.75; if (t < VO.m4b - 0.3) return 0.75 + 1.0 * clamp((t - VO.m4) / (VO.m4b - 0.3 - VO.m4)); return 1.75; };
const GRND = t => t >= VO.m3 - 6 && t < VO.m7 + 1.0, CRATER = t => t >= VO.m5 - 0.2 && t < VO.m7 + 1.0;
function setScene(t) {
  const y = figY(t), cm = CUTMODE(t); const fall = !cm;
  for (const o of [cloud, stars, horizon, merc, mGlow, sunFar, ...rings, man, shield, STR.m, DUST.m, SUNP.m, PH.m, SPK.m, ICE.m, iceGlow, bowl, rimL, gring, crackG, shockG, loops, fieldArcs, latt, latGlow].flat().filter(Boolean)) o.visible = fall;
  cutG.visible = cm; if (!fall) { return; }
  cloud.material.uniforms.uT.value = t;
  const inShaft = t >= VO.m7 - 1.0; cloud.visible = inShaft; cloud.material.uniforms.uK.value = seg(t, VO.m7 - 1.0, VO.m7 + 0.5); crackG.visible = inShaft; cracks.material.opacity = 0.55 * seg(t, VO.m7 - 0.8, VO.m7 + 0.5) * (1 - seg(y, -150, -230));
  // sun position / light
  const u = SUNU(t), cr = Math.PI * 2 * u, crat = CRATER(t), a_s = (crat ? -5 : -8 * Math.cos(cr)) * Math.PI / 180, e_s = (crat ? 3 : 9 * Math.sin(cr)) * Math.PI / 180; const day = crat ? 1 : smoothstep(-0.02, 0.06, Math.sin(cr));
  SUNP.P.set([8000 * Math.cos(e_s) * Math.sin(a_s), 8000 * Math.sin(e_s), -8000 * Math.cos(e_s) * Math.cos(a_s)]); SUNP.A[0] = (e_s > -0.02 ? 1 : 0); SUNP.g.position.needsUpdate = SUNP.g.aAlpha.needsUpdate = true; SUNP.m.visible = GRND(t) && !inShaft && e_s > -0.03; SUNK = SUNP.m.visible ? day : 0; SUNPOS = V3(SUNP.P[0], SUNP.P[1], SUNP.P[2]);
  const slope = Math.min(5, 1.5 / (0.15 + Math.max(0, Math.sin(e_s) * 3))); for (const mm of [groundMat, ringMat]) { mm.uniforms.uDay.value = day; mm.uniforms.uSl.value = slope; mm.uniforms.uLd.value.set(Math.sin(a_s), -Math.cos(a_s)); }
  merc.material.uniforms.uA.value = 1; for (const mm of [groundMat, ringMat]) mm.uniforms.uDim.value = 0.8; sunFar.visible = t < VO.m2 + 6; mGlow.visible = merc.visible = t < VO.m2 + 8;
  stars.material.uniforms.uK.value = 1 - seg(t, VO.m7 - 0.5, VO.m7 + 1.0); stars.visible = stars.material.uniforms.uK.value > 0.01;
  const hf = (1 - seg(t, VO.m7 - 0.3, VO.m7 + 1.0)); horizon.material.uniforms.uA.value = hf; horizon.visible = hf > 0.01 && !CRATER(t) && t > 1;
  gring.visible = CRATER(t); ringMat.uniforms.uA.value = hf; bowl.visible = rimL.visible = CRATER(t); ICE.m.visible = iceGlow.visible = CRATER(t) && t < VO.m7;
  if (ICE.m.visible) { for (let i = 0; i < ICN; i++) { const tw = Math.sin(t * (2 + hh(i, 4) * 4) + i * 3.1); ICE.A[i] = 0.25 + 0.75 * Math.max(0, tw) ** 3; ICE.S[i] = 3 + 4 * Math.max(0, tw) ** 3; } ICE.g.aAlpha.needsUpdate = ICE.g.aSize.needsUpdate = true; iceGlow.material.uniforms.uK.value = 0.7 + 0.3 * Math.sin(t * 2); }
  // figure + suit
  man.position.set(0, y, -12); const landed = t > VO.m3 + 2.5 && t < VO.m7 - 0.4; man.rotation.z = landed ? 0 : Math.sin(t * 0.8) * 0.45; man.rotation.y = landed ? Math.sin(t * 0.3) * 0.5 : t * 0.6; man.visible = t >= VO.m1 + 0.8;
  const hot = t >= VO.m3 && t < T_NIGHT0 + 2; for (const m of manMeshes) m.material = hot ? FIGH : FIG;
  shield.position.set(0, y + 2, -12); const sh = seg(t, VO.m6 + 1.0, VO.m6 + 2.0); shield.visible = sh > 0; shield.material.uniforms.uA.value = 0.9 * sh * (0.85 + 0.15 * Math.sin(t * 5));
  // speed streaks in the fall
  STR.m.visible = t >= VO.m2 + 2 && t < VO.m3 - 0.2; if (STR.m.visible) { for (let i = 0; i < STN; i++) { const yy = y - 250 + ((i * 37.7 + t * 1100) % 600), a = hh(i, 5) * 6.2832, rr = 40 + hh(i, 9) * 110; STR.P[i * 3] = Math.cos(a) * rr; STR.P[i * 3 + 1] = yy; STR.P[i * 3 + 2] = -12 + Math.sin(a) * rr * 0.6; STR.A[i] = 0.55 * (1 - Math.abs((yy - y) / 330)); } STR.g.position.needsUpdate = STR.g.aAlpha.needsUpdate = true; }
  // touchdown: dust burst + shock rings
  const dt = t - VO.m3; DUST.m.visible = dt > 0 && dt < 4;
  if (DUST.m.visible) for (let i = 0; i < DN; i++) { const a = hh(i, 11) * 6.2832, sp = 25 + hh(i, 12) * 90, r = sp * (1 - Math.exp(-dt * 1.6)), ht = (hh(i, 13) * 30 + 8) * Math.sin(Math.min(1, dt / 2.6) * 3.14159) + 1; DUST.P[i * 3] = Math.cos(a) * r; DUST.P[i * 3 + 1] = ht; DUST.P[i * 3 + 2] = -12 + Math.sin(a) * r * 0.75; DUST.A[i] = 0.45 * Math.max(0, 1 - dt / 4); DUST.S[i] = 5 + 9 * Math.min(1, dt) } DUST.g.position.needsUpdate = DUST.g.aAlpha.needsUpdate = DUST.g.aSize.needsUpdate = true;
  shockG.children.forEach((l, i) => { const d = dt - i * 0.18, k = d > 0 && d < 2.2 ? d / 2.2 : -1; l.visible = k >= 0; if (k >= 0) { l.scale.set(8 + k * 420, 1, 8 + k * 420); l.position.set(0, 0.5, -12); l.material.opacity = 0.9 * (1 - k) ** 1.5; } });
  // outer core flow, magnetic field, inner-core crystal
  loops.forEach((l, i) => { l.rotation.y = t * (0.5 + i * 0.13) * (i % 2 ? -1 : 1); l.visible = t >= VO.m9 - 0.8; }); fieldArcs.visible = t >= VO.m10 - 0.3; fieldArcs.rotation.y = t * 0.2;
  latt.visible = latGlow.visible = y < -2080; latt.rotation.y = t * 0.5; latt.rotation.x = t * 0.2; latGlow.material.uniforms.uK.value = 0.8 + 0.2 * Math.sin(t * 3);
  const inOut = y < -640 && y > -1980; PH.m.visible = inOut; if (inOut) for (let i = 0; i < PHN; i++) { const a = hh(i, 6) * 6.2832 + t * (0.4 + hh(i, 7)), rr = 30 + hh(i, 8) * 140; PH.P[i * 3] = Math.cos(a) * rr; PH.P[i * 3 + 1] = y + (hh(i, 9) - 0.5) * 420; PH.P[i * 3 + 2] = -12 + Math.sin(a) * rr * 0.7; PH.A[i] = 0.7; } PH.g.position.needsUpdate = true;
  SPK.m.visible = y < -2050; if (SPK.m.visible) for (let i = 0; i < SPN; i++) { const pk = Math.pow(Math.max(0, Math.sin(t * 2.2 + i * 1.7)), 6); SPK.P[i * 3] = (hh(i, 1) - 0.5) * 260; SPK.P[i * 3 + 1] = y + (hh(i, 2) - 0.5) * 460; SPK.P[i * 3 + 2] = -12 + (hh(i, 3) - 0.5) * 200; SPK.A[i] = pk * 0.9; SPK.S[i] = 8 + pk * 14; } SPK.g.position.needsUpdate = SPK.g.aAlpha.needsUpdate = SPK.g.aSize.needsUpdate = true;
  rings.forEach((g, i) => { const d = t - CROSS[i], fl = d > 0 && d < 1.4 ? 1 - d / 1.4 : 0; g.visible = inShaft; g.children.forEach(l => l.material.opacity = 0.35 + 0.65 * fl); });
  const kk = inShaft ? 0.10 : 0.0; renderer.setClearColor(new THREE.Color(...colorAt(y).map(v => v * kk + 0.004)), 1);
  root.updateMatrixWorld(true);
}
// ---------- camera ----------
const mainCam = new THREE.PerspectiveCamera(30, PX / PY, 1, 300000); const tgtV = new THREE.Vector3();
function camFrom(arr, cam = mainCam, shake = 0) {
  const [az, el, ld, lx, ly, lz, oy] = arr; const dist = Math.exp(ld); tgtV.set(lx, ly, lz); const a = az * Math.PI / 180, e = el * Math.PI / 180;
  cam.position.set(tgtV.x + Math.sin(a) * Math.cos(e) * dist, tgtV.y + Math.sin(e) * dist, tgtV.z + Math.cos(a) * Math.cos(e) * dist); cam.up.set(0, 1, 0); cam.lookAt(tgtV);
  if (shake) { cam.position.x += Math.sin(shake * 91) * shake * 3; cam.position.y += Math.cos(shake * 77) * shake * 3; }
  cam.near = clamp(dist * 0.02, 0.5, 90); cam.far = 300000; cam.setViewOffset(PX, PY, 0, oy, PX, PY); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); return cam;
}
const lp = (a, b, u) => a + (b - a) * clamp(u);
function camAt(t) {
  const y = figY(t), u = (a, b) => eio(seg(t, a, b)); let az, el, d, ty = y, tx = 0, tz = 0, oy = 150;
  if (CUTMODE(t)) { const k = u(CUT0, FILM - 3); return camFrom([lp(-12, 14, k), lp(6, 2, k), L_(lp(6300, 5900, k)), 0, -9000 + 135, 0, 120]); }
  const shake = Math.exp(-Math.max(0, t - VO.m3) * 3.5) * (t >= VO.m3 ? 1 : 0);
  if (t < VO.m2) { az = lp(8, 2, u(0, VO.m2)); el = 6; d = lp(3400, 3000, u(0, VO.m2)); ty = lp(1150, 1100, u(0, VO.m2)); tz = -420 * 0.3; }
  else if (t < VO.m3) { const k = u(VO.m2, VO.m3 - 0.6); az = lp(2, 0, k); el = lp(6, 4, k); d = lp(3000, 160, Math.pow(k, 0.8)); ty = y - lp(0, -10, k); tz = lp(-120, -12, k); }
  else if (t < VO.m5 - 0.2) { az = lp(0, 7, u(VO.m3, VO.m5)); el = 5; d = lp(170, 190, u(VO.m3, VO.m5)); ty = 34; tz = -12; oy = 120; }
  else if (t < VO.m6) { const k = u(VO.m5, VO.m6); az = lp(-14, 12, k); el = lp(24, 18, k); d = lp(230, 190, k); ty = -4; tx = 0; tz = -70; }
  else if (t < VO.m7 - 0.4) { const k = u(VO.m6, VO.m7 - 0.4); az = lp(12, 0, k); el = lp(18, 6, k); d = lp(190, 120, k); ty = 20; tz = -12; }
  else { az = 14 + 8 * Math.sin(t * 0.25); el = 3.5; d = 340 + 30 * Math.sin(t * 0.17); ty = y - 6; }
  return camFrom([az, el, L_(d), tx, ty, tz, oy], mainCam, shake);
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
function topBar(t) { c.save(); c.beginPath(); c.arc(96, 112, 36, 0, Math.PI * 2); c.clip(); c.drawImage(LOGO, 60, 76, 72, 72); c.restore(); c.beginPath(); c.arc(96, 112, 38, 0, Math.PI * 2); c.lineWidth = 3; c.strokeStyle = '#59c8ff'; c.stroke(); text('ZAPZAPPER', 150, 124, font(700, 32, SANS), '#eaf6ff', { ls: 3 }); text('MERCURY · ONE-WAY TRIP', 1010, 122, font(500, 24, MONO), '#8fb4cc', { align: 'right', ls: 1 }); }


// ---------- layer table (schematic depth; numbers only where measured or modelled, and said so) ----------
const PL = 'rgba(4,8,20,0.80)', EDGE = 'rgba(89,200,255,0.85)', TX = '#eaf6ff', DIM = '#8fb4cc', CY = '#59c8ff', OR = '#ffa05c';
const LINFO = [
  { y0: 1e9, y1: 0, n: 'Mercury', rows: [], note: '' },
  { y0: 0, y1: -150, n: 'Crust', rows: [['AVG. DEPTH', '≈ 35 km'], ['SURFACE', 'Cratered and cracked']], note: 'Cooling shrinks the planet: cliffs and cracks' },
  { y0: -150, y1: -600, n: 'Mantle', rows: [['STATE', 'Solid rock']], note: 'Silicate rock between crust and core' },
  { y0: -600, y1: -2000, n: 'Outer core', rows: [['STATE', 'Liquid metal'], ['CORE WIDTH', '≈ 4,000 km']], note: 'Its motion helps make the magnetic field' },
  { y0: -2000, y1: -3101, n: 'Inner core', rows: [['STATE', 'Solid iron'], ['WIDTH', '≈ 2,000 km']], note: 'The whole planet is 4,880 km across' }];
const layerAt = y => LINFO.find(L => y <= L.y0 && y > L.y1) || LINFO[LINFO.length - 1];
const fadeCut = t => 1 - seg(t, CUT0 - 0.3, CUT0 + 0.2);
function hud(t) {
  const a = seg(t, VO.m7 - 0.2, VO.m7 + 0.4) * fadeCut(t); if (a <= 0) return; const L = layerAt(figY(t)); c.save(); c.globalAlpha = a;
  rr(50, 180, 760, 250, 20, PL, EDGE, 3); text(L.n, 80, 252, font(800, 52), TX);
  L.rows.forEach(([k, v], i) => { text(k, 80, 316 + i * 50, font(500, 24, MONO), DIM, { ls: 1 }); text(v, 300, 318 + i * 50, font(700, 34), i ? TX : CY); });
  if (L.note) text(L.note, 80, 412, font(600, 26), DIM); c.restore();
}
function gauge(t) {
  const a = seg(t, VO.m7 - 0.2, VO.m7 + 0.4) * fadeCut(t); if (a <= 0) return; c.save(); c.globalAlpha = a;
  const X = 990, Y0 = 620, Y1 = 1250, f = y => Y0 + (Y1 - Y0) * (0 - y) / 3100;
  BOUND.forEach((b, i) => { const y1 = i + 1 < BOUND.length ? BOUND[i + 1] : -3100, col = colorAt(b - 6).map(v => Math.round(v * 255)); c.fillStyle = `rgba(${col[0]},${col[1]},${col[2]},0.55)`; c.fillRect(X - 12, f(b), 24, f(y1) - f(b)); c.strokeStyle = 'rgba(255,255,255,0.35)'; c.lineWidth = 1.5; c.strokeRect(X - 12, f(b), 24, f(y1) - f(b)); });
  const y = clamp(figY(t), -3100, 0); c.fillStyle = '#ffffff'; c.shadowColor = '#59c8ff'; c.shadowBlur = 16; c.beginPath(); c.arc(X, f(y), 12, 0, Math.PI * 2); c.fill(); c.shadowBlur = 0;
  text('SCHEMATIC SCALE', X + 14, Y1 + 40, font(500, 22), DIM, { align: 'right' }); c.restore();
}
function shieldLabel(t) {
  const a = seg(t, VO.m6 + 1.5, VO.m6 + 2.5) * fadeCut(t); if (a <= 0) return; const p = proj3(V3(0, figY(t), -12)); c.save(); c.globalAlpha = a;
  c.strokeStyle = CY; c.lineWidth = 2; c.beginPath(); c.moveTo(p[0] + 70, p[1] - 70); c.lineTo(p[0] + 120, p[1] - 120); c.lineTo(p[0] + 330, p[1] - 120); c.stroke();
  text('IMAGINED SUIT', p[0] + 130, p[1] - 130, font(700, 30), CY, { stroke: 'rgba(2,4,12,0.9)', lw: 8 }); c.restore();
}
function title(t) {
  const a = seg(t, 0.5, 1.0) * (1 - seg(t, VO.m1 + 6, VO.m1 + 7)); if (a <= 0) return; c.save(); c.globalAlpha = a; rr(60, 190, 960, 240, 22, PL, EDGE, 3); text('Falling into', 100, 318, font(800, 84), TX); text('Mercury', 100, 410, font(800, 110), OR); c.restore();
}
function panel(a, y0, s, col = OR) { c.save(); c.globalAlpha = a; rr(50, y0, 980, 100, 18, PL, col, 3); text(s, 80, y0 + 66, font(700, 38), TX); c.restore(); }
function noteBar(t) {
  const items = [[VO.m3 + 0.8, T_NIGHT0, 'No air: the sky stays black, even at noon', 190], [VO.m7b - 0.2, VO.m8, 'Deepest hole ever drilled on Earth ≈ 12 km', 450], [VO.m9, VO.m10, 'Core ≈ 4,000 km wide · planet 4,880 km across', 450], [VO.m10, VO.m11, "Magnetic field ≈ 1% of Earth's", 450]];
  for (const [a, b, s, y0] of items) { const k = seg(t, a, a + 0.4) * (1 - seg(t, b - 0.3, b)); if (k > 0) panel(k, y0, s); }
}
function speedo(t) {
  const a = seg(t, VO.m2 + 1.5, VO.m2 + 2.2) * (1 - seg(t, VO.m3 + 0.2, VO.m3 + 0.9)); if (a <= 0) return; const v = 4.3 * eo(seg(t, VO.m2 + 1, VO.m3 - 0.4));
  c.save(); c.globalAlpha = a; rr(50, 190, 620, 250, 20, PL, OR, 3); text('SPEED', 80, 245, font(500, 26, MONO), DIM, { ls: 2 }); text(v.toFixed(1), 80, 360, font(800, 130), TX); text('km/s', 330, 360, font(700, 52), OR); text('≈ 15,500 km/h', 80, 415, font(600, 30), DIM); c.restore();
}
function thermo(t) {
  const a = seg(t, VO.m3 + 0.3, VO.m3 + 1.0) * (1 - seg(t, VO.m5 - 0.6, VO.m5 - 0.1)); if (a <= 0) return; const sd = Math.sin(Math.PI * 2 * SUNU(t)), day = smoothstep(-0.12, 0.12, sd), T = -180 + 610 * day;
  c.save(); c.globalAlpha = a; const X = 870, Y0 = 560, Y1 = 1260, f = T0 => Y1 - (Y1 - Y0) * (T0 + 180) / 610;
  rr(X - 18, Y0 - 12, 36, Y1 - Y0 + 24, 18, 'rgba(4,8,20,0.8)', EDGE, 3); const g = c.createLinearGradient(0, Y0, 0, Y1); g.addColorStop(0, '#ff6a2a'); g.addColorStop(0.5, '#ffd080'); g.addColorStop(1, '#4fa8ff'); c.fillStyle = g; c.beginPath(); c.roundRect(X - 10, f(T), 20, Y1 - f(T) + 6, 10); c.fill();
  c.beginPath(); c.arc(X, Y1 + 20, 30, 0, 7); c.fillStyle = T > 125 ? '#ff6a2a' : '#4fa8ff'; c.fill();
  for (const [v, s] of [[430, 'DAY ≈ 430 °C'], [-180, 'NIGHT ≈ −180 °C']]) { c.strokeStyle = 'rgba(255,255,255,0.6)'; c.lineWidth = 2; c.beginPath(); c.moveTo(X - 28, f(v)); c.lineTo(X - 50, f(v)); c.stroke(); text(s, X - 60, f(v) + 9, font(700, 30), v > 0 ? OR : CY, { align: 'right', stroke: 'rgba(2,4,12,0.9)', lw: 7 }); }
  text(Math.round(T) + ' °C', X + 52, f(T) + 12, font(800, 40), TX, { stroke: 'rgba(2,4,12,0.9)', lw: 8 }); c.restore();
}
function daydial(t) {
  const a = seg(t, VO.m4, VO.m4 + 0.5) * (1 - seg(t, VO.m4b - 0.4, VO.m4b)); const b = seg(t, VO.m4b, VO.m4b + 0.5) * (1 - seg(t, VO.m5 - 0.7, VO.m5 - 0.2)); if (a > 0) {
    const k = clamp((SUNU(t) - 0.75)), ang = Math.PI * 2 * k - Math.PI / 2; c.save(); c.globalAlpha = a; rr(50, 190, 980, 250, 20, PL, OR, 3);
    c.strokeStyle = DIM; c.lineWidth = 3; c.beginPath(); c.arc(190, 315, 80, 0, 7); c.stroke(); c.fillStyle = '#ffd36a'; c.shadowColor = '#ffb040'; c.shadowBlur = 18; c.beginPath(); c.arc(190 + 80 * Math.cos(ang), 315 + 80 * Math.sin(ang), 17, 0, 7); c.fill(); c.shadowBlur = 0; c.fillStyle = '#7d8aa0'; c.beginPath(); c.arc(190, 315, 18, 0, 7); c.fill();
    text('ONE DAY (SUNRISE TO SUNRISE)', 330, 262, font(500, 24, MONO), DIM, { ls: 1 }); text('DAY ' + Math.round(176 * k), 330, 340, font(800, 76), TX); text('of 176 Earth days = 2 Mercury years', 330, 396, font(600, 30), OR); c.restore(); }
  if (b > 0) { const ang = Math.PI * 2 * 1.2 * seg(t, VO.m4b, VO.m4b + 6) * 0.9 - Math.PI / 2 + 0, days = Math.round(88 * clamp(seg(t, VO.m4b, VO.m4b + 5.2))); c.save(); c.globalAlpha = b; rr(50, 190, 980, 250, 20, PL, OR, 3);
    c.strokeStyle = DIM; c.lineWidth = 3; c.beginPath(); c.ellipse(190, 315, 100, 70, 0, 0, 7); c.stroke(); c.fillStyle = '#ffd36a'; c.shadowColor = '#ffb040'; c.shadowBlur = 20; c.beginPath(); c.arc(190, 315, 20, 0, 7); c.fill(); c.shadowBlur = 0;
    const th = Math.PI * 2 * clamp(seg(t, VO.m4b, VO.m4b + 5.2)) - Math.PI / 2; c.fillStyle = '#c9c2b8'; c.beginPath(); c.arc(190 + 100 * Math.cos(th), 315 + 70 * Math.sin(th), 11, 0, 7); c.fill();
    text('ONE YEAR (ONE ORBIT)', 330, 262, font(500, 24, MONO), DIM, { ls: 1 }); text(days + ' days', 330, 340, font(800, 76), TX); text('the fastest year of any planet', 330, 396, font(600, 30), OR); c.restore(); }
}
function iceLabel(t) {
  const a = seg(t, VO.m5 + 3, VO.m5 + 3.8) * (1 - seg(t, VO.m6 - 0.4, VO.m6 + 0.2)); if (a <= 0) return; const p = proj3(V3(0, -22, -95)); c.save(); c.globalAlpha = a;
  c.strokeStyle = '#9fe6ff'; c.lineWidth = 2; c.beginPath(); c.moveTo(p[0] + 20, p[1] - 10); c.lineTo(p[0] + 110, p[1] - 110); c.lineTo(p[0] + 330, p[1] - 110); c.stroke();
  text('WATER ICE', p[0] + 120, p[1] - 122, font(800, 38), '#bfefff', { stroke: 'rgba(2,4,12,0.9)', lw: 9 }); text('permanently shadowed crater', p[0] + 120, p[1] - 80, font(600, 26), TX, { stroke: 'rgba(2,4,12,0.9)', lw: 7 }); c.restore();
}
function flare(t) {
  let k = 0, P = null; if (t < VO.m2 + 6) { k = (1 - seg(t, VO.m2 + 3, VO.m2 + 6)) * seg(t, 0, 1); P = V3(-1700, 1700, -900); } else if (GRND(t) && SUNPOS && !(t >= VO.m7 - 0.5)) { k = SUNK; P = SUNPOS; } if (k <= 0.01 || !P) return;
  const p = proj3(P); if (p[2] > 1) return; c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(p[0], p[1], 0, p[0], p[1], 300); g.addColorStop(0, `rgba(255,240,200,${0.55 * k})`); g.addColorStop(1, 'rgba(255,200,120,0)'); c.fillStyle = g; c.fillRect(p[0] - 300, p[1] - 300, 600, 600);
  const h = c.createLinearGradient(p[0] - 560, 0, p[0] + 560, 0); h.addColorStop(0, 'rgba(255,220,160,0)'); h.addColorStop(0.5, `rgba(255,240,210,${0.75 * k})`); h.addColorStop(1, 'rgba(255,220,160,0)'); c.fillStyle = h; c.fillRect(p[0] - 560, p[1] - 3, 1120, 6); c.fillRect(p[0] - 300, p[1] - 1, 600, 2); c.restore();
}
function pullback(t) {
  const a = seg(t, CUT0 + 0.5, CUT0 + 1.2); if (a <= 0) return; c.save(); c.globalAlpha = a;
  const labs = [['Solid inner core', '≈ 2,000 km wide', 0.2, W('m12', 12)], ['Liquid outer core', 'the core is ≈ 4,000 km wide', 0.62, W('m12', 14)], ['Mantle + crust', 'a thin shell of rock', 0.93, W('m12', 18)]];
  labs.forEach(([n, v, f, tt0]) => { const p = proj3(V3(0, -9000 - CUTR * f, 1)); popIn(seg(t, tt0 - 0.2, tt0 + 0.3), p[0] + 40, p[1], () => { c.strokeStyle = '#ffffff'; c.lineWidth = 2; c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(p[0] + 60, p[1]); c.stroke(); text(n, p[0] + 70, p[1] + 4, font(700, 36), '#ffffff', { stroke: 'rgba(2,4,12,0.9)', lw: 9 }); text(v, p[0] + 70, p[1] + 40, font(600, 26), '#ffe9a0', { stroke: 'rgba(2,4,12,0.9)', lw: 7 }); }); });
  text('PROPORTIONS APPROXIMATE · THE CORE IS MOST OF THE PLANET', 540, 1700, font(500, 24), DIM, { align: 'center' }); c.restore();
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
function flash(t) { let k = 0; for (const ct of CROSS) { const d = t - ct; if (d > 0 && d < 0.5) k = Math.max(k, (1 - d / 0.5) * 0.28); } const di = t - VO.m3; if (di > 0 && di < 0.7) k = Math.max(k, 1 - di / 0.7); const f = Math.abs(t - CUT0); if (f < 0.35) k = Math.max(k, 1 - f / 0.35); if (k > 0) { c.save(); c.globalAlpha = k; c.fillStyle = f < 0.35 ? '#000' : '#ffffff'; c.fillRect(0, 0, PX, PY); c.restore(); } }
const glC = document.getElementById('gl');
function frameAt(T) {
  drawPaper(); c.clearRect(0, 0, PX, PY); const on3 = T < VO.c1 - 0.2; glC.style.opacity = on3 ? 1 : 0;
  if (on3) { setScene(T); camAt(T); renderer.render(scene, mainCam);
    c.save(); c.globalCompositeOperation = 'lighter'; c.filter = 'blur(18px)'; c.globalAlpha = 0.40; c.drawImage(glC, 0, 0); c.filter = 'blur(5px)'; c.globalAlpha = 0.20; c.drawImage(glC, 0, 0); c.restore();
    flare(T); topBar(T); title(T); speedo(T); thermo(T); daydial(T); noteBar(T); iceLabel(T); hud(T); gauge(T); shieldLabel(T); pullback(T); flash(T); }
  ctaCard(T); if (T < VO.c1 - 0.1) captions(T);
}
function buildEV() {
  const ev = [{ t: 0.3, type: 'whoosh', d: 0.6, pan: 0 }, { t: VO.m2 + 0.5, type: 'pull', d: VO.m3 - VO.m2 - 0.5, pan: 0 }, { t: VO.m3, type: 'impact', pan: 0 }, { t: VO.m3 + 1.0, type: 'sizzle', d: T_NIGHT0 - VO.m3 - 1, pan: 0 }, { t: T_NIGHT0 + 0.8, type: 'cold', d: 3, pan: 0 },
    { t: VO.m4, type: 'clock', d: VO.m4b - VO.m4 - 0.3, pan: 0 }, { t: VO.m4b, type: 'orbit', d: 5.2, pan: 0 }, { t: VO.m5, type: 'ice', d: VO.m6 - VO.m5, pan: 0 }, { t: VO.m6 + 1.2, type: 'latch', pan: 0 }, { t: VO.m6 + 1.6, type: 'seat', pan: 0, v: 0.8 },
    { t: VO.m7 - 0.2, type: 'crack', pan: 0 }, { t: VO.m7 + 0.4, type: 'drill', d: VO.m8 - VO.m7 - 0.4, pan: 0 }, { t: VO.m8, type: 'rumble', d: VO.m9 - VO.m8, pan: 0 }, { t: VO.m9 - 0.2, type: 'boom', pan: 0 }, { t: VO.m9 + 0.5, type: 'gurgle', d: VO.m11 - VO.m9 - 0.5, pan: 0 }, { t: VO.m10, type: 'hum', d: VO.m11 - VO.m10, pan: 0 },
    { t: VO.m11 - 0.2, type: 'boom', pan: 0 }, { t: VO.m11, type: 'heart', d: VO.m12 - VO.m11, pan: 0 }, { t: CUT0 - 0.2, type: 'whoosh', d: 1.2, pan: 0 }];
  for (const id of ['m7', 'm8', 'm9', 'm11']) ev.push({ t: VO[id], type: 'tick', pan: 0.2 });
  return ev.filter(e => e.t >= FROM && e.t < TO).sort((a, b) => a.t - b.t).map(e => ({ ...e, t: +(e.t - FROM).toFixed(4) }));
}
window.DUR = +(TO - FROM).toFixed(4); window.TEXTS = () => []; window.render = (t) => frameAt(FROM + t);
await Promise.all([[800, 20, 'Plex Sans'], [600, 20, 'Plex Sans'], [700, 20, 'Plex Sans'], [500, 20, 'Plex Sans'], [500, 20, 'Plex Mono']].map(([w, s, f]) => document.fonts.load(`${w} ${s}px "${f}"`, 'ABC abc 0123 ≈ °C ✓')));
await document.fonts.ready; window.EV = buildEV(); window.render(0); window.READY = true;
