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
void main(){ vec3 p = position; if (uWind>0.5){ float yy=p.y; float atm = step(-420.0, yy); float w = atm*(8.0 + 70.0*smoothstep(-420.0, 0.0, yy)); p.x = mod(p.x + uT*w + 280.0, 560.0) - 280.0;
    float man = step(yy, -520.0)*step(-1100.0, yy); float cor = step(yy, -1100.0);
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


// ---- Earth: blue marble globe ----
const EARTHM = new THREE.ShaderMaterial({ vertexShader: `varying vec3 vP; varying vec3 vN; varying vec3 vV; void main(){ vP=position; vN=normalize(normalMatrix*normal); vec4 mv=modelViewMatrix*vec4(position,1.0); vV=normalize(-mv.xyz); gl_Position=projectionMatrix*mv; }`,
  fragmentShader: `uniform float uT; uniform float uA; varying vec3 vP; varying vec3 vN; varying vec3 vV; ${NOISE}
  void main(){ vec3 n=normalize(vP); float lon=atan(n.z,n.x), lat=asin(n.y); vec2 q=vec2((lon+0.4)*2.0, lat*3.2);
    float land = vn(q*1.4)*0.55 + vn(q*3.1+5.0)*0.30 + vn(q*7.0+2.0)*0.15; float lm = smoothstep(0.52,0.58,land);
    vec3 ocean = mix(vec3(0.02,0.14,0.42), vec3(0.05,0.34,0.70), vn(q*5.0)*0.6+0.2);
    float dry = smoothstep(0.45,0.8, vn(q*2.3+9.0)); vec3 ground = mix(vec3(0.10,0.42,0.14), vec3(0.62,0.52,0.28), dry);
    vec3 c = mix(ocean, ground, lm); float pol = smoothstep(1.15,1.35,abs(lat)); c = mix(c, vec3(0.93,0.97,1.0), pol);
    vec2 cq = vec2((lon - uT*0.02)*3.0, lat*5.0); cq.x += 1.2*vn(cq*1.4+uT*0.03); float cl = smoothstep(0.52,0.82, vn(cq*2.0)*0.6+vn(cq*5.0+4.0)*0.4); c = mix(c, vec3(1.0), cl*0.85);
    vec3 N=normalize(vN); vec3 L=normalize(vec3(-0.8,0.3,0.6)); float lit = 0.07 + 0.98*smoothstep(-0.1,0.55,dot(N,L)); float rim=pow(1.0-abs(dot(N,normalize(vV))),2.6);
    vec3 col = c*lit + vec3(0.35,0.65,1.0)*rim*0.95*(0.25+0.75*smoothstep(-0.3,0.4,dot(N,L))); gl_FragColor=vec4(col,uA); }`,
  transparent: true, uniforms: { uT: { value: 0 }, uA: { value: 1 } } });
const VENM = EARTHM;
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
    vec3 alb=mix(vec3(0.10,0.40,0.14), vec3(0.66,0.58,0.30), smoothstep(0.35,0.75,t0.r)); vec3 col=alb*(0.95+slope*1.5) + vec3(0.2,0.5,1.0)*t0.g*(0.5+0.2*uPulse);
    float f=1.0-exp(-vZ*0.0042); col=mix(col, vec3(0.10,0.18,0.32), f); gl_FragColor=vec4(col,uA); }`,
  transparent: true, uniforms: { uTex: { value: VTEX }, uA: { value: 1 }, uPulse: { value: 0 } } });
// ---------- helpers ----------
const box = (w, h, d, x, y, z) => new THREE.BoxGeometry(w, h, d).translate(x, y + h / 2, z);
function clean(g) { g = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k); if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2)); return g; }
function add(group, geos, m) { if (!geos.length) return null; const mesh = new THREE.Mesh(mergeGeometries(geos.map(clean)), m); mesh.frustumCulled = false; group.add(mesh); return mesh; }
const rng = mulberry(5);
const hh = (a, b) => { const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return x - Math.floor(x); };
const smoothstep = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
// ---------- the column (schematic): thermosphere 0..-120 | mesosphere -200 | stratosphere -300 | troposphere -420 | SURFACE | crust -520 | mantle -1100 | outer core -1700 | inner core ----------
const SURF = -420, BOUND = [0, -120, -200, -300, -420, -520, -1100, -1700];
const STOPS = [[0, [0.45, 1.0, 0.7]], [-119, [0.4, 0.95, 0.75]], [-121, [0.75, 0.62, 1.0]], [-199, [0.7, 0.6, 1.0]], [-201, [0.35, 0.65, 1.0]], [-299, [0.4, 0.7, 1.0]], [-301, [0.85, 0.95, 1.0]], [-419, [0.8, 0.92, 1.0]], [-421, [0.45, 0.75, 0.35]], [-519, [0.6, 0.45, 0.3]], [-521, [1.0, 0.45, 0.15]], [-1099, [1.0, 0.4, 0.12]], [-1101, [1.0, 0.8, 0.3]], [-1699, [1.0, 0.75, 0.25]], [-1701, [1.0, 0.97, 0.85]], [-3400, [1.0, 0.97, 0.88]]];
function colorAt(y) { if (y >= STOPS[0][0]) return STOPS[0][1]; for (let i = 0; i < STOPS.length - 1; i++) { const [y0, c0] = STOPS[i], [y1, c1] = STOPS[i + 1]; if (y <= y0 && y >= y1) { const u = (y0 - y) / (y0 - y1); return c0.map((v, k) => v + (c1[k] - v) * u); } } return STOPS[STOPS.length - 1][1]; }
function layerCloud(LAY, NT) { const P = [], C = [], S = [], A = []; for (const [y0, y1, fr, sz, al] of LAY) for (let i = 0, n = Math.round(NT * fr); i < n; i++) { const y = y0 + (y1 - y0) * rng(), x = (rng() - 0.5) * 540, z = (rng() - 0.5) * 520, col = colorAt(y); P.push(x, y, z); C.push(...col); S.push(sz[0] + rng() * (sz[1] - sz[0])); A.push(al[0] + rng() * (al[1] - al[0])); } return makePoints(P, C, S, A, 1, 0); }
const cloudA = layerCloud([[130, 0, 0.03, [14, 34], [0.03, 0.06]], [0, -120, 0.10, [6, 16], [0.05, 0.12]], [-120, -200, 0.08, [5, 12], [0.06, 0.14]], [-200, -300, 0.14, [10, 28], [0.06, 0.12]], [-300, -420, 0.26, [12, 28], [0.04, 0.10]]], 26000);
const cloudI = layerCloud([[-420, -520, 0.12, [3, 8], [0.2, 0.4]], [-520, -1100, 0.28, [8, 20], [0.07, 0.14]], [-1100, -1700, 0.26, [8, 22], [0.07, 0.14]], [-1700, -3400, 0.34, [10, 30], [0.05, 0.10]]], 22000);
{ const P = [], C = [], S = [], A = []; for (let i = 0; i < 6000; i++) { const u = rng() * 2 - 1, th = rng() * Math.PI * 2, r = 40000, s = Math.sqrt(1 - u * u); P.push(r * s * Math.cos(th), Math.abs(u) * r * 0.9 + 600, r * s * Math.sin(th)); const b = 0.5 + rng() * 0.5; C.push(b, b, b * 1.05); S.push(22 + rng() * 40); A.push(0.9); }
  var stars = makePoints(P, C, S, A, 0, 1); }
function dots(n, col, sz, al) { const C = []; for (let i = 0; i < n; i++) C.push(...col); const m = makePoints(new Array(n * 3).fill(0), C, new Array(n).fill(sz), new Array(n).fill(al), 0, 0); m.renderOrder = 16; const g = m.geometry.attributes; return { m, P: g.position.array, A: g.aAlpha.array, S: g.aSize.array, g }; }
// magma veins in the crust
const crackG = new THREE.Group(); root.add(crackG);
{ const pos = []; for (let k = 0; k < 120; k++) { let x = (rng() - 0.5) * 520, y = SURF - rng() * 90, z = -12 + (rng() - 0.5) * 320; for (let s = 0; s < 6; s++) { const nx = x + (rng() - 0.5) * 70, ny = y - 6 - rng() * 22, nz = z + (rng() - 0.5) * 40; pos.push(x, y, z, nx, Math.max(ny, -518), nz); x = nx; y = Math.max(ny, -518); z = nz; } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); var cracks = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: new THREE.Color(0.9, 0.7, 0.4), transparent: true, blending: THREE.AdditiveBlending, depthTest: false, opacity: 0.6 })); cracks.frustumCulled = false; crackG.add(cracks); }
// the ground (volcanic plains) with volcano silhouettes
const groundMat = VGR.clone(); const horizon = new THREE.Mesh(new THREE.SphereGeometry(60000, 128, 64), groundMat); horizon.position.set(0, -60000 + SURF, 0); horizon.frustumCulled = false; root.add(horizon);
const volcG = new THREE.Group(); root.add(volcG);
for (const [x, z, h, r] of [[-230, -820, 210, 300], [300, -1000, 260, 380], [40, -1500, 300, 460]]) { const cone = new THREE.Mesh(new THREE.ConeGeometry(r, h, 24), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.16, 0.20, 0.26) })); cone.position.set(x, SURF + h / 2, z); volcG.add(cone); const cap = new THREE.Mesh(new THREE.ConeGeometry(r * 0.28, h * 0.28, 24), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.85, 0.92, 1.0) })); cap.position.set(x, SURF + h * 0.86, z); volcG.add(cap); }
// the Kola drill rig (a derrick)
const lander = new THREE.Group(); root.add(lander); lander.position.set(58, SURF, -26);
const LMAT = fres([0.7, 0.9, 1.0], [0.04, 0.07, 0.10], 1.6, 1.6); LMAT.depthTest = false; LMAT.transparent = true;
add(lander, [new THREE.CylinderGeometry(1.2, 6, 34, 4, 1, true).rotateY(Math.PI / 4).translate(0, 17, 0), box(14, 6, 10, 14, 0, 0), new THREE.CylinderGeometry(0.5, 0.5, 8, 6).translate(0, 38, 0)], LMAT).renderOrder = 19;
// the space station (thermosphere)
const issG = new THREE.Group(); root.add(issG); issG.position.set(70, -40, -50); const ISSM = fres([0.8, 0.9, 1.0], [0.06, 0.09, 0.14], 1.6, 1.6); ISSM.depthTest = false; ISSM.transparent = true;
add(issG, [box(46, 2.2, 2.2, -23, -1, 0), box(2.2, 2.2, 14, 0, -1, -7), ...[-34, -14, 14, 34].map(x => box(9, 0.5, 20, x, 0, -3))], ISSM).renderOrder = 19;
// particles: horizontal wind streaks (cloud tops), acid droplets, dust, ghost motes (core), seismic rings (core)
const WN = 220, WND = dots(WN, [0.7, 0.85, 1.0], 2.6, 0.8), DN = 90, DRP = dots(DN, [1.0, 0.8, 0.5], 4.0, 0.9), UN = 120, DUST = dots(UN, [0.7, 0.6, 0.4], 7, 0.5), GN = 90, GH = dots(GN, [1.0, 0.9, 0.6], 6, 0.7), AN = 240, AUR = dots(AN, [0.3, 1.0, 0.6], 7, 0.6);
const fieldG = new THREE.Group(); root.add(fieldG); for (let i = 0; i < 6; i++) { const A = 60 + i * 28, pts = []; for (let k = 0; k <= 80; k++) { const a = k / 80 * 6.2832; pts.push(V3(Math.cos(a) * A * 0.55, Math.sin(a) * 240, 0)); } const l = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: new THREE.Color(0.5, 0.85, 1.0), transparent: true, blending: THREE.AdditiveBlending, depthTest: false, opacity: 0 })); l.frustumCulled = false; l.rotation.y = i * 0.52; fieldG.add(l); }
const sonarG = new THREE.Group(); root.add(sonarG); for (let i = 0; i < 4; i++) { const pts = Array.from({ length: 97 }, (_, k) => V3(Math.cos(k / 96 * 6.2832), Math.sin(k / 96 * 6.2832) * 0.0, Math.sin(k / 96 * 6.2832) * 0.8)); const l = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0xffe9a0, transparent: true, blending: THREE.AdditiveBlending, depthTest: false, opacity: 0 })); l.frustumCulled = false; sonarG.add(l); }
const rings = BOUND.map((y, i) => { const col = colorAt(y - 6), g = new THREE.Group(); for (const R of [130, 280]) { const pts = []; for (let k = 0; k <= 96; k++) pts.push(V3(Math.cos(k / 96 * 6.2832) * R, 0, -12 + Math.sin(k / 96 * 6.2832) * R * 0.9)); const m = new THREE.LineBasicMaterial({ color: new THREE.Color(...col), transparent: true, blending: THREE.AdditiveBlending, depthTest: false, opacity: 0.5 }); const l = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(pts), m); l.frustumCulled = false; g.add(l); } g.position.y = y; root.add(g); return g; });
// ---------- the falling figure + imagined suit ----------
const FIG = fres([0.45, 0.9, 1.0], [0.05, 0.16, 0.26], 1.6, 2.6), FIGH = fres([1.0, 0.55, 0.2], [0.12, 0.04, 0.01], 1.4, 2.0), FIGA = fres([0.55, 1.0, 0.8], [0.04, 0.14, 0.10], 1.5, 2.4);
for (const m of [FIG, FIGH, FIGA]) { m.depthTest = false; m.transparent = true; }
const man = new THREE.Group(); root.add(man); const manMeshes = [];
manMeshes.push(add(man, [new THREE.SphereGeometry(2.4, 18, 12).translate(0, 9.2, 0), box(5.6, 7.6, 3.2, 0, 1.2, 0), box(1.7, 7.2, 1.9, -1.3, -7, 0), box(1.7, 7.2, 1.9, 1.3, -7, 0)], FIG));
manMeshes.push(add(man, [box(1.5, 6.6, 1.7, -3.9, 1.6, 0).rotateZ(0.3), box(1.5, 6.6, 1.7, 3.9, 1.6, 0).rotateZ(-0.3)], FIG)); for (const m of manMeshes) m.renderOrder = 20;
const shield = new THREE.Mesh(new THREE.SphereGeometry(23, 40, 28), fres([0.6, 0.85, 1.0], [0, 0, 0], 2.6, 1.0, 0.9, true, false)); shield.renderOrder = 21; shield.frustumCulled = false; root.add(shield);
// Earth (opening shot)
const globe = new THREE.Mesh(new THREE.SphereGeometry(430, 128, 80), VENM.clone()); globe.position.set(0, 1150, -420); globe.frustumCulled = false; root.add(globe);
const gGlow = new THREE.Mesh(new THREE.SphereGeometry(470, 64, 40), fres([0.35, 0.65, 1.0], [0, 0, 0], 3.2, 1.0, 0.7, true, true)); gGlow.position.copy(globe.position); gGlow.frustumCulled = false; gGlow.material.side = THREE.BackSide; root.add(gGlow);
// ---------- the closing cutaway: shells + an UNCERTAIN core ----------
const cutG = new THREE.Group(); cutG.position.set(0, -9000, 0); root.add(cutG); const CUTR = 800;
const SHELL = [[1.0, [0.55, 0.45, 0.3]], [0.955, [1.0, 0.42, 0.12]], [0.547, [1.0, 0.78, 0.28]], [0.19, [1.0, 0.97, 0.85]]];
SHELL.forEach(([f, col]) => { const R = CUTR * f, m = new THREE.Mesh(new THREE.SphereGeometry(R, 64, 40, Math.PI, Math.PI), new THREE.MeshBasicMaterial({ color: new THREE.Color(col[0] * 0.55, col[1] * 0.55, col[2] * 0.55), side: THREE.BackSide })); m.frustumCulled = false; cutG.add(m);
  const pts = []; for (let k = 0; k <= 128; k++) pts.push(V3(Math.cos(k / 128 * 6.2832) * R, Math.sin(k / 128 * 6.2832) * R, 0.5)); const l = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: new THREE.Color(...col), transparent: true, blending: THREE.AdditiveBlending, opacity: 0.95 })); l.frustumCulled = false; cutG.add(l); });
const dashL = [];
const cutGlow = new THREE.Mesh(new THREE.SphereGeometry(CUTR * 1.04, 64, 40), fres([0.4, 0.7, 1.0], [0, 0, 0], 3.0, 1.0, 0.8, true, true)); cutGlow.material.side = THREE.BackSide; cutG.add(cutGlow);
cutG.visible = false;
// ---------- state over the story ----------
const T_SURF = W('e4', 2) + 0.2, LAND = 14, SY = SURF + LAND, T_TH = W('e2', 23), T_ME = W('e2', 33), T_TR = W('e3', 11), T_KO = W('e6', 5);
const FALL = track([[0, [1150]], [VO.e1 + 6, [1100]], [VO.e2 - 0.4, [30]], [VO.e2, [-5]], [T_TH, [-60]], [T_ME, [-130]], [BE('e2') - 0.2, [-195]], [VO.e3 + 1.5, [-215]], [T_TR, [-300]], [BE('e3'), [-380]], [VO.e4, [-392]], [T_SURF - 0.4, [SY + 6]], [T_SURF, [SY]], [VO.e5 - 0.4, [SY]], [BE('e5') - 0.3, [-440]], [T_KO, [-452]], [BE('e6') - 0.3, [-512]], [VO.e8 - 0.3, [-528]], [VO.e8, [-540]], [BE('e8') - 0.3, [-1090]], [VO.e9, [-1110]], [BE('e9') - 0.3, [-1690]], [VO.e10, [-1720]], [BE('e10'), [-2850]], [FILM, [-2850]]]);
const figY = t => FALL(t)[0] + (t > T_SURF && t < T_SURF + 1.5 ? 3 * Math.exp(-(t - T_SURF) * 3) * Math.abs(Math.sin((t - T_SURF) * 5)) : 0);
const CROSS = BOUND.map(b => { for (let t = 0; t < FILM; t += 0.05) if (FALL(t)[0] <= b) return t; return 1e9; });
const CUT0 = VO.e12 + 0.35, CUTMODE = t => t >= CUT0;
const GRND = t => t >= T_SURF - 2.5 && t < VO.e5 + 1.0;
const FOGC = [0.10, 0.18, 0.32];
function setScene(t) {
  const y = figY(t), cm = CUTMODE(t); const fall = !cm;
  for (const o of [cloudA, cloudI, stars, horizon, globe, gGlow, volcG, lander, issG, crackG, fieldG, ...rings, man, shield, WND.m, DRP.m, DUST.m, GH.m, AUR.m, sonarG].filter(Boolean)) o.visible = fall;
  cutG.visible = cm; if (!fall) return;
  cloudA.material.uniforms.uT.value = t; cloudI.material.uniforms.uT.value = t; globe.material.uniforms.uT.value = t;
  const inShaft = t >= VO.e5 - 0.6; cloudA.visible = t >= VO.e1 + 6 && !inShaft; cloudA.material.uniforms.uK.value = seg(t, VO.e1 + 6, VO.e2 - 0.5) * (1 - seg(t, VO.e5 - 0.6, VO.e5 + 0.5)) * (1 - 0.8 * seg(t, T_SURF - 2, T_SURF));
  cloudI.visible = inShaft; cloudI.material.uniforms.uK.value = seg(t, VO.e5 - 0.6, VO.e5 + 0.5); crackG.visible = inShaft; cracks.material.opacity = 0.6 * seg(t, VO.e5 - 0.4, VO.e5 + 0.5) * (1 - seg(y, SURF - 70, SURF - 100));
  globe.visible = gGlow.visible = t < VO.e2 + 3;
  stars.material.uniforms.uK.value = 1 - seg(t, VO.e2 + 4, VO.e2 + 9); stars.visible = stars.material.uniforms.uK.value > 0.01;
  const hf = seg(t, T_SURF - 2.5, T_SURF - 0.5) * (1 - seg(t, VO.e5 - 0.3, VO.e5 + 1.0)); groundMat.uniforms.uA.value = hf; groundMat.uniforms.uPulse.value = 0.5 + 0.5 * Math.sin(t * 2); horizon.visible = hf > 0.01; volcG.visible = hf > 0.01;
  man.position.set(0, y, -12); const landed = t > T_SURF + 1.5 && t < VO.e5 - 0.4; man.rotation.z = landed ? 0 : Math.sin(t * 0.8) * 0.45; man.rotation.y = landed ? Math.sin(t * 0.3) * 0.5 : t * 0.6; man.visible = t >= VO.e1 + 0.8;
  const hot = y <= -560; for (const m of manMeshes) m.material = hot ? FIGH : FIG;
  shield.position.set(0, y + 2, -12); const sh = seg(t, VO.e7 + 0.4, VO.e7 + 1.4); shield.visible = sh > 0; shield.material.uniforms.uA.value = 0.9 * sh * (0.85 + 0.15 * Math.sin(t * 5));
  // aurora curtains + space station (thermosphere)
  const inTh = t >= VO.e2 - 1 && t < T_ME + 1 && y < 90; AUR.m.visible = inTh; issG.visible = inTh; issG.position.set(70 - 14 * (t - VO.e2), y + 36 - 6 * (t - VO.e2), -50); issG.rotation.y = 0.5;
  if (inTh) { for (let i = 0; i < AN; i++) { const x = ((i * 7.3) % 500) - 250, cI = i % 3; AUR.P[i * 3] = x; AUR.P[i * 3 + 1] = -20 - 90 * hh(i, 1) + 10 * Math.sin(t * 1.2 + i * 0.3); AUR.P[i * 3 + 2] = -70 - cI * 55 + 22 * Math.sin(x * 0.02 + t * 0.8); AUR.A[i] = 0.5 * (0.5 + 0.5 * Math.sin(t * 2 + i * 0.7)); } AUR.g.position.needsUpdate = AUR.g.aAlpha.needsUpdate = true; }
  // meteors (mesosphere) as fast orange streaks, rain/jet air (troposphere)
  DRP.m.visible = t >= T_TH + 3 && y < -110 && y > -215;
  if (DRP.m.visible) { for (let i = 0; i < DN; i++) { const ph = ((t * 1.1 + hh(i, 21) * 3) % 1), x0 = -200 + hh(i, 22) * 420, yy = y + 150 - 260 * ph; DRP.P[i * 3] = x0 + 140 * ph; DRP.P[i * 3 + 1] = yy; DRP.P[i * 3 + 2] = -12 + (hh(i, 23) - 0.5) * 160; DRP.A[i] = (1 - ph) * 0.9 * (hh(i, 24) > 0.45 ? 1 : 0); } DRP.g.position.needsUpdate = DRP.g.aAlpha.needsUpdate = true; }
  WND.m.visible = t >= T_TR - 1 && y > SURF - 12 && y < -250;
  if (WND.m.visible) { for (let i = 0; i < WN; i++) { const yy = y + 170 - ((i * 37.1 + t * 520) % 340), a = hh(i, 5) * 6.2832, rr = 20 + hh(i, 9) * 170; WND.P[i * 3] = Math.cos(a) * rr; WND.P[i * 3 + 1] = yy; WND.P[i * 3 + 2] = -12 + Math.sin(a) * rr * 0.6; WND.A[i] = 0.35 * (0.4 + hh(i, 4)) * (1 - Math.abs(yy - y) / 180); } WND.g.position.needsUpdate = WND.g.aAlpha.needsUpdate = true; }
  const dt = t - T_SURF; DUST.m.visible = dt > 0 && dt < 4; if (DUST.m.visible) { for (let i = 0; i < UN; i++) { const a = hh(i, 11) * 6.2832, sp = 12 + hh(i, 12) * 40, r = sp * (1 - Math.exp(-dt * 1.4)); DUST.P[i * 3] = Math.cos(a) * r; DUST.P[i * 3 + 1] = SURF + 2 + hh(i, 13) * 14 * Math.min(1, dt); DUST.P[i * 3 + 2] = -12 + Math.sin(a) * r * 0.75; DUST.A[i] = 0.4 * Math.max(0, 1 - dt / 4); } DUST.g.position.needsUpdate = DUST.g.aAlpha.needsUpdate = true; }
  lander.visible = t >= T_SURF - 2.5 && t < VO.e5 + 0.6; lander.rotation.y = 0.3;
  // magnetic field lines around the figure (outer core)
  const fk = seg(t, VO.e9 + 1.0, VO.e9 + 3.0) * (1 - seg(t, VO.e10 - 0.5, VO.e10 + 0.5)); fieldG.visible = fk > 0.01; fieldG.position.set(0, y, -12); fieldG.rotation.y = t * 0.3; fieldG.children.forEach((l, i) => l.material.opacity = fk * (0.35 + 0.35 * Math.sin(t * 2 + i)));
  const inCore = y < -1700; GH.m.visible = inCore; if (inCore) for (let i = 0; i < GN; i++) { const a = hh(i, 6) * 6.2832 + t * 0.3, rr = 30 + hh(i, 8) * 150; GH.P[i * 3] = Math.cos(a) * rr; GH.P[i * 3 + 1] = y + (hh(i, 9) - 0.5) * 460; GH.P[i * 3 + 2] = -12 + Math.sin(a) * rr * 0.7; GH.A[i] = 0.35 + 0.35 * Math.sin(t * 2 + i); } GH.g.position.needsUpdate = GH.g.aAlpha.needsUpdate = true;
  sonarG.children.forEach((l, i) => { const ph = ((t - VO.e11 - 1.0 - i * 1.9) % 7.6 + 7.6) % 7.6, k = ph / 3.6, on = t > VO.e11 + 1.0 && t < VO.e12 && k >= 0 && k < 1; l.visible = on; if (on) { l.scale.set(10 + k * 330, 1, 10 + k * 330); l.position.set(0, y, -12); l.material.opacity = 0.8 * (1 - k) ** 1.4; } });
  rings.forEach((g, i) => { const d = t - CROSS[i], fl = d > 0 && d < 1.4 ? 1 - d / 1.4 : 0; g.visible = t >= VO.e2 - 1; g.children.forEach(l => l.material.opacity = 0.35 + 0.65 * fl); });
  const kk = 0.07, base = colorAt(y).map(v => v * kk + 0.004), sf = hf * (1 - seg(t, VO.e5 - 0.3, VO.e5 + 0.8)); renderer.setClearColor(new THREE.Color(...base.map((v, i) => v + (FOGC[i] * (GRND(t) ? 1 : 0) - v) * sf)), 1);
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
  const A = VO.e1 + 6;
  if (t < A) { az = lp(8, 2, u(0, A)); el = 6; d = lp(3400, 3000, u(0, A)); ty = lp(1150, 1100, u(0, A)); tz = -126; }
  else if (t < VO.e2) { const k = u(A, VO.e2 - 0.4); az = lp(2, 14, k); el = lp(6, 3.5, k); d = lp(3000, 340, Math.pow(k, 0.8)); ty = y; tz = lp(-126, 0, k); }
  else if (t < T_SURF + 1.0) { az = 14 + 8 * Math.sin(t * 0.25); el = 3.5; d = 340 + 30 * Math.sin(t * 0.17); ty = y + 24; }
  else if (t < VO.e5 - 0.4) { const k = u(T_SURF + 1.0, VO.e5); az = lp(0, 8, k); el = lp(10, 5, k); d = lp(260, 200, k); ty = y + 22; tz = -12; oy = 120; }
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
function topBar(t) { c.save(); c.beginPath(); c.arc(96, 112, 36, 0, Math.PI * 2); c.clip(); c.drawImage(LOGO, 60, 76, 72, 72); c.restore(); c.beginPath(); c.arc(96, 112, 38, 0, Math.PI * 2); c.lineWidth = 3; c.strokeStyle = '#59c8ff'; c.stroke(); text('ZAPZAPPER', 150, 124, font(700, 32, SANS), '#eaf6ff', { ls: 3 }); text('EARTH · ONE-WAY TRIP', 1010, 122, font(500, 24, MONO), '#8fb4cc', { align: 'right', ls: 1 }); }


// ---------- layer table ----------
const PL = 'rgba(4,8,20,0.80)', EDGE = 'rgba(89,200,255,0.85)', TX = '#eaf6ff', DIM = '#8fb4cc', CY = '#59c8ff', OR = '#ffa05c', GR = '#7dffb0';
const KMT = [[0, 100], [-120, 85], [-200, 50], [-300, 12], [-420, 0], [-520, 35], [-1100, 2890], [-1700, 5150], [-3400, 6371]];
function interp(tb, y) { if (y >= 0) return tb[0][1] + y * 0.05; for (let i = 0; i < tb.length - 1; i++) { const [y0, v0] = tb[i], [y1, v1] = tb[i + 1]; if (y <= y0 && y >= y1) return v0 + (v1 - v0) * (y0 - y) / (y0 - y1); } return tb[tb.length - 1][1]; }
const fmt = v => Math.round(v).toLocaleString('en-US');
const altKm = y => y > -420 ? interp(KMT, y) : 0, depKm = y => interp(KMT, y);
const trT = y => -55 + 70 * clamp((-300 - y) / 120);
const LINFO = [
  { y0: 1e9, y1: 0, n: 'Space', rows: [], note: '' },
  { y0: 0, y1: -120, n: 'Thermosphere', rows: [['ALTITUDE', y => '≈ ' + fmt(altKm(y)) + ' km'], ['AIR', 'Very hot, almost empty']], note: 'Auroras and the space station' },
  { y0: -120, y1: -200, n: 'Mesosphere', rows: [['ALTITUDE', y => '≈ ' + fmt(altKm(y)) + ' km'], ['TEMP', 'Down to ≈ −90 °C']], note: 'Space rocks burn up here' },
  { y0: -200, y1: -300, n: 'Stratosphere', rows: [['ALTITUDE', y => '≈ ' + fmt(altKm(y)) + ' km'], ['OZONE', 'Blocks harmful UV light']], note: 'The ozone layer' },
  { y0: -300, y1: -390, n: 'Troposphere', rows: [['ALTITUDE', y => '≈ ' + fmt(altKm(y)) + ' km'], ['TEMP', y => '≈ ' + Math.round(trT(y)) + ' °C']], note: 'Almost all our weather' },
  { y0: -390, y1: -408, n: 'Surface', rows: [['TEMP', '≈ 15 °C average'], ['PRESSURE', '≈ 1 atmosphere']], note: '71% of the surface is ocean' },
  { y0: -408, y1: -520, n: 'Crust', rows: [['DEPTH', y => '≈ ' + fmt(depKm(y)) + ' km'], ['STATE', 'Solid rock']], note: '5 km under oceans · 30 km on land' },
  { y0: -520, y1: -1100, n: 'Mantle', rows: [['DEPTH', y => '≈ ' + fmt(depKm(y)) + ' km'], ['STATE', 'Hot rock that slowly flows']], note: 'The thickest layer · ≈ 2,900 km' },
  { y0: -1100, y1: -1700, n: 'Outer core', rows: [['DEPTH', y => '≈ ' + fmt(depKm(y)) + ' km'], ['STATE', 'Liquid iron and nickel']], note: 'Its swirling makes the magnetic field' },
  { y0: -1700, y1: -3401, n: 'Inner core', rows: [['DEPTH', y => '≈ ' + fmt(depKm(y)) + ' km'], ['STATE', 'Solid iron and nickel']], note: '≈ 5,400 °C · over 3 million atm' }];
const layerAt = y => LINFO.find(L => y <= L.y0 && y > L.y1) || LINFO[LINFO.length - 1];
const fadeCut = t => 1 - seg(t, CUT0 - 0.3, CUT0 + 0.2);
function hud(t) {
  const a = seg(t, VO.e2, VO.e2 + 0.5) * fadeCut(t); if (a <= 0) return; const y = figY(t), L = layerAt(y); c.save(); c.globalAlpha = a;
  rr(50, 180, 860, 250, 20, PL, EDGE, 3); text(L.n, 80, 252, font(800, 52), TX);
  L.rows.forEach(([k, v], i) => { const val = typeof v === 'function' ? v(y) : v; text(k, 80, 316 + i * 50, font(500, 24, MONO), DIM, { ls: 1 }); text(val, 300, 318 + i * 50, font(700, 34), i ? TX : CY); });
  if (L.note) text(L.note, 80, 412, font(600, 26), DIM); c.restore();
}
function gauge(t) {
  const a = seg(t, VO.e2, VO.e2 + 0.5) * fadeCut(t); if (a <= 0) return; c.save(); c.globalAlpha = a;
  const X = 990, Y0 = 800, Y1 = 1250, f = y => Y0 + (Y1 - Y0) * (0 - y) / 3400;
  BOUND.forEach((b, i) => { const y1 = i + 1 < BOUND.length ? BOUND[i + 1] : -3400, col = colorAt(b - 6).map(v => Math.round(v * 255)); c.fillStyle = `rgba(${col[0]},${col[1]},${col[2]},0.55)`; c.fillRect(X - 12, f(b), 24, f(y1) - f(b)); c.strokeStyle = 'rgba(255,255,255,0.35)'; c.lineWidth = 1.5; c.strokeRect(X - 12, f(b), 24, f(y1) - f(b)); });
  const y = clamp(figY(t), -3400, 0); c.fillStyle = '#ffffff'; c.shadowColor = '#59c8ff'; c.shadowBlur = 16; c.beginPath(); c.arc(X, f(y), 12, 0, Math.PI * 2); c.fill(); c.shadowBlur = 0;
  text('SCHEMATIC SCALE', X + 14, Y1 + 40, font(500, 22), DIM, { align: 'right' }); c.restore();
}
function shieldLabel(t) {
  const a = seg(t, VO.e7 + 0.4, VO.e7 + 1.2) * fadeCut(t); if (a <= 0) return; const p = proj3(V3(0, figY(t), -12)); c.save(); c.globalAlpha = a;
  c.strokeStyle = CY; c.lineWidth = 2; c.beginPath(); c.moveTo(p[0] + 70, p[1] - 70); c.lineTo(p[0] + 120, p[1] - 120); c.lineTo(p[0] + 330, p[1] - 120); c.stroke();
  text('IMAGINED SUIT', p[0] + 130, p[1] - 130, font(700, 30), CY, { stroke: 'rgba(2,4,12,0.9)', lw: 8 }); c.restore();
}
function title(t) {
  const a = seg(t, 0.5, 1.0) * (1 - seg(t, VO.e1 + 6, VO.e1 + 7)); if (a <= 0) return; c.save(); c.globalAlpha = a; rr(60, 190, 960, 240, 22, PL, EDGE, 3); text('Falling into', 100, 318, font(800, 84), TX); text('Earth', 100, 410, font(800, 110), '#6fd4ff'); c.restore();
}
// info panels live below the HUD card (y 470..770) so nothing overlaps
const PY0 = 470;
function pbox(a, h, col, title_) { c.save(); c.globalAlpha = a; rr(50, PY0, 860, h, 20, PL, col, 3); text(title_, 80, PY0 + 48, font(500, 24, MONO), DIM, { ls: 2 }); }
const win = (t, a, b) => seg(t, a, a + 0.5) * (1 - seg(t, b - 0.4, b));
function karman(t) {
  const a = win(t, VO.e2 - 0.2, VO.e2 + 5.0); if (a <= 0) return; pbox(a, 230, CY, 'KARMAN LINE'); text('100 km', 80, PY0 + 150, font(800, 110), TX); text('where space officially begins', 80, PY0 + 205, font(600, 30), CY); c.restore();
}
function ocean(t) {
  const a = win(t, T_SURF + 0.8, VO.e5 - 0.2); if (a <= 0) return; const k = eo(seg(t, T_SURF + 1.0, T_SURF + 3.5)); pbox(a, 290, CY, 'EARTH’S SURFACE');
  const W0 = 780, ow = W0 * 0.71 * k; c.fillStyle = '#1f7aff'; c.beginPath(); c.roundRect(80, PY0 + 70, ow, 50, 10); c.fill(); c.fillStyle = '#3fbf6a'; c.beginPath(); c.roundRect(80 + ow + 4, PY0 + 70, W0 * 0.29 * k - 4, 50, 10); c.fill();
  text('OCEAN 71%', 90, PY0 + 108, font(800, 30), '#ffffff'); text('LAND 29%', 80 + W0 * 0.71 * k + 14, PY0 + 108, font(800, 26), '#06210f');
  text('Average ocean depth ≈ 3.6 km', 80, PY0 + 185, font(700, 34), TX); text('97% of all Earth’s water is in the ocean', 80, PY0 + 235, font(600, 30), CY); c.restore();
}
function crustBars(t) {
  const a = win(t, VO.e5 + 0.3, VO.e6 - 0.1); if (a <= 0) return; const k = eo(seg(t, VO.e5 + 0.8, VO.e5 + 3.5)); pbox(a, 290, '#c9a27a', 'CRUST THICKNESS');
  [['UNDER OCEANS', 5, '#59c8ff'], ['ON LAND', 30, '#7dffb0'], ['UNDER BIG MOUNTAINS', 70, '#ffa05c']].forEach(([n, v, col], i) => { const y0 = PY0 + 90 + i * 74; text(n, 80, y0, font(500, 22, MONO), DIM, { ls: 1 }); c.fillStyle = col; c.beginPath(); c.roundRect(80, y0 + 14, Math.max(6, 560 * v / 70 * k), 28, 8); c.fill(); text((v === 70 ? 'up to ' : '≈ ') + Math.round(v * k) + ' km', 96 + 560 * v / 70 * k, y0 + 38, font(800, 32), TX); }); c.restore();
}
function kola(t) {
  const a = win(t, VO.e6 + 0.2, VO.e7 - 0.2); if (a <= 0) return; const k = eo(seg(t, VO.e6 + 0.8, VO.e6 + 5)); pbox(a, 290, '#c9a27a', 'KOLA SUPERDEEP BOREHOLE · 1989');
  text((12.262 * k).toFixed(3) + ' km', 80, PY0 + 140, font(800, 84), TX); text('deepest hole ever drilled', 80, PY0 + 185, font(600, 30), CY);
  c.fillStyle = 'rgba(255,255,255,0.18)'; c.beginPath(); c.roundRect(80, PY0 + 215, 780, 22, 8); c.fill(); c.fillStyle = '#ffa05c'; c.fillRect(80, PY0 + 215, Math.max(4, 780 * 0.0019 * k), 22);
  text('only 0.19% of the way to the centre (6,371 km)', 80, PY0 + 268, font(600, 26), DIM); text('≈ 180 °C', 760, PY0 + 185, font(800, 40), OR, { align: 'right' }); c.restore();
}
function mantleP(t) {
  const a = win(t, VO.e8 + 2.5, VO.e9 - 0.3); if (a <= 0) return; const k = eo(seg(t, VO.e8 + 3, VO.e8 + 6)); pbox(a, 290, OR, 'MANTLE');
  text('≈ ' + fmt(2900 * k) + ' km thick', 80, PY0 + 120, font(800, 64), TX); text('Solid, but flows like thick syrup', 80, PY0 + 175, font(700, 32), OR);
  const x0 = 80 + ((t * 18) % 60); c.fillStyle = '#ffd36a'; for (let i = 0; i < 5; i++) { const x = 80 + (i * 150 + t * 6) % 760; c.beginPath(); c.arc(x, PY0 + 212, 8, 0, 7); c.fill(); }
  text('Continents drift a few cm a year', 80, PY0 + 258, font(600, 28), TX); c.restore();
}
function fieldP(t) {
  const a = win(t, VO.e9 + 0.8, VO.e10 - 0.3); if (a <= 0) return; pbox(a, 280, CY, 'EARTH’S MAGNETIC FIELD'); const sc = (t - VO.e9) * 90;
  for (let i = 0; i < 9; i++) { const x = 80 + ((i * 110 - sc) % 990 + 990) % 990, w = 100; if (x + w > 880) continue; const n = Math.floor((i * 110 - sc + 9900) / 110) % 2; c.fillStyle = n ? '#59c8ff' : '#ff6a6a'; c.fillRect(x, PY0 + 90, w, 46); }
  text('NORTH', 90, PY0 + 170, font(700, 26), '#59c8ff'); text('SOUTH', 230, PY0 + 170, font(700, 26), '#ff6a6a'); text('Flips about every 300,000 years', 80, PY0 + 225, font(700, 34), TX); text('Shield against the solar wind', 80, PY0 + 262, font(600, 26), DIM); c.restore();
}
function coreP(t) {
  const a = win(t, VO.e10 + 0.6, VO.e11 - 0.3); if (a <= 0) return; const k = eo(seg(t, VO.e10 + 1.0, VO.e10 + 4)); pbox(a, 290, '#ffe9a0', 'HOW HOT?');
  [['SUN’S SURFACE', 5500, '#ffb347'], ['EARTH’S INNER CORE', 5400, '#fff0c0']].forEach(([n, v, col], i) => { const y0 = PY0 + 90 + i * 80; text(n, 80, y0, font(500, 22, MONO), DIM, { ls: 1 }); c.fillStyle = col; c.beginPath(); c.roundRect(80, y0 + 10, 560 * v / 5500 * k, 36, 8); c.fill(); text('≈ ' + fmt(v * k) + ' °C', 96 + 560 * v / 5500 * k, y0 + 40, font(800, 32), TX); });
  text('Pressure: over 3 million atm · radius ≈ 1,221 km', 80, PY0 + 268, font(600, 26), CY); c.restore();
}
function seisP(t) {
  const a = win(t, VO.e11 + 0.5, VO.e12 - 0.1); if (a <= 0) return; pbox(a, 280, CY, 'EARTHQUAKE WAVES · A GIANT ULTRASOUND');
  c.strokeStyle = '#7dffb0'; c.lineWidth = 4; c.beginPath(); for (let x = 0; x <= 780; x += 4) { const env = Math.exp(-Math.pow(((x - ((t * 220) % 900)) / 160), 2)); const yy = PY0 + 120 + env * 46 * Math.sin(x * 0.18 - t * 12); x ? c.lineTo(80 + x, yy) : c.moveTo(80 + x, yy); } c.stroke();
  text('INGE LEHMANN · 1936', 80, PY0 + 200, font(800, 40), TX); text('Danish seismologist: discovers the solid inner core', 80, PY0 + 245, font(600, 27), CY); c.restore();
}
function pullback(t) {
  const a = seg(t, CUT0 + 0.5, CUT0 + 1.2); if (a <= 0) return; c.save(); c.globalAlpha = a;
  const labs = [['Inner core', 'solid · radius ≈ 1,221 km', 0.05, CUT0 + 0.9], ['Outer core', 'liquid · ≈ 2,300 km thick', 0.37, CUT0 + 1.8], ['Mantle', 'hot flowing rock · ≈ 2,900 km', 0.75, CUT0 + 2.7], ['Crust', '5 to 70 km (drawn thicker)', 0.985, CUT0 + 3.6]];
  labs.forEach(([n, v, f, tt0]) => { const p = proj3(V3(0, -9000 - CUTR * f, 1)); popIn(seg(t, tt0 - 0.2, tt0 + 0.3), p[0] + 40, p[1], () => { c.strokeStyle = '#ffffff'; c.lineWidth = 2; c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(p[0] + 60, p[1]); c.stroke(); text(n, p[0] + 70, p[1] + 4, font(700, 36), '#ffffff', { stroke: 'rgba(2,4,12,0.9)', lw: 9 }); text(v, p[0] + 70, p[1] + 40, font(600, 26), '#ffe9a0', { stroke: 'rgba(2,4,12,0.9)', lw: 7 }); }); });
  text('LAYER SIZES NOT TO SCALE · CRUST DRAWN THICKER', 540, 1700, font(500, 24), DIM, { align: 'center' }); c.restore();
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
    topBar(T); title(T); karman(T); ocean(T); crustBars(T); kola(T); mantleP(T); fieldP(T); coreP(T); seisP(T); hud(T); gauge(T); shieldLabel(T); pullback(T); flash(T); }
  ctaCard(T); if (T < VO.c1 - 0.1) captions(T);
}
function buildEV() {
  const ev = [{ t: 0.3, type: 'whoosh', d: 0.6, pan: 0 }, { t: VO.e1 + 6, type: 'dive', d: VO.e2 - VO.e1 - 6, pan: 0 }, { t: VO.e2 + 0.1, type: 'zone', pan: 0 }, { t: VO.e2 + 3, type: 'aurora', d: T_ME - VO.e2 - 3, pan: 0 }, { t: T_TH + 0.6, type: 'iss', pan: 0.3 }, { t: T_ME - 0.5, type: 'meteor', d: BE('e2') - T_ME + 0.5, pan: 0 }, { t: VO.e3 + 2.0, type: 'zone', pan: 0 },
    { t: T_TR - 0.5, type: 'wind', d: BE('e3') - T_TR + 5, pan: 0 }, { t: T_SURF - 2.5, type: 'sizzle', d: 2.5, pan: 0 }, { t: T_SURF, type: 'touch', pan: 0 }, { t: T_SURF + 0.6, type: 'ocean', d: VO.e5 - T_SURF - 0.4, pan: 0 },
    { t: VO.e5 - 0.2, type: 'crack', pan: 0 }, { t: VO.e6 + 0.2, type: 'drill', d: DU.e6 - 2, pan: 0 }, { t: VO.e7 + 0.7, type: 'latch', pan: 0 }, { t: VO.e7 + 1.1, type: 'seat', pan: 0, v: 0.8 },
    { t: VO.e8, type: 'rumble', d: DU.e8, pan: 0 }, { t: VO.e8 + 1, type: 'magma', d: DU.e8 - 2, pan: 0 }, { t: VO.e9 + 0.8, type: 'hum', d: DU.e9 - 1.5, pan: 0 }, { t: VO.e10 - 0.2, type: 'boom', pan: 0 }, { t: VO.e11 + 1.0, type: 'sonar', d: VO.e12 - VO.e11 - 1.5, pan: 0 }, { t: CUT0 - 0.2, type: 'whoosh', d: 1.2, pan: 0 }];
  for (const id of ['e2', 'e5', 'e8', 'e9', 'e10']) ev.push({ t: VO[id], type: 'tick', pan: 0.2 });
  return ev.filter(e => e.t >= FROM && e.t < TO).sort((a, b) => a.t - b.t).map(e => ({ ...e, t: +(e.t - FROM).toFixed(4) }));
}
window.DUR = +(TO - FROM).toFixed(4); window.TEXTS = () => []; window.render = (t) => frameAt(FROM + t);
await Promise.all([[800, 20, 'Plex Sans'], [600, 20, 'Plex Sans'], [700, 20, 'Plex Sans'], [500, 20, 'Plex Sans'], [500, 20, 'Plex Mono']].map(([w, s, f]) => document.fonts.load(`${w} ${s}px "${f}"`, 'ABC abc 0123 ≈ °C ₂ ✓')));
await document.fonts.ready; window.EV = buildEV(); window.render(0); window.READY = true;
