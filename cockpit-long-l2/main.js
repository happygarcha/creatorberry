// Falling into the Sun: a layer-by-layer glowing 3D Short (English, 9:16). Page contract: window.render(t), DUR, EV, READY.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { clamp, lerp, seg, eio, eo, ei, ss, back, track, mulberry } from '/core/lib.js';
THREE.ColorManagement.enabled = false;
const Q = new URLSearchParams(location.search);
const TLJ = await (await fetch('timeline.json')).json();
const FILM = TLJ.end, VO = TLJ.vo, DU = TLJ.dur, WORDS = TLJ.words;
const FROM = +(Q.get('from') ?? 0), TO = +(Q.get('to') ?? FILM);
const LEG = 2; const PX = 1920, PY = 1080, SS = +(Q.get('ss') || 1), JIT = +(Q.get('jit') || 4);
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
const PVS = `varying vec3 vP; varying vec3 vN; varying vec3 vV; void main(){ vP=position; vN=normalize(normalMatrix*normal); vec4 mv=modelViewMatrix*vec4(position,1.0); vV=normalize(-mv.xyz); gl_Position=projectionMatrix*mv; }`;
const FBM = `float fbm(vec2 p){ float a=0.5, s=0.0; for(int i=0;i<5;i++){ s+=a*vn(p); p=p*2.03+vec2(7.1,3.3); a*=0.5; } return s; }`;
const SUNM = new THREE.ShaderMaterial({ vertexShader: PVS,
  fragmentShader: `uniform float uT; varying vec3 vP; varying vec3 vN; varying vec3 vV; ${NOISE} ${FBM}
  void main(){ vec3 n=normalize(vP); float lon=atan(n.z,n.x), lat=asin(n.y); float g=fbm(vec2(lon*9.0+uT*0.05, lat*9.0)); float g2=fbm(vec2(lon*24.0-uT*0.08, lat*24.0+3.0));
    vec3 c=mix(vec3(1.0,0.55,0.10), vec3(1.0,0.92,0.55), g*0.8+g2*0.4); float rim=pow(1.0-abs(dot(normalize(vN),normalize(vV))),2.0); c*= (1.15 - 0.45*rim); gl_FragColor=vec4(c*1.25,1.0); }`,
  uniforms: { uT: { value: 0 } } });
function planetMat(A, B, band, noiseK, seed, ice) {
  return new THREE.ShaderMaterial({ vertexShader: PVS,
    fragmentShader: `uniform vec3 uA; uniform vec3 uB; uniform float uBand; uniform float uNK; uniform float uSeed; uniform vec3 uL; uniform float uT; varying vec3 vP; varying vec3 vN; varying vec3 vV; ${NOISE} ${FBM}
    void main(){ vec3 n=normalize(vP); float lon=atan(n.z,n.x), lat=asin(n.y); float f=fbm(vec2(lon*3.0+uSeed, lat*3.0+uSeed*1.7)); float b=0.5+0.5*sin(lat*${band > 0.5 ? '22.0' : '9.0'}+f*3.0*uBand+uSeed);
      float m=mix(f, b, uBand); vec3 c=mix(uA,uB,clamp(m*uNK+(1.0-uNK)*0.5,0.0,1.0)); c*=0.85+0.3*vn(vec2(lon*30.0,lat*30.0))*uNK;
      vec3 N=normalize(vN); float d=dot(N,normalize(uL)); float lit=0.025+1.0*smoothstep(-0.10,0.45,d); float rim=pow(1.0-abs(dot(N,normalize(vV))),2.8);
      gl_FragColor=vec4(c*lit+uB*rim*0.25*smoothstep(-0.3,0.5,d),1.0); }`,
    uniforms: { uA: { value: new THREE.Color(...A) }, uB: { value: new THREE.Color(...B) }, uBand: { value: band }, uNK: { value: noiseK }, uSeed: { value: seed }, uL: { value: new THREE.Vector3(1, 0, 0) }, uT: { value: 0 } } });
}
const RINGM = new THREE.ShaderMaterial({ transparent: true, side: THREE.DoubleSide, depthWrite: false,
  vertexShader: `varying vec2 vU; varying vec3 vPp; void main(){ vU=uv; vPp=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
  fragmentShader: `varying vec2 vU; varying vec3 vPp; void main(){ float r=length(vPp.xy); float t=(r-1.25)/(2.3-1.25); float band=0.55+0.45*sin(t*60.0)*sin(t*23.0+1.0); float gap=smoothstep(0.50,0.52,t)*(1.0-smoothstep(0.56,0.58,t)); float a=band*(1.0-gap*0.9)*smoothstep(0.0,0.05,t)*(1.0-smoothstep(0.95,1.0,t)); gl_FragColor=vec4(vec3(0.85,0.78,0.62)*(0.6+0.4*band), a*0.8); }` });
// ---------- solar-system scene: 1 AU = 1000 units, planets enlarged, all lined up along the flight path ----------
const rng = mulberry(7);
const AU = [0.387, 0.723, 1.0, 1.524, 5.203, 9.537, 19.19, 30.07];
const NAMES = ['Mercury', 'Venus', 'Earth', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune'];
const PR = [4.2, 8.5, 9, 5.5, 26, 22, 10, 9.6]; const HC = [[0.7, 0.7, 0.7], [1, 0.8, 0.45], [0.3, 0.6, 1], [1, 0.5, 0.3], [1, 0.8, 0.55], [1, 0.9, 0.6], [0.5, 0.9, 1], [0.35, 0.5, 1]];            // enlarged display radii (units)
const PZ = [30, 32, 34, 30, 120, 110, 70, 65];                // lateral offset of each planet from the flight line
const MATS = [planetMat([0.56, 0.52, 0.5], [0.3, 0.28, 0.27], 0, 1.0, 1.0), planetMat([0.95, 0.78, 0.47], [0.82, 0.6, 0.32], 0.35, 0.8, 2.0), planetMat([0.08, 0.28, 0.72], [0.2, 0.52, 0.22], 0.0, 1.0, 3.0), planetMat([0.78, 0.4, 0.22], [0.4, 0.2, 0.12], 0, 1.0, 4.0),
  planetMat([0.88, 0.72, 0.52], [0.6, 0.34, 0.2], 1.0, 1.0, 5.0), planetMat([0.92, 0.82, 0.58], [0.76, 0.62, 0.4], 0.8, 0.6, 6.0), planetMat([0.55, 0.86, 0.92], [0.42, 0.74, 0.84], 0.15, 0.4, 7.0), planetMat([0.18, 0.34, 0.95], [0.08, 0.18, 0.7], 0.3, 0.7, 8.0)];
const planets = AU.map((a, i) => { const R = a * 1000, z = PZ[i], x = Math.sqrt(R * R - z * z); const m = new THREE.Mesh(new THREE.SphereGeometry(PR[i], 48, 32), MATS[i]); m.position.set(x, 0, z); m.frustumCulled = false; root.add(m);
  const h = new THREE.Mesh(new THREE.SphereGeometry(PR[i] * (i < 4 ? 3.4 : 1.7), 24, 16), fres(HC[i], [0, 0, 0], 2.4, 0.8, 0.45, true, true)); h.material.side = THREE.BackSide; h.position.copy(m.position); h.frustumCulled = false; root.add(h); return m; });
planets[2].userData.halo = true;
{ const g = new THREE.RingGeometry(1.25 * PR[5], 2.3 * PR[5], 96, 1); const r = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, side: THREE.DoubleSide, depthWrite: false,
    vertexShader: `varying float vR; void main(){ vR=length(position.xy); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
    fragmentShader: `varying float vR; void main(){ float t=(vR/${PR[5].toFixed(2)}-1.25)/(2.3-1.25); float band=0.55+0.45*sin(t*60.0)*sin(t*23.0+1.0); float gap=smoothstep(0.50,0.52,t)*(1.0-smoothstep(0.56,0.58,t)); float a=band*(1.0-gap*0.9)*smoothstep(0.0,0.05,t)*(1.0-smoothstep(0.95,1.0,t)); gl_FragColor=vec4(vec3(0.88,0.8,0.62)*(0.6+0.4*band),a*0.85); }` }));
  r.position.copy(planets[5].position); r.rotation.set(-Math.PI / 2 + 0.47, 0, 0.3); r.frustumCulled = false; r.renderOrder = 5; root.add(r); }
// moon-like extras: Earth's Moon omitted; Ceres in the belt
const ceres = new THREE.Mesh(new THREE.SphereGeometry(1.8, 32, 24), planetMat([0.5, 0.48, 0.46], [0.3, 0.28, 0.26], 0, 1.0, 9.0)); ceres.position.set(2700, 0, 24); ceres.frustumCulled = false; root.add(ceres);
// the Sun (enlarged) and its glow
const SUNR = 14, sun = new THREE.Mesh(new THREE.SphereGeometry(SUNR, 64, 48), SUNM); sun.frustumCulled = false; root.add(sun);
const sunHalo = new THREE.Mesh(new THREE.SphereGeometry(SUNR * 3.2, 48, 32), fres([1.0, 0.6, 0.2], [0, 0, 0], 1.6, 1.6, 0.8, true, true)); sunHalo.material.side = THREE.BackSide; sunHalo.frustumCulled = false; root.add(sunHalo);
const sunHalo2 = new THREE.Mesh(new THREE.SphereGeometry(SUNR * 9, 48, 32), fres([1.0, 0.7, 0.35], [0, 0, 0], 3.0, 0.8, 0.5, true, true)); sunHalo2.material.side = THREE.BackSide; sunHalo2.frustumCulled = false; root.add(sunHalo2);
// orbit lines
function orbitLine(R, op) { const pts = []; for (let k = 0; k <= 720; k++) { const a = k / 720 * 6.2832; pts.push(V3(Math.cos(a) * R, 0, Math.sin(a) * R)); } const l = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0x59c8ff, transparent: true, opacity: op, depthWrite: false })); l.frustumCulled = false; root.add(l); return l; }
const orbs = AU.map((a, i) => orbitLine(a * 1000, 0.5));
// asteroid belt
{ const P = [], C = [], S = [], A = []; for (let i = 0; i < 9000; i++) { const r = 2200 + 1000 * Math.pow(rng(), 0.9), th = rng() * 6.2832; P.push(r * Math.cos(th), (rng() - 0.5) * 70 * (0.4 + rng()), r * Math.sin(th)); const k = 0.5 + 0.5 * rng(); C.push(0.8 * k, 0.72 * k, 0.6 * k); S.push(1.0 + rng() * 2.4); A.push(0.95); }
  var belt = makePoints(P, C, S, A, 0, 1); belt.visible = LEG == 2; }
{ const P = [], C = [], S = [], A = []; for (let i = 0; i < 6000; i++) { const u = rng() * 2 - 1, th = rng() * Math.PI * 2, r = 380000, s = Math.sqrt(1 - u * u); P.push(r * s * Math.cos(th), u * r, r * s * Math.sin(th)); const b = 0.4 + rng() * 0.6; C.push(b, b, b * 1.1); S.push(60 + rng() * 120); A.push(0.9); }
  var stars = makePoints(P, C, S, A, 0, 1); }
// ---------- journey ----------
const WI = (id, re) => { const ws = WORDS[id]; const r = new RegExp('^' + re, 'i'); for (let i = 0; i < ws.length; i++) if (r.test(ws[i][0].replace(/[^\wÀ-ÿ]/g, ''))) return ws[i][1]; return VO[id]; };
const T0 = 0;
let JK, FOCUS;
if (LEG == 2) {
  JK = [[0, 1000], [VO.s1b, 930], [VO.s2, 800], [VO.s2 + 9, 300], [BE('s2') + 0.3, 70], [VO.s3 + 1.2, 70], [VO.s3 + 5.0, 390], [VO.s4 + 2.4, 723], [VO.s5 + 1.6, 1000], [VO.s6 + 2.2, 1524], [VO.s7 + 0.6, 2200], [WI('s7', 'ceres') + 0.5, 2700], [BE('s7') - 0.5, 3150], [BE('s8'), 3300], [FILM, 3420]];
  FOCUS = [[VO.s3, 0], [VO.s4, 1], [VO.s5, 2], [VO.s6, 3], [VO.s7, -1]];
} else {
  JK = [[0, 3200], [VO.s1, 3500], [VO.s2 - 0.5, 4400], [VO.s2 + 4.5, 5203], [VO.s2b + 3.0, 6200], [VO.s3 + 5.2, 9537], [VO.s4 - 0.5, 11000], [VO.s4 + 4.5, 19191], [VO.s5 + 5.0, 30069], [VO.s5b + 2, 30200], [FILM, 30500]];
  FOCUS = [[VO.s2, 4], [VO.s3, 5], [VO.s4, 6], [VO.s5, 7], [VO.s6, -1]];
}
const JOURNEY = track(JK.map(([t, x]) => [t, [Math.log(x)]]));
const shipX = t => Math.exp(JOURNEY(t)[0]);
const auAt = t => (LEG == 2 && t < BE('s2') + 0.3 ? shipX(t) : shipX(t)) / 1000;
const FSET = LEG == 2 ? [0, 1, 2, 3] : [4, 5, 6, 7];
const focusAt = t => { if (LEG == 2 && t < VO.s3 + 2) return -1; const X = shipX(t); for (const i of FSET) if (planets[i].position.x > X + 6) return i; return -1; };
const CUT0 = LEG == 3 ? BE('s9') + 0.2 : 1e9;
const mainCam = new THREE.PerspectiveCamera(36, PX / PY, 0.01, 900000);
const tgtV = new THREE.Vector3(), fwdV = new THREE.Vector3(), tmpV = new THREE.Vector3();
function setScene(t) {
  const x = shipX(t); sun.material.uniforms.uT.value = t; stars.material.uniforms.uT.value = t;
  planets.forEach((p, i) => { orbs[i].material.opacity = 0.42; }); belt.material.uniforms.uK.value = LEG == 2 ? seg(t, VO.s6 + 4, VO.s7 + 1) : 0; belt.visible = belt.material.uniforms.uK.value > 0.01;
  root.updateMatrixWorld(true);
}
function camAt(t) {
  const X = shipX(t); let yaw = 0, pit = 0;
  const y = LEG == 2 ? 4 + 0.012 * X : 20 + 0.04 * X; let px = X, pz = 0;
  const cam = mainCam; cam.position.set(X, y, 0);
  let dirx = 1, dirz = 0;
  if (LEG == 2) { const turn = eio(seg(t, BE('s2') - 3.0, VO.s3 + 2.0)); const ang = Math.PI * (1 - turn); dirx = Math.cos(ang); dirz = Math.sin(ang) * 0.0; if (turn > 0 && turn < 1) { dirz = Math.sin(Math.PI * turn) * 0.9; } }
  const D = Math.max(300, X * 0.55);
  tgtV.set(X + dirx * D, 0, dirz * D);
  const fi = focusAt(t); if (fi >= 0) { const p = planets[fi].position; const ahead = p.x - X, w = 0.5 + 0.43 * clamp(ahead / (PZ[fi] * 2)); tgtV.x += (p.x - tgtV.x) * w; tgtV.z += (p.z - tgtV.z) * w; tgtV.y += (p.y - tgtV.y) * w; }
  cam.up.set(0, 1, 0); cam.lookAt(tgtV);
  cam.rotateZ(0.012 * Math.sin(t * 0.37)); cam.rotateX(0.0015 * Math.sin(t * 29) * clamp(1 - seg(t, 2, 6)));
  cam.near = clamp(X * 0.0006, 0.05, 15); cam.far = 900000; cam.setViewOffset(PX, PY, -330, 70, PX, PY); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  const inv = cam.matrixWorldInverse.copy(cam.matrixWorld).invert();
  planets.forEach((p, i) => { tmpV.copy(sun.position).sub(p.position).normalize().transformDirection(inv); MATS[i].uniforms.uL.value.copy(tmpV); });
  tmpV.copy(sun.position).sub(ceres.position).normalize().transformDirection(inv); ceres.material.uniforms.uL.value.copy(tmpV);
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
  const size = 68, f = font(800, size), sp = tw(' ', f), ws = ch.words.map(w => ({ w, wd: tw(w[0], f) })), total = ws.reduce((a, b) => a + b.wd, 0) + sp * (ws.length - 1);
  const lines = total > 1500 ? [ws.slice(0, Math.ceil(ws.length / 2)), ws.slice(Math.ceil(ws.length / 2))] : [ws], pop = back(clamp((t - ch.t0) / 0.18), 2);
  c.save(); c.translate(PX / 2, 742); c.scale(0.92 + 0.08 * pop, 0.92 + 0.08 * pop); c.translate(-PX / 2, -742);
  lines.forEach((ln, li) => { const lw = ln.reduce((a, b) => a + b.wd, 0) + sp * (ln.length - 1); let x = PX / 2 - lw / 2; const y = 742 + li * 80;
    for (const { w, wd } of ln) { const cur = t >= w[1] && t < w[2] + 0.02; if (cur) rr(x - 8, y - size * 0.82, wd + 16, size * 1.06, 12, YE); text(w[0], x + wd / 2, y, f, cur ? '#0a0f1a' : '#ffffff', { align: 'center', stroke: cur ? null : 'rgba(2,4,12,0.92)', lw: 14 }); x += wd + sp; } });
  c.restore();
}
function topBar(t) { c.save(); c.beginPath(); c.arc(96, 112, 36, 0, Math.PI * 2); c.clip(); c.drawImage(LOGO, 60, 76, 72, 72); c.restore(); c.beginPath(); c.arc(96, 112, 38, 0, Math.PI * 2); c.lineWidth = 3; c.strokeStyle = '#59c8ff'; c.stroke(); text('ZAPZAPPER', 150, 124, font(700, 32, SANS), '#eaf6ff', { ls: 3 }); text('COCKPIT JOURNEY · LEG ' + LEG, 1860, 122, font(500, 24, MONO), '#8fb4cc', { align: 'right', ls: 1 }); }



// ---------- palette ----------
const PL = 'rgba(4,8,20,0.82)', EDGE = 'rgba(89,200,255,0.85)', TX = '#eaf6ff', DIM = '#8fb4cc', CY = '#59c8ff', OR = '#ffa05c', GR = '#7dffb0', GOLD = '#ffd36a';
const fmt = v => Math.round(v).toLocaleString('en-US');
const fadeCut = t => 1 - seg(t, CUT0 - 0.3, CUT0 + 0.2);
const PY0 = 175;
function pbox(a, h, col, title_) { c.save(); c.translate(70, 0); c.globalAlpha = a; rr(50, PY0, 860, h, 20, PL, col, 3); text(title_, 80, PY0 + 46, font(500, 24, MONO), DIM, { ls: 2 }); }
const win = (t, a, b) => seg(t, a, a + 0.5) * (1 - seg(t, b - 0.4, b));
const rv = (t, t0, d = 0.6) => seg(t, t0, t0 + d);
function hbar(x, y, w, h, col, label, val, vcol = TX) { c.fillStyle = col; c.beginPath(); c.roundRect(x, y, Math.max(6, w), h, 8); c.fill(); if (label) text(label, x + 12, y + h - 10, font(800, h * 0.58), '#08101c'); if (val) text(val, x + w + 14, y + h - 8, font(800, h * 0.7), vcol); }
const tenth = v => v < 10 ? v.toFixed(1) : fmt(v);

// ---------- cards (declarative) ----------
function card(t, t0, t1, ttl, col, rows) {
  const a = win(t, t0, t1); if (a <= 0) return; let h = 78; for (const r of rows) h += r.h || (r.big ? 96 : 46); h += 14;
  pbox(a, h, col, ttl); let y = PY0 + 70;
  for (const r of rows) { const q = rv(t, r.t, 0.6); const rh = r.h || (r.big ? 96 : 46);
    if (r.bar !== undefined) { const k = eo(rv(t, r.t, 1.4)); hbar(80, y - 4, Math.max(6, r.bar * 640 * k), 34, r.col || CY, r.label || '', k > 0.7 ? (r.val || '') : '', TX); }
    else if (r.big) { text(r.x, 80, y + 66, font(800, r.sz || 84), r.col || TX, { alpha: q }); if (r.sub) text(r.sub, 80 + tw(r.x, font(800, r.sz || 84)) + 24, y + 62, font(700, 30), DIM, { alpha: q }); }
    else { text(r.x, 80, y + 30, font(r.w || 800, r.sz || 34), r.col || TX, { alpha: q }); if (r.sub) text(r.sub, 80 + tw(r.x, font(r.w || 800, r.sz || 34)) + 20, y + 30, font(600, 26), DIM, { alpha: q }); }
    y += rh; }
  c.restore();
}
const rowsOf = { };
function title(t) {
  const a = seg(t, 0.4, 0.9) * (1 - seg(t, 4.4, 5.0)); if (a <= 0) return; c.save(); c.translate(70, 0); c.globalAlpha = a; rr(60, 190, 960, 250, 22, PL, EDGE, 3);
  text('Cockpit journey · Leg ' + LEG, 100, 268, font(600, 40), DIM); text(LEG == 2 ? 'Inner solar system' : 'Outer solar system', 100, 366, font(800, 92), GOLD); text(LEG == 2 ? 'the Sun and the four rocky planets' : 'gas giants, ice giants and a very long road', 100, 416, font(600, 28), CY); c.restore();
}
function cards(t) {
  if (LEG == 2) {
    card(t, VO.s1 + 5, BE('s1b') + 0.2, 'ONE ASTRONOMICAL UNIT (AU)', GOLD, [{ x: '≈ 149.6 million km', big: 1, sz: 66, t: WI('s1', 'forty'), col: GOLD }, { x: 'Earth’s average distance from the Sun', t: WI('s1', 'called'), sz: 28, w: 600, col: DIM, h: 40 }, { x: 'Light: 8 min 20 s', t: WI('s1b', 'eight'), col: CY }, { x: 'Voyager 1 speed (17 km/s): ≈ 100 days', t: WI('s1b', 'voyager'), col: GR, sz: 30 }]);
    card(t, VO.s2 + 0.3, BE('s2') + 0.2, 'THE SUN', GOLD, [{ x: '1.39 million km wide', t: WI('s2', 'one'), col: TX }, { x: '109 Earths side by side', t: WI('s2', 'hundred'), col: CY }, { x: '99.86 % of the system’s mass', t: WI('s2', 'ninety'), col: GOLD }, { x: 'Surface ≈ 5,500 °C', t: WI('s2', 'surface'), col: OR }, { x: 'Core ≈ 15 million °C', t: WI('s2', 'core'), col: '#ff7a5c' }]);
    card(t, VO.s3 + 0.3, BE('s3') + 0.2, 'MERCURY · 0.39 AU · 58 MILLION KM', '#b0b0b0', [{ x: '≈ 47 km/s · fastest planet', t: WI('s3', 'fastest'), col: TX }, { x: 'Year: 88 Earth days', t: WI('s3', 'eighty'), col: CY }, { x: 'Day side ≈ +430 °C', t: WI('s3', 'swings'), col: OR }, { x: 'Night side ≈ −180 °C', t: WI('s3', 'minus'), col: '#9fd6ff' }]);
    card(t, VO.s4 + 0.3, BE('s4') + 0.2, 'VENUS · 0.72 AU · 108 MILLION KM', '#f0c880', [{ x: '≈ 465 °C · melts lead', t: WI('s4', 'venus'), col: OR }, { x: '92 × Earth’s air pressure', t: WI('s4', 'ninety'), col: TX }, { x: 'Spins backwards, very slowly', t: WI('s4', 'spins'), col: CY }, { x: 'Day 243 d  >  Year 225 d', t: WI('s4', 'one'), col: GOLD }]);
    card(t, VO.s5 + 0.3, BE('s5') + 0.2, 'EARTH · 1.00 AU · 149.6 MILLION KM', '#6fb4ff', [{ x: '≈ 29.8 km/s', t: WI('s5', 'races'), col: TX, big: 1, sz: 76, sub: '≈ 107,000 km/h' }, { x: 'The only known place with life', t: WI('s5', 'only'), col: GR }]);
    card(t, VO.s6 + 0.3, BE('s6') + 0.2, 'MARS · 1.52 AU · 228 MILLION KM', '#e08a60', [{ x: 'Width 6,792 km ≈ ½ Earth', t: WI('s6', 'half'), col: TX }, { bar: 8.85 / 22, t: WI('s6', 'olympus'), col: CY, label: 'EVEREST', val: '8.8 km' }, { bar: 1, t: WI('s6', 'olympus') + 0.6, col: OR, label: 'OLYMPUS MONS', val: '≈ 22 km', h: 46 }, { x: 'Sunlight takes ≈ 13 min', t: WI('s6', 'sunlight'), col: GOLD }]);
    card(t, VO.s7 + 0.3, BE('s7') + 0.2, 'THE ASTEROID BELT · 2.2 – 3.2 AU', '#c8b090', [{ x: '2.2 – 3.2 AU from the Sun', t: WI('s7', 'between'), col: TX }, { x: 'Rocks very far apart', t: WI('s7', 'it'), col: CY }, { x: 'CERES ≈ 940 km · dwarf planet', t: WI('s7', 'ceres'), col: GOLD }, { x: '≈ ⅓ of the belt’s mass', t: WI('s7', 'third'), col: OR }]);
    card(t, VO.s8 + 0.3, BE('s8') + 0.2, 'THE SUN’S POWER', GOLD, [{ x: '≈ 4 million tonnes', big: 1, sz: 70, t: WI('s8', 'four'), col: OR, sub: 'turned into energy' }, { x: 'every second', t: WI('s8', 'four') + 0.6, col: TX }, { x: 'for 4.6 billion years', t: WI('s8', 'billion'), col: GOLD }]);
  } else {
    card(t, VO.s1 + 4, BE('s1') + 0.2, 'GAS & ICE GIANTS', CY, [{ x: 'Four giant planets', t: WI('s1', 'four'), col: TX }, { x: 'made mostly of gas and ice', t: WI('s1', 'made'), col: CY }]);
    card(t, VO.s2 + 0.3, BE('s2') + 0.2, 'JUPITER · 5.2 AU · 778 MILLION KM', '#e0b080', [{ x: '11 × Earth’s width', t: WI('s2', 'eleven'), col: TX }, { x: '> 1,000 Earths fit inside', t: WI('s2', 'thousand'), col: GOLD }, { x: 'Great Red Spot: ≥ 150 years', t: WI('s2', 'great'), col: OR }]);
    card(t, VO.s2b + 0.2, BE('s2b') + 0.2, 'JUPITER · WEIGHT & SPIN', '#e0b080', [{ x: '> 2 × all other planets combined', t: WI('s2b', 'twice'), col: GOLD }, { x: 'Day ≈ 9 h 56 min', t: WI('s2b', 'day'), col: CY }]);
    card(t, VO.s3 + 0.3, BE('s3') + 0.2, 'SATURN · 9.5 AU · 1.43 BILLION KM', '#e8d29a', [{ x: 'Rings ≈ 280,000 km across', t: WI('s3', 'rings'), col: TX }, { x: 'often only ≈ 10 m thick', t: WI('s3', 'often'), col: GOLD }, { x: 'Less dense than water', t: WI('s3', 'less'), col: CY, sub: '0.69 g/cm³' }, { x: 'Sunlight takes ≈ 80 min', t: WI('s3', 'sunlight'), col: OR }]);
    card(t, VO.s4 + 0.3, BE('s4') + 0.2, 'URANUS · 19.2 AU · 2.87 BILLION KM', '#9fe6ee', [{ x: 'Tilted 98° · on its side', t: WI('s4', 'tipped'), col: TX }, { x: 'Orbit: 84 Earth years', t: WI('s4', 'one'), col: CY }, { x: 'Each season ≈ 21 years', t: WI('s4', 'season'), col: GOLD }]);
    card(t, VO.s5 + 0.3, BE('s5') + 0.2, 'NEPTUNE · 30.1 AU · 4.5 BILLION KM', '#6f9bff', [{ x: 'Sunlight takes ≈ 4 hours', t: WI('s5', 'sunlight'), col: TX }, { x: 'Winds > 2,000 km/h', t: WI('s5', 'winds'), col: CY, sub: 'fastest of any planet' }]);
    card(t, VO.s5b + 0.2, BE('s5b') + 0.2, 'VOYAGER 2 · THE ONLY VISIT', '#e8d9b8', [{ x: 'Launched 1977', t: WI('s5b', 'left'), col: TX }, { x: 'Reached Neptune 1989', t: WI('s5b', 'reached'), col: CY }, { bar: 1, t: WI('s5b', 'twelve'), col: GOLD, label: '12 YEARS', val: '' }]);
    card(t, VO.s6 + 0.3, BE('s6') + 0.2, 'NEPTUNE’S LONG YEAR', '#6f9bff', [{ x: '165 Earth years per orbit', t: WI('s6', 'one'), col: TX }, { x: 'Found 1846 · first lap done 2011', t: WI('s6', 'completed'), col: GOLD }]);
    card(t, VO.s7 + 0.3, BE('s7') + 0.2, 'THE SOLAR SYSTEM AS A FOOTBALL', GOLD, [{ x: 'Sun = a football (22 cm)', t: WI('s7', 'football'), col: OR }, { x: 'Earth = 2 mm grain · 24 m away', t: WI('s7', 'earth'), col: '#6fb4ff' }, { x: 'Neptune ≈ 700 m away', t: WI('s7', 'neptune'), col: '#6f9bff' }]);
    card(t, VO.s8 + 0.3, BE('s8') + 0.2, 'THE SUN FROM NEPTUNE', GOLD, [{ x: '≈ 400 × brighter', big: 1, sz: 70, t: WI('s8', 'four'), col: GOLD }, { x: 'than our full Moon', t: WI('s8', 'four') + 0.5, col: TX }]);
  }
}
// ---------- cockpit ----------
const MARKS = LEG == 2 ? [[0.39, 'MERC'], [0.72, 'VEN'], [1, 'EARTH'], [1.52, 'MARS'], [2.7, 'BELT']] : [[5.2, 'JUP'], [9.5, 'SAT'], [19.2, 'URA'], [30.1, 'NEP']];
const AMAX = LEG == 2 ? 3.6 : 33, AMIN = LEG == 2 ? 0 : 3;
const gpos = au => clamp((au - AMIN) / (AMAX - AMIN));
function lightStr(au) { const s = au * 499.0; if (s < 120) return Math.round(s) + ' s'; if (s < 7200) { const m = Math.floor(s / 60); return m + ' min ' + String(Math.round(s % 60)).padStart(2, '0') + ' s'; } return (s / 3600).toFixed(1) + ' hours'; }
function voyStr(au) { const d = au * 101.9; if (d < 400) return Math.round(d) + ' days'; return (d / 365.25).toFixed(1) + ' years'; }
function cockpit(t) {
  const a = seg(t, 0.0, 0.5) * (1 - seg(t, CUT0 - 0.3, CUT0 + 0.2)); if (a <= 0) return; c.save(); c.globalAlpha = a;
  const sx = 1.0 * Math.sin(t * 23), sy = 1.2 * Math.sin(t * 27 + 1); c.translate(sx, sy);
  const Y = 826, au = auAt(t), YB = 1080;
  const g = c.createLinearGradient(0, Y, 0, YB); g.addColorStop(0, '#0b1424'); g.addColorStop(0.2, '#060b16'); g.addColorStop(1, '#02040a');
  c.fillStyle = g; c.beginPath(); c.moveTo(-10, Y + 40); c.quadraticCurveTo(960, Y - 40, 1930, Y + 40); c.lineTo(1930, YB + 10); c.lineTo(-10, YB + 10); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(89,200,255,0.8)'; c.lineWidth = 3; c.shadowColor = '#59c8ff'; c.shadowBlur = 16; c.beginPath(); c.moveTo(-10, Y + 40); c.quadraticCurveTo(960, Y - 40, 1930, Y + 40); c.stroke(); c.shadowBlur = 0;
  c.fillStyle = '#05080f'; c.strokeStyle = 'rgba(89,200,255,0.5)'; c.lineWidth = 2;
  c.beginPath(); c.moveTo(-4, 120); c.lineTo(60, 130); c.lineTo(250, Y + 30); c.lineTo(-4, Y + 50); c.closePath(); c.fill(); c.stroke();
  c.beginPath(); c.moveTo(1924, 120); c.lineTo(1860, 130); c.lineTo(1670, Y + 30); c.lineTo(1924, Y + 50); c.closePath(); c.fill(); c.stroke();
  const SY0 = 852, SY1 = 1058;
  // centre
  const CX0 = 530, CX1 = 1390; rr(CX0, SY0, CX1 - CX0, SY1 - SY0, 20, 'rgba(3,10,24,0.96)', EDGE, 3);
  text('DISTANCE FROM THE SUN', 760, SY0 + 34, font(500, 22, MONO), DIM, { align: 'center', ls: 2 });
  text(au.toFixed(au < 10 ? 2 : 1) + ' AU', 760, SY0 + 112, font(800, 76), '#ffffff', { align: 'center' });
  text('≈ ' + fmt(au * 149.6) + ' million km', 760, SY0 + 148, font(700, 28), CY, { align: 'center' });
  text('LIGHT FROM THE SUN', 1140, SY0 + 46, font(500, 20, MONO), DIM, { align: 'center' }); text(lightStr(au), 1140, SY0 + 98, font(800, 40), GOLD, { align: 'center' });
  text('AT VOYAGER 1’S SPEED', 1140, SY0 + 128, font(500, 18, MONO), DIM, { align: 'center' }); text(voyStr(au), 1140, SY0 + 162, font(800, 30), GR, { align: 'center' });
  const GX0 = CX0 + 40, GX1 = CX1 - 40, GY = SY1 - 26; c.strokeStyle = 'rgba(143,180,204,0.5)'; c.lineWidth = 4; c.beginPath(); c.moveTo(GX0, GY); c.lineTo(GX1, GY); c.stroke();
  MARKS.forEach(([m, n]) => { const x = GX0 + (GX1 - GX0) * gpos(m), on = au >= m * 0.99; c.strokeStyle = on ? GOLD : DIM; c.lineWidth = 3; c.beginPath(); c.moveTo(x, GY - 9); c.lineTo(x, GY + 9); c.stroke(); text(n, x, GY - 14, font(600, 17), on ? GOLD : DIM, { align: 'center' }); });
  const sxp = GX0 + (GX1 - GX0) * gpos(au); c.fillStyle = '#fff'; c.shadowColor = '#59c8ff'; c.shadowBlur = 14; c.beginPath(); c.arc(sxp, GY, 8, 0, 7); c.fill(); c.shadowBlur = 0;
  text(LEG == 2 ? 'linear scale · 1 AU = Earth’s distance' : 'scale from 3 AU to 33 AU', 760, SY1 - 8, font(500, 16, MONO), DIM, { align: 'center' });
  // left: orbit map (top view)
  const LX0 = 60, LX1 = 500, mx = 190, my = (SY0 + SY1) / 2 + 10;
  rr(LX0, SY0, LX1 - LX0, SY1 - SY0, 20, 'rgba(3,10,24,0.96)', EDGE, 3); text('ORBIT MAP · TOP VIEW', LX0 + 20, SY0 + 32, font(500, 18, MONO), DIM, { ls: 1 });
  const rad = q => LEG == 2 ? 88 * q / 3.4 : 90 * Math.sqrt(q / 32);
  c.fillStyle = '#ffcc55'; c.beginPath(); c.arc(mx, my, 6, 0, 7); c.fill();
  const idx = LEG == 2 ? [0, 1, 2, 3] : [4, 5, 6, 7], cols = ['#b0b0b0', '#f0c880', '#6fb4ff', '#e08a60', '#e0b080', '#e8d29a', '#9fe6ee', '#6f9bff'];
  idx.forEach((i, k) => { const r = rad(AU[i]); c.strokeStyle = cols[i]; c.globalAlpha = a * 0.55; c.lineWidth = 1.5; c.beginPath(); c.arc(mx, my, r, 0, 7); c.stroke(); c.globalAlpha = a; c.fillStyle = cols[i]; c.beginPath(); c.arc(mx + r, my, 4, 0, 7); c.fill(); text(NAMES[i].toUpperCase() + '  ' + AU[i].toFixed(AU[i] < 10 ? 2 : 1) + ' AU', 300, SY0 + 72 + k * 30, font(600, 17), cols[i]); });
  if (LEG == 2) { c.strokeStyle = '#c8b090'; c.globalAlpha = a * 0.5; c.setLineDash([3, 5]); c.beginPath(); c.arc(mx, my, rad(2.7), 0, 7); c.stroke(); c.setLineDash([]); c.globalAlpha = a; text('BELT  2.2–3.2 AU', 300, SY0 + 72 + 4 * 30, font(600, 17), '#c8b090'); }
  const rs = rad(au); c.fillStyle = '#fff'; c.shadowColor = '#59c8ff'; c.shadowBlur = 12; c.beginPath(); c.arc(mx + rs, my, 6, 0, 7); c.fill(); c.shadowBlur = 0;
  // right: ship readout
  const RX0 = 1420, RX1 = 1860; rr(RX0, SY0, RX1 - RX0, SY1 - SY0, 20, 'rgba(3,10,24,0.96)', EDGE, 3);
  text('SHIP · IMAGINED', RX0 + 20, SY0 + 32, font(500, 18, MONO), DIM, { ls: 1 });
  const rows = LEG == 2 ? [['EARTH–SUN', '1 AU = 149.6 M km'], ['LIGHT', '8 min 20 s'], ['VOYAGER 1', '≈ 100 days / AU'], ['SIZES', 'planets enlarged']] : [['VOYAGER 1', '≈ 3.6 AU / year'], ['LIGHT', '8.3 min per AU'], ['NEPTUNE', '4.2 light-hours'], ['SIZES', 'planets enlarged']];
  rows.forEach(([k, v], i) => { text(k, RX0 + 20, SY0 + 80 + i * 36, font(500, 17, MONO), DIM); text(v, RX1 - 20, SY0 + 82 + i * 36, font(800, 22), i == 3 ? OR : TX, { align: 'right' }); });
  for (let i = 0; i < 6; i++) { c.fillStyle = (Math.sin(t * 3 + i * 1.7) > 0.2) ? GR : '#16301f'; c.beginPath(); c.arc(870 + i * 24, 1072, 5, 0, 7); c.fill(); }
  c.restore();
}
function flash(t) { let k = 0; if (LEG == 2) { const u = Math.abs(t - (VO.s3 + 0.3)); if (u < 0.3) k = 0.25 * (1 - u / 0.3); } const f = Math.abs(t - CUT0); if (f < 0.35) k = 1 - f / 0.35; if (k > 0) { c.save(); c.globalAlpha = k; c.fillStyle = f < 0.35 ? '#000' : '#ffffff'; c.fillRect(0, 0, PX, PY); c.restore(); } }
function heart(x, y, s) { c.beginPath(); c.moveTo(x, y + s * 0.9); c.bezierCurveTo(x - s * 1.6, y - s * 0.2, x - s * 0.8, y - s * 1.3, x, y - s * 0.4); c.bezierCurveTo(x + s * 0.8, y - s * 1.3, x + s * 1.6, y - s * 0.2, x, y + s * 0.9); c.closePath(); }
function bell(x, y, s, rot) { c.save(); c.translate(x, y - s); c.rotate(rot); c.translate(0, s); c.beginPath(); c.moveTo(-s, s * 0.7); c.bezierCurveTo(-s, s * 0.7, -s * 0.8, 0, -s * 0.8, -s * 0.4); c.bezierCurveTo(-s * 0.8, -s * 1.1, s * 0.8, -s * 1.1, s * 0.8, -s * 0.4); c.bezierCurveTo(s * 0.8, 0, s, s * 0.7, s, s * 0.7); c.closePath(); c.fill(); c.beginPath(); c.arc(0, s * 0.95, s * 0.25, 0, Math.PI * 2); c.fill(); c.restore(); }
function ctaBtn(p, cx, cy, w, fill, label, icon) { popIn(p, cx, cy, () => { rr(cx - w / 2, cy - 54, w, 108, 54, fill); c.fillStyle = '#ffffff'; icon(cx - w / 2 + 62, cy); text(label, cx + 30, cy + 20, font(800, 56, SANS), '#ffffff', { align: 'center', ls: 3 }); }); }
function ctaCard(t) {
  const a = seg(t, VO.c1 - 0.3, VO.c1 + 0.3); if (a <= 0) return; c.save(); c.globalAlpha = a; c.fillStyle = '#02030a'; c.fillRect(0, 0, PX, PY); const u = t - VO.c1, R = 130 * (1 + 0.03 * Math.sin(u * 5));
  c.save(); c.shadowColor = '#59c8ff'; c.shadowBlur = 40; c.beginPath(); c.arc(960, 250, R, 0, Math.PI * 2); c.clip(); c.drawImage(LOGO, 960 - R, 250 - R, 2 * R, 2 * R); c.restore(); c.beginPath(); c.arc(960, 250, R + 8, 0, Math.PI * 2); c.lineWidth = 4; c.strokeStyle = CY; c.stroke();
  text('ZAPZAPPER', 960, 500, font(800, 86, SANS), TX, { align: 'center', ls: 5 });
  const tL = W('c1', 0) - 0.05, tS = W('c1', 1) - 0.05, tB = W('c1', 3) - 0.05, pulse = k => 1 + 0.035 * Math.sin((t - k) * 7);
  ctaBtn(seg(t, tL, tL + 0.35), 440, 680, 440, '#e0245e', 'LIKE', (x, y) => { const s = 24 * pulse(tL); heart(x, y, s); c.fill(); });
  ctaBtn(seg(t, tS, tS + 0.35), 940, 680, 460, '#1f7aff', 'SHARE', (x, y) => { c.lineWidth = 9; c.strokeStyle = '#ffffff'; c.lineCap = 'round'; c.lineJoin = 'round'; const k = 6 * Math.sin((t - tS) * 8); c.beginPath(); c.moveTo(x - 22 + k, y); c.lineTo(x + 22 + k, y); c.moveTo(x + 4 + k, y - 18); c.lineTo(x + 24 + k, y); c.lineTo(x + 4 + k, y + 18); c.stroke(); });
  ctaBtn(seg(t, tB, tB + 0.35), 1480, 680, 620, '#e02020', 'SUBSCRIBE', (x, y) => bell(x, y, 22, Math.sin((t - tB) * 12) * 0.35 * Math.exp(-(t - tB) * 0.6)));
  text('FOR THE NEXT LEG', 960, 860, font(600, 32, SANS), DIM, { align: 'center', ls: 4 });
  c.restore();
}
const glC = document.getElementById('gl');
function frameAt(T) {
  drawPaper(); c.clearRect(0, 0, PX, PY); const on3 = !(LEG == 3 && T >= VO.c1 - 0.2); glC.style.opacity = on3 ? 1 : 0;
  if (on3) { setScene(T); camAt(T); renderer.render(scene, mainCam);
    c.save(); c.globalCompositeOperation = 'lighter'; c.filter = 'blur(18px)'; c.globalAlpha = 0.34; c.drawImage(glC, 0, 0); c.filter = 'blur(5px)'; c.globalAlpha = 0.16; c.drawImage(glC, 0, 0); c.restore();
    topBar(T); title(T); cards(T); cockpit(T); flash(T); }
  if (LEG == 3) ctaCard(T); if (T < VO.c1 - 0.1 || LEG == 2) captions(T);
}
function buildEV() {
  const ev = [{ t: 0.3, type: 'hum', d: 8, pan: 0 }];
  const pass = LEG == 2 ? [VO.s3 + 4.6, VO.s4 + 2.1, VO.s5 + 1.3, VO.s6 + 1.9] : [VO.s2 + 4.2, VO.s3 + 4.9, VO.s4 + 4.2, VO.s5 + 4.7];
  pass.forEach((p, i) => { ev.push({ t: p - 1.0, type: 'train', d: 2.6, pan: -0.5, pan1: 0.5 }); ev.push({ t: p, type: 'ringpass', pan: 0 }); });
  if (LEG == 2) { ev.push({ t: BE('s2') - 3, type: 'rumble', d: 7, pan: 0 }); ev.push({ t: VO.s3 + 0.3, type: 'boom', pan: 0 }); ev.push({ t: VO.s7 + 0.6, type: 'sizzle', d: 12, pan: 0.3 }); ev.push({ t: VO.s8 + 1, type: 'rumble', d: 7, pan: 0 }); }
  else { ev.push({ t: VO.s5b, type: 'telemetry', d: 8, pan: 0 }); ev.push({ t: VO.s7, type: 'whoosh', d: 3, pan: 0 }); ev.push({ t: CUT0 - 0.2, type: 'whoosh', d: 1.2, pan: 0 }); }
  for (const id of Object.keys(VO)) if (id != 'c1') ev.push({ t: VO[id], type: 'tick', pan: 0.2 });
  return ev.filter(e => e.t >= FROM && e.t < TO).sort((a, b) => a.t - b.t).map(e => ({ ...e, t: +(e.t - FROM).toFixed(4) }));
}
window.DUR = +(TO - FROM).toFixed(4); window.TEXTS = () => []; window.render = (t) => frameAt(FROM + t);
await Promise.all([[800, 20, 'Plex Sans'], [600, 20, 'Plex Sans'], [700, 20, 'Plex Sans'], [500, 20, 'Plex Sans'], [500, 20, 'Plex Mono']].map(([w, s, f]) => document.fonts.load(`${w} ${s}px "${f}"`, 'ABC abc 0123 ≈ °C ₂ ✓ → ⅔ · ⅓ ½ ×')));
await document.fonts.ready; window.EV = buildEV(); window.render(0); window.READY = true;
