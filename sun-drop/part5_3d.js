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
