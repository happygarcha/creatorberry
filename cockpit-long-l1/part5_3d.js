// ---------- helpers ----------
const box = (w, h, d, x, y, z) => new THREE.BoxGeometry(w, h, d).translate(x, y + h / 2, z);
function clean(g) { g = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k); if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2)); return g; }
function add(group, geos, m) { const mesh = new THREE.Mesh(mergeGeometries(geos.map(clean)), m); mesh.frustumCulled = false; group.add(mesh); return mesh; }
const rng = mulberry(7);
const hh = (a, b) => { const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return x - Math.floor(x); };
const KU = 1000 / 6371;                    // 1 km in scene units (Earth radius = 1000)
const RE = 1000, MD = 384400 * KU, MR = 1737.4 * KU;
// ---------- the world: Earth, atmosphere glow, the Moon, stars ----------
const earth = new THREE.Mesh(new THREE.SphereGeometry(RE, 160, 100), EARM); earth.frustumCulled = false; earth.rotation.set(-1.05, 0.6, 0.25); root.add(earth);
const atmo = new THREE.Mesh(new THREE.SphereGeometry(RE * 1.035, 96, 60), fres([0.3, 0.6, 1.0], [0, 0, 0], 3.0, 1.3, 0.8, true, true)); atmo.material.side = THREE.BackSide; atmo.frustumCulled = false; root.add(atmo);
const moon = new THREE.Mesh(new THREE.SphereGeometry(MR, 96, 64), MOONM); moon.position.set(0, MD, 0); moon.rotation.set(1.0, 0.4, 0.3); moon.frustumCulled = false; root.add(moon);
{ const P = [], C = [], S = [], A = []; for (let i = 0; i < 5000; i++) { const u = rng() * 2 - 1, th = rng() * Math.PI * 2, r = 250000, s = Math.sqrt(1 - u * u); P.push(r * s * Math.cos(th), u * r, r * s * Math.sin(th)); const b = 0.4 + rng() * 0.6; C.push(b, b, b * 1.1); S.push(60 + rng() * 120); A.push(0.9); }
  var stars = makePoints(P, C, S, A, 0, 1); }
// ---------- orbiting things: LEO satellites (Starlink blue + others), debris, GPS, geostationary ----------
function orbitSet(n, rMin, rMax, col, sz, al, incMax, farFlag) {
  const P = [], C = [], S = [], A = [], O = []; for (let i = 0; i < n; i++) { const r = rMin + (rMax - rMin) * rng(), inc = (rng() - 0.5) * 2 * incMax, node = rng() * 6.2832, ph = rng() * 6.2832, w = (0.35 + rng() * 0.4) * (1000 / r) ** 1.5; O.push([r, inc, node, ph, w]); P.push(0, 0, 0); const k = 0.6 + 0.4 * rng(); C.push(col[0] * k, col[1] * k, col[2] * k); S.push(sz[0] + rng() * (sz[1] - sz[0])); A.push(al); }
  const m = makePoints(P, C, S, A, 0, 1); m.renderOrder = 16; return { m, O, n, P: m.geometry.attributes.position.array, g: m.geometry.attributes }; }
function orbitStep(set, t, k) { for (let i = 0; i < set.n; i++) { const [r, inc, node, ph, w] = set.O[i], a = ph + w * t * 0.25, x = r * Math.cos(a), z = r * Math.sin(a) * Math.cos(inc), y = r * Math.sin(a) * Math.sin(inc), cn = Math.cos(node), sn = Math.sin(node); set.P[i * 3] = x * cn - z * sn; set.P[i * 3 + 1] = y; set.P[i * 3 + 2] = x * sn + z * cn; } set.g.position.needsUpdate = true; set.m.material.uniforms.uK.value = k; set.m.visible = k > 0.01; }
const LEO = orbitSet(900, 1085, 1320, [0.7, 0.85, 1.0], [26, 50], 0.9, 1.25), LEOS = orbitSet(450, 1075, 1180, [0.45, 0.65, 1.0], [30, 55], 0.95, 0.95), DEB = orbitSet(2600, 1060, 1450, [1.0, 0.55, 0.35], [14, 26], 0.7, 1.5), GPS = orbitSet(31, 4170, 4170, [0.5, 1.0, 0.7], [180, 220], 0.95, 0.96), GEO = orbitSet(26, 6618, 6618, [1.0, 0.85, 0.4], [220, 260], 0.95, 0.05);
for (let i = 0; i < GEO.n; i++) GEO.O[i][4] = 0.02;
function ringLine(R, col, tilt) { const pts = []; for (let k = 0; k <= 160; k++) { const a = k / 160 * 6.2832; pts.push(V3(Math.cos(a) * R, 0, Math.sin(a) * R)); } const l = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: new THREE.Color(...col), transparent: true, blending: THREE.AdditiveBlending, depthTest: false, opacity: 0 })); l.rotation.z = tilt; l.frustumCulled = false; root.add(l); return l; }
const ringISS = ringLine(1066, [0.6, 0.9, 1.0], 0.9), ringGPS = ringLine(4170, [0.5, 1.0, 0.7], 0.96), ringGEO = ringLine(6618, [1.0, 0.85, 0.4], 0.0);
// ---------- the Space Station (enlarged for the camera) ----------
const ISSM = fres([0.8, 0.95, 1.0], [0.18, 0.22, 0.30], 1.6, 1.8); ISSM.depthTest = false; ISSM.transparent = true;
const issG = new THREE.Group(); root.add(issG);
add(issG, [box(7, 0.35, 0.35, -3.5, -0.17, 0), box(0.5, 0.9, 0.9, -0.25, -0.45, 0), box(0.5, 0.5, 2.2, -1.5, -0.25, 0), box(3.2, 0.04, 1.3, -6.2, 0.9, 0), box(3.2, 0.04, 1.3, -6.2, -1.0, 0), box(3.2, 0.04, 1.3, 2.9, 0.9, 0), box(3.2, 0.04, 1.3, 2.9, -1.0, 0), box(0.12, 0.12, 5, -0.06, -0.1, -2.5)], ISSM).renderOrder = 19; issG.scale.setScalar(1.2);
// ---------- ship (a point of light for the map) / sound of the engine lives in the mix ----------
// ---------- journey ----------
const T_LIFT = W('s1', 23), T_KAR = W('s2', 9), T_ESC = W('s2b', 10), T_ISS = W('s3', 9), T_LEO = W('s3b', 0), T_GPS = W('s4', 4), T_GEO = W('s4', 16), T_MON = W('s5', 13), T_LIGHT = W('s5', 41), T_VOY = W('s5b', 4), T_APO = W('s5b', 18), T_MEAN = W('s5', 14);
const LAND = Math.log10(370329);
const JOURNEY = track([[0, [-1.0]], [T_LIFT, [-1.0]], [T_KAR, [2.0]], [T_ESC, [2.2]], [T_ISS - 1, [2.58]], [T_ISS + 3, [2.62]], [T_LEO, [2.64]], [BE('s3b'), [3.3]], [T_GPS, [4.305]], [T_GEO, [4.554]], [VO.s5, [4.7]], [T_MON, [5.2]], [T_LIGHT, [5.5]], [BE('s5b'), [LAND]], [FILM, [LAND]]]);
const altKm = t => Math.pow(10, JOURNEY(t)[0]);
const alt_u = t => altKm(t) * KU;
const CUT0 = BE('s9') + 0.2;
function setScene(t) {
  const a = alt_u(t), r = RE + a;
  earth.material.uniforms.uT.value = t; stars.material.uniforms.uT.value = t;
  const gl = (t0, t1, f0 = 1, f1 = 1) => seg(t, t0, t0 + f0) * (1 - seg(t, t1 - f1, t1));
  orbitStep(LEO, t, 0.9 * gl(T_LEO - 6, T_GPS + 3, 1.5, 3)); orbitStep(LEOS, t, 0.95 * gl(T_LEO - 6, T_GPS + 3, 1.5, 3)); orbitStep(DEB, t, 0.8 * gl(T_LEO + 6, T_GPS + 2, 1.5, 3));
  orbitStep(GPS, t, gl(T_GPS - 1, T_GEO + 1, 1, 1.5)); orbitStep(GEO, t, gl(T_GEO - 1, VO.s5 + 6, 1, 3));
  ringISS.material.opacity = 0.7 * gl(T_ISS - 2, T_ISS + 12, 1, 3); ringGPS.material.opacity = 0.7 * gl(T_GPS - 1, T_GEO + 1, 1, 1.5); ringGEO.material.opacity = 0.7 * gl(T_GEO - 1, VO.s5 + 4, 1, 3);
  issG.visible = t > T_ISS - 0.5 && t < T_ISS + 6;
  root.updateMatrixWorld(true);
}
// ---------- camera: sits on the ship's axis above Earth, looking down at Earth, then turning to the Moon ----------
const mainCam = new THREE.PerspectiveCamera(36, PX / PY, 0.002, 400000); const tgtV = new THREE.Vector3();
const dipDeg = r => Math.acos(Math.min(1, RE / r)) * 180 / Math.PI;
function camPose(t) {
  const a = alt_u(t), r = RE + a, dip = dipDeg(r);
  let e = -dip - 3;                                              // Earth below, horizon high in the frame
  const turn = eio(seg(t, VO.s5 - 0.8, VO.s5 + 3.2)); e = e + (88 - e) * turn;      // swing up to the Moon
  const back = eio(seg(t, VO.s7 + 0.3, VO.s7 + 2.5)) * (1 - eio(seg(t, VO.s8 - 0.5, VO.s8 + 1.5))); e = e + (-88 - e) * back;    // look back at Earth (s7)
  const sh = 0.05 + 0.04 * clamp(1 - seg(t, VO.s5b, BE('s5b'))), shk = sh * Math.sin(t * 47) * 0.6 + sh * 0.5 * Math.sin(t * 29 + 1);
  return { a, r, e: e + shk, yaw: 0.35 * Math.sin(t * 0.3) + 6 * Math.sin(t * 0.07) * seg(t, T_LEO, T_LEO + 4) * (1 - seg(t, T_GPS, T_GPS + 3)) };
}
function camAt(t) {
  const { a, r, e, yaw } = camPose(t), er = e * Math.PI / 180, yr = yaw * Math.PI / 180;
  const dir = V3(Math.sin(yr) * Math.cos(er), Math.sin(er), -Math.cos(yr) * Math.cos(er)), up = V3(0, Math.cos(er), Math.sin(er) * 1.0);
  mainCam.position.set(0, r, 0); mainCam.up.copy(up); tgtV.copy(mainCam.position).add(dir); mainCam.lookAt(tgtV);
  mainCam.near = clamp(a * 0.08, 0.002, 60); mainCam.far = 400000; mainCam.setViewOffset(PX, PY, -330, 70, PX, PY); mainCam.updateProjectionMatrix(); mainCam.updateMatrixWorld();
  if (issG.visible) { const k = clamp((t - (T_ISS - 0.5)) / 6.5), f = V3(0, 0, 0), rr_ = V3(0, 0, 0), uu = V3(0, 0, 0); mainCam.matrixWorld.extractBasis(rr_, uu, f); issG.position.copy(mainCam.position).addScaledVector(f, -22).addScaledVector(rr_, -34 + 68 * k).addScaledVector(uu, -1 + 5 * Math.sin(k * 3.14)); issG.rotation.set(0.3, 0.7 + k, 0.2); }
}
const proj3 = (v) => { const p = v.clone().project(mainCam); return [(p.x + 1) / 2 * PX, (1 - p.y) / 2 * PY, p.z]; };
