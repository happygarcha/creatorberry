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
