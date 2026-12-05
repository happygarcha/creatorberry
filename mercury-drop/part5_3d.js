// ---------- helpers ----------
const box = (w, h, d, x, y, z) => new THREE.BoxGeometry(w, h, d).translate(x, y + h / 2, z);
function clean(g) { g = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k); if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2)); return g; }
function add(group, geos, m) { if (!geos.length) return null; const mesh = new THREE.Mesh(mergeGeometries(geos.map(clean)), m); mesh.frustumCulled = false; group.add(mesh); return mesh; }
const rng = mulberry(5);
const hh = (a, b) => { const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return x - Math.floor(x); };
// ---------- the shaft (schematic depths): crust 0..-150 | mantle -150..-600 | liquid outer core -600..-2000 | solid inner core below ----------
const BOUND = [0, -150, -600, -2000];
const STOPS = [[0, [0.82, 0.76, 0.66]], [-149, [0.72, 0.66, 0.58]], [-151, [0.95, 0.42, 0.18]], [-599, [1.0, 0.5, 0.2]], [-601, [0.62, 0.8, 1.0]], [-1999, [0.75, 0.88, 1.0]], [-2001, [1.0, 0.92, 0.7]], [-3100, [1.0, 0.97, 0.88]]];
function colorAt(y) { if (y >= STOPS[0][0]) return STOPS[0][1]; for (let i = 0; i < STOPS.length - 1; i++) { const [y0, c0] = STOPS[i], [y1, c1] = STOPS[i + 1]; if (y <= y0 && y >= y1) { const u = (y0 - y) / (y0 - y1); return c0.map((v, k) => v + (c1[k] - v) * u); } } return STOPS[STOPS.length - 1][1]; }
{ const LAY = [[0, -150, 0.20, [3, 8], [0.22, 0.42]], [-150, -600, 0.22, [6, 18], [0.07, 0.14]], [-600, -2000, 0.38, [5, 16], [0.10, 0.22]], [-2000, -3100, 0.20, [9, 26], [0.07, 0.13]]];
  const NT = 34000, P = [], C = [], S = [], A = [];
  for (const [y0, y1, fr, sz, al] of LAY) for (let i = 0, n = Math.round(NT * fr); i < n; i++) { const y = y0 + (y1 - y0) * rng(), x = (rng() - 0.5) * 540, z = (rng() - 0.5) * 520, col = colorAt(y); P.push(x, y, z); C.push(...col); S.push(sz[0] + rng() * (sz[1] - sz[0])); A.push(al[0] + rng() * (al[1] - al[0])); }
  var cloud = makePoints(P, C, S, A, 1, 0); }
{ const P = [], C = [], S = [], A = []; for (let i = 0; i < 6000; i++) { const u = rng() * 2 - 1, th = rng() * Math.PI * 2, r = 40000, s = Math.sqrt(1 - u * u); P.push(r * s * Math.cos(th), Math.abs(u) * r * 0.9 + 200, r * s * Math.sin(th)); const b = 0.5 + rng() * 0.5; C.push(b, b, b * 1.05); S.push(22 + rng() * 40); A.push(0.9); }
  var stars = makePoints(P, C, S, A, 0, 1); }
// cracks in the crust
const crackG = new THREE.Group(); root.add(crackG);
{ const pos = []; for (let k = 0; k < 110; k++) { let x = (rng() - 0.5) * 520, y = -rng() * 140, z = -12 + (rng() - 0.5) * 320; for (let s = 0; s < 6; s++) { const nx = x + (rng() - 0.5) * 70, ny = y - 8 - rng() * 26, nz = z + (rng() - 0.5) * 40; pos.push(x, y, z, nx, Math.max(ny, -148), nz); x = nx; y = Math.max(ny, -148); z = nz; } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); var cracks = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: new THREE.Color(1.0, 0.92, 0.78), transparent: true, blending: THREE.AdditiveBlending, depthTest: false, opacity: 0.55 })); cracks.frustumCulled = false; crackG.add(cracks); }
// the ground (a giant cratered bowl) and a ground ring with a hole for the polar crater
const groundMat = MERC.clone(); groundMat.uniforms.uRot.value = 1;
const horizon = new THREE.Mesh(new THREE.SphereGeometry(60000, 128, 64), groundMat); horizon.position.set(0, -60000, 0); horizon.frustumCulled = false; root.add(horizon);
const ringMat = MERC.clone(); ringMat.uniforms.uRot.value = 1;
const gring = new THREE.Mesh(new THREE.RingGeometry(58, 30000, 96, 1).rotateX(-Math.PI / 2), ringMat); gring.position.set(0, 0, -95); gring.frustumCulled = false; gring.visible = false; root.add(gring);
// polar crater: dark bowl + water-ice glints
const CZ = -95;
const bowlG = new THREE.SphereGeometry(60, 56, 24, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2); bowlG.scale(1, 0.55, 1);
{ const pos = bowlG.attributes.position, col = []; for (let i = 0; i < pos.count; i++) { const k = Math.min(1, Math.hypot(pos.getX(i), pos.getZ(i)) / 60); col.push(0.02 + 0.2 * k * k, 0.02 + 0.19 * k * k, 0.03 + 0.2 * k * k); } bowlG.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); }
const bowl = new THREE.Mesh(bowlG, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide })); bowl.position.set(0, 0, CZ); bowl.frustumCulled = false; root.add(bowl);
const rimL = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(Array.from({ length: 97 }, (_, k) => V3(Math.cos(k / 96 * 6.2832) * 60, 0.4, CZ + Math.sin(k / 96 * 6.2832) * 60))), new THREE.LineBasicMaterial({ color: 0xcfd6e0, transparent: true, blending: THREE.AdditiveBlending, opacity: 0.55 })); rimL.frustumCulled = false; root.add(rimL);
const ICN = 300, ICE = dots(ICN, [0.65, 0.92, 1.0], 4, 0.9), iceGlow = makePoints([0, -22, CZ], [0.35, 0.7, 1.0], [150], [0.5], 0, 1); iceGlow.renderOrder = 13;
{ for (let i = 0; i < ICN; i++) { const a = hh(i, 1) * 6.2832, r = Math.sqrt(hh(i, 2)) * 34; ICE.P[i * 3] = Math.cos(a) * r; ICE.P[i * 3 + 1] = -22 + (r / 34) * 6 + hh(i, 3) * 2; ICE.P[i * 3 + 2] = CZ + Math.sin(a) * r; } ICE.g.position.needsUpdate = true; }
// the sun in the sky, shock rings and dust at touchdown
const SUNP = dots(1, [1.0, 0.93, 0.75], 520, 1.0);
const shockG = new THREE.Group(); root.add(shockG); for (let i = 0; i < 3; i++) { const pts = Array.from({ length: 97 }, (_, k) => V3(Math.cos(k / 96 * 6.2832), 0.6, Math.sin(k / 96 * 6.2832) * 0.75)); const l = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0xffe6b8, transparent: true, blending: THREE.AdditiveBlending, depthTest: false, opacity: 0 })); l.frustumCulled = false; shockG.add(l); }
const DN = 260, DUST = dots(DN, [0.85, 0.77, 0.64], 7, 0.5), STN = 160, STR = dots(STN, [0.8, 0.88, 1.0], 3.2, 0.8);
// layer boundaries: glowing rings that flash as the figure passes
const rings = BOUND.map((y, i) => { const col = colorAt(y - 6), g = new THREE.Group(); for (const R of [130, 280]) { const pts = []; for (let k = 0; k <= 96; k++) pts.push(V3(Math.cos(k / 96 * 6.2832) * R, 0, -12 + Math.sin(k / 96 * 6.2832) * R * 0.9)); const m = new THREE.LineBasicMaterial({ color: new THREE.Color(...col), transparent: true, blending: THREE.AdditiveBlending, depthTest: false, opacity: 0.5 }); const l = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(pts), m); l.frustumCulled = false; g.add(l); } g.position.y = y; root.add(g); return g; });
function dots(n, col, sz, al) { const C = []; for (let i = 0; i < n; i++) C.push(...col); const m = makePoints(new Array(n * 3).fill(0), C, new Array(n).fill(sz), new Array(n).fill(al), 0, 0); m.renderOrder = 16; const g = m.geometry.attributes; return { m, P: g.position.array, A: g.aAlpha.array, S: g.aSize.array, g }; }
// outer core: swirling metal rings + magnetic field arcs; inner core: a crystal lattice
const MBLU = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.55, 0.82, 1.0), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.9 });
const loops = []; for (let i = 0; i < 9; i++) loops.push(add(root, [new THREE.TorusGeometry(46 + (i % 3) * 20, 1.0, 6, 70).rotateX(Math.PI / 2).translate(0, -720 - i * 150, -16)], MBLU));
const fieldArcs = add(root, [0, 1, 2, 3].map(k => { const s = k < 2 ? -1 : 1, off = 0.4 + (k % 2) * 0.5; return new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V3(s * 30, -1980, -14), V3(s * (80 + 30 * off), -1700, -14), V3(s * (112 + 10 * off), -1350, -14), V3(s * (84 + 20 * off), -1000, -14)]), 24, 1.2, 5, false); }), MBLU);
const latt = new THREE.Group(); root.add(latt); latt.position.set(0, -2560, -14);
{ const mat = new THREE.LineBasicMaterial({ color: 0xfff0c0, transparent: true, blending: THREE.AdditiveBlending, depthTest: false, opacity: 0.9 }); for (const [R, d] of [[80, 1], [48, 0]]) { const l = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(R, d)), mat); l.frustumCulled = false; latt.add(l); } }
const latGlow = makePoints([0, -2560, -14], [1.0, 0.92, 0.65], [420], [0.45], 0, 1);
const PHN = 80, PH = dots(PHN, [0.85, 0.95, 1.0], 5, 0.85), SPN = 110, SPK = dots(SPN, [1.0, 0.95, 0.8], 12, 0.9);
// ---------- the falling figure (glowing mannequin) + imagined suit ----------
const FIG = fres([0.45, 0.9, 1.0], [0.05, 0.16, 0.26], 1.6, 2.6), FIGH = fres([1.0, 0.45, 0.15], [0.12, 0.03, 0.01], 1.4, 2.0);
for (const m of [FIG, FIGH]) { m.depthTest = false; m.transparent = true; }
const man = new THREE.Group(); root.add(man); const manMeshes = [];
manMeshes.push(add(man, [new THREE.SphereGeometry(2.4, 18, 12).translate(0, 9.2, 0), box(5.6, 7.6, 3.2, 0, 1.2, 0), box(1.7, 7.2, 1.9, -1.3, -7, 0), box(1.7, 7.2, 1.9, 1.3, -7, 0)], FIG));
manMeshes.push(add(man, [box(1.5, 6.6, 1.7, -3.9, 1.6, 0).rotateZ(0.3), box(1.5, 6.6, 1.7, 3.9, 1.6, 0).rotateZ(-0.3)], FIG)); for (const m of manMeshes) m.renderOrder = 20;
const shield = new THREE.Mesh(new THREE.SphereGeometry(23, 40, 28), fres([0.7, 0.9, 1.0], [0, 0, 0], 2.6, 1.0, 0.9, true, false)); shield.renderOrder = 21; shield.frustumCulled = false; root.add(shield);
// Mercury (opening shot): cratered globe, sunlit from the left
const merc = new THREE.Mesh(new THREE.SphereGeometry(430, 128, 80), MERC.clone()); merc.position.set(0, 1150, -420); merc.frustumCulled = false; root.add(merc);
const mGlow = new THREE.Mesh(new THREE.SphereGeometry(446, 64, 40), fres([1.0, 0.75, 0.45], [0, 0, 0], 4.0, 0.6, 0.4, true, true)); mGlow.position.copy(merc.position); mGlow.frustumCulled = false; mGlow.material.side = THREE.BackSide; root.add(mGlow);
const sunFar = makePoints([-1700, 1700, -900], [1.0, 0.93, 0.75], [700], [1.0], 0, 1); sunFar.renderOrder = 12;
// ---------- the closing cutaway: concentric shells drawn to (approximately) true proportions ----------
const cutG = new THREE.Group(); cutG.position.set(0, -9000, 0); root.add(cutG); const CUTR = 800;
const SHELL = [[1.0, [0.78, 0.72, 0.62]], [0.986, [0.95, 0.42, 0.18]], [0.82, [0.62, 0.8, 1.0]], [0.41, [1.0, 0.94, 0.75]]];
SHELL.forEach(([f, col]) => { const R = CUTR * f, m = new THREE.Mesh(new THREE.SphereGeometry(R, 64, 40, Math.PI, Math.PI), new THREE.MeshBasicMaterial({ color: new THREE.Color(col[0] * 0.55, col[1] * 0.55, col[2] * 0.55), side: THREE.BackSide })); m.frustumCulled = false; cutG.add(m);
  const pts = []; for (let k = 0; k <= 128; k++) pts.push(V3(Math.cos(k / 128 * 6.2832) * R, Math.sin(k / 128 * 6.2832) * R, 0.5)); const l = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: new THREE.Color(...col), transparent: true, blending: THREE.AdditiveBlending, opacity: 0.95 })); l.frustumCulled = false; cutG.add(l); });
const cutGlow = new THREE.Mesh(new THREE.SphereGeometry(CUTR * 1.04, 64, 40), fres([0.9, 0.85, 0.75], [0, 0, 0], 3.2, 1.0, 0.6, true, true)); cutGlow.material.side = THREE.BackSide; cutG.add(cutGlow);
cutG.visible = false;
// ---------- state over the story ----------
const smoothstep = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
let SUNK = 0, SUNPOS = null;
const T_NIGHT0 = W('m3', 14), T_NIGHT1 = W('m3', 25), LAND = 14;
const FALL = track([[0, [1150]], [VO.m2, [1100]], [VO.m3 - 5, [380]], [VO.m3 - 1.0, [60]], [VO.m3, [LAND]], [VO.m7 - 0.4, [LAND]], [VO.m7 + 4, [-45]], [VO.m7b, [-95]], [VO.m8 - 0.3, [-148]], [VO.m8, [-160]], [VO.m9 - 0.3, [-590]], [VO.m9, [-620]], [VO.m11 - 0.4, [-1990]], [VO.m11, [-2020]], [VO.m12, [-2950]], [FILM, [-2950]]]);
const figY = t => FALL(t)[0] + (t > VO.m3 && t < VO.m3 + 2.5 ? 7 * Math.exp(-(t - VO.m3) * 2.2) * Math.abs(Math.sin((t - VO.m3) * 4.2)) : 0);
const CROSS = BOUND.map(b => { for (let t = 0; t < FILM; t += 0.05) if (FALL(t)[0] <= b) return t; return 1e9; });
const CUT0 = VO.m12 + 0.35, CUTMODE = t => t >= CUT0;
// time of day (cycles): sun up at touchdown, sets for the "night side", then a fast time-lapse of two long days
const SUNU = t => { const e = x => x * x * (3 - 2 * x); if (t < T_NIGHT0) return 0.2; if (t < T_NIGHT1) return 0.2 + 0.55 * e(clamp((t - T_NIGHT0) / (T_NIGHT1 - T_NIGHT0))); if (t < VO.m4) return 0.75; if (t < VO.m4b - 0.3) return 0.75 + 1.0 * clamp((t - VO.m4) / (VO.m4b - 0.3 - VO.m4)); return 1.75; };
const GRND = t => t >= VO.m3 - 6 && t < VO.m7 + 1.0, CRATER = t => t >= VO.m5 - 0.2 && t < VO.m7 + 1.0;
function setScene(t) {
  const y = figY(t), cm = CUTMODE(t); const fall = !cm;
  for (const o of [cloud, stars, horizon, merc, mGlow, sunFar, ...rings, man, shield, STR.m, DUST.m, SUNP.m, PH.m, SPK.m, ICE.m, iceGlow, bowl, rimL, gring, crackG, shockG, loops, fieldArcs, latt, latGlow].flat().filter(Boolean)) o.visible = fall;
  cutG.visible = cm; if (!fall) { return; }
  cloud.material.uniforms.uT.value = t;
  const inShaft = t >= VO.m7 - 1.0; cloud.visible = inShaft; cloud.material.uniforms.uK.value = seg(t, VO.m7 - 1.0, VO.m7 + 0.5); crackG.visible = inShaft; cracks.material.opacity = 0.55 * seg(t, VO.m7 - 0.8, VO.m7 + 0.5) * (1 - seg(y, -150, -230));
  // sun position / light
  const u = SUNU(t), cr = Math.PI * 2 * u, crat = CRATER(t), a_s = (crat ? -5 : -8 * Math.cos(cr)) * Math.PI / 180, e_s = (crat ? 3 : 9 * Math.sin(cr)) * Math.PI / 180; const day = crat ? 1 : smoothstep(-0.02, 0.06, Math.sin(cr));
  SUNP.P.set([8000 * Math.cos(e_s) * Math.sin(a_s), 8000 * Math.sin(e_s), -8000 * Math.cos(e_s) * Math.cos(a_s)]); SUNP.A[0] = (e_s > -0.02 ? 1 : 0); SUNP.g.position.needsUpdate = SUNP.g.aAlpha.needsUpdate = true; SUNP.m.visible = GRND(t) && !inShaft && e_s > -0.03; SUNK = SUNP.m.visible ? day : 0; SUNPOS = V3(SUNP.P[0], SUNP.P[1], SUNP.P[2]);
  const slope = Math.min(5, 1.5 / (0.15 + Math.max(0, Math.sin(e_s) * 3))); for (const mm of [groundMat, ringMat]) { mm.uniforms.uDay.value = day; mm.uniforms.uSl.value = slope; mm.uniforms.uLd.value.set(Math.sin(a_s), -Math.cos(a_s)); }
  merc.material.uniforms.uA.value = 1; for (const mm of [groundMat, ringMat]) mm.uniforms.uDim.value = 0.8; sunFar.visible = t < VO.m2 + 6; mGlow.visible = merc.visible = t < VO.m2 + 8;
  stars.material.uniforms.uK.value = 1 - seg(t, VO.m7 - 0.5, VO.m7 + 1.0); stars.visible = stars.material.uniforms.uK.value > 0.01;
  const hf = (1 - seg(t, VO.m7 - 0.3, VO.m7 + 1.0)); horizon.material.uniforms.uA.value = hf; horizon.visible = hf > 0.01 && !CRATER(t) && t > 1;
  gring.visible = CRATER(t); ringMat.uniforms.uA.value = hf; bowl.visible = rimL.visible = CRATER(t); ICE.m.visible = iceGlow.visible = CRATER(t) && t < VO.m7;
  if (ICE.m.visible) { for (let i = 0; i < ICN; i++) { const tw = Math.sin(t * (2 + hh(i, 4) * 4) + i * 3.1); ICE.A[i] = 0.25 + 0.75 * Math.max(0, tw) ** 3; ICE.S[i] = 3 + 4 * Math.max(0, tw) ** 3; } ICE.g.aAlpha.needsUpdate = ICE.g.aSize.needsUpdate = true; iceGlow.material.uniforms.uK.value = 0.7 + 0.3 * Math.sin(t * 2); }
  // figure + suit
  man.position.set(0, y, -12); const landed = t > VO.m3 + 2.5 && t < VO.m7 - 0.4; man.rotation.z = landed ? 0 : Math.sin(t * 0.8) * 0.45; man.rotation.y = landed ? Math.sin(t * 0.3) * 0.5 : t * 0.6; man.visible = t >= VO.m1 + 0.8;
  const hot = t >= VO.m3 && t < T_NIGHT0 + 2; for (const m of manMeshes) m.material = hot ? FIGH : FIG;
  shield.position.set(0, y + 2, -12); const sh = seg(t, VO.m6 + 1.0, VO.m6 + 2.0); shield.visible = sh > 0; shield.material.uniforms.uA.value = 0.9 * sh * (0.85 + 0.15 * Math.sin(t * 5));
  // speed streaks in the fall
  STR.m.visible = t >= VO.m2 + 2 && t < VO.m3 - 0.2; if (STR.m.visible) { for (let i = 0; i < STN; i++) { const yy = y - 250 + ((i * 37.7 + t * 1100) % 600), a = hh(i, 5) * 6.2832, rr = 40 + hh(i, 9) * 110; STR.P[i * 3] = Math.cos(a) * rr; STR.P[i * 3 + 1] = yy; STR.P[i * 3 + 2] = -12 + Math.sin(a) * rr * 0.6; STR.A[i] = 0.55 * (1 - Math.abs((yy - y) / 330)); } STR.g.position.needsUpdate = STR.g.aAlpha.needsUpdate = true; }
  // touchdown: dust burst + shock rings
  const dt = t - VO.m3; DUST.m.visible = dt > 0 && dt < 4;
  if (DUST.m.visible) for (let i = 0; i < DN; i++) { const a = hh(i, 11) * 6.2832, sp = 25 + hh(i, 12) * 90, r = sp * (1 - Math.exp(-dt * 1.6)), ht = (hh(i, 13) * 30 + 8) * Math.sin(Math.min(1, dt / 2.6) * 3.14159) + 1; DUST.P[i * 3] = Math.cos(a) * r; DUST.P[i * 3 + 1] = ht; DUST.P[i * 3 + 2] = -12 + Math.sin(a) * r * 0.75; DUST.A[i] = 0.45 * Math.max(0, 1 - dt / 4); DUST.S[i] = 5 + 9 * Math.min(1, dt) } DUST.g.position.needsUpdate = DUST.g.aAlpha.needsUpdate = DUST.g.aSize.needsUpdate = true;
  shockG.children.forEach((l, i) => { const d = dt - i * 0.18, k = d > 0 && d < 2.2 ? d / 2.2 : -1; l.visible = k >= 0; if (k >= 0) { l.scale.set(8 + k * 420, 1, 8 + k * 420); l.position.set(0, 0.5, -12); l.material.opacity = 0.9 * (1 - k) ** 1.5; } });
  // outer core flow, magnetic field, inner-core crystal
  loops.forEach((l, i) => { l.rotation.y = t * (0.5 + i * 0.13) * (i % 2 ? -1 : 1); l.visible = t >= VO.m9 - 0.8; }); fieldArcs.visible = t >= VO.m10 - 0.3; fieldArcs.rotation.y = t * 0.2;
  latt.visible = latGlow.visible = y < -2080; latt.rotation.y = t * 0.5; latt.rotation.x = t * 0.2; latGlow.material.uniforms.uK.value = 0.8 + 0.2 * Math.sin(t * 3);
  const inOut = y < -640 && y > -1980; PH.m.visible = inOut; if (inOut) for (let i = 0; i < PHN; i++) { const a = hh(i, 6) * 6.2832 + t * (0.4 + hh(i, 7)), rr = 30 + hh(i, 8) * 140; PH.P[i * 3] = Math.cos(a) * rr; PH.P[i * 3 + 1] = y + (hh(i, 9) - 0.5) * 420; PH.P[i * 3 + 2] = -12 + Math.sin(a) * rr * 0.7; PH.A[i] = 0.7; } PH.g.position.needsUpdate = true;
  SPK.m.visible = y < -2050; if (SPK.m.visible) for (let i = 0; i < SPN; i++) { const pk = Math.pow(Math.max(0, Math.sin(t * 2.2 + i * 1.7)), 6); SPK.P[i * 3] = (hh(i, 1) - 0.5) * 260; SPK.P[i * 3 + 1] = y + (hh(i, 2) - 0.5) * 460; SPK.P[i * 3 + 2] = -12 + (hh(i, 3) - 0.5) * 200; SPK.A[i] = pk * 0.9; SPK.S[i] = 8 + pk * 14; } SPK.g.position.needsUpdate = SPK.g.aAlpha.needsUpdate = SPK.g.aSize.needsUpdate = true;
  rings.forEach((g, i) => { const d = t - CROSS[i], fl = d > 0 && d < 1.4 ? 1 - d / 1.4 : 0; g.visible = inShaft; g.children.forEach(l => l.material.opacity = 0.35 + 0.65 * fl); });
  const kk = inShaft ? 0.10 : 0.0; renderer.setClearColor(new THREE.Color(...colorAt(y).map(v => v * kk + 0.004)), 1);
  root.updateMatrixWorld(true);
}
// ---------- camera ----------
const mainCam = new THREE.PerspectiveCamera(30, PX / PY, 1, 300000); const tgtV = new THREE.Vector3();
function camFrom(arr, cam = mainCam, shake = 0) {
  const [az, el, ld, lx, ly, lz, oy] = arr; const dist = Math.exp(ld); tgtV.set(lx, ly, lz); const a = az * Math.PI / 180, e = el * Math.PI / 180;
  cam.position.set(tgtV.x + Math.sin(a) * Math.cos(e) * dist, tgtV.y + Math.sin(e) * dist, tgtV.z + Math.cos(a) * Math.cos(e) * dist); cam.up.set(0, 1, 0); cam.lookAt(tgtV);
  if (shake) { cam.position.x += Math.sin(shake * 91) * shake * 3; cam.position.y += Math.cos(shake * 77) * shake * 3; }
  cam.near = clamp(dist * 0.02, 0.5, 90); cam.far = 300000; cam.setViewOffset(PX, PY, 0, oy, PX, PY); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); return cam;
}
const lp = (a, b, u) => a + (b - a) * clamp(u);
function camAt(t) {
  const y = figY(t), u = (a, b) => eio(seg(t, a, b)); let az, el, d, ty = y, tx = 0, tz = 0, oy = 150;
  if (CUTMODE(t)) { const k = u(CUT0, FILM - 3); return camFrom([lp(-12, 14, k), lp(6, 2, k), L_(lp(6300, 5900, k)), 0, -9000 + 135, 0, 120]); }
  const shake = Math.exp(-Math.max(0, t - VO.m3) * 3.5) * (t >= VO.m3 ? 1 : 0);
  if (t < VO.m2) { az = lp(8, 2, u(0, VO.m2)); el = 6; d = lp(3400, 3000, u(0, VO.m2)); ty = lp(1150, 1100, u(0, VO.m2)); tz = -420 * 0.3; }
  else if (t < VO.m3) { const k = u(VO.m2, VO.m3 - 0.6); az = lp(2, 0, k); el = lp(6, 4, k); d = lp(3000, 160, Math.pow(k, 0.8)); ty = y - lp(0, -10, k); tz = lp(-120, -12, k); }
  else if (t < VO.m5 - 0.2) { az = lp(0, 7, u(VO.m3, VO.m5)); el = 5; d = lp(170, 190, u(VO.m3, VO.m5)); ty = 34; tz = -12; oy = 120; }
  else if (t < VO.m6) { const k = u(VO.m5, VO.m6); az = lp(-14, 12, k); el = lp(24, 18, k); d = lp(230, 190, k); ty = -4; tx = 0; tz = -70; }
  else if (t < VO.m7 - 0.4) { const k = u(VO.m6, VO.m7 - 0.4); az = lp(12, 0, k); el = lp(18, 6, k); d = lp(190, 120, k); ty = 20; tz = -12; }
  else { az = 14 + 8 * Math.sin(t * 0.25); el = 3.5; d = 340 + 30 * Math.sin(t * 0.17); ty = y - 6; }
  return camFrom([az, el, L_(d), tx, ty, tz, oy], mainCam, shake);
}
const proj3 = (v) => { const p = v.clone().project(mainCam); return [(p.x + 1) / 2 * PX, (1 - p.y) / 2 * PY, p.z]; };
