// ---------- helpers ----------
const box = (w, h, d, x, y, z) => new THREE.BoxGeometry(w, h, d).translate(x, y + h / 2, z);
function bar(a, b, r = 0.5, sg = 6) { const A = V3(...a), B = V3(...b), d = B.clone().sub(A), len = d.length(); const g = new THREE.CylinderGeometry(r, r, len, sg); g.translate(0, len / 2, 0); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V3(0, 1, 0), d.normalize())); g.translate(A.x, A.y, A.z); return g; }
function clean(g) { g = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k); if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2)); return g; }
function add(group, geos, m) { if (!geos.length) return null; const mesh = new THREE.Mesh(mergeGeometries(geos.map(clean)), m); mesh.frustumCulled = false; group.add(mesh); return mesh; }
const rng = mulberry(5);
// ---------- palette by depth (schematic) ----------
const BOUND = [0, -80, -200, -320, -440, -900, -1500, -2300];
const STOPS = [[60, [1.0, 0.82, 0.55]], [0, [1.0, 0.80, 0.50]], [-80, [1.0, 0.93, 0.80]], [-200, [0.96, 0.62, 0.30]], [-320, [0.50, 0.85, 1.0]], [-440, [1.0, 0.55, 0.18]], [-900, [1.0, 0.28, 0.10]], [-1500, [0.35, 0.72, 1.0]], [-2300, [1.0, 0.88, 0.55]], [-3100, [1.0, 0.95, 0.80]]];
function colorAt(y) { for (let i = 0; i < STOPS.length - 1; i++) { const [y0, c0] = STOPS[i], [y1, c1] = STOPS[i + 1]; if (y <= y0 && y >= y1) { const u = (y0 - y) / (y0 - y1); return c0.map((v, k) => v + (c1[k] - v) * u); } } return STOPS[STOPS.length - 1][1]; }
// ---------- the atmosphere: glowing particle volume ----------
{ const N = 30000, P = [], C = [], S = [], A = [];
  for (let i = 0; i < N; i++) { const y = 70 - rng() * 3130, x = (rng() - 0.5) * 540, z = (rng() - 0.5) * 520, col = colorAt(y); let s = 7 + rng() * 17, a = 0.07 + rng() * 0.07;
    if (y > 0) a *= Math.max(0, 1 + y / 70) * 0.3; if (y < -1500 && y > -2300) { s = 3 + rng() * 9; a = 0.30 + rng() * 0.25; } if (y < -2300) { s = 14 + rng() * 34; a = 0.06 + rng() * 0.06; }
    P.push(x, y, z); C.push(...col); S.push(s); A.push(a); }
  var cloud = makePoints(P, C, S, A, 1, 0); }
// stars + the planet's huge curved horizon (seen from above the clouds)
{ const P = [], C = [], S = [], A = []; for (let i = 0; i < 5000; i++) { const u = rng() * 2 - 1, th = rng() * Math.PI * 2, r = 40000, s = Math.sqrt(1 - u * u); P.push(r * s * Math.cos(th), Math.abs(u) * r * 0.9 + 600, r * s * Math.sin(th)); const b = 0.5 + rng() * 0.5; C.push(b, b, b * 1.05); S.push(24 + rng() * 40); A.push(0.9); }
  var stars = makePoints(P, C, S, A, 0, 1); }
const horizon = new THREE.Mesh(new THREE.SphereGeometry(60000, 96, 64), PLAN.clone()); horizon.material.uniforms.uR.value = 60000; horizon.material.uniforms.uRot.value = 1; horizon.material.uniforms.uDim.value = 0.32; horizon.position.set(0, -60000, 0); horizon.frustumCulled = false; root.add(horizon);
// layer boundaries: glowing rings that flash as the figure passes
const rings = BOUND.map((y, i) => { const col = colorAt(y - 6), g = new THREE.Group(); for (const R of [130, 280]) { const pts = []; for (let k = 0; k <= 96; k++) pts.push(V3(Math.cos(k / 96 * 6.2832) * R, 0, -12 + Math.sin(k / 96 * 6.2832) * R * 0.9)); const m = new THREE.LineBasicMaterial({ color: new THREE.Color(...col), transparent: true, blending: THREE.AdditiveBlending, depthTest: false, opacity: 0.5 }); const l = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(pts), m); l.frustumCulled = false; g.add(l); } g.position.y = y; root.add(g); return g; });
// metallic hydrogen currents + field arcs; dilute-core blobs
const MBLU = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.35, 0.75, 1.0), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.9 });
const loops = []; for (let i = 0; i < 9; i++) { const m = add(root, [new THREE.TorusGeometry(40 + (i % 3) * 18, 0.9, 6, 70).rotateX(Math.PI / 2).translate(0, -1580 - i * 78, -16)], MBLU); loops.push(m); }
const fieldArcs = add(root, [0, 1, 2, 3].map(k => { const s = k < 2 ? -1 : 1, off = 0.4 + (k % 2) * 0.5; return new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V3(s * 30, -1520, -14), V3(s * (70 + 30 * off), -1280, -14), V3(s * (96 + 10 * off), -1000, -14), V3(s * (72 + 20 * off), -760, -14)]), 24, 1.0, 5, false); }), MBLU);
const GOLD = fres([1.0, 0.8, 0.4], [0.2, 0.1, 0.03], 1.6, 1.6, 1, true);
const blobs = add(root, Array.from({ length: 36 }, () => new THREE.SphereGeometry(3 + rng() * 6, 14, 10).translate((rng() - .5) * 170, -2300 - Math.pow(rng(), 0.7) * 690, -4 - rng() * 22)), GOLD);
// ---------- the falling figure (glowing mannequin) + imagined shield ----------
const FIG = fres([0.45, 0.9, 1.0], [0.05, 0.16, 0.26], 1.6, 2.6), FIGH = fres([1.0, 0.45, 0.15], [0.12, 0.03, 0.01], 1.4, 2.0);
for (const m of [FIG, FIGH]) m.depthTest = false;
const man = new THREE.Group(); root.add(man); const manMeshes = [];
manMeshes.push(add(man, [new THREE.SphereGeometry(2.4, 18, 12).translate(0, 9.2, 0), box(5.6, 7.6, 3.2, 0, 1.2, 0), box(1.7, 7.2, 1.9, -1.3, -7, 0), box(1.7, 7.2, 1.9, 1.3, -7, 0)], FIG));
manMeshes.push(add(man, [box(1.5, 6.6, 1.7, -3.9, 1.6, 0).rotateZ(0.3), box(1.5, 6.6, 1.7, 3.9, 1.6, 0).rotateZ(-0.3)], FIG)); for (const m of manMeshes) m.renderOrder = 20;
const shield = new THREE.Mesh(new THREE.SphereGeometry(23, 40, 28), fres([0.4, 0.9, 1.0], [0, 0, 0], 2.6, 1.0, 0.9, true, false)); shield.renderOrder = 21; shield.frustumCulled = false; root.add(shield);
// entry fireball (particles that trail upward) and radiation-belt particles
let FN = 140, fireP = new Float32Array(FN * 3), fireC = new Float32Array(FN * 3), fireS = new Float32Array(FN), fireA = new Float32Array(FN).fill(0.5);
for (let i = 0; i < FN; i++) fireS[i] = 12 + (i % 7) * 4;
const fire = makePoints(fireP, fireC, fireS, fireA, 0, 0); fire.renderOrder = 15; { const g = fire.geometry.attributes; fireP = g.position.array; fireC = g.aCol.array; fireS = g.aSize.array; fireA = g.aAlpha.array; }
let BN = 120, beltP = new Float32Array(BN * 3), beltC = new Float32Array(BN * 3), beltS = new Float32Array(BN), beltA = new Float32Array(BN).fill(0.8);
for (let i = 0; i < BN; i++) { beltS[i] = 3 + (i % 5) * 1.3; const k = i % 2; beltC.set(k ? [0.6, 0.55, 1.0] : [0.4, 0.95, 1.0], i * 3); }
const belt = makePoints(beltP, beltC, beltS, beltA, 0, 0); belt.renderOrder = 14; { const g = belt.geometry.attributes; beltP = g.position.array; }
// the Galileo probe
const probe = new THREE.Group(); root.add(probe); probe.position.set(-58, -640, -8);
const PRB = fres([0.7, 1.0, 0.9], [0.03, 0.07, 0.06], 1.6, 1.5); PRB.depthTest = false;
add(probe, [new THREE.ConeGeometry(4.5, 7, 16).translate(0, -3.5, 0).rotateX(Math.PI), new THREE.CylinderGeometry(4.5, 3, 4, 16).translate(0, 2, 0), new THREE.SphereGeometry(16, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2).translate(0, 36, 0), ...[-1, 1].flatMap(s => [bar([s * 3, 4, 0], [s * 14, 36, 0], 0.25, 4), bar([0, 4, s * 3], [0, 36, s * 14], 0.25, 4)])], PRB).renderOrder = 18;
// Jupiter (opening shot)
const jup = new THREE.Mesh(new THREE.SphereGeometry(430, 96, 64), PLAN.clone()); jup.position.set(0, 1150, -420); jup.frustumCulled = false; root.add(jup);
const jupGlow = new THREE.Mesh(new THREE.SphereGeometry(470, 64, 40), fres([1.0, 0.6, 0.25], [0, 0, 0], 3.2, 1.0, 0.8, true, true)); jupGlow.position.copy(jup.position); jupGlow.frustumCulled = false; jupGlow.material.side = THREE.BackSide; root.add(jupGlow);
// ---------- the closing cutaway: concentric glowing shells, half planet, with the fall path ----------
const cutG = new THREE.Group(); cutG.position.set(0, -9000, 0); root.add(cutG); const CUTR = 800;
const SHELL = [[1.0, [1.0, 0.82, 0.55]], [0.985, [0.96, 0.62, 0.30]], [0.95, [1.0, 0.55, 0.18]], [0.80, [1.0, 0.28, 0.10]], [0.62, [0.30, 0.65, 1.0]], [0.26, [1.0, 0.85, 0.5]]];
SHELL.forEach(([f, col]) => { const R = CUTR * f, m = new THREE.Mesh(new THREE.SphereGeometry(R, 64, 40, Math.PI, Math.PI), new THREE.MeshBasicMaterial({ color: new THREE.Color(col[0] * 0.55, col[1] * 0.55, col[2] * 0.55), side: THREE.BackSide })); m.frustumCulled = false; cutG.add(m);
  const pts = []; for (let k = 0; k <= 128; k++) pts.push(V3(Math.cos(k / 128 * 6.2832) * R, Math.sin(k / 128 * 6.2832) * R, 0.5)); const l = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: new THREE.Color(...col), transparent: true, blending: THREE.AdditiveBlending, opacity: 0.95 })); l.frustumCulled = false; cutG.add(l); });
const cutGlow = new THREE.Mesh(new THREE.SphereGeometry(CUTR * 1.04, 64, 40), fres([1.0, 0.6, 0.25], [0, 0, 0], 3.0, 1.0, 0.8, true, true)); cutGlow.material.side = THREE.BackSide; cutG.add(cutGlow);
const pathL = new THREE.Line(new THREE.BufferGeometry().setFromPoints([V3(0, CUTR + 260, 1), V3(0, 0, 1)]), new THREE.LineBasicMaterial({ color: 0x66f0ff, transparent: true, blending: THREE.AdditiveBlending, depthTest: false })); pathL.renderOrder = 30; pathL.frustumCulled = false; cutG.add(pathL);
const cutDot = makePoints([0, 0, 2], [0.6, 1, 1], [70], [1], 0, 1); cutG.add(cutDot); root.remove(cutDot); cutDot.renderOrder = 31;
cutG.visible = false;
// ---------- state over the story ----------
const FALL = track([[0, [1150]], [VO.j3, [440]], [VO.j4, [400]], [VO.j5, [330]], [VO.j5 + 5, [40]], [VO.j6, [-10]], [VO.j7, [-110]], [VO.j8, [-270]], [VO.j9, [-470]], [VO.j9 + 9, [-660]], [VO.j10, [-900]], [VO.j11, [-1250]], [VO.j12, [-1500]], [VO.j13, [-1950]], [VO.j14, [-2400]], [VO.j15, [-2880]], [VO.j16, [-2950]], [FILM, [-2950]]]);
const figY = t => FALL(t)[0];
const CROSS = BOUND.map(b => { for (let t = 0; t < FILM; t += 0.05) if (figY(t) <= b) return t; return 1e9; });
const CUTMODE = t => t >= VO.j16 + 0.35;
function setScene(t) {
  const y = figY(t), cm = CUTMODE(t); const fall = !cm;
  for (const o of [cloud, stars, horizon, jup, jupGlow, ...rings, fieldArcs, probe, man, shield, fire, belt].filter(Boolean)) o.visible = fall; loops.forEach(l => l.visible = fall && t >= VO.j12 - 0.5);
  blobs.visible = fall;
  cutG.visible = cm; if (!fall) { cutDot.visible = true; return; }
  cloud.material.uniforms.uT.value = t; horizon.material.uniforms.uT.value = t; jup.material.uniforms.uT.value = t;
  const jf = 1 - seg(t, VO.j3 - 0.5, VO.j3 + 1.6); jup.material.uniforms.uA.value = jf; jup.visible = jf > 0.01; jupGlow.visible = jf > 0.01; jupGlow.material.uniforms.uA.value = 0.8 * jf;
  stars.material.uniforms.uK.value = 1 - seg(t, VO.j6 + 1.0, VO.j6 + 3.0); stars.visible = stars.material.uniforms.uK.value > 0.01;
  const hf = seg(t, VO.j3 - 0.5, VO.j3 + 1.0) * (1 - seg(t, VO.j6 + 2, VO.j6 + 4)); horizon.material.uniforms.uA.value = hf; horizon.visible = hf > 0.01;
  man.position.set(0, y, -12); man.rotation.z = Math.sin(t * 0.8) * 0.45; man.rotation.y = t * 0.6; man.visible = t >= VO.j2 - 0.5;
  const hot = t >= VO.j5 + 2.5 && t < VO.j6 + 3; for (const m of manMeshes) m.material = hot ? FIGH : FIG;
  shield.position.set(0, y + 2, -12); const sh = seg(t, VO.j6 + 1.0, VO.j6 + 2.0) * (1 - seg(t, VO.j16, VO.j16 + 0.4)); shield.visible = sh > 0; shield.material.uniforms.uA.value = 0.9 * sh * (0.85 + 0.15 * Math.sin(t * 5));
  const fk = seg(t, VO.j4 + 3, VO.j5 + 2) * (1 - seg(t, VO.j6 + 2, VO.j7)); fire.visible = fk > 0.01; fire.material.uniforms.uK.value = fk;
  if (fire.visible) for (let i = 0; i < FN; i++) { const u = (i / FN + t * 1.7) % 1, r1 = Math.sin(i * 12.9898) * 0.5 + 0.5, r2 = Math.sin(i * 78.233) * 0.5 + 0.5; fireP[i * 3] = (r1 - 0.5) * (8 + u * 40); fireP[i * 3 + 1] = y + 2 + u * 70; fireP[i * 3 + 2] = -12 + (r2 - 0.5) * 16; const c = u < 0.25 ? [1, 0.95, 0.8] : u < 0.6 ? [1, 0.6, 0.2] : [0.9, 0.2, 0.08]; fireC.set(c, i * 3); fireA[i] = 0.24 * (1 - u); fireS[i] = 6 + 16 * (1 - u) * (0.6 + r1); }
  fire.geometry.attributes.position.needsUpdate = fire.geometry.attributes.aCol.needsUpdate = fire.geometry.attributes.aAlpha.needsUpdate = fire.geometry.attributes.aSize.needsUpdate = true;
  const bo = t >= VO.j3 && t < VO.j4 + 1; belt.visible = bo; if (bo) { for (let i = 0; i < BN; i++) { const a = i * 0.61 + t * (0.8 + (i % 3) * 0.25), R = 60 + (i % 6) * 24; beltP[i * 3] = Math.cos(a) * R; beltP[i * 3 + 1] = y + 20 + Math.sin(a * 2 + i) * 18; beltP[i * 3 + 2] = -12 + Math.sin(a) * R * 0.5; } belt.geometry.attributes.position.needsUpdate = true; }
  probe.visible = t >= VO.j9 - 0.5 && t < VO.j10; probe.rotation.y = t * 0.4;
  loops.forEach((l, i) => { l.rotation.y = t * (0.5 + i * 0.12); }); fieldArcs.visible = t >= VO.j13 - 0.8;
  rings.forEach((g, i) => { const d = t - CROSS[i], fl = d > 0 && d < 1.4 ? 1 - d / 1.4 : 0; g.children.forEach(l => l.material.opacity = 0.35 + 0.65 * fl); });
  renderer.setClearColor(new THREE.Color(...colorAt(y).map(v => v * 0.045 + 0.004)), 1);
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
  if (CUTMODE(t)) { const k = u(VO.j16 + 0.35, FILM - 3); return camFrom([lp(-12, 14, k), lp(6, 2, k), L_(lp(7800, 6800, k)), 0, -9000 + 40, 0, 120]); }
  if (t < VO.j3) { az = lp(8, -6, u(0, VO.j3)); el = 6; d = lp(3400, 700, u(VO.j2, VO.j3)); ty = lp(1150, 440, u(VO.j2, VO.j3 + 0.5)); tz = lp(-420, 0, u(VO.j2, VO.j3)); }
  else { az = 14 + 8 * Math.sin(t * 0.25); el = 3.5; d = 380 + 30 * Math.sin(t * 0.17); ty = y - 6; }
  return camFrom([az, el, L_(d), tx, ty, tz, oy]);
}
const proj3 = (v) => { const p = v.clone().project(mainCam); return [(p.x + 1) / 2 * PX, (1 - p.y) / 2 * PY, p.z]; };
