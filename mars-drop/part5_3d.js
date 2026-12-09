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
