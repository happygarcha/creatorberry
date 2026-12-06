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
void main(){ vec3 p = position; if (uWind>0.5){ float yy=p.y; float atm = step(-840.0, yy); float w = atm*(8.0 + 70.0*smoothstep(-840.0, 0.0, yy)); p.x = mod(p.x + uT*w + 280.0, 560.0) - 280.0;
    float man = step(yy, -1000.0)*step(-1500.0, yy); float cor = step(yy, -1500.0);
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


// ---- Venus: swirling sulfuric-acid cloud globe, and a volcanic plain texture ----
const VENM = new THREE.ShaderMaterial({ vertexShader: `varying vec3 vP; varying vec3 vN; varying vec3 vV; void main(){ vP=position; vN=normalize(normalMatrix*normal); vec4 mv=modelViewMatrix*vec4(position,1.0); vV=normalize(-mv.xyz); gl_Position=projectionMatrix*mv; }`,
  fragmentShader: `uniform float uT; uniform float uA; varying vec3 vP; varying vec3 vN; varying vec3 vV; ${NOISE}
  void main(){ vec3 n=normalize(vP); float lon=atan(n.z,n.x), lat=asin(n.y); vec2 q=vec2((lon - uT*0.03)*2.4, lat*4.5); q.x += 1.4*vn(q*1.3+uT*0.04); q.y += 0.6*vn(q*2.1-uT*0.03);
    float s=vn(q*2.0)*0.6 + vn(q*5.0+3.0)*0.4; float band=0.5+0.5*sin(lat*9.0+s*3.5); float m = smoothstep(0.35,0.85,s*0.6+band*0.45);
    vec3 c = mix(vec3(1.0,0.93,0.66), vec3(0.80,0.56,0.24), m); c = mix(c, vec3(1.0,0.98,0.85), smoothstep(0.7,0.95,vn(q*8.0))*0.35);
    vec3 N=normalize(vN); vec3 L=normalize(vec3(-0.8,0.3,0.6)); float dif=clamp(dot(N,L),0.0,1.0); float lit = 0.10 + 0.95*smoothstep(-0.1,0.55,dot(N,L)); float rim=pow(1.0-abs(dot(N,normalize(vV))),2.6);
    vec3 col = c*lit + vec3(1.0,0.72,0.3)*rim*0.85*(0.25+0.75*smoothstep(-0.3,0.4,dot(N,L))); gl_FragColor=vec4(col,uA); }`,
  transparent: true, uniforms: { uT: { value: 0 }, uA: { value: 1 } } });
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
    vec3 alb=mix(vec3(0.20,0.11,0.07), vec3(0.62,0.34,0.16), t0.r); vec3 col=alb*(0.62+slope*1.4)*vec3(1.0,0.66,0.34) + vec3(1.0,0.3,0.05)*t0.g*(0.7+0.5*uPulse);
    float f=1.0-exp(-vZ*0.0042); col=mix(col, vec3(0.50,0.24,0.08), f); gl_FragColor=vec4(col,uA); }`,
  transparent: true, uniforms: { uTex: { value: VTEX }, uA: { value: 1 }, uPulse: { value: 0 } } });
// ---------- helpers ----------
const box = (w, h, d, x, y, z) => new THREE.BoxGeometry(w, h, d).translate(x, y + h / 2, z);
function clean(g) { g = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k); if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2)); return g; }
function add(group, geos, m) { if (!geos.length) return null; const mesh = new THREE.Mesh(mergeGeometries(geos.map(clean)), m); mesh.frustumCulled = false; group.add(mesh); return mesh; }
const rng = mulberry(5);
const hh = (a, b) => { const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return x - Math.floor(x); };
const smoothstep = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
// ---------- the column (schematic): cloud decks 0..-180 | Earth-like zone -180..-240 | hot lower air -240..-840 | SURFACE -840 | crust -1000 | mantle -1500 | core ----------
const SURF = -840, BOUND = [0, -180, -240, -840, -1000, -1500];
const STOPS = [[0, [1.0, 0.95, 0.6]], [-179, [0.98, 0.88, 0.5]], [-181, [0.65, 1.0, 0.8]], [-239, [0.7, 1.0, 0.85]], [-241, [1.0, 0.72, 0.32]], [-839, [1.0, 0.36, 0.12]], [-841, [0.55, 0.4, 0.32]], [-999, [0.6, 0.42, 0.3]], [-1001, [1.0, 0.45, 0.15]], [-1499, [1.0, 0.5, 0.2]], [-1501, [0.82, 0.76, 1.0]], [-3400, [0.9, 0.86, 1.0]]];
function colorAt(y) { if (y >= STOPS[0][0]) return STOPS[0][1]; for (let i = 0; i < STOPS.length - 1; i++) { const [y0, c0] = STOPS[i], [y1, c1] = STOPS[i + 1]; if (y <= y0 && y >= y1) { const u = (y0 - y) / (y0 - y1); return c0.map((v, k) => v + (c1[k] - v) * u); } } return STOPS[STOPS.length - 1][1]; }
function layerCloud(LAY, NT) { const P = [], C = [], S = [], A = []; for (const [y0, y1, fr, sz, al] of LAY) for (let i = 0, n = Math.round(NT * fr); i < n; i++) { const y = y0 + (y1 - y0) * rng(), x = (rng() - 0.5) * 540, z = (rng() - 0.5) * 520, col = colorAt(y); P.push(x, y, z); C.push(...col); S.push(sz[0] + rng() * (sz[1] - sz[0])); A.push(al[0] + rng() * (al[1] - al[0])); } return makePoints(P, C, S, A, 1, 0); }
const cloudA = layerCloud([[130, 0, 0.05, [14, 34], [0.03, 0.06]], [0, -180, 0.26, [10, 30], [0.08, 0.16]], [-180, -240, 0.07, [4, 10], [0.15, 0.30]], [-240, -840, 0.16, [6, 16], [0.04, 0.09]]], 26000);
const cloudI = layerCloud([[-840, -1000, 0.16, [3, 8], [0.2, 0.4]], [-1000, -1500, 0.26, [6, 18], [0.07, 0.14]], [-1500, -3400, 0.40, [10, 30], [0.05, 0.10]]], 22000);
{ const P = [], C = [], S = [], A = []; for (let i = 0; i < 6000; i++) { const u = rng() * 2 - 1, th = rng() * Math.PI * 2, r = 40000, s = Math.sqrt(1 - u * u); P.push(r * s * Math.cos(th), Math.abs(u) * r * 0.9 + 600, r * s * Math.sin(th)); const b = 0.5 + rng() * 0.5; C.push(b, b, b * 1.05); S.push(22 + rng() * 40); A.push(0.9); }
  var stars = makePoints(P, C, S, A, 0, 1); }
function dots(n, col, sz, al) { const C = []; for (let i = 0; i < n; i++) C.push(...col); const m = makePoints(new Array(n * 3).fill(0), C, new Array(n).fill(sz), new Array(n).fill(al), 0, 0); m.renderOrder = 16; const g = m.geometry.attributes; return { m, P: g.position.array, A: g.aAlpha.array, S: g.aSize.array, g }; }
// magma veins in the crust
const crackG = new THREE.Group(); root.add(crackG);
{ const pos = []; for (let k = 0; k < 120; k++) { let x = (rng() - 0.5) * 520, y = SURF - rng() * 150, z = -12 + (rng() - 0.5) * 320; for (let s = 0; s < 6; s++) { const nx = x + (rng() - 0.5) * 70, ny = y - 6 - rng() * 22, nz = z + (rng() - 0.5) * 40; pos.push(x, y, z, nx, Math.max(ny, -998), nz); x = nx; y = Math.max(ny, -998); z = nz; } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); var cracks = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: new THREE.Color(1.0, 0.42, 0.1), transparent: true, blending: THREE.AdditiveBlending, depthTest: false, opacity: 0.7 })); cracks.frustumCulled = false; crackG.add(cracks); }
// the ground (volcanic plains) with volcano silhouettes
const groundMat = VGR.clone(); const horizon = new THREE.Mesh(new THREE.SphereGeometry(60000, 128, 64), groundMat); horizon.position.set(0, -60000 + SURF, 0); horizon.frustumCulled = false; root.add(horizon);
const volcG = new THREE.Group(); root.add(volcG);
for (const [x, z, h, r] of [[-230, -820, 150, 260], [300, -1000, 190, 340], [40, -1500, 220, 420]]) { const cone = new THREE.Mesh(new THREE.ConeGeometry(r, h, 28), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.20, 0.09, 0.05) })); cone.position.set(x, SURF + h / 2, z); volcG.add(cone); const gl = makePoints([x, SURF + h + 4, z], [1.0, 0.4, 0.1], [220], [0.8], 0, 1); root.remove(gl); volcG.add(gl); gl.renderOrder = 12; }
// a Venera-style lander
const lander = new THREE.Group(); root.add(lander); lander.position.set(58, SURF, -26);
const LMAT = fres([1.0, 0.75, 0.45], [0.10, 0.06, 0.03], 1.6, 1.6); LMAT.depthTest = false; LMAT.transparent = true;
add(lander, [new THREE.SphereGeometry(8, 20, 14).translate(0, 14, 0), new THREE.CylinderGeometry(15, 15, 1.4, 28).translate(0, 7, 0), new THREE.CylinderGeometry(0.6, 0.6, 14, 6).translate(11, 24, 0), ...[0, 1, 2].map(i => { const a = i * 2.094; return new THREE.CylinderGeometry(0.7, 0.7, 10, 5).rotateZ(0.5).rotateY(a).translate(Math.cos(a) * 9, 4, Math.sin(a) * 9); })], LMAT).renderOrder = 19;
// particles: horizontal wind streaks (cloud tops), acid droplets, dust, ghost motes (core), seismic rings (core)
const WN = 200, WND = dots(WN, [1.0, 0.95, 0.7], 3.0, 0.8), DN = 220, DRP = dots(DN, [0.8, 1.0, 0.35], 2.6, 0.8), UN = 120, DUST = dots(UN, [0.9, 0.55, 0.3], 7, 0.5), GN = 90, GH = dots(GN, [0.85, 0.8, 1.0], 6, 0.7);
const sonarG = new THREE.Group(); root.add(sonarG); for (let i = 0; i < 4; i++) { const pts = Array.from({ length: 97 }, (_, k) => V3(Math.cos(k / 96 * 6.2832), Math.sin(k / 96 * 6.2832) * 0.0, Math.sin(k / 96 * 6.2832) * 0.8)); const l = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0xcfc4ff, transparent: true, blending: THREE.AdditiveBlending, depthTest: false, opacity: 0 })); l.frustumCulled = false; sonarG.add(l); }
const rings = BOUND.map((y, i) => { const col = colorAt(y - 6), g = new THREE.Group(); for (const R of [130, 280]) { const pts = []; for (let k = 0; k <= 96; k++) pts.push(V3(Math.cos(k / 96 * 6.2832) * R, 0, -12 + Math.sin(k / 96 * 6.2832) * R * 0.9)); const m = new THREE.LineBasicMaterial({ color: new THREE.Color(...col), transparent: true, blending: THREE.AdditiveBlending, depthTest: false, opacity: 0.5 }); const l = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(pts), m); l.frustumCulled = false; g.add(l); } g.position.y = y; root.add(g); return g; });
// ---------- the falling figure + imagined suit ----------
const FIG = fres([0.45, 0.9, 1.0], [0.05, 0.16, 0.26], 1.6, 2.6), FIGH = fres([1.0, 0.45, 0.15], [0.12, 0.03, 0.01], 1.4, 2.0), FIGA = fres([0.85, 1.0, 0.35], [0.10, 0.15, 0.03], 1.5, 2.4);
for (const m of [FIG, FIGH, FIGA]) { m.depthTest = false; m.transparent = true; }
const man = new THREE.Group(); root.add(man); const manMeshes = [];
manMeshes.push(add(man, [new THREE.SphereGeometry(2.4, 18, 12).translate(0, 9.2, 0), box(5.6, 7.6, 3.2, 0, 1.2, 0), box(1.7, 7.2, 1.9, -1.3, -7, 0), box(1.7, 7.2, 1.9, 1.3, -7, 0)], FIG));
manMeshes.push(add(man, [box(1.5, 6.6, 1.7, -3.9, 1.6, 0).rotateZ(0.3), box(1.5, 6.6, 1.7, 3.9, 1.6, 0).rotateZ(-0.3)], FIG)); for (const m of manMeshes) m.renderOrder = 20;
const shield = new THREE.Mesh(new THREE.SphereGeometry(23, 40, 28), fres([1.0, 0.8, 0.5], [0, 0, 0], 2.6, 1.0, 0.9, true, false)); shield.renderOrder = 21; shield.frustumCulled = false; root.add(shield);
// Venus (opening shot)
const globe = new THREE.Mesh(new THREE.SphereGeometry(430, 128, 80), VENM.clone()); globe.position.set(0, 1150, -420); globe.frustumCulled = false; root.add(globe);
const gGlow = new THREE.Mesh(new THREE.SphereGeometry(470, 64, 40), fres([1.0, 0.78, 0.35], [0, 0, 0], 3.2, 1.0, 0.7, true, true)); gGlow.position.copy(globe.position); gGlow.frustumCulled = false; gGlow.material.side = THREE.BackSide; root.add(gGlow);
// ---------- the closing cutaway: shells + an UNCERTAIN core ----------
const cutG = new THREE.Group(); cutG.position.set(0, -9000, 0); root.add(cutG); const CUTR = 800;
const SHELL = [[1.0, [0.62, 0.44, 0.32]], [0.985, [1.0, 0.45, 0.15]], [0.58, [0.82, 0.76, 1.0]]];
SHELL.forEach(([f, col]) => { const R = CUTR * f, m = new THREE.Mesh(new THREE.SphereGeometry(R, 64, 40, Math.PI, Math.PI), new THREE.MeshBasicMaterial({ color: new THREE.Color(col[0] * 0.55, col[1] * 0.55, col[2] * 0.55), side: THREE.BackSide })); m.frustumCulled = false; cutG.add(m);
  const pts = []; for (let k = 0; k <= 128; k++) pts.push(V3(Math.cos(k / 128 * 6.2832) * R, Math.sin(k / 128 * 6.2832) * R, 0.5)); const l = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: new THREE.Color(...col), transparent: true, blending: THREE.AdditiveBlending, opacity: 0.95 })); l.frustumCulled = false; cutG.add(l); });
const dashL = [0.50, 0.66].map(f => { const R = CUTR * f, pts = []; for (let k = 0; k <= 128; k++) pts.push(V3(Math.cos(k / 128 * 6.2832) * R, Math.sin(k / 128 * 6.2832) * R, 1)); const g = new THREE.BufferGeometry().setFromPoints(pts); const l = new THREE.Line(g, new THREE.LineDashedMaterial({ color: 0xffffff, dashSize: 22, gapSize: 16, transparent: true, opacity: 0.9, depthTest: false })); l.computeLineDistances(); l.frustumCulled = false; l.renderOrder = 30; cutG.add(l); return l; });
const cutGlow = new THREE.Mesh(new THREE.SphereGeometry(CUTR * 1.04, 64, 40), fres([1.0, 0.78, 0.35], [0, 0, 0], 3.0, 1.0, 0.8, true, true)); cutGlow.material.side = THREE.BackSide; cutG.add(cutGlow);
cutG.visible = false;
// ---------- state over the story ----------
const T50 = W('v3', 5), T_SURF = W('v4', 12), LAND = 14, SY = SURF + LAND;
const FALL = track([[0, [1150]], [VO.v2, [1100]], [VO.v3 - 3, [300]], [VO.v3 - 0.4, [30]], [VO.v3, [-5]], [T50, [-200]], [VO.v4 - 0.3, [-262]], [VO.v4, [-285]], [T_SURF - 0.4, [SY + 6]], [T_SURF, [SY]], [VO.v7 - 0.4, [SY]], [VO.v7 + 4, [SY - 45]], [VO.v8 - 0.3, [-870]], [VO.v9 - 0.3, [-990]], [VO.v9, [-1010]], [VO.v10 - 0.3, [-1490]], [VO.v10, [-1520]], [VO.v11, [-2850]], [FILM, [-2850]]]);
const figY = t => FALL(t)[0] + (t > T_SURF && t < T_SURF + 1.5 ? 3 * Math.exp(-(t - T_SURF) * 3) * Math.abs(Math.sin((t - T_SURF) * 5)) : 0);
const CROSS = BOUND.map(b => { for (let t = 0; t < FILM; t += 0.05) if (FALL(t)[0] <= b) return t; return 1e9; });
const CUT0 = VO.v11 + 0.35, CUTMODE = t => t >= CUT0;
const GRND = t => t >= VO.v4 + 1.5 && t < VO.v7 + 1.2;
const FOGC = [0.50, 0.24, 0.08];
function setScene(t) {
  const y = figY(t), cm = CUTMODE(t); const fall = !cm;
  for (const o of [cloudA, cloudI, stars, horizon, globe, gGlow, volcG, lander, crackG, ...rings, man, shield, WND.m, DRP.m, DUST.m, GH.m, sonarG].filter(Boolean)) o.visible = fall;
  cutG.visible = cm; if (!fall) { dashL.forEach(l => l.material.opacity = 0.5 + 0.5 * Math.sin(t * 4)); return; }
  cloudA.material.uniforms.uT.value = t; cloudI.material.uniforms.uT.value = t; globe.material.uniforms.uT.value = t;
  const inShaft = t >= VO.v7 - 1.0; cloudA.visible = t >= VO.v2 + 6 && !inShaft; cloudA.material.uniforms.uK.value = seg(t, VO.v2 + 6, VO.v3 - 0.5) * (1 - seg(t, VO.v7 - 1.0, VO.v7 + 0.5)) * (1 - 0.8 * seg(t, T_SURF - 2, T_SURF));
  cloudI.visible = inShaft; cloudI.material.uniforms.uK.value = seg(t, VO.v7 - 1.0, VO.v7 + 0.5); crackG.visible = inShaft; cracks.material.opacity = 0.7 * seg(t, VO.v7 - 0.8, VO.v7 + 0.5) * (1 - seg(y, SURF - 160, SURF - 240)) * (0.8 + 0.2 * Math.sin(t * 3));
  globe.visible = gGlow.visible = t < VO.v3 + 3;
  stars.material.uniforms.uK.value = 1 - seg(t, VO.v3 - 1, VO.v3 + 1); stars.visible = stars.material.uniforms.uK.value > 0.01;
  const hf = seg(t, VO.v4 + 1.0, VO.v4 + 3.0) * (1 - seg(t, VO.v7 - 0.3, VO.v7 + 1.0)); groundMat.uniforms.uA.value = hf; groundMat.uniforms.uPulse.value = 0.5 + 0.5 * Math.sin(t * 2); horizon.visible = hf > 0.01; volcG.visible = hf > 0.01;
  // figure + suit
  man.position.set(0, y, -12); const landed = t > T_SURF + 1.5 && t < VO.v7 - 0.4; man.rotation.z = landed ? 0 : Math.sin(t * 0.8) * 0.45; man.rotation.y = landed ? Math.sin(t * 0.3) * 0.5 : t * 0.6; man.visible = t >= VO.v1 + 0.8;
  const acid = t >= VO.v3 - 0.3 && y > -245, hot = y <= -420 && t < VO.v7 + 2; for (const m of manMeshes) m.material = hot ? FIGH : acid ? FIGA : FIG;
  shield.position.set(0, y + 2, -12); const sh = seg(t, VO.v7 + 1.0, VO.v7 + 2.0); shield.visible = sh > 0; shield.material.uniforms.uA.value = 0.9 * sh * (0.85 + 0.15 * Math.sin(t * 5));
  // wind streaks + acid droplets in the clouds
  const inCl = t >= VO.v2 + 4 && t < VO.v4 - 1; WND.m.visible = inCl && y < 60; DRP.m.visible = WND.m.visible;
  if (WND.m.visible) { const k = 1 - seg(t, VO.v3 + 8, VO.v4 - 1); for (let i = 0; i < WN; i++) { WND.P[i * 3] = ((i * 53.3 + t * (900 - 500 * (1 - k))) % 700) - 350; WND.P[i * 3 + 1] = y + (hh(i, 2) - 0.5) * 260; WND.P[i * 3 + 2] = -12 + (hh(i, 3) - 0.5) * 180; WND.A[i] = 0.5 * k * (0.4 + hh(i, 4)); } WND.g.position.needsUpdate = WND.g.aAlpha.needsUpdate = true;
    for (let i = 0; i < DN; i++) { const yy = y - 220 + ((i * 29.1 + t * 160) % 440), a = hh(i, 5) * 6.2832, rr = 20 + hh(i, 9) * 150; DRP.P[i * 3] = Math.cos(a) * rr; DRP.P[i * 3 + 1] = yy; DRP.P[i * 3 + 2] = -12 + Math.sin(a) * rr * 0.6; DRP.A[i] = 0.5 * (0.5 + 0.5 * Math.sin(t * 5 + i)) * (1 - Math.abs(yy - y) / 230) * (y > -245 ? 1 : 0.2); } DRP.g.position.needsUpdate = DRP.g.aAlpha.needsUpdate = true; }
  // soft landing dust
  const dt = t - T_SURF; DUST.m.visible = dt > 0 && dt < 4; if (DUST.m.visible) { for (let i = 0; i < UN; i++) { const a = hh(i, 11) * 6.2832, sp = 12 + hh(i, 12) * 40, r = sp * (1 - Math.exp(-dt * 1.4)); DUST.P[i * 3] = Math.cos(a) * r; DUST.P[i * 3 + 1] = SURF + 2 + hh(i, 13) * 14 * Math.min(1, dt); DUST.P[i * 3 + 2] = -12 + Math.sin(a) * r * 0.75; DUST.A[i] = 0.4 * Math.max(0, 1 - dt / 4); } DUST.g.position.needsUpdate = DUST.g.aAlpha.needsUpdate = true; }
  lander.visible = t >= VO.v5 - 0.5 && t < VO.v7 - 0.4; lander.rotation.y = 0.3;
  // core: ghost motes + silent seismic rings
  const inCore = y < -1560; GH.m.visible = inCore; if (inCore) for (let i = 0; i < GN; i++) { const a = hh(i, 6) * 6.2832 + t * 0.3, rr = 30 + hh(i, 8) * 150; GH.P[i * 3] = Math.cos(a) * rr; GH.P[i * 3 + 1] = y + (hh(i, 9) - 0.5) * 460; GH.P[i * 3 + 2] = -12 + Math.sin(a) * rr * 0.7; GH.A[i] = 0.35 + 0.35 * Math.sin(t * 2 + i); } GH.g.position.needsUpdate = GH.g.aAlpha.needsUpdate = true;
  sonarG.children.forEach((l, i) => { const ph = ((t - VO.v10 - 1.0 - i * 1.9) % 7.6 + 7.6) % 7.6, k = ph / 3.6, on = t > VO.v10 + 1.0 && t < VO.v11 && k >= 0 && k < 1; l.visible = on; if (on) { l.scale.set(10 + k * 330, 1, 10 + k * 330); l.position.set(0, y, -12); l.material.opacity = 0.8 * (1 - k) ** 1.4; } });
  rings.forEach((g, i) => { const d = t - CROSS[i], fl = d > 0 && d < 1.4 ? 1 - d / 1.4 : 0; g.visible = t >= VO.v3 - 1; g.children.forEach(l => l.material.opacity = 0.35 + 0.65 * fl); });
  // background colour: dim glow of the layer, orange haze at the surface
  const kk = 0.07, base = colorAt(y).map(v => v * kk + 0.004), sf = hf * (1 - seg(t, VO.v7 - 0.3, VO.v7 + 0.8)); renderer.setClearColor(new THREE.Color(...base.map((v, i) => v + (FOGC[i] * (GRND(t) ? 1 : 0) - v) * sf)), 1);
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
  if (t < VO.v2) { az = lp(8, 2, u(0, VO.v2)); el = 6; d = lp(3400, 3000, u(0, VO.v2)); ty = lp(1150, 1100, u(0, VO.v2)); tz = -126; }
  else if (t < VO.v3) { const k = u(VO.v2, VO.v3 - 0.4); az = lp(2, 14, k); el = lp(6, 3.5, k); d = lp(3000, 340, Math.pow(k, 0.8)); ty = y; tz = lp(-126, 0, k); }
  else if (t < VO.v4 + 1.5) { az = 14 + 8 * Math.sin(t * 0.25); el = 3.5; d = 340 + 30 * Math.sin(t * 0.17); ty = y - 6; }
  else if (t < VO.v7 - 0.4) { const k = u(VO.v4 + 1.5, VO.v7); az = lp(0, 8, k); el = lp(10, 5, k); d = lp(260, 200, k); ty = y + 22; tz = -12; oy = 120; }
  else { az = 14 + 8 * Math.sin(t * 0.25); el = 3.5; d = 340 + 30 * Math.sin(t * 0.17); ty = y - 6; }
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
function topBar(t) { c.save(); c.beginPath(); c.arc(96, 112, 36, 0, Math.PI * 2); c.clip(); c.drawImage(LOGO, 60, 76, 72, 72); c.restore(); c.beginPath(); c.arc(96, 112, 38, 0, Math.PI * 2); c.lineWidth = 3; c.strokeStyle = '#59c8ff'; c.stroke(); text('ZAPZAPPER', 150, 124, font(700, 32, SANS), '#eaf6ff', { ls: 3 }); text('VENUS · ONE-WAY TRIP', 1010, 122, font(500, 24, MONO), '#8fb4cc', { align: 'right', ls: 1 }); }


// ---------- layer table ----------
const PL = 'rgba(4,8,20,0.80)', EDGE = 'rgba(89,200,255,0.85)', TX = '#eaf6ff', DIM = '#8fb4cc', CY = '#59c8ff', OR = '#ffa05c';
const frac = y => clamp((-240 - y) / (-SURF - 240));
const tempY = y => 50 + 414 * frac(y), presY = y => Math.pow(92, frac(y));
const LINFO = [
  { y0: 1e9, y1: 0, n: 'Venus', rows: [], note: '' },
  { y0: 0, y1: -180, n: 'Cloud decks', rows: [['WINDS', 'up to 360 km/h'], ['CLOUDS', 'Sulfuric acid']], note: 'Thick, fast-moving cloud layers' },
  { y0: -180, y1: -240, n: 'Earth-like zone', rows: [['TEMP', '≈ 30 to 70 °C'], ['PRESSURE', "≈ Earth's surface"]], note: 'About 50 km up' },
  { y0: -240, y1: -800, n: 'Hot lower air', rows: [['TEMP', y => '≈ ' + Math.round(tempY(y)) + ' °C'], ['PRESSURE', y => '≈ ' + presY(y).toFixed(presY(y) < 10 ? 1 : 0) + ' bar']], note: 'Hotter and thicker with every kilometre' },
  { y0: -800, y1: -845, n: 'Surface', rows: [['TEMP', '≈ 464 °C'], ['PRESSURE', '≈ 92 bar']], note: 'Hot enough to melt lead' },
  { y0: -845, y1: -1000, n: 'Crust', rows: [['STATE', 'Solid volcanic rock']], note: 'Some volcanoes may still be active' },
  { y0: -1000, y1: -1500, n: 'Mantle', rows: [['STATE', 'Hot, slowly churning rock']], note: '' },
  { y0: -1500, y1: -3401, n: 'Core', rows: [['SIZE', 'Unknown · models only'], ['RADIUS', '≈ 3,000 to 4,000 km (est.)']], note: 'No seismometer has ever worked on Venus', est: true }];
const layerAt = y => LINFO.find(L => y <= L.y0 && y > L.y1) || LINFO[LINFO.length - 1];
const fadeCut = t => 1 - seg(t, CUT0 - 0.3, CUT0 + 0.2);
const hudHide = t => 1 - seg(t, VO.v4b - 0.3, VO.v4b) * (1 - seg(t, VO.v7 - 0.4, VO.v7 - 0.1));
function hud(t) {
  const a = seg(t, VO.v3, VO.v3 + 0.5) * fadeCut(t) * hudHide(t); if (a <= 0) return; const y = figY(t), L = layerAt(y); c.save(); c.globalAlpha = a;
  rr(50, 180, 860, 250, 20, PL, EDGE, 3); text(L.n, 80, 252, font(800, 52), TX);
  L.rows.forEach(([k, v], i) => { const val = typeof v === 'function' ? v(y) : v; text(k, 80, 316 + i * 50, font(500, 24, MONO), DIM, { ls: 1 }); text(val, 300, 318 + i * 50, font(700, 34), L.est ? OR : i ? TX : CY); });
  if (L.note) text(L.note, 80, 412, font(600, 26), DIM); c.restore();
}
function gauge(t) {
  const a = seg(t, VO.v3, VO.v3 + 0.5) * fadeCut(t) * (1 - seg(t, VO.v4 + 1, VO.v4 + 2) * (t < VO.v7 - 0.5 ? 1 : 0)); if (a <= 0) return; c.save(); c.globalAlpha = a;
  const X = 990, Y0 = 620, Y1 = 1250, f = y => Y0 + (Y1 - Y0) * (0 - y) / 3400;
  BOUND.forEach((b, i) => { const y1 = i + 1 < BOUND.length ? BOUND[i + 1] : -3400, col = colorAt(b - 6).map(v => Math.round(v * 255)); c.fillStyle = `rgba(${col[0]},${col[1]},${col[2]},0.55)`; c.fillRect(X - 12, f(b), 24, f(y1) - f(b)); c.strokeStyle = 'rgba(255,255,255,0.35)'; c.lineWidth = 1.5; c.strokeRect(X - 12, f(b), 24, f(y1) - f(b)); });
  const y = clamp(figY(t), -3400, 0); c.fillStyle = '#ffffff'; c.shadowColor = '#59c8ff'; c.shadowBlur = 16; c.beginPath(); c.arc(X, f(y), 12, 0, Math.PI * 2); c.fill(); c.shadowBlur = 0;
  text('SCHEMATIC SCALE', X + 14, Y1 + 40, font(500, 22), DIM, { align: 'right' }); c.restore();
}
function gaugeLate(t) { if (t >= VO.v7 - 0.5) return; }
function shieldLabel(t) {
  const a = seg(t, VO.v7 + 1.5, VO.v7 + 2.5) * fadeCut(t); if (a <= 0) return; const p = proj3(V3(0, figY(t), -12)); c.save(); c.globalAlpha = a;
  c.strokeStyle = CY; c.lineWidth = 2; c.beginPath(); c.moveTo(p[0] + 70, p[1] - 70); c.lineTo(p[0] + 120, p[1] - 120); c.lineTo(p[0] + 330, p[1] - 120); c.stroke();
  text('IMAGINED SUIT', p[0] + 130, p[1] - 130, font(700, 30), CY, { stroke: 'rgba(2,4,12,0.9)', lw: 8 }); c.restore();
}
function title(t) {
  const a = seg(t, 0.5, 1.0) * (1 - seg(t, VO.v1 + 6, VO.v1 + 7)); if (a <= 0) return; c.save(); c.globalAlpha = a; rr(60, 190, 960, 240, 22, PL, EDGE, 3); text('Falling into', 100, 318, font(800, 84), TX); text('Venus', 100, 410, font(800, 110), OR); c.restore();
}
function panel(a, y0, s, col = OR) { c.save(); c.globalAlpha = a; rr(50, y0, 980, 100, 18, PL, col, 3); text(s, 80, y0 + 66, font(700, 38), TX); c.restore(); }
function noteBar(t) {
  const items = [[T50 + 0.2, VO.v4 - 0.2, 'A pocket of Earth-like conditions', 450], [VO.v10, VO.v11, 'No seismometer has ever worked on Venus', 450]];
  for (const [a, b, s, y0] of items) { const k = seg(t, a, a + 0.4) * (1 - seg(t, b - 0.3, b)); if (k > 0) panel(k, y0, s); }
}
function windo(t) {
  const a = seg(t, VO.v2 + 1.5, VO.v2 + 2.2) * (1 - seg(t, VO.v3 + 0.2, VO.v3 + 0.9)); if (a <= 0) return; const v = 360 * eo(seg(t, VO.v2 + 2, VO.v3 - 1));
  c.save(); c.globalAlpha = a; rr(50, 190, 700, 250, 20, PL, OR, 3); text('CLOUD-TOP WIND', 80, 245, font(500, 26, MONO), DIM, { ls: 2 }); text(Math.round(v) + '', 80, 360, font(800, 130), TX); text('km/h', 390, 360, font(700, 52), OR); text('up to this fast', 80, 415, font(600, 30), DIM); c.restore();
}
function thermo(t) {
  const a = seg(t, T50 - 0.2, T50 + 0.5) * (1 - seg(t, VO.v5 - 0.6, VO.v5 - 0.1)); if (a <= 0) return; const y = figY(t), T = clamp(y > -240 ? 50 : tempY(y), 0, 464);
  c.save(); c.globalAlpha = a; const X = 800, Y0 = 560, Y1 = 1260, f = T0 => Y1 - (Y1 - Y0) * T0 / 500;
  rr(X - 18, Y0 - 12, 36, Y1 - Y0 + 24, 18, 'rgba(4,8,20,0.8)', EDGE, 3); const g = c.createLinearGradient(0, Y0, 0, Y1); g.addColorStop(0, '#ff3a1a'); g.addColorStop(0.5, '#ffb347'); g.addColorStop(1, '#8be0a0'); c.fillStyle = g; c.beginPath(); c.roundRect(X - 10, f(T), 20, Y1 - f(T) + 6, 10); c.fill();
  c.beginPath(); c.arc(X, Y1 + 20, 30, 0, 7); c.fillStyle = T > 200 ? '#ff3a1a' : '#8be0a0'; c.fill();
  for (const [v, s, col] of [[464, 'SURFACE ≈ 464 °C', OR], [327, 'LEAD MELTS ≈ 327 °C', '#ffd36a'], [50, 'EARTH-LIKE ≈ 30–70 °C', '#8be0a0']]) { c.strokeStyle = 'rgba(255,255,255,0.6)'; c.lineWidth = 2; c.beginPath(); c.moveTo(X - 28, f(v)); c.lineTo(X - 50, f(v)); c.stroke(); text(s, X - 60, f(v) + 9, font(700, 28), col, { align: 'right', stroke: 'rgba(2,4,12,0.9)', lw: 7 }); }
  text(Math.round(T) + ' °C', X + 52, f(T) + 12, font(800, 40), TX, { stroke: 'rgba(2,4,12,0.9)', lw: 8 });
  if (t > VO.v4) { const P = y > -240 ? 1 : presY(y); text('≈ ' + (P < 10 ? P.toFixed(1) : Math.round(P)) + ' bar', X + 52, f(T) + 56, font(700, 34), CY, { stroke: 'rgba(2,4,12,0.9)', lw: 8 }); } c.restore();
}
function bars(t) {
  const a = seg(t, VO.v4b, VO.v4b + 0.5) * (1 - seg(t, VO.v5 - 0.5, VO.v5 - 0.1)); if (a <= 0) return; const k = eo(seg(t, VO.v4b + 0.5, VO.v4b + 3));
  c.save(); c.globalAlpha = a; rr(50, 190, 980, 300, 20, PL, OR, 3);
  [['MERCURY · average', 167, '#c9c2b8'], ['VENUS · surface', 464, '#ff6a2a']].forEach(([n, v, col], i) => { const y0 = 250 + i * 110; text(n, 80, y0, font(500, 24, MONO), DIM, { ls: 1 }); c.fillStyle = col; c.beginPath(); c.roundRect(80, y0 + 14, 700 * v / 500 * k, 40, 10); c.fill(); text('≈ ' + Math.round(v * k) + ' °C', 90 + 700 * v / 500 * k, y0 + 46, font(800, 38), TX); });
  text('thick carbon dioxide air traps heat', 80, 478, font(600, 28), OR); c.restore();
}
function telemetry(t) {
  const a = seg(t, VO.v5, VO.v5 + 0.5) * (1 - seg(t, VO.v5b - 0.3, VO.v5b)); if (a <= 0) return; const k = clamp((t - VO.v5) / (DU.v5 - 0.6)), min = Math.round(120 * k), lost = k >= 1;
  c.save(); c.globalAlpha = a; rr(50, 190, 980, 290, 20, PL, lost ? '#ff4a4a' : OR, 3); text('VENERA LANDER · SIGNAL', 80, 245, font(500, 24, MONO), DIM, { ls: 1 }); text('T + ' + Math.floor(min / 60) + ':' + String(min % 60).padStart(2, '0') + ' h', 80, 330, font(800, 76), TX);
  c.strokeStyle = lost ? '#ff4a4a' : '#7dffb0'; c.lineWidth = 4; c.beginPath(); for (let x = 0; x <= 520; x += 4) { const amp = lost ? 0 : 38 * (1 - k * 0.8), noise = (hh(x, Math.floor(t * 20)) - 0.5) * 70 * k * k; const yy = 400 + (lost ? 0 : amp * Math.sin(x * 0.09 - t * 14) + noise); x ? c.lineTo(440 + x, yy) : c.moveTo(440 + x, yy); } c.stroke();
  if (lost) text('SIGNAL LOST', 80, 430, font(800, 40), '#ff6a6a'); else text('transmitting…', 80, 430, font(600, 28), OR); c.restore();
}
function photo(t) {
  const a = seg(t, VO.v5b, VO.v5b + 0.6) * (1 - seg(t, VO.v6 - 0.2, VO.v6 + 0.3)); if (a <= 0) return; const sl = back(clamp((t - VO.v5b) / 0.7), 1.6);
  c.save(); c.globalAlpha = a; c.translate(540, 760); c.rotate(-0.05 * sl); c.scale(0.85 + 0.15 * sl, 0.85 + 0.15 * sl); rr(-380, -300, 760, 640, 14, '#f3ead8'); const g = c.createLinearGradient(0, -280, 0, 260); g.addColorStop(0, '#c4631c'); g.addColorStop(0.45, '#e39a4a'); g.addColorStop(0.46, '#7a3b12'); g.addColorStop(1, '#3d1b08'); c.fillStyle = g; c.fillRect(-350, -280, 700, 540);
  c.fillStyle = '#2a1206'; for (let i = 0; i < 16; i++) { const x = -330 + hh(i, 1) * 640, y = 10 + hh(i, 2) * 230, w = 20 + hh(i, 3) * 70; c.beginPath(); c.moveTo(x, y); c.lineTo(x + w * 0.4, y - w * 0.5); c.lineTo(x + w, y - w * 0.1); c.lineTo(x + w * 0.8, y + w * 0.3); c.closePath(); c.fill(); }
  c.fillStyle = '#d8d0c0'; c.beginPath(); c.roundRect(-350, 220, 120, 28, 6); c.fill();
  text('VENERA 13 · 1982', 0, 305, font(800, 38), '#3a2a18', { align: 'center' }); c.restore();
  const b = seg(t, VO.v5b + 0.6, VO.v5b + 1.2) * (1 - seg(t, VO.v6 - 0.4, VO.v6 - 0.1)); if (b > 0) { c.save(); c.globalAlpha = b; text('FIRST COLOUR PHOTOS OF VENUS’S SURFACE', 540, 1130, font(700, 32), '#ffe0b0', { align: 'center', stroke: 'rgba(2,4,12,0.9)', lw: 8 }); c.restore(); }
}
function spin(t) {
  const a = seg(t, VO.v6, VO.v6 + 0.5) * (1 - seg(t, VO.v7 - 0.5, VO.v7 - 0.1)); if (a <= 0) return; const k = eo(seg(t, VO.v6 + 1.5, VO.v6 + 5));
  c.save(); c.globalAlpha = a; rr(50, 190, 980, 400, 20, PL, OR, 3); c.strokeStyle = DIM; c.lineWidth = 3; c.beginPath(); c.arc(190, 300, 70, 0, 7); c.stroke(); c.fillStyle = '#e39a4a'; c.beginPath(); c.arc(190, 300, 54, 0, 7); c.fill();
  const ang = (t - VO.v6) * 1.6 - Math.PI / 2; c.strokeStyle = '#ffffff'; c.lineWidth = 6; c.beginPath(); c.arc(190, 300, 90, ang, ang + 1.8); c.stroke(); const ex = 190 + 90 * Math.cos(ang + 1.8), ey = 300 + 90 * Math.sin(ang + 1.8); c.fillStyle = '#ffffff'; c.beginPath(); c.arc(ex, ey, 10, 0, 7); c.fill();
  text('SPINS BACKWARDS', 330, 290, font(800, 44), TX); text('the Sun rises in the west', 330, 340, font(600, 32), OR);
  [['ONE DAY', 243, '#ffb347'], ['ONE YEAR', 225, '#59c8ff']].forEach(([n, v, col], i) => { const y0 = 430 + i * 80; text(n, 80, y0 + 40, font(500, 24, MONO), DIM, { ls: 1 }); c.fillStyle = col; c.beginPath(); c.roundRect(260, y0 - 30, 560 * v / 243 * k, 40, 10); c.fill(); text('≈ ' + Math.round(v * k) + ' Earth days', 270 + 560 * v / 243 * k, y0 + 2, font(700, 30), TX); }); c.restore();
}
function pullback(t) {
  const a = seg(t, CUT0 + 0.5, CUT0 + 1.2); if (a <= 0) return; c.save(); c.globalAlpha = a;
  const labs = [['Core: unknown', 'models only · ≈ 3,000–4,000 km', 0.3, CUT0 + 0.9], ['Mantle', 'hot, slowly churning rock', 0.8, CUT0 + 2.2], ['Crust', 'volcanic rock', 1.0, CUT0 + 3.4]];
  labs.forEach(([n, v, f, tt0]) => { const p = proj3(V3(0, -9000 - CUTR * f, 1)); popIn(seg(t, tt0 - 0.2, tt0 + 0.3), p[0] + 40, p[1], () => { c.strokeStyle = '#ffffff'; c.lineWidth = 2; c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(p[0] + 60, p[1]); c.stroke(); text(n, p[0] + 70, p[1] + 4, font(700, 36), '#ffffff', { stroke: 'rgba(2,4,12,0.9)', lw: 9 }); text(v, p[0] + 70, p[1] + 40, font(600, 26), '#ffe9a0', { stroke: 'rgba(2,4,12,0.9)', lw: 7 }); }); });
  const pc = proj3(V3(0, -9000 + 120, 1)); text('?', pc[0], pc[1] + 90, font(800, 300), 'rgba(255,255,255,' + (0.55 + 0.35 * Math.sin(t * 3)) + ')', { align: 'center', stroke: 'rgba(2,4,12,0.6)', lw: 12 });
  text('CORE SIZE IS A MODEL ESTIMATE · NOT MEASURED', 540, 1700, font(500, 24), DIM, { align: 'center' }); c.restore();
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
    topBar(T); title(T); windo(T); thermo(T); bars(T); telemetry(T); photo(T); spin(T); noteBar(T); hud(T); gauge(T); shieldLabel(T); pullback(T); flash(T); }
  ctaCard(T); if (T < VO.c1 - 0.1) captions(T);
}
function buildEV() {
  const ev = [{ t: 0.3, type: 'whoosh', d: 0.6, pan: 0 }, { t: VO.v2 + 0.8, type: 'wind', d: VO.v3 - VO.v2 + 4, pan: 0 }, { t: VO.v3 - 0.3, type: 'acid', d: VO.v4 - VO.v3 + 1, pan: 0 }, { t: T50, type: 'zone', pan: 0 }, { t: VO.v4, type: 'groan', d: T_SURF - VO.v4, pan: 0 }, { t: T_SURF - 3.5, type: 'sizzle', d: 3.5, pan: 0 }, { t: T_SURF, type: 'touch', pan: 0 },
    { t: VO.v4b, type: 'blanket', d: 5, pan: 0 }, { t: VO.v5, type: 'telemetry', d: DU.v5, pan: 0 }, { t: VO.v5b, type: 'photo', pan: 0 }, { t: VO.v6 + 0.3, type: 'spin', d: 4, pan: 0 }, { t: VO.v7 + 1.2, type: 'latch', pan: 0 }, { t: VO.v7 + 1.6, type: 'seat', pan: 0, v: 0.8 },
    { t: VO.v7 - 0.2, type: 'crack', pan: 0 }, { t: VO.v8, type: 'magma', d: VO.v9 - VO.v8, pan: 0 }, { t: VO.v9, type: 'rumble', d: VO.v10 - VO.v9, pan: 0 }, { t: VO.v10 - 0.2, type: 'boom', pan: 0 }, { t: VO.v10 + 1.0, type: 'sonar', d: VO.v11 - VO.v10 - 1.5, pan: 0 }, { t: CUT0 - 0.2, type: 'whoosh', d: 1.2, pan: 0 }];
  for (const id of ['v3', 'v4', 'v7', 'v8', 'v10']) ev.push({ t: VO[id], type: 'tick', pan: 0.2 });
  return ev.filter(e => e.t >= FROM && e.t < TO).sort((a, b) => a.t - b.t).map(e => ({ ...e, t: +(e.t - FROM).toFixed(4) }));
}
window.DUR = +(TO - FROM).toFixed(4); window.TEXTS = () => []; window.render = (t) => frameAt(FROM + t);
await Promise.all([[800, 20, 'Plex Sans'], [600, 20, 'Plex Sans'], [700, 20, 'Plex Sans'], [500, 20, 'Plex Sans'], [500, 20, 'Plex Mono']].map(([w, s, f]) => document.fonts.load(`${w} ${s}px "${f}"`, 'ABC abc 0123 ≈ °C ₂ ✓')));
await document.fonts.ready; window.EV = buildEV(); window.render(0); window.READY = true;
