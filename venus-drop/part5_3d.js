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
