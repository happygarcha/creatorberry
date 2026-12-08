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
