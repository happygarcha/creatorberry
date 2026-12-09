// ---------- helpers ----------
const box = (w, h, d, x, y, z) => new THREE.BoxGeometry(w, h, d).translate(x, y + h / 2, z);
function clean(g) { g = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k); if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2)); return g; }
function add(group, geos, m) { if (!geos.length) return null; const mesh = new THREE.Mesh(mergeGeometries(geos.map(clean)), m); mesh.frustumCulled = false; group.add(mesh); return mesh; }
const rng = mulberry(5);
const hh = (a, b) => { const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return x - Math.floor(x); };
const smoothstep = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
// ---------- the column (schematic): cloud layers 0..-250 | dense gas -650 | liquid hydrogen -1050 | metallic hydrogen -1450 | fuzzy core ----------
const SURF = -99999, BOUND = [0, -250, -650, -1050, -1450];
const STOPS = [[0, [1.0, 0.9, 0.6]], [-249, [0.97, 0.82, 0.5]], [-251, [0.95, 0.72, 0.42]], [-649, [0.9, 0.62, 0.36]], [-651, [0.6, 0.8, 1.0]], [-1049, [0.5, 0.7, 1.0]], [-1051, [0.85, 0.62, 1.0]], [-1449, [0.8, 0.55, 0.95]], [-1451, [1.0, 0.85, 0.95]], [-3400, [1.0, 0.95, 0.98]]];
function colorAt(y) { if (y >= STOPS[0][0]) return STOPS[0][1]; for (let i = 0; i < STOPS.length - 1; i++) { const [y0, c0] = STOPS[i], [y1, c1] = STOPS[i + 1]; if (y <= y0 && y >= y1) { const u = (y0 - y) / (y0 - y1); return c0.map((v, k) => v + (c1[k] - v) * u); } } return STOPS[STOPS.length - 1][1]; }
function layerCloud(LAY, NT) { const P = [], C = [], S = [], A = []; for (const [y0, y1, fr, sz, al] of LAY) for (let i = 0, n = Math.round(NT * fr); i < n; i++) { const y = y0 + (y1 - y0) * rng(), x = (rng() - 0.5) * 540, z = (rng() - 0.5) * 520, col = colorAt(y); P.push(x, y, z); C.push(...col); S.push(sz[0] + rng() * (sz[1] - sz[0])); A.push(al[0] + rng() * (al[1] - al[0])); } return makePoints(P, C, S, A, 1, 0); }
const cloudA = layerCloud([[130, 0, 0.04, [14, 34], [0.03, 0.06]], [0, -250, 0.40, [12, 30], [0.06, 0.14]], [-250, -650, 0.30, [10, 26], [0.05, 0.11]], [-650, -1050, 0.26, [8, 22], [0.05, 0.11]]], 26000);
const cloudI = layerCloud([[-1050, -1450, 0.34, [8, 22], [0.07, 0.14]], [-1450, -3400, 0.66, [12, 36], [0.04, 0.09]]], 22000);
{ const P = [], C = [], S = [], A = []; for (let i = 0; i < 6000; i++) { const u = rng() * 2 - 1, th = rng() * Math.PI * 2, r = 40000, s = Math.sqrt(1 - u * u); P.push(r * s * Math.cos(th), Math.abs(u) * r * 0.9 + 600, r * s * Math.sin(th)); const b = 0.5 + rng() * 0.5; C.push(b, b, b * 1.05); S.push(22 + rng() * 40); A.push(0.9); }
  var stars = makePoints(P, C, S, A, 0, 1); }
function dots(n, col, sz, al) { const C = []; for (let i = 0; i < n; i++) C.push(...col); const m = makePoints(new Array(n * 3).fill(0), C, new Array(n).fill(sz), new Array(n).fill(al), 0, 0); m.renderOrder = 16; const g = m.geometry.attributes; return { m, P: g.position.array, A: g.aAlpha.array, S: g.aSize.array, g }; }
const crackG = new THREE.Group(); root.add(crackG); const cracks = { material: { opacity: 0 } };
const horizon = new THREE.Mesh(new THREE.SphereGeometry(1, 4, 4), new THREE.MeshBasicMaterial()); const groundMat = { uniforms: { uA: { value: 0 }, uPulse: { value: 0 } } }; const volcG = new THREE.Group();
const LMAT = fres([1.0, 0.9, 0.7], [0.08, 0.07, 0.05], 1.6, 1.6); LMAT.depthTest = false; LMAT.transparent = true;
// ring disc around the opening-shot globe
// Titan, Enceladus, Cassini
const titan = new THREE.Mesh(new THREE.SphereGeometry(30, 32, 20), fres([1.0, 0.7, 0.3], [0.30, 0.18, 0.06], 2.2, 1.8)); titan.material.depthTest = false; titan.material.transparent = true; titan.renderOrder = 18; titan.frustumCulled = false; root.add(titan);
const encel = new THREE.Mesh(new THREE.SphereGeometry(13, 28, 18), fres([0.9, 0.97, 1.0], [0.40, 0.45, 0.5], 2.0, 1.5)); encel.material.depthTest = false; encel.material.transparent = true; encel.renderOrder = 18; encel.frustumCulled = false; root.add(encel);
const cassG = new THREE.Group(); root.add(cassG);
add(cassG, [new THREE.CylinderGeometry(3.2, 3.2, 12, 10).translate(0, 6, 0), new THREE.ConeGeometry(8, 4, 16).translate(0, 14, 0), box(1, 1, 18, 0, 6, 0).rotateY(0), new THREE.CylinderGeometry(0.4, 0.4, 16, 6).rotateZ(Math.PI / 2).translate(0, 8, 0)], LMAT).renderOrder = 19;
const cassFlare = makePoints([0, 0, 0], [1.0, 0.8, 0.5], [160], [0.0], 0, 1); root.remove(cassFlare); cassG.add(cassFlare); cassFlare.renderOrder = 22;
// the ring plane crossing: a thin sheet of ice chunks around the falling figure
const RY = 420;
const WN = 200, WND = dots(WN, [1.0, 0.92, 0.7], 3.0, 0.8), DN = 90, DRP = dots(DN, [0.9, 0.97, 1.0], 3.5, 0.9), UN = 160, DUST = dots(UN, [1.0, 0.8, 0.5], 6, 0.6), GN = 140, GH = dots(GN, [1.0, 0.8, 0.95], 9, 0.5), AN = 5, AUR = dots(AN, [0.3, 1.0, 0.6], 7, 0.6), issG = new THREE.Group(); const RN = 700, RNG = dots(RN, [1.0, 0.95, 0.85], 6.0, 0.8);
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
// Saturn (opening shot) + rings
const globe = new THREE.Mesh(new THREE.SphereGeometry(430, 128, 80), VENM.clone()); globe.position.set(0, 1150, -420); globe.frustumCulled = false; root.add(globe);
const gGlow = new THREE.Mesh(new THREE.SphereGeometry(470, 64, 40), fres([1.0, 0.85, 0.5], [0, 0, 0], 3.2, 1.0, 0.5, true, true)); gGlow.position.copy(globe.position); gGlow.frustumCulled = false; gGlow.material.side = THREE.BackSide; root.add(gGlow);
const ringD = new THREE.Mesh(new THREE.RingGeometry(430 * 1.25, 430 * 2.25, 160, 1), RINGM); ringD.position.copy(globe.position); ringD.rotation.x = -Math.PI / 2 + 0.47; ringD.rotation.z = 0.25; ringD.frustumCulled = false; ringD.renderOrder = 2; root.add(ringD);
// ---------- the closing cutaway: shells + an UNCERTAIN core ----------
const cutG = new THREE.Group(); cutG.position.set(0, -9000, 0); root.add(cutG); const CUTR = 800;
const SHELL = [[1.0, [0.93, 0.78, 0.48]], [0.88, [0.5, 0.72, 1.0]], [0.72, [0.85, 0.6, 1.0]], [0.6, [1.0, 0.8, 0.95]], [0.25, [1.0, 0.97, 1.0]]];
SHELL.forEach(([f, col]) => { const R = CUTR * f, m = new THREE.Mesh(new THREE.SphereGeometry(R, 64, 40, Math.PI, Math.PI), new THREE.MeshBasicMaterial({ color: new THREE.Color(col[0] * 0.5, col[1] * 0.5, col[2] * 0.5), side: THREE.BackSide })); m.frustumCulled = false; cutG.add(m);
  const pts = []; for (let k = 0; k <= 128; k++) pts.push(V3(Math.cos(k / 128 * 6.2832) * R, Math.sin(k / 128 * 6.2832) * R, 0.5)); const l = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: new THREE.Color(...col), transparent: true, blending: THREE.AdditiveBlending, opacity: f === 0.6 ? 0.0 : 0.9 })); l.frustumCulled = false; cutG.add(l); });
const dashL = [0.6].map(f => { const R = CUTR * f, pts = []; for (let k = 0; k <= 128; k++) pts.push(V3(Math.cos(k / 128 * 6.2832) * R, Math.sin(k / 128 * 6.2832) * R, 1)); const g = new THREE.BufferGeometry().setFromPoints(pts); const l = new THREE.Line(g, new THREE.LineDashedMaterial({ color: 0xffffff, dashSize: 16, gapSize: 12, transparent: true, opacity: 0.9, depthTest: false })); l.computeLineDistances(); l.frustumCulled = false; l.renderOrder = 30; cutG.add(l); return l; });
const cutGlow = new THREE.Mesh(new THREE.SphereGeometry(CUTR * 1.04, 64, 40), fres([1.0, 0.85, 0.5], [0, 0, 0], 3.0, 1.0, 0.7, true, true)); cutGlow.material.side = THREE.BackSide; cutG.add(cutGlow);
cutG.visible = false;
// ---------- state over the story ----------
const T_RING = W('s2', 19), T_TIT = W('s3', 9), T_ENC = W('s3', 20), T_DRG = W('s3b', 19), T_LQ = W('s7', 15), T_MET = W('s7', 24), T_CASS = W('s9', 7), T_BURN = W('s9', 36), T_FZ = W('s10', 9);
const FALL = track([[0, [1150]], [VO.s1 + 6, [1100]], [T_RING - 2, [470]], [T_RING + 1.5, [370]], [VO.s4, [150]], [VO.s5 - 0.4, [30]], [VO.s5, [-5]], [BE('s5'), [-200]], [VO.s6, [-215]], [BE('s6'), [-330]], [VO.s7, [-345]], [T_LQ, [-650]], [T_MET, [-1050]], [BE('s7'), [-1100]], [BE('s8'), [-1160]], [T_BURN, [-1330]], [BE('s9'), [-1440]], [VO.s10, [-1460]], [BE('s10'), [-3000]], [FILM, [-3000]]]);
const figY = t => FALL(t)[0];
const CROSS = BOUND.map(b => { for (let t = 0; t < FILM; t += 0.05) if (FALL(t)[0] <= b) return t; return 1e9; });
const CUT0 = VO.s12 + 0.35, CUTMODE = t => t >= CUT0;
const FOGC = [0.2, 0.15, 0.1];
function setScene(t) {
  const y = figY(t), cm = CUTMODE(t); const fall = !cm;
  for (const o of [cloudA, cloudI, stars, globe, gGlow, ringD, titan, encel, cassG, fieldG, hexL, ...rings, man, shield, WND.m, DUST.m, GH.m, RNG.m, DRP.m].filter(Boolean)) o.visible = fall;
  AUR.m.visible = false; crackG.visible = false; horizon.visible = false; volcG.visible = false;
  cutG.visible = cm; if (!fall) { dashL.forEach(l => l.material.opacity = 0.5 + 0.5 * Math.sin(t * 4)); return; }
  cloudA.material.uniforms.uT.value = t; cloudI.material.uniforms.uT.value = t; globe.material.uniforms.uT.value = t;
  const inInt = y < -1060; cloudA.visible = t >= VO.s1 + 6 && !inInt; cloudA.material.uniforms.uK.value = seg(t, VO.s1 + 6, VO.s2) * (1 - seg(y, -1000, -1100));
  cloudI.visible = y < -950; cloudI.material.uniforms.uK.value = seg(y, -950, -1100);
  globe.visible = gGlow.visible = ringD.visible = t < VO.s5 + 3;
  stars.material.uniforms.uK.value = 1 - seg(t, VO.s5 + 2, VO.s5 + 6); stars.visible = stars.material.uniforms.uK.value > 0.01;
  man.position.set(0, y, -12); man.rotation.z = Math.sin(t * 0.8) * 0.45; man.rotation.y = t * 0.6; man.visible = t >= VO.s1 + 0.8;
  const hot = y <= -1050; for (const m of manMeshes) m.material = hot ? FIGH : FIG;
  shield.position.set(0, y + 2, -12); const sh = seg(t, VO.s8 + 0.4, VO.s8 + 1.4); shield.visible = sh > 0; shield.material.uniforms.uA.value = 0.9 * sh * (0.85 + 0.15 * Math.sin(t * 5));
  // ring plane crossing: thin sheet of ice chunks
  const rk = seg(t, T_RING - 3, T_RING - 1.5) * (1 - seg(t, T_RING + 2.5, T_RING + 4)); RNG.m.visible = rk > 0.01;
  if (RNG.m.visible) { for (let i = 0; i < RN; i++) { const a = hh(i, 3) * 6.2832 + t * 0.12 * (1.4 - hh(i, 4)), r = 30 + hh(i, 5) * 470; RNG.P[i * 3] = Math.cos(a) * r; RNG.P[i * 3 + 1] = RY + (hh(i, 6) - 0.5) * 3; RNG.P[i * 3 + 2] = -12 + Math.sin(a) * r * 0.8; RNG.A[i] = 0.8 * rk * (0.4 + hh(i, 7)); RNG.S[i] = 3 + hh(i, 8) * 9; } RNG.g.position.needsUpdate = RNG.g.aAlpha.needsUpdate = RNG.g.aSize.needsUpdate = true; }
  // Titan then Enceladus (+ geyser jets) glide past
  const tu = clamp((t - (T_TIT - 1.5)) / 7), eu = clamp((t - (T_ENC - 1.5)) / 7);
  titan.visible = t > T_TIT - 1.5 && t < T_TIT + 5.5 && y < 500; titan.position.set(170 - 340 * tu, y + 20, -50); titan.rotation.y = t * 0.2;
  encel.visible = t > T_ENC - 1.5 && t < T_ENC + 5.5 && y < 500; encel.position.set(-150 + 300 * eu, y + 15, -35); encel.rotation.y = t * 0.3;
  DRP.m.visible = encel.visible; if (DRP.m.visible) { for (let i = 0; i < DN; i++) { const ph = ((t * 1.3 + hh(i, 21) * 3) % 1), sp = (hh(i, 22) - 0.5) * 34 * ph; DRP.P[i * 3] = encel.position.x + sp; DRP.P[i * 3 + 1] = encel.position.y - 13 - 70 * ph; DRP.P[i * 3 + 2] = encel.position.z + (hh(i, 23) - 0.5) * 16 * ph; DRP.A[i] = 0.9 * (1 - ph); } DRP.g.position.needsUpdate = DRP.g.aAlpha.needsUpdate = true; }
  // wind streaks in the cloud layers
  WND.m.visible = t >= VO.s5 && y < 20 && y > -700; if (WND.m.visible) { const k = seg(t, VO.s5, VO.s5 + 3); for (let i = 0; i < WN; i++) { WND.P[i * 3] = ((i * 53.3 + t * 1500) % 760) - 380; WND.P[i * 3 + 1] = y + (hh(i, 2) - 0.5) * 260; WND.P[i * 3 + 2] = -12 + (hh(i, 3) - 0.5) * 180; WND.A[i] = 0.55 * k * (0.4 + hh(i, 4)); } WND.g.position.needsUpdate = WND.g.aAlpha.needsUpdate = true; }
  // north-pole hexagon: glowing hexagon + swirling points along its edges
  const hk = seg(t, VO.s6 + 0.5, VO.s6 + 2.5) * (1 - seg(t, BE('s6') - 0.6, BE('s6') + 0.4)); hexL.visible = hk > 0.01; hexL.position.set(0, y - 10, -12); hexL.rotation.y = t * 0.3; hexL.material.opacity = 0.9 * hk;
  DUST.m.visible = hk > 0.01; if (DUST.m.visible) { for (let i = 0; i < UN; i++) { const u = ((i / UN) + t * 0.05) % 1, side = Math.floor(u * 6), f = u * 6 - side, a0 = side / 6 * 6.2832 + t * 0.3, a1 = (side + 1) / 6 * 6.2832 + t * 0.3, R = 170; DUST.P[i * 3] = R * (Math.cos(a0) * (1 - f) + Math.cos(a1) * f); DUST.P[i * 3 + 1] = y - 10 + 6 * Math.sin(t * 3 + i); DUST.P[i * 3 + 2] = -12 + R * (Math.sin(a0) * (1 - f) + Math.sin(a1) * f); DUST.A[i] = 0.7 * hk; } DUST.g.position.needsUpdate = DUST.g.aAlpha.needsUpdate = true; }
  // Cassini
  const cu = clamp((t - T_CASS) / (T_BURN - T_CASS + 1)); cassG.visible = t > T_CASS - 0.5 && t < T_BURN + 1.6; const fl = seg(t, T_BURN - 1.5, T_BURN) * (1 - seg(t, T_BURN + 0.2, T_BURN + 1.6)); cassG.position.set(60 - 20 * cu, y + 120 - 90 * cu + (t > T_BURN ? -30 * (t - T_BURN) : 0), -30); cassG.rotation.set(0.5, t * 0.3, 0.3); cassFlare.material.uniforms.uK.value = 1; cassFlare.geometry.attributes.aAlpha.array[0] = 0.9 * fl; cassFlare.geometry.attributes.aAlpha.needsUpdate = true;
  // fuzzy core: slushy motes
  const inCore = y < -1460; GH.m.visible = inCore; if (inCore) for (let i = 0; i < GN; i++) { const a = hh(i, 6) * 6.2832 + t * 0.2, rr = 20 + hh(i, 8) * 190; GH.P[i * 3] = Math.cos(a) * rr; GH.P[i * 3 + 1] = y + (hh(i, 9) - 0.5) * 520; GH.P[i * 3 + 2] = -12 + Math.sin(a) * rr * 0.7; GH.A[i] = 0.25 + 0.25 * Math.sin(t * 1.5 + i); } GH.g.position.needsUpdate = GH.g.aAlpha.needsUpdate = true;
  fieldG.visible = false;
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
