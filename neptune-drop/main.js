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
void main(){ vec3 p = position; if (uWind>0.5){ float yy=p.y; float atm = step(-1100.0, yy); float w = atm*(8.0 + 70.0*smoothstep(-1100.0, 0.0, yy)); p.x = mod(p.x + uT*w + 280.0, 560.0) - 280.0;
    float man = step(yy, -1100.0)*step(-2400.0, yy); float cor = step(yy, -2400.0);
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


// ---- Saturn: banded gas giant globe + ring disc ----
const SATM = new THREE.ShaderMaterial({ vertexShader: `varying vec3 vP; varying vec3 vN; varying vec3 vV; void main(){ vP=position; vN=normalize(normalMatrix*normal); vec4 mv=modelViewMatrix*vec4(position,1.0); vV=normalize(-mv.xyz); gl_Position=projectionMatrix*mv; }`,
  fragmentShader: `uniform float uT; uniform float uA; varying vec3 vP; varying vec3 vN; varying vec3 vV; ${NOISE}
  void main(){ vec3 n=normalize(vP); float lon=atan(n.z,n.x), lat=asin(n.y); float band = 0.5+0.5*sin(lat*14.0 + vn(vec2(lon*2.0,lat*6.0))*1.6);
    vec3 c = mix(vec3(0.10,0.25,0.85), vec3(0.18,0.42,0.98), band); float cir = smoothstep(0.72,0.9, vn(vec2((lon-uT*0.01)*6.0, lat*34.0))); c = mix(c, vec3(0.85,0.92,1.0), cir*0.5);
    float dx=(lon-0.9)/0.34, dy=(lat+0.35)/0.14; float sp=smoothstep(1.0,0.35,dx*dx+dy*dy); c=mix(c, vec3(0.03,0.07,0.30), sp*0.9);
    vec3 N=normalize(vN); vec3 L=normalize(vec3(-0.8,0.3,0.6)); float lit = 0.10 + 0.95*smoothstep(-0.1,0.55,dot(N,L)); float rim=pow(1.0-abs(dot(N,normalize(vV))),3.0);
    vec3 col = c*lit + vec3(0.3,0.55,1.0)*rim*0.8*(0.25+0.75*smoothstep(-0.3,0.4,dot(N,L))); gl_FragColor=vec4(col,uA); }`,
  transparent: true, uniforms: { uT: { value: 0 }, uA: { value: 1 } } });
const RINGM = new THREE.ShaderMaterial({ vertexShader: `varying vec3 vP; void main(){ vP=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
  fragmentShader: `uniform float uA; varying vec3 vP; ${NOISE}
  void main(){ float r=length(vP.xy)/430.0; float t=(r-1.6)/1.0; if(t<0.0||t>1.0) discard; float m=0.0; float cs[5]; cs[0]=0.09; cs[1]=0.55; cs[2]=0.62; cs[3]=0.68; cs[4]=0.94; for(int i=0;i<5;i++){ m=max(m, smoothstep(0.014,0.0,abs(t-cs[i]))*(i==4?1.0:0.55)); } float an=atan(vP.y,vP.x); float arc=smoothstep(0.5,1.0,0.5+0.5*sin(an*2.0)); float ad=smoothstep(0.02,0.0,abs(t-0.94))*arc; gl_FragColor=vec4(vec3(0.62,0.74,0.95), clamp(m*0.55+ad*0.6,0.0,1.0)*uA); }`,
  transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uA: { value: 0.95 } } });
const VENM = SATM;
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
// ---------- the column (schematic): cloud layers 0..-250 | dense gas -650 | liquid hydrogen -1050 | metallic hydrogen -1450 | fuzzy core ----------
const SURF = -99999, BOUND = [0, -250, -650, -1100, -2400];
const STOPS = [[0, [0.4, 0.62, 1.0]], [-249, [0.3, 0.5, 1.0]], [-251, [0.2, 0.55, 1.0]], [-649, [0.18, 0.45, 1.0]], [-651, [0.25, 0.35, 1.0]], [-1099, [0.35, 0.3, 0.95]], [-1101, [0.5, 0.35, 0.95]], [-2399, [0.55, 0.35, 0.9]], [-2401, [1.0, 0.7, 0.4]], [-3400, [1.0, 0.85, 0.6]]];
function colorAt(y) { if (y >= STOPS[0][0]) return STOPS[0][1]; for (let i = 0; i < STOPS.length - 1; i++) { const [y0, c0] = STOPS[i], [y1, c1] = STOPS[i + 1]; if (y <= y0 && y >= y1) { const u = (y0 - y) / (y0 - y1); return c0.map((v, k) => v + (c1[k] - v) * u); } } return STOPS[STOPS.length - 1][1]; }
function layerCloud(LAY, NT) { const P = [], C = [], S = [], A = []; for (const [y0, y1, fr, sz, al] of LAY) for (let i = 0, n = Math.round(NT * fr); i < n; i++) { const y = y0 + (y1 - y0) * rng(), x = (rng() - 0.5) * 540, z = (rng() - 0.5) * 520, col = colorAt(y); P.push(x, y, z); C.push(...col); S.push(sz[0] + rng() * (sz[1] - sz[0])); A.push(al[0] + rng() * (al[1] - al[0])); } return makePoints(P, C, S, A, 1, 0); }
const cloudA = layerCloud([[130, 0, 0.04, [14, 34], [0.03, 0.06]], [0, -250, 0.40, [12, 30], [0.06, 0.14]], [-250, -650, 0.30, [10, 26], [0.05, 0.11]], [-650, -1100, 0.26, [8, 22], [0.05, 0.11]]], 26000);
const cloudI = layerCloud([[-1100, -2400, 0.62, [8, 24], [0.06, 0.13]], [-2400, -3400, 0.38, [12, 36], [0.05, 0.11]]], 22000);
{ const P = [], C = [], S = [], A = []; for (let i = 0; i < 6000; i++) { const u = rng() * 2 - 1, th = rng() * Math.PI * 2, r = 40000, s = Math.sqrt(1 - u * u); P.push(r * s * Math.cos(th), Math.abs(u) * r * 0.9 + 600, r * s * Math.sin(th)); const b = 0.5 + rng() * 0.5; C.push(b, b, b * 1.05); S.push(22 + rng() * 40); A.push(0.9); }
  var stars = makePoints(P, C, S, A, 0, 1); }
function dots(n, col, sz, al) { const C = []; for (let i = 0; i < n; i++) C.push(...col); const m = makePoints(new Array(n * 3).fill(0), C, new Array(n).fill(sz), new Array(n).fill(al), 0, 0); m.renderOrder = 16; const g = m.geometry.attributes; return { m, P: g.position.array, A: g.aAlpha.array, S: g.aSize.array, g }; }
const crackG = new THREE.Group(); root.add(crackG); const cracks = { material: { opacity: 0 } };
const horizon = new THREE.Mesh(new THREE.SphereGeometry(1, 4, 4), new THREE.MeshBasicMaterial()); const groundMat = { uniforms: { uA: { value: 0 }, uPulse: { value: 0 } } }; const volcG = new THREE.Group();
const LMAT = fres([1.0, 0.9, 0.7], [0.08, 0.07, 0.05], 1.6, 1.6); LMAT.depthTest = false; LMAT.transparent = true;
// ring disc around the opening-shot globe
// Titan, Enceladus, Cassini
const titan = new THREE.Mesh(new THREE.SphereGeometry(30, 32, 20), fres([0.95, 0.8, 0.8], [0.30, 0.26, 0.26], 2.2, 1.8)); titan.material.depthTest = false; titan.material.transparent = true; titan.renderOrder = 18; titan.frustumCulled = false; root.add(titan);
const encel = new THREE.Mesh(new THREE.SphereGeometry(7, 20, 14), fres([1.0, 0.95, 0.8], [0.5, 0.5, 0.5], 2.0, 1.5)); encel.material.depthTest = false; encel.material.transparent = true; encel.renderOrder = 18; encel.frustumCulled = false; root.add(encel);
const cassG = new THREE.Group(); root.add(cassG);
add(cassG, [new THREE.CylinderGeometry(3.2, 3.2, 12, 10).translate(0, 6, 0), new THREE.ConeGeometry(8, 4, 16).translate(0, 14, 0), box(1, 1, 18, 0, 6, 0).rotateY(0), new THREE.CylinderGeometry(0.4, 0.4, 16, 6).rotateZ(Math.PI / 2).translate(0, 8, 0)], LMAT).renderOrder = 19;
const cassFlare = makePoints([0, 0, 0], [1.0, 0.8, 0.5], [160], [0.0], 0, 1); root.remove(cassFlare); cassG.add(cassFlare); cassFlare.renderOrder = 22;
// the ring plane crossing: a thin sheet of ice chunks around the falling figure
const RY = 420;
const WN = 200, WND = dots(WN, [1.0, 0.92, 0.7], 3.0, 0.8), DN = 90, DRP = dots(DN, [0.85, 1.0, 1.0], 7, 0.9), UN = 160, DUST = dots(UN, [1.0, 0.8, 0.5], 6, 0.6), GN = 140, GH = dots(GN, [0.9, 0.95, 1.0], 7, 0.8), AN = 5, AUR = dots(AN, [0.3, 1.0, 0.6], 7, 0.6), issG = new THREE.Group(); const RN = 520, RNG = dots(RN, [0.75, 0.85, 1.0], 6.0, 0.9);
const hexL = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(Array.from({ length: 6 }, (_, k) => V3(Math.cos(k / 6 * 6.2832) * 170, 0, Math.sin(k / 6 * 6.2832) * 170))), new THREE.LineBasicMaterial({ color: new THREE.Color(1.0, 0.85, 0.55), transparent: true, blending: THREE.AdditiveBlending, depthTest: false, opacity: 0 })); hexL.frustumCulled = false; root.add(hexL);
const fieldG = new THREE.Group(); root.add(fieldG); for (let i = 0; i < 6; i++) { const A = 60 + i * 28, pts = []; for (let k = 0; k <= 80; k++) { const a = k / 80 * 6.2832; pts.push(V3(Math.cos(a) * A * 0.55, Math.sin(a) * 240, 0)); } const l = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: new THREE.Color(0.9, 0.7, 1.0), transparent: true, blending: THREE.AdditiveBlending, depthTest: false, opacity: 0 })); l.frustumCulled = false; l.rotation.y = i * 0.52; fieldG.add(l); }
const sonarG = new THREE.Group(); root.add(sonarG); for (let i = 0; i < 4; i++) { const pts = Array.from({ length: 97 }, (_, k) => V3(Math.cos(k / 96 * 6.2832), Math.sin(k / 96 * 6.2832) * 0.0, Math.sin(k / 96 * 6.2832) * 0.8)); const l = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0xffe9a0, transparent: true, blending: THREE.AdditiveBlending, depthTest: false, opacity: 0 })); l.frustumCulled = false; sonarG.add(l); }
const rings = BOUND.map((y, i) => { const col = colorAt(y - 6), g = new THREE.Group(); for (const R of [130, 280]) { const pts = []; for (let k = 0; k <= 96; k++) pts.push(V3(Math.cos(k / 96 * 6.2832) * R, 0, -12 + Math.sin(k / 96 * 6.2832) * R * 0.9)); const m = new THREE.LineBasicMaterial({ color: new THREE.Color(...col), transparent: true, blending: THREE.AdditiveBlending, depthTest: false, opacity: 0.5 }); const l = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(pts), m); l.frustumCulled = false; g.add(l); } g.position.y = y; root.add(g); return g; });
// ---------- the falling figure + imagined suit ----------
const FIG = fres([0.45, 0.9, 1.0], [0.05, 0.16, 0.26], 1.6, 2.6), FIGH = fres([1.0, 0.55, 0.2], [0.12, 0.04, 0.01], 1.4, 2.0), FIGA = fres([0.55, 1.0, 0.8], [0.04, 0.14, 0.10], 1.5, 2.4);
for (const m of [FIG, FIGH, FIGA]) { m.depthTest = false; m.transparent = true; }
const man = new THREE.Group(); root.add(man); const manMeshes = [];
manMeshes.push(add(man, [new THREE.SphereGeometry(2.4, 18, 12).translate(0, 9.2, 0), box(5.6, 7.6, 3.2, 0, 1.2, 0), box(1.7, 7.2, 1.9, -1.3, -7, 0), box(1.7, 7.2, 1.9, 1.3, -7, 0)], FIG));
manMeshes.push(add(man, [box(1.5, 6.6, 1.7, -3.9, 1.6, 0).rotateZ(0.3), box(1.5, 6.6, 1.7, 3.9, 1.6, 0).rotateZ(-0.3)], FIG)); for (const m of manMeshes) m.renderOrder = 20;
const shield = new THREE.Mesh(new THREE.SphereGeometry(23, 40, 28), fres([0.6, 0.85, 1.0], [0, 0, 0], 2.6, 1.0, 0.9, true, false)); shield.renderOrder = 21; shield.frustumCulled = false; root.add(shield);
// Uranus (opening shot) + faint rings
const globe = new THREE.Mesh(new THREE.SphereGeometry(430, 128, 80), VENM.clone()); globe.position.set(0, 1150, -420); globe.frustumCulled = false; root.add(globe);
const gGlow = new THREE.Mesh(new THREE.SphereGeometry(470, 64, 40), fres([0.3, 0.5, 1.0], [0, 0, 0], 3.2, 1.0, 0.5, true, true)); gGlow.position.copy(globe.position); gGlow.frustumCulled = false; gGlow.material.side = THREE.BackSide; root.add(gGlow);
const ringD = new THREE.Mesh(new THREE.RingGeometry(430 * 1.6, 430 * 2.6, 200, 1), RINGM); ringD.position.copy(globe.position); ringD.rotation.x = -1.15; ringD.rotation.z = 0.25; ringD.frustumCulled = false; ringD.renderOrder = 2; root.add(ringD);
// ---------- the closing cutaway: shells + an UNCERTAIN core ----------
const cutG = new THREE.Group(); cutG.position.set(0, -9000, 0); root.add(cutG); const CUTR = 800;
const SHELL = [[1.0, [0.4, 0.62, 1.0]], [0.9, [0.2, 0.45, 1.0]], [0.72, [0.45, 0.35, 0.95]], [0.25, [1.0, 0.7, 0.4]]];
SHELL.forEach(([f, col]) => { const R = CUTR * f, m = new THREE.Mesh(new THREE.SphereGeometry(R, 64, 40, Math.PI, Math.PI), new THREE.MeshBasicMaterial({ color: new THREE.Color(col[0] * 0.5, col[1] * 0.5, col[2] * 0.5), side: THREE.BackSide })); m.frustumCulled = false; cutG.add(m);
  const pts = []; for (let k = 0; k <= 128; k++) pts.push(V3(Math.cos(k / 128 * 6.2832) * R, Math.sin(k / 128 * 6.2832) * R, 0.5)); const l = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: new THREE.Color(...col), transparent: true, blending: THREE.AdditiveBlending, opacity: 0.9 })); l.frustumCulled = false; cutG.add(l); });
const dashL = [].map(f => { const R = CUTR * f, pts = []; for (let k = 0; k <= 128; k++) pts.push(V3(Math.cos(k / 128 * 6.2832) * R, Math.sin(k / 128 * 6.2832) * R, 1)); const g = new THREE.BufferGeometry().setFromPoints(pts); const l = new THREE.Line(g, new THREE.LineDashedMaterial({ color: 0xffffff, dashSize: 16, gapSize: 12, transparent: true, opacity: 0.9, depthTest: false })); l.computeLineDistances(); l.frustumCulled = false; l.renderOrder = 30; cutG.add(l); return l; });
const cutGlow = new THREE.Mesh(new THREE.SphereGeometry(CUTR * 1.04, 64, 40), fres([0.3, 0.5, 1.0], [0, 0, 0], 3.0, 1.0, 0.7, true, true)); cutGlow.material.side = THREE.BackSide; cutG.add(cutGlow);
cutG.visible = false;
// ---------- state over the story ----------
const T_RING = W('s2', 5), T_MOON = W('s2b', 0), T_TRI = W('s2b', 13), T_GEY = W('s2b', 25), T_ICE = W('s7', 7), T_VOY = W('s9', 9), T_DIA = W('s10', 3), T_CORE = W('s10', 15), T_AUR = W('s6', 13);
const FALL = track([[0, [1150]], [VO.s1 + 6, [1100]], [T_RING - 2, [470]], [T_RING + 1.5, [370]], [VO.s4, [150]], [VO.s5 - 0.4, [30]], [VO.s5, [-5]], [BE('s5'), [-200]], [VO.s6, [-215]], [BE('s6'), [-330]], [VO.s7, [-345]], [T_ICE, [-650]], [BE('s7'), [-800]], [BE('s8'), [-860]], [BE('s9'), [-1100]], [VO.s10, [-1120]], [T_CORE, [-2400]], [BE('s10'), [-3000]], [FILM, [-3000]]]);
const figY = t => FALL(t)[0];
const CROSS = BOUND.map(b => { for (let t = 0; t < FILM; t += 0.05) if (FALL(t)[0] <= b) return t; return 1e9; });
const CUT0 = VO.s12 + 0.35, CUTMODE = t => t >= CUT0;
const FOGC = [0.1, 0.15, 0.2];
const RAD = [0.12, 0.45, 0.58, 0.70, 0.95];
function setScene(t) {
  const y = figY(t), cm = CUTMODE(t); const fall = !cm;
  for (const o of [cloudA, cloudI, stars, globe, gGlow, ringD, titan, encel, fieldG, ...rings, man, shield, WND.m, GH.m, RNG.m, DRP.m].filter(Boolean)) o.visible = fall;
  AUR.m.visible = false; crackG.visible = false; horizon.visible = false; volcG.visible = false; hexL.visible = false; DUST.m.visible = false; cassG.visible = false;
  cutG.visible = cm; if (!fall) return;
  cloudA.material.uniforms.uT.value = t; cloudI.material.uniforms.uT.value = t; globe.material.uniforms.uT.value = t;
  const inInt = y < -1160; cloudA.visible = t >= VO.s1 + 6 && !inInt; cloudA.material.uniforms.uK.value = seg(t, VO.s1 + 6, VO.s2) * (1 - seg(y, -1060, -1160));
  cloudI.visible = y < -1000; cloudI.material.uniforms.uK.value = seg(y, -1000, -1160);
  globe.visible = gGlow.visible = ringD.visible = t < VO.s5 + 3;
  stars.material.uniforms.uK.value = 1 - seg(t, VO.s5 + 2, VO.s5 + 6); stars.visible = stars.material.uniforms.uK.value > 0.01;
  man.position.set(0, y, -12); man.rotation.z = Math.sin(t * 0.8) * 0.45; man.rotation.y = t * 0.6; man.visible = t >= VO.s1 + 0.8;
  const hot = y <= -2400; for (const m of manMeshes) m.material = hot ? FIGH : FIG;
  shield.position.set(0, y + 2, -12); const sh = seg(t, VO.s8 + 0.4, VO.s8 + 1.4); shield.visible = sh > 0; shield.material.uniforms.uA.value = 0.9 * sh * (0.85 + 0.15 * Math.sin(t * 5));
  // the 13 narrow rings: thin dark bands of chunks in the ring plane
  const rk = seg(t, T_RING - 2.5, T_RING - 1.2) * (1 - seg(t, T_RING + 5, T_RING + 6.5)); RNG.m.visible = rk > 0.01;
  if (RNG.m.visible) { for (let i = 0; i < RN; i++) { const ri = i % 5, a = (ri === 4 ? 0.4 + hh(i, 3) * 1.1 : hh(i, 3) * 6.2832) + t * 0.1, r = 60 + RAD[ri] * 440 + (hh(i, 5) - 0.5) * 5; RNG.P[i * 3] = Math.cos(a) * r; RNG.P[i * 3 + 1] = RY + (hh(i, 6) - 0.5) * 2; RNG.P[i * 3 + 2] = -12 + Math.sin(a) * r * 0.8; RNG.A[i] = 0.9 * rk * (0.5 + hh(i, 7) * 0.5); RNG.S[i] = 3 + hh(i, 8) * 5; } RNG.g.position.needsUpdate = RNG.g.aAlpha.needsUpdate = RNG.g.aSize.needsUpdate = true; }
  // Triton glides past (with geysers)
  const tu = clamp((t - (T_TRI - 3.5)) / 11);
  titan.visible = t > T_TRI - 3.5 && t < T_TRI + 7.5 && y < 500; titan.position.set(170 - 340 * tu, y + 20, -50); titan.rotation.y = t * 0.2; encel.visible = false;
  const gk = seg(t, T_GEY - 0.3, T_GEY + 0.6) * (1 - seg(t, T_GEY + 5.5, T_GEY + 6.5)); GH.m.visible = gk > 0.01 && titan.visible; if (GH.m.visible) { for (let i = 0; i < GN; i++) { const ph = ((t * 0.9 + hh(i, 31)) % 1); GH.P[i * 3] = titan.position.x + (hh(i, 32) - 0.5) * 10 * (1 + ph * 2); GH.P[i * 3 + 1] = titan.position.y + 30 + 90 * ph; GH.P[i * 3 + 2] = titan.position.z + (hh(i, 33) - 0.5) * 10; GH.A[i] = 0.8 * gk * (1 - ph); GH.S[i] = 6 + 4 * (1 - ph); } GH.g.position.needsUpdate = GH.g.aAlpha.needsUpdate = GH.g.aSize.needsUpdate = true; }
  // wind streaks
  WND.m.visible = t >= VO.s5 && y < 20 && y > -700; if (WND.m.visible) { const k = seg(t, VO.s5, VO.s5 + 3); for (let i = 0; i < WN; i++) { WND.P[i * 3] = ((i * 53.3 + t * 2200) % 760) - 380; WND.P[i * 3 + 1] = y + (hh(i, 2) - 0.5) * 260; WND.P[i * 3 + 2] = -12 + (hh(i, 3) - 0.5) * 180; WND.A[i] = 0.55 * k * (0.4 + hh(i, 4)); } WND.g.position.needsUpdate = WND.g.aAlpha.needsUpdate = true; }
  // tilted, offset magnetic field loops (s6)
  const fk = seg(t, T_AUR, T_AUR + 1.5) * (1 - seg(t, BE('s6') - 0.5, BE('s6') + 0.5)); fieldG.visible = fk > 0.01; fieldG.position.set(110, y, -12); fieldG.rotation.z = 47 * Math.PI / 180; fieldG.rotation.y = t * 0.25; fieldG.children.forEach(l => l.material.opacity = 0.85 * fk);
  // diamond rain (hypothesis): glints falling past the figure
  const dk = seg(t, T_DIA, T_DIA + 0.8) * (1 - seg(t, T_DIA + 8.5, T_DIA + 9.5)); DRP.m.visible = dk > 0.01; if (DRP.m.visible) { for (let i = 0; i < DN; i++) { const ph = ((t * 0.5 + hh(i, 21)) % 1); DRP.P[i * 3] = (hh(i, 22) - 0.5) * 300; DRP.P[i * 3 + 1] = y + 160 - 320 * ph; DRP.P[i * 3 + 2] = -12 + (hh(i, 23) - 0.5) * 120; DRP.A[i] = 0.95 * dk * (0.5 + 0.5 * Math.sin(t * 9 + i * 2.3)); } DRP.g.position.needsUpdate = DRP.g.aAlpha.needsUpdate = true; }
  rings.forEach((g, i) => { const d = t - CROSS[i], fl2 = d > 0 && d < 1.4 ? 1 - d / 1.4 : 0; g.visible = t >= VO.s5 - 1; g.children.forEach(l => l.material.opacity = 0.35 + 0.65 * fl2); });
  const kk = 0.07, base = colorAt(y).map(v => v * kk + 0.004); renderer.setClearColor(new THREE.Color(...base), 1);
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
  const A = VO.s1 + 6;
  if (t < A) { az = lp(8, 2, u(0, A)); el = 6; d = lp(3400, 3000, u(0, A)); ty = lp(1150, 1100, u(0, A)); tz = -126; }
  else if (t < T_RING - 2) { const k = u(A, T_RING - 2); az = lp(2, 14, k); el = lp(6, 3.5, k); d = lp(3000, 400, Math.pow(k, 0.8)); ty = y; tz = lp(-126, 0, k); }
  else { az = 14 + 8 * Math.sin(t * 0.25); el = (t < T_RING + 4 ? 8 : 3.5); d = 340 + 30 * Math.sin(t * 0.17); ty = y + 24; }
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
function topBar(t) { c.save(); c.beginPath(); c.arc(96, 112, 36, 0, Math.PI * 2); c.clip(); c.drawImage(LOGO, 60, 76, 72, 72); c.restore(); c.beginPath(); c.arc(96, 112, 38, 0, Math.PI * 2); c.lineWidth = 3; c.strokeStyle = '#59c8ff'; c.stroke(); text('ZAPZAPPER', 150, 124, font(700, 32, SANS), '#eaf6ff', { ls: 3 }); text('NEPTUNE · ONE-WAY TRIP', 1010, 122, font(500, 24, MONO), '#8fb4cc', { align: 'right', ls: 1 }); }


// ---------- layer table ----------
const PL = 'rgba(4,8,20,0.80)', EDGE = 'rgba(89,200,255,0.85)', TX = '#eaf6ff', DIM = '#8fb4cc', CY = '#59c8ff', OR = '#ffa05c', GR = '#7dffb0', GOLD = '#7fb2ff';
const KMT = [[0, 0], [-250, 300], [-3400, 24764]];
function interp(tb, y) { if (y >= 0) return 0; for (let i = 0; i < tb.length - 1; i++) { const [y0, v0] = tb[i], [y1, v1] = tb[i + 1]; if (y <= y0 && y >= y1) return v0 + (v1 - v0) * (y0 - y) / (y0 - y1); } return tb[tb.length - 1][1]; }
const fmt = v => Math.round(v).toLocaleString('en-US');
const depKm = y => interp(KMT, y);
const LINFO = [
  { y0: 1e9, y1: 0, n: 'Space', rows: [], note: '' },
  { y0: 0, y1: -250, n: 'Upper air', rows: [['AIR', '80% H₂ · 19% He · 1.5% CH₄'], ['WINDS', 'over 2,000 km/h']], note: '−201 °C at the 1-bar level' },
  { y0: -250, y1: -650, n: 'Methane haze', rows: [['DEPTH', y => '≈ ' + fmt(depKm(y)) + ' km'], ['STATE', 'Cold gas, methane clouds']], note: 'Methane makes it deep blue' },
  { y0: -650, y1: -1100, n: 'Hot icy fluid', rows: [['DEPTH', y => '≈ ' + fmt(depKm(y)) + ' km'], ['STATE', 'Water, methane, ammonia']], note: 'Over 80% of the mass · densest giant planet' },
  { y0: -1100, y1: -2400, n: 'Deep icy fluid', rows: [['DEPTH', y => '≈ ' + fmt(depKm(y)) + ' km'], ['STATE', 'Hot, dense fluid']], note: 'Diamond rain: a hypothesis', est: true },
  { y0: -2400, y1: -3401, n: 'Rocky core', rows: [['DEPTH', y => '≈ ' + fmt(depKm(y)) + ' km'], ['STATE', 'Small rocky core']], note: '≈ Earth’s mass · size and heat are models', est: true }];
const layerAt = y => LINFO.find(L => y <= L.y0 && y > L.y1) || LINFO[LINFO.length - 1];
const fadeCut = t => 1 - seg(t, CUT0 - 0.3, CUT0 + 0.2);
function hud(t) {
  const a = seg(t, VO.s5, VO.s5 + 0.5) * fadeCut(t); if (a <= 0) return; const y = figY(t), L = layerAt(y); c.save(); c.globalAlpha = a;
  rr(50, 180, 860, 250, 20, PL, EDGE, 3); text(L.n, 80, 252, font(800, 52), TX);
  L.rows.forEach(([k, v], i) => { const val = typeof v === 'function' ? v(y) : v; text(k, 80, 316 + i * 50, font(500, 24, MONO), DIM, { ls: 1 }); text(val, 300, 318 + i * 50, font(700, 32), L.est ? OR : i ? TX : CY); });
  if (L.note) text(L.note, 80, 412, font(600, 26), DIM); c.restore();
}
function gauge(t) {
  const a = seg(t, VO.s5, VO.s5 + 0.5) * fadeCut(t); if (a <= 0) return; c.save(); c.globalAlpha = a;
  const X = 990, Y0 = 800, Y1 = 1250, f = y => Y0 + (Y1 - Y0) * (0 - y) / 3400;
  BOUND.forEach((b, i) => { const y1 = i + 1 < BOUND.length ? BOUND[i + 1] : -3400, col = colorAt(b - 6).map(v => Math.round(v * 255)); c.fillStyle = `rgba(${col[0]},${col[1]},${col[2]},0.55)`; c.fillRect(X - 12, f(b), 24, f(y1) - f(b)); c.strokeStyle = 'rgba(255,255,255,0.35)'; c.lineWidth = 1.5; c.strokeRect(X - 12, f(b), 24, f(y1) - f(b)); });
  const y = clamp(figY(t), -3400, 0); c.fillStyle = '#ffffff'; c.shadowColor = '#59c8ff'; c.shadowBlur = 16; c.beginPath(); c.arc(X, f(y), 12, 0, Math.PI * 2); c.fill(); c.shadowBlur = 0;
  text('SCHEMATIC SCALE', X + 14, Y1 + 40, font(500, 22), DIM, { align: 'right' }); c.restore();
}
function shieldLabel(t) {
  const a = seg(t, VO.s8 + 0.4, VO.s8 + 1.2) * fadeCut(t); if (a <= 0) return; const p = proj3(V3(0, figY(t), -12)); c.save(); c.globalAlpha = a;
  c.strokeStyle = CY; c.lineWidth = 2; c.beginPath(); c.moveTo(p[0] + 70, p[1] - 70); c.lineTo(p[0] + 120, p[1] - 120); c.lineTo(p[0] + 330, p[1] - 120); c.stroke();
  text('IMAGINED SUIT', p[0] + 130, p[1] - 130, font(700, 30), CY, { stroke: 'rgba(2,4,12,0.9)', lw: 8 }); c.restore();
}
function title(t) {
  const a = seg(t, 0.5, 1.0) * (1 - seg(t, VO.s1 + 6, VO.s1 + 7)); if (a <= 0) return; c.save(); c.globalAlpha = a; rr(60, 190, 960, 240, 22, PL, EDGE, 3); text('Falling into', 100, 318, font(800, 84), TX); text('Neptune', 100, 410, font(800, 110), GOLD); c.restore();
}
const PY0 = 470;
function pbox(a, h, col, title_) { c.save(); c.globalAlpha = a; rr(50, PY0, 860, h, 20, PL, col, 3); text(title_, 80, PY0 + 48, font(500, 24, MONO), DIM, { ls: 2 }); }
const win = (t, a, b) => seg(t, a, a + 0.5) * (1 - seg(t, b - 0.4, b));
function hbar(x, y, w, h, col, label, val, vcol = TX) { c.fillStyle = col; c.beginPath(); c.roundRect(x, y, Math.max(6, w), h, 8); c.fill(); if (label) text(label, x + 12, y + h - 10, font(800, h * 0.58), '#08101c'); if (val) text(val, x + w + 14, y + h - 8, font(800, h * 0.7), vcol); }
function sizeP(t) {
  const a = win(t, VO.s1 + 6.6, BE('s1') + 0.3); if (a <= 0) return; const k = eo(seg(t, VO.s1 + 6.9, VO.s1 + 9)); pbox(a, 300, GOLD, 'NEPTUNE VS EARTH · WIDTH');
  hbar(80, PY0 + 80, 700 * 0.257 * k, 46, '#59c8ff', 'EARTH', '12,742 km'); hbar(80, PY0 + 140, 700 * k, 46, '#7fb2ff', 'NEPTUNE', fmt(49528 * k) + ' km');
  text('About 4× wider · 30× farther from the Sun', 80, PY0 + 232, font(800, 32), TX); text('arrival 23.5 km/s · density 1.64 g/cm³', 80, PY0 + 276, font(600, 26), CY); c.restore();
}
function ringsP(t) {
  const a = win(t, VO.s2 + 0.6, BE('s2') + 0.3); if (a <= 0) return; pbox(a, 300, '#9fb6c8', 'NEPTUNE’S RINGS');
  const n = Math.min(5, Math.floor(seg(t, T_RING, T_RING + 1.5) * 5.99)), m = Math.min(4, Math.floor(seg(t, W('s2', 9), W('s2', 9) + 1.2) * 4.99));
  text(String(n), 80, PY0 + 140, font(800, 90), TX); text('main rings', 170, PY0 + 140, font(700, 36), DIM); text('+ ' + m, 470, PY0 + 140, font(800, 90), '#bfe0ff'); text('bright arcs', 600, PY0 + 140, font(700, 36), DIM);
  const k = seg(t, W('s2', 12), W('s2', 12) + 0.7); text('Webb, 2022: clearest view in 30+ years', 80, PY0 + 215, font(800, 32), GOLD, { alpha: k }); text('Galle · Leverrier · Lassell · Arago · Adams', 80, PY0 + 262, font(600, 24), DIM, { alpha: k }); c.restore();
}
function moonP(t) {
  const a = win(t, VO.s2b + 0.4, BE('s2b') + 0.2); if (a <= 0) return; pbox(a, 320, '#e8b8b8', 'MOONS OF NEPTUNE');
  text('16', 80, PY0 + 135, font(800, 100), TX); text('known moons · named for sea gods', 210, PY0 + 135, font(700, 30), DIM);
  const k1 = seg(t, T_TRI, T_TRI + 0.7); text('TRITON · orbits backwards', 80, PY0 + 195, font(800, 32), '#ffb8b8', { alpha: k1 }); const k2 = seg(t, W('s2b', 17), W('s2b', 17) + 0.7); text('−235 °C · a captured Kuiper Belt object?', 80, PY0 + 238, font(700, 26), '#bfe8ff', { alpha: k2 }); const k3 = seg(t, T_GEY, T_GEY + 0.7); text('geysers more than 8 km high', 80, PY0 + 285, font(700, 28), GOLD, { alpha: k3 }); c.restore();
}
function tiltP(t) {
  const a = win(t, VO.s3 + 0.4, BE('s3') + 0.2); if (a <= 0) return; pbox(a, 300, GOLD, '1846 · FOUND BY MATHS');
  const k1 = seg(t, W('s3', 10), W('s3', 10) + 0.7), k2 = seg(t, W('s3', 19), W('s3', 19) + 0.7);
  text('Le Verrier', 80, PY0 + 115, font(800, 46), TX, { alpha: k1 }); text('predicted where it must be', 80, PY0 + 160, font(600, 28), DIM, { alpha: k1 });
  c.save(); c.globalAlpha *= k2; c.strokeStyle = '#7fb2ff'; c.lineWidth = 5; c.beginPath(); c.moveTo(80, PY0 + 195); c.lineTo(520 * k2, PY0 + 195); c.stroke(); c.restore();
  text('Galle', 80, PY0 + 245, font(800, 46), GOLD, { alpha: k2 }); text('found it on his first night', 260, PY0 + 245, font(700, 30), CY, { alpha: k2 }); c.restore();
}
function herP(t) {
  const a = win(t, VO.s3b + 0.4, BE('s3b') + 0.2); if (a <= 0) return; pbox(a, 300, '#9cc7ff', 'STORMS COME AND GO');
  const k = eo(seg(t, W('s3b', 8), W('s3b', 8) + 2)); c.save(); c.translate(150, PY0 + 190); c.fillStyle = '#2a4fd0'; c.beginPath(); c.arc(0, 0, 38, 0, 7); c.fill(); c.fillStyle = '#071a66'; c.beginPath(); c.ellipse(8, 6, 60 * k, 30 * k, 0, 0, 7); c.fill(); c.restore();
  text('Great Dark Spot (1989)', 260, PY0 + 150, font(800, 34), TX); const k1 = seg(t, W('s3b', 11), W('s3b', 11) + 0.6); text('big enough to hold Earth · now gone', 260, PY0 + 192, font(700, 26), CY, { alpha: k1 });
  const k2 = seg(t, W('s3b', 22), W('s3b', 22) + 0.7); text('Clouds follow the Sun’s cycle', 260, PY0 + 245, font(800, 30), GOLD, { alpha: k2 }); text('Hubble: 29 years of data', 260, PY0 + 280, font(600, 24), DIM, { alpha: k2 }); c.restore();
}
function dayP(t) {
  const a = win(t, VO.s4 + 0.3, BE('s4') + 0.2); if (a <= 0) return; const k = eo(seg(t, VO.s4 + 0.6, VO.s4 + 2.5)), k2 = eo(seg(t, W('s4', 9), W('s4', 9) + 2.2)); pbox(a, 320, GOLD, 'A DAY AND A YEAR ON NEPTUNE');
  text('DAY', 80, PY0 + 90, font(500, 22, MONO), DIM, { ls: 1 }); hbar(80, PY0 + 100, 560 * (16.11 / 24) * k, 36, '#7fb2ff', 'NEPTUNE', '16 h'); hbar(80, PY0 + 142, 560 * k, 30, '#59c8ff', 'EARTH', '24 h');
  text('YEAR', 80, PY0 + 215, font(500, 22, MONO), DIM, { ls: 1 }); hbar(80, PY0 + 225, 560 * k2, 30, '#7fb2ff', 'NEPTUNE', k2 > 0.5 ? '≈ 165 Earth years' : ''); hbar(80, PY0 + 262, 560 / 165 * k2, 26, '#59c8ff', 'EARTH', k2 > 0.5 ? '1 year' : '');
  const k3 = seg(t, W('s4', 22), W('s4', 22) + 0.7); text('first full orbit since discovery: 2011', 80, PY0 + 312, font(700, 26), '#bfe8ff', { alpha: k3 }); c.restore();
}
function airP(t) {
  const a = win(t, VO.s5 + 0.5, BE('s5')); if (a <= 0) return; const k = eo(seg(t, VO.s5 + 1, VO.s5 + 3.5)); pbox(a, 290, GOLD, 'NEPTUNE’S AIR');
  let x = 80; [['H₂ 80%', 80, '#7fb2ff'], ['He 19%', 19, '#59c8ff'], ['', 1.5, '#7dffb0']].forEach(([lb, v, col]) => { const w = 780 * v / 100 * k; c.fillStyle = col; c.fillRect(x, PY0 + 80, w, 56); if (lb && w > 120) text(lb, x + 12, PY0 + 118, font(800, 28), '#08101c'); x += w; });
  text('+ methane 1.5% · absorbs red light → deep blue', 80, PY0 + 175, font(600, 26), DIM); const v = 2000 * eo(seg(t, W('s5', 24), W('s5', 24) + 2.2)); text('winds > ' + fmt(v) + ' km/h', 80, PY0 + 245, font(800, 56), TX); c.restore();
}
function coldP(t) {
  const a = win(t, VO.s6 + 0.5, BE('s6')); if (a <= 0) return; pbox(a, 300, '#9cc7ff', 'COLD & A TILTED MAGNETIC FIELD');
  text('−201 °C at the 1-bar level', 80, PY0 + 105, font(800, 42), TX);
  const k2 = seg(t, T_AUR, T_AUR + 0.7); c.save(); c.globalAlpha *= k2; c.translate(170, PY0 + 215); c.fillStyle = '#7fb2ff'; c.beginPath(); c.arc(0, 0, 36, 0, 7); c.fill(); c.strokeStyle = '#ffffff'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, -62); c.lineTo(0, 62); c.stroke(); c.strokeStyle = '#ff9fe0'; c.lineWidth = 4; c.save(); c.translate(18, 0); c.rotate(47 * Math.PI / 180); c.beginPath(); c.moveTo(0, -66); c.lineTo(0, 66); c.stroke(); c.restore(); c.restore();
  text('field tilted 47°, offset ≈ ½ radius', 300, PY0 + 205, font(700, 28), '#ff9fe0', { alpha: k2 }); const k3 = seg(t, W('s6', 30), W('s6', 30) + 0.7); text('Webb: auroras at mid-latitudes', 300, PY0 + 250, font(700, 28), GR, { alpha: k3 }); text('far from the poles', 300, PY0 + 284, font(600, 24), DIM, { alpha: k3 }); c.restore();
}
function stateP(t) {
  const a = win(t, VO.s7 + 0.4, BE('s7')); if (a <= 0) return; pbox(a, 300, '#8fc4ff', 'HOT ICY FLUID');
  const rows = [['WATER', '#4aa8ff', VO.s7 + 4], ['METHANE', '#7dffb0', VO.s7 + 5], ['AMMONIA', '#d6a2ff', VO.s7 + 6]]; rows.forEach(([n, col, t0], i) => { const kk = seg(t, t0, t0 + 0.6); c.fillStyle = col; c.beginPath(); c.roundRect(80, PY0 + 75 + i * 46, Math.max(4, 560 * kk), 36, 8); c.fill(); text(n, 92, PY0 + 103 + i * 46, font(800, 26), '#08101c', { alpha: kk }); });
  const k = seg(t, W('s7', 15), W('s7', 15) + 0.8); text('over 80% of the planet’s mass', 80, PY0 + 245, font(800, 34), GOLD, { alpha: k }); const k2 = seg(t, W('s7', 23), W('s7', 23) + 0.8); text('densest of the giant planets', 80, PY0 + 285, font(700, 28), CY, { alpha: k2 }); c.restore();
}
function voyP(t) {
  const a = win(t, T_VOY - 0.2, BE('s9')); if (a <= 0) return; pbox(a, 380, '#e8d9b8', 'VOYAGER 2 · FLYBY 25 AUG 1989');
  const k = eo(seg(t, T_VOY, T_VOY + 7)); c.save(); c.translate(240, PY0 + 230); c.fillStyle = '#4a7bff'; c.beginPath(); c.arc(0, 0, 60, 0, 7); c.fill(); const px = -300 + 600 * k, py = -85 - 18 * Math.sin(k * 3.14); c.strokeStyle = 'rgba(255,255,255,0.35)'; c.setLineDash([8, 8]); c.beginPath(); c.moveTo(-300, -85); c.quadraticCurveTo(0, -120, 300, -85); c.stroke(); c.setLineDash([]); c.fillStyle = '#ffffff'; c.fillRect(px - 8, py - 5, 16, 10); c.fillRect(px - 20, py - 1, 12, 2); c.fillRect(px + 8, py - 1, 12, 2); c.restore();
  text('≈ 4,800 km above the cloud tops · the only visit ever', 80, PY0 + 335, font(700, 26), TX); const k3 = seg(t, W('s9', 27), W('s9', 27) + 0.8); text('found 6 new moons + 4 new rings', 80, PY0 + 368, font(700, 26), '#ffd6a0', { alpha: k3 }); c.restore();
}
function coreP(t) {
  const a = win(t, VO.s10 + 0.4, BE('s10')); if (a <= 0) return; pbox(a, 300, '#ffc2f0', 'DEEP INSIDE · IDEAS & ESTIMATES');
  const k1 = seg(t, T_DIA, T_DIA + 0.6); text('💎 Diamond rain: a hypothesis', 80, PY0 + 100, font(800, 34), '#bfefff', { alpha: k1 }); text('methane splits under pressure · lab-made diamonds', 80, PY0 + 136, font(600, 24), DIM, { alpha: k1 });
  const k3 = seg(t, T_CORE - 0.3, T_CORE + 0.6); text('Small rocky core', 80, PY0 + 200, font(800, 38), OR, { alpha: k3 }); const k4 = seg(t, W('s10', 22), W('s10', 22) + 0.6); text('about the mass of Earth', 80, PY0 + 245, font(700, 30), '#ffd2a8', { alpha: k4 }); const k5 = seg(t, W('s10', 27), W('s10', 27) + 0.6); text('thousands of degrees · a model', 80, PY0 + 283, font(700, 26), '#ffd2a8', { alpha: k5 }); c.restore();
}
function missP(t) {
  const a = win(t, VO.s11 + 0.4, VO.s12 - 0.1); if (a <= 0) return; pbox(a, 300, CY, 'NEPTUNE’S INNER HEAT');
  const k = eo(seg(t, W('s11', 4), W('s11', 4) + 2)); hbar(80, PY0 + 85, 280 * k, 40, '#59c8ff', 'FROM SUN', '1×'); hbar(80, PY0 + 140, 600 * k, 40, '#ff9f6a', 'GIVEN OFF', k > 0.9 ? '> 2×' : '');
  const k2 = seg(t, W('s11', 25), W('s11', 25) + 0.7); text('Only visitor: Voyager 2', 80, PY0 + 235, font(800, 36), TX, { alpha: k2 }); text('most of what we know is decades old', 80, PY0 + 275, font(700, 28), GOLD, { alpha: k2 }); c.restore();
}
function pullback(t) {
  const a = seg(t, CUT0 + 0.5, CUT0 + 1.2); if (a <= 0) return; c.save(); c.globalAlpha = a;
  const labs = [['Rocky core', 'small · ≈ Earth’s mass · model', 0.0, CUT0 + 0.9], ['Deep icy fluid', 'diamond rain: a hypothesis', 0.6, CUT0 + 1.8], ['Hot icy fluid', 'water, methane, ammonia', 0.84, CUT0 + 2.7], ['Hydrogen–helium air', '', 0.97, CUT0 + 3.6]];
  const OFF = [0, -45, -5, 20]; labs.forEach(([n, v, f, tt0], li) => { const p = proj3(V3(0, -9000 - CUTR * f, 1)); p[1] += OFF[li]; popIn(seg(t, tt0 - 0.2, tt0 + 0.3), p[0] + 40, p[1], () => { c.strokeStyle = '#ffffff'; c.lineWidth = 2; c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(p[0] + 60, p[1]); c.stroke(); text(n, p[0] + 70, p[1] + 4, font(700, 36), '#ffffff', { stroke: 'rgba(2,4,12,0.9)', lw: 9 }); text(v, p[0] + 70, p[1] + 40, font(600, 26), '#cdf6ff', { stroke: 'rgba(2,4,12,0.9)', lw: 7 }); }); });
  text('NOT TO SCALE · LAYER BOUNDARIES SCHEMATIC · INTERIOR IS A MODEL', 540, 1700, font(500, 24), DIM, { align: 'center' }); c.restore();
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
function flash(t) { let k = 0; for (const ct of CROSS) { const d = t - ct; if (d > 0 && d < 0.5) k = Math.max(k, (1 - d / 0.5) * 0.25); } const di = t - T_CORE; if (di > 0 && di < 0.4) k = Math.max(k, 0.5 * (1 - di / 0.4)); const f = Math.abs(t - CUT0); if (f < 0.35) k = Math.max(k, 1 - f / 0.35); if (k > 0) { c.save(); c.globalAlpha = k; c.fillStyle = f < 0.35 ? '#000' : '#ffffff'; c.fillRect(0, 0, PX, PY); c.restore(); } }
const glC = document.getElementById('gl');
function frameAt(T) {
  drawPaper(); c.clearRect(0, 0, PX, PY); const on3 = T < VO.c1 - 0.2; glC.style.opacity = on3 ? 1 : 0;
  if (on3) { setScene(T); camAt(T); renderer.render(scene, mainCam);
    c.save(); c.globalCompositeOperation = 'lighter'; c.filter = 'blur(18px)'; c.globalAlpha = 0.40; c.drawImage(glC, 0, 0); c.filter = 'blur(5px)'; c.globalAlpha = 0.20; c.drawImage(glC, 0, 0); c.restore();
    topBar(T); title(T); sizeP(T); ringsP(T); moonP(T); tiltP(T); herP(T); dayP(T); airP(T); coldP(T); stateP(T); voyP(T); coreP(T); missP(T); hud(T); gauge(T); shieldLabel(T); pullback(T); flash(T); }
  ctaCard(T); if (T < VO.c1 - 0.1) captions(T);
}
function buildEV() {
  const ev = [{ t: 0.3, type: 'whoosh', d: 0.6, pan: 0 }, { t: VO.s1 + 6, type: 'dive', d: T_RING - VO.s1 - 8, pan: 0 }, { t: T_RING - 1.2, type: 'ringpass', pan: 0 }, { t: T_MOON - 1, type: 'train', d: 8, pan: -0.6, pan1: 0.6 }, { t: T_GEY, type: 'sizzle', d: 4, pan: 0.3 },
    { t: VO.s3 + 0.8, type: 'zone', pan: 0 }, { t: VO.s3b, type: 'orbit', d: 6, pan: 0 }, { t: VO.s5, type: 'wind', d: DU.s5 + 3, pan: 0 }, { t: VO.s6 + 0.4, type: 'cold', d: 3, pan: 0 }, { t: T_AUR, type: 'aurora', d: 8, pan: 0 }, { t: T_ICE, type: 'gurgle', d: 8, pan: 0 }, { t: VO.s10 - 3, type: 'hum', d: 8, pan: 0 },
    { t: VO.s8 + 0.7, type: 'latch', pan: 0 }, { t: VO.s8 + 1.1, type: 'seat', pan: 0, v: 0.8 }, { t: T_VOY, type: 'telemetry', d: 8, pan: 0 }, { t: T_DIA, type: 'ringpass', pan: 0 }, { t: T_CORE - 0.3, type: 'boom', pan: 0 }, { t: T_CORE, type: 'rumble', d: 8, pan: 0 },
    { t: VO.s11 + 0.8, type: 'ripple', d: 6, pan: 0 }, { t: CUT0 - 0.2, type: 'whoosh', d: 1.2, pan: 0 }];
  for (const id of ['s2', 's5', 's7', 's9', 's10']) ev.push({ t: VO[id], type: 'tick', pan: 0.2 });
  return ev.filter(e => e.t >= FROM && e.t < TO).sort((a, b) => a.t - b.t).map(e => ({ ...e, t: +(e.t - FROM).toFixed(4) }));
}
window.DUR = +(TO - FROM).toFixed(4); window.TEXTS = () => []; window.render = (t) => frameAt(FROM + t);
await Promise.all([[800, 20, 'Plex Sans'], [600, 20, 'Plex Sans'], [700, 20, 'Plex Sans'], [500, 20, 'Plex Sans'], [500, 20, 'Plex Mono']].map(([w, s, f]) => document.fonts.load(`${w} ${s}px "${f}"`, 'ABC abc 0123 ≈ °C ₂ ✓')));
await document.fonts.ready; window.EV = buildEV(); window.render(0); window.READY = true;
