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
void main(){ vec3 p = position; if (uWind>0.5){ float yy=p.y; float atm = step(-380.0, yy); float w = atm*(8.0 + 70.0*smoothstep(-380.0, 0.0, yy)); p.x = mod(p.x + uT*w + 280.0, 560.0) - 280.0;
    float man = step(yy, -480.0)*step(-1400.0, yy); float cor = step(yy, -1400.0);
    p.z += atm*sin(uT*0.4+yy*0.05)*8.0 + cor*26.0*cos(uT*0.5+yy*0.013+p.x*0.01); p.x += cor*20.0*sin(uT*0.4+yy*0.017+p.z*0.012); p.y += man*22.0*sin(uT*0.6+p.x*0.02+p.z*0.025) + atm*4.0*sin(uT*0.5 + p.x*0.03); }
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


// ---- Mars: red planet globe ----
const MARSM = new THREE.ShaderMaterial({ vertexShader: `varying vec3 vP; varying vec3 vN; varying vec3 vV; void main(){ vP=position; vN=normalize(normalMatrix*normal); vec4 mv=modelViewMatrix*vec4(position,1.0); vV=normalize(-mv.xyz); gl_Position=projectionMatrix*mv; }`,
  fragmentShader: `uniform float uT; uniform float uA; varying vec3 vP; varying vec3 vN; varying vec3 vV; ${NOISE}
  void main(){ vec3 n=normalize(vP); float lon=atan(n.z,n.x), lat=asin(n.y); vec2 q=vec2((lon+0.4)*2.2, lat*3.4);
    float f1 = vn(q*1.5)*0.55 + vn(q*4.0+5.0)*0.30 + vn(q*9.0+2.0)*0.15; vec3 c = mix(vec3(0.80,0.38,0.16), vec3(0.50,0.22,0.10), smoothstep(0.35,0.7,f1));
    float dark = smoothstep(0.58,0.70, vn(q*1.1+11.0)*0.7+vn(q*3.0)*0.3); c = mix(c, vec3(0.26,0.13,0.09), dark*0.75);
    float sc = vn(vec2(lon*5.0, 0.5))*0.15; float pol = smoothstep(1.28+sc,1.40+sc,abs(lat)); c = mix(c, vec3(0.96,0.94,0.92), pol);
    float cn = abs(vn(vec2(q.x*0.9, lat*18.0+3.0))-0.5); float can = smoothstep(0.02,0.0,abs(lat+0.12)-0.015+0.02*vn(vec2(lon*9.0,1.0))) * smoothstep(0.1,0.4,sin(lon*1.7+0.6)*0.5+0.5); c = mix(c, vec3(0.20,0.09,0.06), can*0.8);
    vec3 N=normalize(vN); vec3 L=normalize(vec3(-0.8,0.3,0.6)); float lit = 0.07 + 0.98*smoothstep(-0.1,0.55,dot(N,L)); float rim=pow(1.0-abs(dot(N,normalize(vV))),3.0);
    vec3 col = c*lit + vec3(1.0,0.62,0.38)*rim*0.7*(0.25+0.75*smoothstep(-0.3,0.4,dot(N,L))); gl_FragColor=vec4(col,uA); }`,
  transparent: true, uniforms: { uT: { value: 0 }, uA: { value: 1 } } });
const VENM = MARSM;
function genVenusTex(W = 1024) {
  const r = mulberry(31); function layer(F) { const g = new Float32Array(F * F); for (let i = 0; i < g.length; i++) g[i] = r(); return (x, y) => { x = x * F; y = y * F; const x0 = Math.floor(x), y0 = Math.floor(y), fx = x - x0, fy = y - y0, sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy), a = (i, j) => g[((j % F + F) % F) * F + ((i % F + F) % F)]; return (a(x0, y0) * (1 - sx) + a(x0 + 1, y0) * sx) * (1 - sy) + (a(x0, y0 + 1) * (1 - sx) + a(x0 + 1, y0 + 1) * sx) * sy; }; }
  const L = [4, 8, 16, 32, 64].map(layer), V = [6, 12].map(layer), D = new Uint8Array(W * W * 4);
  for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) { const u = x / W, v = y / W; let h = 0, am = 0.5, sum = 0; for (const l of L) { h += l(u, v) * am; sum += am; am *= 0.55; } h /= sum; const rid = 1 - Math.abs(2 * V[0](u, v) - 1); const cr = Math.abs(V[1](u + 0.37, v + 0.11) - 0.5) < 0.012 ? 1 : 0; const k = (y * W + x) * 4; D[k] = Math.max(0, Math.min(255, (0.65 * h + 0.35 * rid * rid) * 255)); D[k + 1] = cr * 255; D[k + 2] = 0; D[k + 3] = 255; }
  const t = new THREE.DataTexture(D, W, W, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t;
}
const VTEX = genVenusTex();
const VGR = new THREE.ShaderMaterial({ vertexShader: `varying vec3 vP; varying float vZ; void main(){ vP=position; vec4 mv=modelViewMatrix*vec4(position,1.0); vZ=-mv.z; gl_Position=projectionMatrix*mv; }`,
  fragmentShader: `uniform sampler2D uTex; uniform float uA; uniform float uPulse; varying vec3 vP; varying float vZ;
  void main(){ vec2 uv=vP.xz/1500.0; vec4 t0=texture2D(uTex,uv); float h1=texture2D(uTex,uv+vec2(0.003,0.002)).r; float slope=(t0.r-h1)*2.2;
    vec3 alb=mix(vec3(0.30,0.12,0.06), vec3(0.80,0.42,0.20), smoothstep(0.3,0.8,t0.r)); vec3 col=alb*(0.95+slope*1.6);
    float f=1.0-exp(-vZ*0.0042); col=mix(col, vec3(0.50,0.28,0.17), f); gl_FragColor=vec4(col,uA); }`,
  transparent: true, uniforms: { uTex: { value: VTEX }, uA: { value: 1 }, uPulse: { value: 0 } } });
// ---------- helpers ----------
const box = (w, h, d, x, y, z) => new THREE.BoxGeometry(w, h, d).translate(x, y + h / 2, z);
function clean(g) { g = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k); if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2)); return g; }
function add(group, geos, m) { if (!geos.length) return null; const mesh = new THREE.Mesh(mergeGeometries(geos.map(clean)), m); mesh.frustumCulled = false; group.add(mesh); return mesh; }
const rng = mulberry(5);
const hh = (a, b) => { const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return x - Math.floor(x); };
const smoothstep = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
// ---------- the column (schematic): upper air 0..-150 | lower air -380 | SURFACE | crust -480 | mantle -1400 | liquid core -2300 | inner core ----------
const SURF = -380, BOUND = [0, -150, -380, -480, -1400, -2300];
const STOPS = [[0, [0.95, 0.65, 0.5]], [-149, [0.95, 0.62, 0.42]], [-151, [1.0, 0.6, 0.35]], [-379, [0.95, 0.55, 0.3]], [-381, [0.8, 0.45, 0.25]], [-479, [0.6, 0.4, 0.3]], [-481, [1.0, 0.4, 0.15]], [-1399, [1.0, 0.38, 0.12]], [-1401, [1.0, 0.78, 0.3]], [-2299, [1.0, 0.75, 0.25]], [-2301, [1.0, 0.97, 0.85]], [-3400, [1.0, 0.97, 0.88]]];
function colorAt(y) { if (y >= STOPS[0][0]) return STOPS[0][1]; for (let i = 0; i < STOPS.length - 1; i++) { const [y0, c0] = STOPS[i], [y1, c1] = STOPS[i + 1]; if (y <= y0 && y >= y1) { const u = (y0 - y) / (y0 - y1); return c0.map((v, k) => v + (c1[k] - v) * u); } } return STOPS[STOPS.length - 1][1]; }
function layerCloud(LAY, NT) { const P = [], C = [], S = [], A = []; for (const [y0, y1, fr, sz, al] of LAY) for (let i = 0, n = Math.round(NT * fr); i < n; i++) { const y = y0 + (y1 - y0) * rng(), x = (rng() - 0.5) * 540, z = (rng() - 0.5) * 520, col = colorAt(y); P.push(x, y, z); C.push(...col); S.push(sz[0] + rng() * (sz[1] - sz[0])); A.push(al[0] + rng() * (al[1] - al[0])); } return makePoints(P, C, S, A, 1, 0); }
const cloudA = layerCloud([[130, 0, 0.03, [14, 34], [0.03, 0.06]], [0, -150, 0.12, [6, 16], [0.03, 0.08]], [-150, -380, 0.38, [10, 26], [0.04, 0.10]]], 26000);
const cloudI = layerCloud([[-380, -480, 0.12, [3, 8], [0.2, 0.4]], [-480, -1400, 0.34, [8, 20], [0.07, 0.14]], [-1400, -2300, 0.26, [8, 22], [0.07, 0.14]], [-2300, -3400, 0.28, [10, 30], [0.05, 0.10]]], 22000);
{ const P = [], C = [], S = [], A = []; for (let i = 0; i < 6000; i++) { const u = rng() * 2 - 1, th = rng() * Math.PI * 2, r = 40000, s = Math.sqrt(1 - u * u); P.push(r * s * Math.cos(th), Math.abs(u) * r * 0.9 + 600, r * s * Math.sin(th)); const b = 0.5 + rng() * 0.5; C.push(b, b, b * 1.05); S.push(22 + rng() * 40); A.push(0.9); }
  var stars = makePoints(P, C, S, A, 0, 1); }
function dots(n, col, sz, al) { const C = []; for (let i = 0; i < n; i++) C.push(...col); const m = makePoints(new Array(n * 3).fill(0), C, new Array(n).fill(sz), new Array(n).fill(al), 0, 0); m.renderOrder = 16; const g = m.geometry.attributes; return { m, P: g.position.array, A: g.aAlpha.array, S: g.aSize.array, g }; }
// magma veins in the crust
const crackG = new THREE.Group(); root.add(crackG);
{ const pos = []; for (let k = 0; k < 120; k++) { let x = (rng() - 0.5) * 520, y = SURF - rng() * 80, z = -12 + (rng() - 0.5) * 320; for (let s = 0; s < 6; s++) { const nx = x + (rng() - 0.5) * 70, ny = y - 6 - rng() * 22, nz = z + (rng() - 0.5) * 40; pos.push(x, y, z, nx, Math.max(ny, -478), nz); x = nx; y = Math.max(ny, -478); z = nz; } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); var cracks = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: new THREE.Color(0.9, 0.5, 0.3), transparent: true, blending: THREE.AdditiveBlending, depthTest: false, opacity: 0.6 })); cracks.frustumCulled = false; crackG.add(cracks); }
// the ground (volcanic plains) with volcano silhouettes
const groundMat = VGR.clone(); const horizon = new THREE.Mesh(new THREE.SphereGeometry(60000, 128, 64), groundMat); horizon.position.set(0, -60000 + SURF, 0); horizon.frustumCulled = false; root.add(horizon);
const volcG = new THREE.Group(); root.add(volcG);
for (const [x, z, h, r] of [[-900, -3600, 520, 1500], [420, -1500, 110, 330], [-300, -900, 70, 260], [150, -2200, 140, 420]]) { const cone = new THREE.Mesh(new THREE.ConeGeometry(r, h, 40), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.30, 0.13, 0.07) })); cone.position.set(x, SURF + h / 2, z); volcG.add(cone); }
{ const cal = new THREE.Mesh(new THREE.CylinderGeometry(150, 190, 14, 32), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.18, 0.08, 0.05) })); cal.position.set(-900, SURF + 516, -3600); volcG.add(cal); }
// Perseverance-style rover + Ingenuity-style helicopter
const lander = new THREE.Group(); root.add(lander); lander.position.set(34, SURF, -26);
const LMAT = fres([1.0, 0.8, 0.6], [0.08, 0.05, 0.03], 1.6, 1.6); LMAT.depthTest = false; LMAT.transparent = true;
add(lander, [box(22, 8, 14, 0, 6, 0), box(10, 4, 8, 2, 14, 0), new THREE.CylinderGeometry(0.6, 0.6, 14, 6).translate(-7, 20, 0), box(5, 3, 3, -7, 26, 0), ...[-9, 0, 9].flatMap(x => [-8.5, 8.5].map(z => new THREE.CylinderGeometry(3.4, 3.4, 2.4, 14).rotateX(Math.PI / 2).translate(x, 3.4, z)))], LMAT).renderOrder = 19;
const heliG = new THREE.Group(); root.add(heliG); heliG.position.set(-36, SURF, -20);
add(heliG, [box(5, 5, 5, 0, 3, 0), new THREE.CylinderGeometry(0.4, 0.4, 7, 6).translate(0, 11, 0), box(38, 0.5, 1.6, 0, 14.5, 0), box(38, 0.5, 1.6, 0, 16.5, 0).rotateY(Math.PI / 2)], LMAT).renderOrder = 19;
const phobos = new THREE.Mesh(new THREE.IcosahedronGeometry(22, 2), fres([0.95, 0.9, 0.85], [0.16, 0.15, 0.15], 1.8, 1.5)); phobos.material.depthTest = false; phobos.material.transparent = true; phobos.renderOrder = 18; phobos.scale.set(1.1, 0.85, 0.9); phobos.frustumCulled = false; root.add(phobos);
{ const p = phobos.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const k = 1 + 0.12 * Math.sin(p.getX(i) * 0.4 + p.getZ(i) * 0.3) * Math.cos(p.getY(i) * 0.5); p.setXYZ(i, p.getX(i) * k, p.getY(i) * k, p.getZ(i) * k); } p.needsUpdate = true; }
// particles: horizontal wind streaks (cloud tops), acid droplets, dust, ghost motes (core), seismic rings (core)
const WN = 160, WND = dots(WN, [1.0, 0.6, 0.35], 7, 0.4), DN = 4, DRP = dots(DN, [1.0, 0.8, 0.5], 4.0, 0.9), UN = 120, DUST = dots(UN, [0.8, 0.45, 0.25], 7, 0.5), GN = 90, GH = dots(GN, [1.0, 0.9, 0.6], 6, 0.7), AN = 4, AUR = dots(AN, [0.3, 1.0, 0.6], 7, 0.6), issG = new THREE.Group();
const fieldG = new THREE.Group(); root.add(fieldG); for (let i = 0; i < 6; i++) { const A = 60 + i * 28, pts = []; for (let k = 0; k <= 80; k++) { const a = k / 80 * 6.2832; pts.push(V3(Math.cos(a) * A * 0.55, Math.sin(a) * 240, 0)); } const l = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: new THREE.Color(0.7, 0.8, 1.0), transparent: true, blending: THREE.AdditiveBlending, depthTest: false, opacity: 0 })); l.frustumCulled = false; l.rotation.y = i * 0.52; fieldG.add(l); }
const sonarG = new THREE.Group(); root.add(sonarG); for (let i = 0; i < 4; i++) { const pts = Array.from({ length: 97 }, (_, k) => V3(Math.cos(k / 96 * 6.2832), Math.sin(k / 96 * 6.2832) * 0.0, Math.sin(k / 96 * 6.2832) * 0.8)); const l = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0xffe9a0, transparent: true, blending: THREE.AdditiveBlending, depthTest: false, opacity: 0 })); l.frustumCulled = false; sonarG.add(l); }
const rings = BOUND.map((y, i) => { const col = colorAt(y - 6), g = new THREE.Group(); for (const R of [130, 280]) { const pts = []; for (let k = 0; k <= 96; k++) pts.push(V3(Math.cos(k / 96 * 6.2832) * R, 0, -12 + Math.sin(k / 96 * 6.2832) * R * 0.9)); const m = new THREE.LineBasicMaterial({ color: new THREE.Color(...col), transparent: true, blending: THREE.AdditiveBlending, depthTest: false, opacity: 0.5 }); const l = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(pts), m); l.frustumCulled = false; g.add(l); } g.position.y = y; root.add(g); return g; });
// ---------- the falling figure + imagined suit ----------
const FIG = fres([0.45, 0.9, 1.0], [0.05, 0.16, 0.26], 1.6, 2.6), FIGH = fres([1.0, 0.55, 0.2], [0.12, 0.04, 0.01], 1.4, 2.0), FIGA = fres([0.55, 1.0, 0.8], [0.04, 0.14, 0.10], 1.5, 2.4);
for (const m of [FIG, FIGH, FIGA]) { m.depthTest = false; m.transparent = true; }
const man = new THREE.Group(); root.add(man); const manMeshes = [];
manMeshes.push(add(man, [new THREE.SphereGeometry(2.4, 18, 12).translate(0, 9.2, 0), box(5.6, 7.6, 3.2, 0, 1.2, 0), box(1.7, 7.2, 1.9, -1.3, -7, 0), box(1.7, 7.2, 1.9, 1.3, -7, 0)], FIG));
manMeshes.push(add(man, [box(1.5, 6.6, 1.7, -3.9, 1.6, 0).rotateZ(0.3), box(1.5, 6.6, 1.7, 3.9, 1.6, 0).rotateZ(-0.3)], FIG)); for (const m of manMeshes) m.renderOrder = 20;
const shield = new THREE.Mesh(new THREE.SphereGeometry(23, 40, 28), fres([0.6, 0.85, 1.0], [0, 0, 0], 2.6, 1.0, 0.9, true, false)); shield.renderOrder = 21; shield.frustumCulled = false; root.add(shield);
// Mars (opening shot)
const globe = new THREE.Mesh(new THREE.SphereGeometry(430, 128, 80), VENM.clone()); globe.position.set(0, 1150, -420); globe.frustumCulled = false; root.add(globe);
const gGlow = new THREE.Mesh(new THREE.SphereGeometry(470, 64, 40), fres([1.0, 0.6, 0.35], [0, 0, 0], 3.2, 1.0, 0.5, true, true)); gGlow.position.copy(globe.position); gGlow.frustumCulled = false; gGlow.material.side = THREE.BackSide; root.add(gGlow);
// ---------- the closing cutaway: shells + an UNCERTAIN core ----------
const cutG = new THREE.Group(); cutG.position.set(0, -9000, 0); root.add(cutG); const CUTR = 800;
const SHELL = [[1.0, [0.55, 0.35, 0.25]], [0.955, [1.0, 0.42, 0.12]], [0.53, [1.0, 0.78, 0.28]], [0.18, [1.0, 0.97, 0.85]]];
SHELL.forEach(([f, col]) => { const R = CUTR * f, m = new THREE.Mesh(new THREE.SphereGeometry(R, 64, 40, Math.PI, Math.PI), new THREE.MeshBasicMaterial({ color: new THREE.Color(col[0] * 0.55, col[1] * 0.55, col[2] * 0.55), side: THREE.BackSide })); m.frustumCulled = false; cutG.add(m);
  const pts = []; for (let k = 0; k <= 128; k++) pts.push(V3(Math.cos(k / 128 * 6.2832) * R, Math.sin(k / 128 * 6.2832) * R, 0.5)); const l = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: new THREE.Color(...col), transparent: true, blending: THREE.AdditiveBlending, opacity: 0.95 })); l.frustumCulled = false; cutG.add(l); });
const dashL = [0.18].map(f => { const R = CUTR * f * 1.3, pts = []; for (let k = 0; k <= 128; k++) pts.push(V3(Math.cos(k / 128 * 6.2832) * R, Math.sin(k / 128 * 6.2832) * R, 1)); const g = new THREE.BufferGeometry().setFromPoints(pts); const l = new THREE.Line(g, new THREE.LineDashedMaterial({ color: 0xffffff, dashSize: 14, gapSize: 10, transparent: true, opacity: 0.9, depthTest: false })); l.computeLineDistances(); l.frustumCulled = false; l.renderOrder = 30; cutG.add(l); return l; });
const cutGlow = new THREE.Mesh(new THREE.SphereGeometry(CUTR * 1.04, 64, 40), fres([1.0, 0.6, 0.35], [0, 0, 0], 3.0, 1.0, 0.7, true, true)); cutGlow.material.side = THREE.BackSide; cutG.add(cutGlow);
cutG.visible = false;
// ---------- state over the story ----------
const T_SURF = W('m4', 2) + 0.2, LAND = 14, SY = SURF + LAND, DIG = W('m7', 13), T_IN = W('m10', 36), T_PH = W('m3', 3);
const FALL = track([[0, [1150]], [VO.m1b + 1, [1100]], [VO.m2 - 0.4, [30]], [VO.m2, [-5]], [VO.m3 - 0.3, [-140]], [T_PH, [-160]], [BE('m3'), [-345]], [VO.m4 - 0.3, [-355]], [T_SURF - 0.4, [SY + 6]], [T_SURF, [SY]], [DIG - 0.4, [SY]], [DIG + 2, [-392]], [BE('m7'), [-410]], [BE('m8') - 0.3, [-472]], [VO.m9, [-495]], [BE('m9') - 0.3, [-1390]], [VO.m10, [-1410]], [T_IN - 0.3, [-2290]], [BE('m10'), [-2900]], [FILM, [-2900]]]);
const figY = t => FALL(t)[0] + (t > T_SURF && t < T_SURF + 1.5 ? 3 * Math.exp(-(t - T_SURF) * 3) * Math.abs(Math.sin((t - T_SURF) * 5)) : 0);
const CROSS = BOUND.map(b => { for (let t = 0; t < FILM; t += 0.05) if (FALL(t)[0] <= b) return t; return 1e9; });
const CUT0 = VO.m12 + 0.35, CUTMODE = t => t >= CUT0;
const GRND = t => t >= T_SURF - 2.5 && t < DIG + 1.0;
const FOGC = [0.50, 0.28, 0.17];
const HELI_UP = W('m6', 15), HELI_DN = W('m6', 28);
function setScene(t) {
  const y = figY(t), cm = CUTMODE(t); const fall = !cm;
  for (const o of [cloudA, cloudI, stars, horizon, globe, gGlow, volcG, lander, heliG, phobos, crackG, fieldG, ...rings, man, shield, WND.m, DUST.m, GH.m, sonarG].filter(Boolean)) o.visible = fall;
  DRP.m.visible = AUR.m.visible = false;
  cutG.visible = cm; if (!fall) { dashL.forEach(l => l.material.opacity = 0.5 + 0.5 * Math.sin(t * 4)); return; }
  cloudA.material.uniforms.uT.value = t; cloudI.material.uniforms.uT.value = t; globe.material.uniforms.uT.value = t;
  const inShaft = t >= DIG - 0.6; cloudA.visible = t >= VO.m1b + 1 && !inShaft; cloudA.material.uniforms.uK.value = seg(t, VO.m1b + 1, VO.m2 - 0.5) * (1 - seg(t, DIG - 0.6, DIG + 0.5)) * (1 - 0.8 * seg(t, T_SURF - 2, T_SURF));
  cloudI.visible = inShaft; cloudI.material.uniforms.uK.value = seg(t, DIG - 0.6, DIG + 0.5); crackG.visible = inShaft; cracks.material.opacity = 0.6 * seg(t, DIG - 0.4, DIG + 0.5) * (1 - seg(y, SURF - 70, SURF - 100));
  globe.visible = gGlow.visible = t < VO.m2 + 3;
  stars.material.uniforms.uK.value = 1 - seg(t, VO.m3 + 4, VO.m3 + 9); stars.visible = stars.material.uniforms.uK.value > 0.01;
  const hf = seg(t, T_SURF - 2.5, T_SURF - 0.5) * (1 - seg(t, DIG - 0.3, DIG + 1.0)); groundMat.uniforms.uA.value = hf; groundMat.uniforms.uPulse.value = 0.5 + 0.5 * Math.sin(t * 2); horizon.visible = hf > 0.01; volcG.visible = hf > 0.01;
  man.position.set(0, y, -12); const landed = t > T_SURF + 1.5 && t < DIG - 0.4; man.rotation.z = landed ? 0 : Math.sin(t * 0.8) * 0.45; man.rotation.y = landed ? Math.sin(t * 0.3) * 0.5 : t * 0.6; man.visible = t >= VO.m1 + 0.8;
  const hot = y <= -520; for (const m of manMeshes) m.material = hot ? FIGH : FIG;
  shield.position.set(0, y + 2, -12); const sh = seg(t, VO.m7 + 0.4, VO.m7 + 1.4); shield.visible = sh > 0; shield.material.uniforms.uA.value = 0.9 * sh * (0.85 + 0.15 * Math.sin(t * 5));
  // Phobos streaks past
  const pu = clamp((t - (VO.m3 - 0.5)) / (DU.m3 + 0.5)); phobos.visible = t > VO.m3 - 0.5 && t < BE('m3') + 0.5 && y < 40; phobos.position.set(150 - 300 * pu, y + 40 - 20 * pu, -40); phobos.rotation.set(t * 0.4, t * 0.6, 0.3);
  // rover + helicopter
  lander.visible = t >= T_SURF - 2.5 && t < DIG + 0.6; lander.rotation.y = 0.4;
  heliG.visible = lander.visible; const hu = seg(t, HELI_UP, HELI_UP + 1.5) * (1 - seg(t, HELI_DN - 1.5, HELI_DN)); heliG.position.set(-36 + 10 * Math.sin(t * 0.7) * hu, SURF + 2 + 42 * hu + 3 * Math.sin(t * 3) * hu, -8); heliG.children[0].rotation.y = hu > 0.02 ? t * 45 : 0.4;
  // dust devil (ground) + blowing dust
  WND.m.visible = t >= T_SURF - 1 && t < DIG; if (WND.m.visible) { for (let i = 0; i < WN; i++) { const ph = ((i * 0.0371 + t * 0.12) % 1), r = 8 + 40 * ph, a = i * 2.4 + t * 5 * (1.2 - ph); WND.P[i * 3] = -52 + Math.cos(a) * r * 0.5; WND.P[i * 3 + 1] = SURF + 4 + 130 * ph; WND.P[i * 3 + 2] = -110 + Math.sin(a) * r * 0.5; WND.A[i] = 0.55 * Math.sin(ph * 3.14159); } WND.g.position.needsUpdate = WND.g.aAlpha.needsUpdate = true; }
  const dt = t - T_SURF; DUST.m.visible = dt > 0 && dt < 4; if (DUST.m.visible) { for (let i = 0; i < UN; i++) { const a = hh(i, 11) * 6.2832, sp = 12 + hh(i, 12) * 40, r = sp * (1 - Math.exp(-dt * 1.4)); DUST.P[i * 3] = Math.cos(a) * r; DUST.P[i * 3 + 1] = SURF + 2 + hh(i, 13) * 14 * Math.min(1, dt); DUST.P[i * 3 + 2] = -12 + Math.sin(a) * r * 0.75; DUST.A[i] = 0.4 * Math.max(0, 1 - dt / 4); } DUST.g.position.needsUpdate = DUST.g.aAlpha.needsUpdate = true; }
  // ghost magnetic field lines (mantle) that fade away: Mars once had a global field
  const fk = seg(t, VO.m9 + 6.5, VO.m9 + 8.0) * (1 - seg(t, VO.m9 + 10.5, VO.m9 + 12.5)); fieldG.visible = fk > 0.01; fieldG.position.set(0, y, -12); fieldG.rotation.y = t * 0.3; fieldG.children.forEach((l, i) => l.material.opacity = fk * (0.3 + 0.3 * Math.sin(t * 3 + i)));
  const inCore = y < -2300; GH.m.visible = inCore; if (inCore) for (let i = 0; i < GN; i++) { const a = hh(i, 6) * 6.2832 + t * 0.3, rr = 30 + hh(i, 8) * 150; GH.P[i * 3] = Math.cos(a) * rr; GH.P[i * 3 + 1] = y + (hh(i, 9) - 0.5) * 460; GH.P[i * 3 + 2] = -12 + Math.sin(a) * rr * 0.7; GH.A[i] = 0.35 + 0.35 * Math.sin(t * 2 + i); } GH.g.position.needsUpdate = GH.g.aAlpha.needsUpdate = true;
  const q1 = t > VO.m8 + 2.5 && t < BE('m8'), q2 = t > VO.m11 + 1.0 && t < VO.m12;
  sonarG.children.forEach((l, i) => { const t0 = q1 ? VO.m8 + 2.5 : VO.m11 + 1.0, ph = ((t - t0 - i * 1.9) % 7.6 + 7.6) % 7.6, k = ph / 3.6, on = (q1 || q2) && k >= 0 && k < 1; l.visible = on; if (on) { l.scale.set(10 + k * 330, 1, 10 + k * 330); l.position.set(0, y, -12); l.material.opacity = 0.8 * (1 - k) ** 1.4; } });
  rings.forEach((g, i) => { const d = t - CROSS[i], fl = d > 0 && d < 1.4 ? 1 - d / 1.4 : 0; g.visible = t >= VO.m2 - 1; g.children.forEach(l => l.material.opacity = 0.35 + 0.65 * fl); });
  const kk = 0.07, base = colorAt(y).map(v => v * kk + 0.004), sf = hf * (1 - seg(t, DIG - 0.3, DIG + 0.8)); renderer.setClearColor(new THREE.Color(...base.map((v, i) => v + (FOGC[i] * (GRND(t) ? 1 : 0) - v) * sf)), 1);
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
  const A = VO.m1b + 1;
  if (t < A) { az = lp(8, 2, u(0, A)); el = 6; d = lp(3400, 3000, u(0, A)); ty = lp(1150, 1100, u(0, A)); tz = -126; }
  else if (t < VO.m2) { const k = u(A, VO.m2 - 0.4); az = lp(2, 14, k); el = lp(6, 3.5, k); d = lp(3000, 340, Math.pow(k, 0.8)); ty = y; tz = lp(-126, 0, k); }
  else if (t < T_SURF + 1.0) { az = 14 + 8 * Math.sin(t * 0.25); el = 3.5; d = 340 + 30 * Math.sin(t * 0.17); ty = y + 24; }
  else if (t < DIG - 0.4) { const k = u(T_SURF + 1.0, DIG); az = lp(0, 16, k); el = lp(9, 6, k); d = lp(380, 440, k); ty = y + 22; tz = -12; oy = 120; }
  else { az = 14 + 8 * Math.sin(t * 0.25); el = 3.5; d = 340 + 30 * Math.sin(t * 0.17); ty = y + 24; }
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
function topBar(t) { c.save(); c.beginPath(); c.arc(96, 112, 36, 0, Math.PI * 2); c.clip(); c.drawImage(LOGO, 60, 76, 72, 72); c.restore(); c.beginPath(); c.arc(96, 112, 38, 0, Math.PI * 2); c.lineWidth = 3; c.strokeStyle = '#59c8ff'; c.stroke(); text('ZAPZAPPER', 150, 124, font(700, 32, SANS), '#eaf6ff', { ls: 3 }); text('MARS · ONE-WAY TRIP', 1010, 122, font(500, 24, MONO), '#8fb4cc', { align: 'right', ls: 1 }); }


// ---------- layer table ----------
const PL = 'rgba(4,8,20,0.80)', EDGE = 'rgba(89,200,255,0.85)', TX = '#eaf6ff', DIM = '#8fb4cc', CY = '#59c8ff', OR = '#ffa05c', GR = '#7dffb0', RUST = '#ff8a5c';
const KMT = [[0, 100], [-150, 50], [-380, 0], [-480, 35], [-1400, 1590], [-2300, 2790], [-3400, 3390]];
function interp(tb, y) { if (y >= 0) return tb[0][1] + y * 0.05; for (let i = 0; i < tb.length - 1; i++) { const [y0, v0] = tb[i], [y1, v1] = tb[i + 1]; if (y <= y0 && y >= y1) return v0 + (v1 - v0) * (y0 - y) / (y0 - y1); } return tb[tb.length - 1][1]; }
const fmt = v => Math.round(v).toLocaleString('en-US');
const altKm = y => y > -380 ? interp(KMT, y) : 0, depKm = y => interp(KMT, y);
const LINFO = [
  { y0: 1e9, y1: 0, n: 'Space', rows: [], note: '' },
  { y0: 0, y1: -150, n: 'Upper air', rows: [['ALTITUDE', y => '≈ ' + fmt(altKm(y)) + ' km'], ['AIR', 'Almost nothing here']], note: 'Phobos orbits just above' },
  { y0: -150, y1: -355, n: 'Thin lower air', rows: [['ALTITUDE', y => '≈ ' + fmt(altKm(y)) + ' km'], ['AIR', '95% carbon dioxide']], note: 'Over 100 times thinner than ours' },
  { y0: -355, y1: -372, n: 'Surface', rows: [['TEMP', '≈ −59 °C average'], ['GRAVITY', '38% of Earth’s']], note: 'Pressure ≈ 0.6% of Earth’s' },
  { y0: -372, y1: -480, n: 'Crust', rows: [['DEPTH', y => '≈ ' + fmt(depKm(y)) + ' km'], ['STATE', 'Solid rock']], note: '≈ 25 to 40 km under InSight' },
  { y0: -480, y1: -1400, n: 'Mantle', rows: [['DEPTH', y => '≈ ' + fmt(depKm(y)) + ' km'], ['STATE', 'Rock · cold rigid lid on top']], note: 'Lid ≈ 500 km thick' },
  { y0: -1400, y1: -2300, n: 'Liquid core', rows: [['DEPTH', y => '≈ ' + fmt(depKm(y)) + ' km'], ['STATE', 'Liquid · radius ≈ 1,800 km']], note: 'Bigger than scientists expected' },
  { y0: -2300, y1: -3401, n: 'Inner core?', rows: [['DEPTH', y => '≈ ' + fmt(depKm(y)) + ' km'], ['STATE', 'Maybe solid · one study']], note: 'Estimate · a single 2025 result', est: true }];
const layerAt = y => LINFO.find(L => y <= L.y0 && y > L.y1) || LINFO[LINFO.length - 1];
const fadeCut = t => 1 - seg(t, CUT0 - 0.3, CUT0 + 0.2);
function hud(t) {
  const a = seg(t, VO.m2, VO.m2 + 0.5) * fadeCut(t); if (a <= 0) return; const y = figY(t), L = layerAt(y); c.save(); c.globalAlpha = a;
  rr(50, 180, 860, 250, 20, PL, EDGE, 3); text(L.n, 80, 252, font(800, 52), TX);
  L.rows.forEach(([k, v], i) => { const val = typeof v === 'function' ? v(y) : v; text(k, 80, 316 + i * 50, font(500, 24, MONO), DIM, { ls: 1 }); text(val, 300, 318 + i * 50, font(700, 34), L.est ? OR : i ? TX : CY); });
  if (L.note) text(L.note, 80, 412, font(600, 26), DIM); c.restore();
}
function gauge(t) {
  const a = seg(t, VO.m2, VO.m2 + 0.5) * fadeCut(t); if (a <= 0) return; c.save(); c.globalAlpha = a;
  const X = 990, Y0 = 800, Y1 = 1250, f = y => Y0 + (Y1 - Y0) * (0 - y) / 3400;
  BOUND.forEach((b, i) => { const y1 = i + 1 < BOUND.length ? BOUND[i + 1] : -3400, col = colorAt(b - 6).map(v => Math.round(v * 255)); c.fillStyle = `rgba(${col[0]},${col[1]},${col[2]},0.55)`; c.fillRect(X - 12, f(b), 24, f(y1) - f(b)); c.strokeStyle = 'rgba(255,255,255,0.35)'; c.lineWidth = 1.5; c.strokeRect(X - 12, f(b), 24, f(y1) - f(b)); });
  const y = clamp(figY(t), -3400, 0); c.fillStyle = '#ffffff'; c.shadowColor = '#59c8ff'; c.shadowBlur = 16; c.beginPath(); c.arc(X, f(y), 12, 0, Math.PI * 2); c.fill(); c.shadowBlur = 0;
  text('SCHEMATIC SCALE', X + 14, Y1 + 40, font(500, 22), DIM, { align: 'right' }); c.restore();
}
function shieldLabel(t) {
  const a = seg(t, VO.m7 + 0.4, VO.m7 + 1.2) * fadeCut(t); if (a <= 0) return; const p = proj3(V3(0, figY(t), -12)); c.save(); c.globalAlpha = a;
  c.strokeStyle = CY; c.lineWidth = 2; c.beginPath(); c.moveTo(p[0] + 70, p[1] - 70); c.lineTo(p[0] + 120, p[1] - 120); c.lineTo(p[0] + 330, p[1] - 120); c.stroke();
  text('IMAGINED SUIT', p[0] + 130, p[1] - 130, font(700, 30), CY, { stroke: 'rgba(2,4,12,0.9)', lw: 8 }); c.restore();
}
function title(t) {
  const a = seg(t, 0.5, 1.0) * (1 - seg(t, VO.m1 + 6, VO.m1 + 7)); if (a <= 0) return; c.save(); c.globalAlpha = a; rr(60, 190, 960, 240, 22, PL, EDGE, 3); text('Falling into', 100, 318, font(800, 84), TX); text('Mars', 100, 410, font(800, 110), RUST); c.restore();
}
const PY0 = 470;
function pbox(a, h, col, title_) { c.save(); c.globalAlpha = a; rr(50, PY0, 860, h, 20, PL, col, 3); text(title_, 80, PY0 + 48, font(500, 24, MONO), DIM, { ls: 2 }); }
const win = (t, a, b) => seg(t, a, a + 0.5) * (1 - seg(t, b - 0.4, b));
function hbar(x, y, w, h, col, label, val, vcol = TX) { c.fillStyle = col; c.beginPath(); c.roundRect(x, y, Math.max(6, w), h, 8); c.fill(); if (label) text(label, x + 12, y + h - 10, font(800, h * 0.58), '#08101c'); if (val) text(val, x + w + 14, y + h - 8, font(800, h * 0.7), vcol); }
function dayYear(t) {
  const a = win(t, VO.m1b + 0.3, BE('m1b') + 0.2); if (a <= 0) return; const k = eo(seg(t, VO.m1b + 0.6, VO.m1b + 3)), k2 = eo(seg(t, W('m1b', 15), W('m1b', 15) + 2.5)); pbox(a, 300, RUST, 'A DAY AND A YEAR ON MARS');
  text('DAY', 80, PY0 + 90, font(500, 22, MONO), DIM, { ls: 1 }); hbar(80, PY0 + 100, 500 * k, 36, '#ff8a5c', 'MARS', '24 h 40 min', TX); hbar(80, PY0 + 142, 500 * (24 / 24.66) * k, 30, '#59c8ff', 'EARTH', '24 h', TX);
  text('YEAR', 80, PY0 + 215, font(500, 22, MONO), DIM, { ls: 1 }); hbar(80, PY0 + 225, 560 * k2, 30, '#ff8a5c', 'MARS', k2 > 0.5 ? '687 days' : '', TX); hbar(80, PY0 + 262, 560 * (365 / 687) * k2, 26, '#59c8ff', 'EARTH', k2 > 0.5 ? '365 days' : '', TX); c.restore();
}
function airP(t) {
  const a = win(t, VO.m2 + 0.5, BE('m2')); if (a <= 0) return; const k = eo(seg(t, VO.m2 + 1, VO.m2 + 3.5)); pbox(a, 290, RUST, 'WHAT MARS AIR IS MADE OF');
  let x = 80; [['CO₂ 95.1%', 95.1, '#ff8a5c'], ['', 2.6, '#c9a27a'], ['', 1.9, '#8fb4cc'], ['', 0.4, '#ffffff']].forEach(([lb, v, col]) => { const w = 780 * v / 100 * k; c.fillStyle = col; c.fillRect(x, PY0 + 80, w, 56); if (lb && w > 120) text(lb, x + 14, PY0 + 118, font(800, 32), '#08101c'); x += w; });
  text('+ nitrogen 2.6%, argon 1.9%, oxygen 0.2%', 80, PY0 + 175, font(600, 27), DIM); text('Pressure ≈ 0.6% of Earth’s', 80, PY0 + 225, font(800, 38), TX); text('too thin for liquid water to last', 80, PY0 + 266, font(600, 27), CY); c.restore();
}
function phobosP(t) {
  const a = win(t, VO.m3 + 1.2, BE('m3')); if (a <= 0) return; const k = eo(seg(t, VO.m3 + 1.5, VO.m3 + 3)); pbox(a, 290, '#c9c2b8', 'PHOBOS · MOON OF MARS');
  text('6,000 km', 80, PY0 + 118, font(800, 66), TX); text('above the surface', 470, PY0 + 118, font(600, 30), DIM);
  text('7 h 39 min', 80, PY0 + 180, font(800, 52), TX); text('per lap of Mars', 470, PY0 + 180, font(600, 30), DIM);
  const kk = eo(seg(t, W('m3', 22), W('m3', 22) + 2.5)); text('2 cm / year closer', 80, PY0 + 238, font(800, 40), OR); if (kk > 0) text('→ torn apart in ≈ 50 million years', 80, PY0 + 276, font(700, 28), '#ffe0b0', { alpha: kk }); c.restore();
}
function tempP(t) {
  const a = win(t, T_SURF + 0.5, W('m4', 25) - 0.2); if (a <= 0) return; const k = eo(seg(t, T_SURF + 0.8, T_SURF + 3)); pbox(a, 290, RUST, 'MARS TEMPERATURE');
  const zx = 600; c.strokeStyle = 'rgba(255,255,255,0.6)'; c.lineWidth = 2; c.beginPath(); c.moveTo(zx, PY0 + 70); c.lineTo(zx, PY0 + 260); c.stroke(); text('0 °C', zx, PY0 + 280, font(500, 22, MONO), DIM, { align: 'center' });
  [['WARM DAY', 20, '#ffa05c', '+20 °C'], ['AVERAGE', -59, '#8fb4cc', '−59 °C'], ['COLDEST', -153, '#59c8ff', '−153 °C']].forEach(([n, v, col, lb], i) => { const y0 = PY0 + 70 + i * 66, w = v * 1.9 * k; text(n, 80, y0 + 46, font(500, 22, MONO), DIM, { ls: 1 }); c.fillStyle = col; c.fillRect(w >= 0 ? zx : zx + w, y0 + 22, Math.abs(w), 30); text(lb, 830, y0 + 48, font(800, 30), TX, { align: 'right' }); });
  c.restore();
}
function gravP(t) {
  const a = win(t, W('m4', 25) - 0.2, BE('m4')); if (a <= 0) return; const k = eo(seg(t, W('m4', 25), W('m4', 25) + 2.5)); pbox(a, 250, CY, 'WEIGHT OF A 100 kg PERSON');
  hbar(80, PY0 + 80, 700, 50, '#59c8ff', 'EARTH', '100 kg'); hbar(80, PY0 + 150, 700 * 0.38 * k, 50, '#ff8a5c', 'MARS', Math.round(38 * k) + ' kg'); text('gravity = 38% of Earth’s', 80, PY0 + 232, font(600, 28), DIM); c.restore();
}
function olyP(t) {
  const a = win(t, VO.m5 + 0.8, W('m5', 21) - 0.1); if (a <= 0) return; const k = eo(seg(t, VO.m5 + 1.2, VO.m5 + 4)); pbox(a, 270, RUST, 'TALLEST VOLCANO KNOWN');
  hbar(80, PY0 + 80, 700 * (8.85 / 21.3) * k, 54, '#59c8ff', 'EVEREST', '8.8 km'); hbar(80, PY0 + 150, 700 * k, 54, '#ff8a5c', 'OLYMPUS MONS', '≈ 21 km'); text('≈ 600 km wide · height above Mars’s reference level', 80, PY0 + 245, font(600, 24), DIM); c.restore();
}
function vallesP(t) {
  const a = win(t, W('m5', 21) - 0.1, BE('m5')); if (a <= 0) return; const k = eo(seg(t, W('m5', 21), W('m5', 21) + 3)); pbox(a, 270, RUST, 'VALLES MARINERIS · CANYON SYSTEM');
  text('≈ ' + fmt(3870 * k) + ' km long', 80, PY0 + 130, font(800, 66), TX); text('up to ≈ ' + (9.3 * k).toFixed(1) + ' km deep', 80, PY0 + 200, font(800, 50), OR); text('far deeper than the Grand Canyon', 80, PY0 + 245, font(600, 27), CY); c.restore();
}
function robotP(t) {
  const a = win(t, W('m6', 5) - 0.2, BE('m6')); if (a <= 0) return; pbox(a, 320, '#ffe0b0', 'ROBOTS ON MARS NOW');
  [['PERSEVERANCE', 'landed in Jezero Crater · 2021', W('m6', 7)], ['INGENUITY', 'first powered flight on another planet · 72 flights', W('m6', 13)], ['MOXIE', 'made oxygen from the CO₂ air', W('m6', 29)]].forEach(([n, v, tt0], i) => { const y0 = PY0 + 70 + i * 82; popIn(seg(t, tt0 - 0.2, tt0 + 0.3), 80, y0, () => { text(n, 80, y0 + 28, font(800, 34), '#ffe0b0'); text(v, 80, y0 + 62, font(600, 26), TX); }); }); c.restore();
}
function crustP(t) {
  const a = win(t, VO.m8 + 0.5, BE('m8')); if (a <= 0) return; const k = eo(seg(t, W('m8', 12), W('m8', 12) + 3)); pbox(a, 290, '#c9a27a', 'INSIGHT LANDER · MARSQUAKES');
  text('25–40 km', 80, PY0 + 110, font(800, 60), TX); text('crust thickness there', 440, PY0 + 110, font(600, 28), DIM);
  text(fmt(1300 * k) + '+', 80, PY0 + 185, font(800, 60), OR); text('marsquakes recorded', 440, PY0 + 185, font(600, 28), DIM);
  c.strokeStyle = '#7dffb0'; c.lineWidth = 3; c.beginPath(); for (let x = 0; x <= 780; x += 4) { const env = Math.exp(-Math.pow(((x - ((t * 200) % 900)) / 120), 2)); const yy = PY0 + 245 + env * 22 * Math.sin(x * 0.2 - t * 12); x ? c.lineTo(80 + x, yy) : c.moveTo(80 + x, yy); } c.stroke(); c.restore();
}
function mantleP(t) {
  const a = win(t, VO.m9 + 0.5, BE('m9')); if (a <= 0) return; const k = eo(seg(t, VO.m9 + 1, VO.m9 + 3.5)); pbox(a, 300, OR, 'MANTLE');
  text('Cold rigid lid ≈ 500 km thick', 80, PY0 + 105, font(800, 40), TX); hbar(80, PY0 + 125, 700 * 0.5 * k, 20, '#c9a27a', '', '');
  const kk = seg(t, W('m9', 9), W('m9', 9) + 0.6); text('Global magnetic field today', 80, PY0 + 200, font(700, 32), TX, { alpha: kk }); if (kk > 0) text('NONE', 700, PY0 + 200, font(800, 36), '#ff6a6a', { alpha: kk });
  const k3 = seg(t, W('m9', 20), W('m9', 20) + 0.8); text('Southern crust patches: strongly magnetised', 80, PY0 + 255, font(600, 27), CY, { alpha: k3 }); c.restore();
}
function coreP(t) {
  const a = win(t, VO.m10 + 0.5, T_IN - 0.2); if (a <= 0) return; const k = eo(seg(t, VO.m10 + 1, VO.m10 + 4)); pbox(a, 300, '#ffe0b0', 'MARS’S CORE · A SURPRISE');
  hbar(80, PY0 + 80, 760, 40, '#ffffff', '', ''); c.fillStyle = '#ffb347'; c.beginPath(); c.roundRect(80, PY0 + 80, Math.max(6, 760 * 0.53 * k), 40, 8); c.fill(); text('CORE ≈ 1,800 km radius', 92, PY0 + 110, font(800, 26), '#1a0a02'); text('Mars ≈ 3,390 km radius', 840, PY0 + 110, font(700, 22), '#08101c', { align: 'right' });
  text('LIQUID · more than half the radius of Mars', 80, PY0 + 180, font(800, 33), TX); text('Later studies: it may be a little smaller', 80, PY0 + 235, font(600, 28), CY); c.restore();
}
function innerP(t) {
  const a = win(t, T_IN - 0.2, BE('m10') + 1.0); if (a <= 0) return; pbox(a, 250, OR, 'SOLID INNER CORE?');
  text('radius ≈ 600 km?', 80, PY0 + 120, font(800, 60), OR); text('One 2025 study · a single result', 80, PY0 + 175, font(700, 32), TX); text('Treat as an estimate, not a fact', 80, PY0 + 222, font(600, 27), DIM); c.restore();
}
function seisP(t) {
  const a = win(t, VO.m11 + 0.5, VO.m12 - 0.1); if (a <= 0) return; pbox(a, 280, CY, 'INSIGHT SEISMOMETER · A GIANT ULTRASOUND');
  c.strokeStyle = '#7dffb0'; c.lineWidth = 4; c.beginPath(); for (let x = 0; x <= 780; x += 4) { const env = Math.exp(-Math.pow(((x - ((t * 220) % 900)) / 160), 2)); const yy = PY0 + 130 + env * 46 * Math.sin(x * 0.18 - t * 12); x ? c.lineTo(80 + x, yy) : c.moveTo(80 + x, yy); } c.stroke();
  text('Quake waves bend and bounce', 80, PY0 + 220, font(800, 38), TX); text('inside the planet', 80, PY0 + 262, font(600, 28), CY); c.restore();
}
function pullback(t) {
  const a = seg(t, CUT0 + 0.5, CUT0 + 1.2); if (a <= 0) return; c.save(); c.globalAlpha = a;
  const labs = [['Inner core?', 'maybe solid · one study', 0.05, CUT0 + 0.9], ['Liquid core', 'radius ≈ 1,800 km', 0.36, CUT0 + 1.8], ['Mantle', 'rock · cold rigid lid', 0.75, CUT0 + 2.7], ['Crust', '≈ 25–40 km (drawn thicker)', 0.985, CUT0 + 3.6]];
  labs.forEach(([n, v, f, tt0]) => { const p = proj3(V3(0, -9000 - CUTR * f, 1)); popIn(seg(t, tt0 - 0.2, tt0 + 0.3), p[0] + 40, p[1], () => { c.strokeStyle = '#ffffff'; c.lineWidth = 2; c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(p[0] + 60, p[1]); c.stroke(); text(n, p[0] + 70, p[1] + 4, font(700, 36), '#ffffff', { stroke: 'rgba(2,4,12,0.9)', lw: 9 }); text(v, p[0] + 70, p[1] + 40, font(600, 26), '#ffe9a0', { stroke: 'rgba(2,4,12,0.9)', lw: 7 }); }); });
  text('NOT TO SCALE · CRUST DRAWN THICKER · INNER CORE UNCERTAIN', 540, 1700, font(500, 24), DIM, { align: 'center' }); c.restore();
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
function flash(t) { let k = 0; for (const ct of CROSS) { const d = t - ct; if (d > 0 && d < 0.5) k = Math.max(k, (1 - d / 0.5) * 0.25); } const di = t - T_SURF; if (di > 0 && di < 0.4) k = Math.max(k, 0.5 * (1 - di / 0.4)); const f = Math.abs(t - CUT0); if (f < 0.35) k = Math.max(k, 1 - f / 0.35); if (k > 0) { c.save(); c.globalAlpha = k; c.fillStyle = f < 0.35 ? '#000' : '#ffffff'; c.fillRect(0, 0, PX, PY); c.restore(); } }
const glC = document.getElementById('gl');
function frameAt(T) {
  drawPaper(); c.clearRect(0, 0, PX, PY); const on3 = T < VO.c1 - 0.2; glC.style.opacity = on3 ? 1 : 0;
  if (on3) { setScene(T); camAt(T); renderer.render(scene, mainCam);
    c.save(); c.globalCompositeOperation = 'lighter'; c.filter = 'blur(18px)'; c.globalAlpha = 0.40; c.drawImage(glC, 0, 0); c.filter = 'blur(5px)'; c.globalAlpha = 0.20; c.drawImage(glC, 0, 0); c.restore();
    topBar(T); title(T); dayYear(T); airP(T); phobosP(T); tempP(T); gravP(T); olyP(T); vallesP(T); robotP(T); crustP(T); mantleP(T); coreP(T); innerP(T); seisP(T); hud(T); gauge(T); shieldLabel(T); pullback(T); flash(T); }
  ctaCard(T); if (T < VO.c1 - 0.1) captions(T);
}
function buildEV() {
  const ev = [{ t: 0.3, type: 'whoosh', d: 0.6, pan: 0 }, { t: VO.m1b + 1, type: 'dive', d: VO.m2 - VO.m1b - 1, pan: 0 }, { t: VO.m2 + 0.5, type: 'wind', d: DU.m2 + 2, pan: 0 }, { t: VO.m3 - 0.5, type: 'train', d: DU.m3 + 0.5, pan: -0.6, pan1: 0.6 }, { t: T_SURF - 2.5, type: 'sizzle', d: 2.5, pan: 0 }, { t: T_SURF, type: 'touch', pan: 0 }, { t: T_SURF + 0.6, type: 'wind', d: 12, pan: 0.3 },
    { t: W('m4', 25), type: 'zone', pan: 0 }, { t: W('m6', 7), type: 'zone', pan: 0 }, { t: HELI_UP - 0.2, type: 'heli', d: HELI_DN - HELI_UP + 0.6, pan: 0.3 }, { t: W('m6', 29), type: 'zone', pan: 0 },
    { t: DIG - 0.2, type: 'crack', pan: 0 }, { t: DIG + 0.3, type: 'drill', d: 6, pan: 0 }, { t: VO.m7 + 0.7, type: 'latch', pan: 0 }, { t: VO.m7 + 1.1, type: 'seat', pan: 0, v: 0.8 },
    { t: VO.m8 + 2.5, type: 'quake', d: 9, pan: 0 }, { t: VO.m9, type: 'rumble', d: DU.m9, pan: 0 }, { t: VO.m9 + 1, type: 'magma', d: DU.m9 - 2, pan: 0 }, { t: VO.m9 + 6.5, type: 'hum', d: 5, pan: 0 }, { t: VO.m10 - 0.2, type: 'boom', pan: 0 }, { t: T_IN - 0.2, type: 'boom', pan: 0 }, { t: VO.m11 + 1.0, type: 'sonar', d: VO.m12 - VO.m11 - 1.5, pan: 0 }, { t: CUT0 - 0.2, type: 'whoosh', d: 1.2, pan: 0 }];
  for (const id of ['m2', 'm5', 'm8', 'm9', 'm10']) ev.push({ t: VO[id], type: 'tick', pan: 0.2 });
  return ev.filter(e => e.t >= FROM && e.t < TO).sort((a, b) => a.t - b.t).map(e => ({ ...e, t: +(e.t - FROM).toFixed(4) }));
}
window.DUR = +(TO - FROM).toFixed(4); window.TEXTS = () => []; window.render = (t) => frameAt(FROM + t);
await Promise.all([[800, 20, 'Plex Sans'], [600, 20, 'Plex Sans'], [700, 20, 'Plex Sans'], [500, 20, 'Plex Sans'], [500, 20, 'Plex Mono']].map(([w, s, f]) => document.fonts.load(`${w} ${s}px "${f}"`, 'ABC abc 0123 ≈ °C ₂ ✓')));
await document.fonts.ready; window.EV = buildEV(); window.render(0); window.READY = true;
