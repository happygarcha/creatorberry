// ---------- helpers ----------
const box = (w, h, d, x, y, z) => new THREE.BoxGeometry(w, h, d).translate(x, y + h / 2, z);
const cylX = (r, len, x, y, z, s = 24) => new THREE.CylinderGeometry(r, r, len, s).rotateZ(Math.PI / 2).translate(x, y, z);
function bar(a, b, r = 0.5, sg = 6) { const A = V3(...a), B = V3(...b), d = B.clone().sub(A), len = d.length(); const g = new THREE.CylinderGeometry(r, r, len, sg); g.translate(0, len / 2, 0); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V3(0, 1, 0), d.normalize())); g.translate(A.x, A.y, A.z); return g; }
function clean(g) { g = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k); if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2)); return g; }
function add(group, geos, m) { if (!geos.length) return null; const mesh = new THREE.Mesh(mergeGeometries(geos.map(clean)), m); group.add(mesh); return mesh; }
function planform(pts, thick, y) {          // polygon in (x, z) -> thin wing-like slab, mirrored to both sides
  const out = []; for (const sd of [1, -1]) { const sh = new THREE.Shape(); pts.forEach(([x, z], i) => i ? sh.lineTo(x, -z) : sh.moveTo(x, -z)); const g = new THREE.ExtrudeGeometry(sh, { depth: thick, bevelEnabled: false }); g.rotateX(-Math.PI / 2); g.scale(1, 1, sd); g.translate(0, y, 0); out.push(g); } return out; }
const rng = mulberry(1978);
// ---------- the Boeing 747 (nose toward +x, right wing toward +z); wheels touch y = 0 when plane.position.y = 0 ----------
const plane = new THREE.Group(); root.add(plane); const PL = new THREE.Group(); plane.add(PL); PL.position.y = 7.6;
const eng = [], gearG = new THREE.Group(); PL.add(gearG);
{ const fus = [cylX(3.3, 54, -3, 0, 0, 28), new THREE.SphereGeometry(3.3, 20, 14).scale(2.2, 1, 1).translate(24, 0, 0), new THREE.CylinderGeometry(0.9, 3.3, 17, 24).rotateZ(Math.PI / 2).translate(-38.5, 1.6, 0), new THREE.SphereGeometry(3, 18, 12).scale(3.4, 0.95, 0.95).translate(13, 3.4, 0)];
  add(PL, fus, M.white);
  add(PL, [box(2.6, 0.9, 3.2, 27.5, 2.6, 0), box(2.6, 0.9, 3.2, 22, 4.3, 0)], M.dark);
  add(PL, [...planform([[9, 3], [-12, 33], [-19, 33], [-9, 3]], 0.9, -1.8), ...planform([[-33, 2], [-43, 13], [-47, 13], [-42, 2]], 0.6, 0.2)], M.white);
  const fin = new THREE.Shape(); [[-27, 2.4], [-40, 2.4], [-48, 19], [-40, 19]].forEach(([x, y], i) => i ? fin.lineTo(x, y) : fin.moveTo(x, y)); add(PL, [new THREE.ExtrudeGeometry(fin, { depth: 0.8, bevelEnabled: false }).translate(0, 0, -0.4)], M.white);
  for (const [z, x, id] of [[-22, -3, 1], [-11.5, 3, 2], [11.5, 3, 3], [22, -3, 4]]) { const m = add(PL, [cylX(1.55, 7, x, -3.6, z, 16), cylX(1.0, 2, x + 4.2, -3.6, z, 12)], M.white); add(PL, [bar([x, -1.8, z], [x, -3.2, z], 0.45)], M.metal2); eng[id] = m; }
  add(gearG, [bar([20, -3, 0], [20, -7.2, 0], 0.4), bar([-4, -3, 4.5], [-4, -7.2, 4.5], 0.45), bar([-4, -3, -4.5], [-4, -7.2, -4.5], 0.45), bar([-4, -3, 8], [-4, -7.2, 8], 0.45), bar([-4, -3, -8], [-4, -7.2, -8], 0.45), ...[[20, 0], [-4, 4.5], [-4, -4.5], [-4, 8], [-4, -8]].map(([x, z]) => new THREE.CylinderGeometry(1.0, 1.0, 1.0, 14).rotateX(Math.PI / 2).translate(x, -7.4, z))], M.dark); }
const smoke = []; { for (let i = 0; i < 16; i++) { const m = add(plane, [new THREE.SphereGeometry(1, 10, 8)], M.mid); smoke.push({ m, i }); } }
const waterJet = add(PL, [bar([-8, 2, 11.5], [2, -3, 11.5], 0.35)], M.blue); waterJet.visible = false;     // the water-injection line to engine 3
// ---------- engine 3 cutaway (the signature shot): nacelle, fan, core, and the one accent: the water-injection path ----------
const engG = new THREE.Group(); root.add(engG); engG.visible = false; engG.position.set(0, 0, 0);
const engFan = new THREE.Group(); engG.add(engFan); const engWater = [];
{ const x = (r, len, x0, s = 40, open = false) => new THREE.CylinderGeometry(r, r, len, s, 1, open).rotateZ(Math.PI / 2).translate(x0, 0, 0);
  add(engG, [x(44, 150, 0, 48, true), x(46, 4, -74, 48, true)], M.white);                                  // nacelle shell (cut open by the section plane)
  add(engG, [x(16, 90, 6, 32), x(21, 30, -28, 32), x(14, 34, 52, 32)], M.metal2);                           // core: compressor, combustor, turbine
  for (let i = 0; i < 5; i++) add(engG, [x(26 - i * 2.4, 3, -14 + i * 11, 36)], M.metal);                   // compressor stages
  const bl = []; for (let k = 0; k < 26; k++) { const a = k * Math.PI * 2 / 26; bl.push(new THREE.BoxGeometry(5, 40, 1.2).translate(0, 22, 0).rotateX(a).translate(-60, 0, 0)); } add(engFan, bl, M.white); add(engFan, [x(8, 6, -60, 20)], M.dark);
  add(engG, [new THREE.TorusGeometry(24, 1.8, 10, 40).rotateY(Math.PI / 2).translate(-34, 0, 0)], M.dark);   // the injection ring (dark: idle)
  const ring = add(engG, [new THREE.TorusGeometry(24, 1.8, 10, 40).rotateY(Math.PI / 2).translate(-34, 0, 0)], M.blue); engWater.push(ring); ring.userData.kind = 'ring';
  const line = add(engG, [bar([-34, 24, 0], [-34, 44.5, 0], 1.3), bar([-34, 44.5, 0], [-8, 62, 0], 1.3), bar([-8, 62, 0], [30, 62, 0], 1.3)], M.blue); engWater.push(line); line.userData.kind = 'line';
  const nz = []; for (let k = 0; k < 12; k++) { const a = k * Math.PI * 2 / 12; nz.push(bar([-34, Math.cos(a) * 23, Math.sin(a) * 23], [-34, Math.cos(a) * 14, Math.sin(a) * 14], 0.8, 5)); } const spray = add(engG, nz, M.blue); engWater.push(spray); spray.userData.kind = 'spray'; }
const drops = []; for (let i = 0; i < 36; i++) drops.push(add(engG, [new THREE.SphereGeometry(1.1, 8, 6)], M.blue));
function setEng(t) {
  const on = t >= VO.e2 - 0.3 && t < VO.m1 - 0.3; engG.visible = on; const pumpsOn = t < VO.e2 + 5.2, u = t - VO.e2;
  engFan.rotation.x = pumpsOn ? t * 3.2 : Math.max(0, 3.2 * (VO.e2 + 5.2) - (t - VO.e2 - 5.2) * 0.4);
  engWater[0].material = pumpsOn ? M.blue : M.mid; engWater[1].visible = u > 0.4; engWater[2].visible = pumpsOn && u > 1.2;
  drops.forEach((d, i) => { const ph = ((t * 0.9 + i / drops.length) % 1), a = i * 2.399, r = lerp(23, 15, ph); d.visible = pumpsOn && u > 1.2 && ph > 0.02; d.position.set(-34 + ph * 18, Math.cos(a) * r, Math.sin(a) * r); });
}
// ---------- the world ----------
const world = new THREE.Group(); root.add(world);
add(world, [box(14000, 1, 9000, 4500, -1.05, 0)], M.ground);
add(world, [box(4300, 0.5, 60, 300, -0.05, 0)], M.metal2);
{ const dash = []; for (let x = -1800; x < 2400; x += 90) dash.push(box(40, 0.2, 2, x, 0.4, 0)); add(world, dash, M.white);
  const term = []; for (let i = 0; i < 6; i++) term.push(box(120, 18 + (i % 3) * 7, 50, -1500 + i * 150, 0, -190)); add(world, term, M.plastic); }
{ const bl = []; for (let x = 1560; x < 6400; x += 88) for (let z = -1400; z < 1400; z += 88) { if (rng() < 0.16 || (x > 4400 && z > 300)) continue; const h = 10 + rng() * 16; bl.push(box(28 + rng() * 8, h, 28 + rng() * 8, x + rng() * 10, 0, z + rng() * 10)); } add(world, bl, M.plastic); }
add(world, [new THREE.ConeGeometry(190, 61, 28).translate(2300, 30.5, 110)], M.ground);                     // Pani Hill, about 61 m
{ const prof = [[0, 469], [150, 420], [350, 320], [650, 200], [1000, 100], [1400, 30], [1800, 0]].map(([x, y]) => new THREE.Vector2(x, y)); const m = new THREE.LatheGeometry(prof, 36); m.translate(6400, 0, -1900); add(world, [m], M.ground);
  const rd = []; for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6; rd.push(bar([6400 + Math.cos(a) * 50, 462, -1900 + Math.sin(a) * 50], [6400 + Math.cos(a) * 900, 230, -1900 + Math.sin(a) * 900], 1.4, 4)); } add(world, rd, M.mid); }  // Mount Aigaleo, 469 m
add(world, [box(9000, 1, 6000, 8500, -0.8, 3200)], M.silicon);                                               // the sea to the south-east
// ---------- flight-path ribbon (revealed as the plane flies) ----------
const ribbon = [];
// ---------- plane state over the story ----------
const FLIGHT = track([[14.5, [-900, 0, 0, 0, 0, 0]], [33.5, [-900, 0, 0, 0, 0, 0]], [35.2, [-880, 0, 0, 0, 0, 0]], [37.5, [0, 0, 0, 0, 0, 0]], [38.2, [90, 0, 0, 0, 0, 0]], [39.2, [230, 5, 0, 0, 9, 0]], [41.4, [420, 11, 0, 0, 9, 0]], [50, [800, 13, 0, 0, 5, 0]],
  [58.6, [1230, 11, 0, 0, 4, 0]], [62, [1500, 22, 0, 0, 5, 0]], [67, [1900, 52, 0, 0, 6, 0]], [70, [2300, 64, 0, 0, 3, 0]], [75.4, [2750, 56, 0, 0, 0, 0]], [80, [3200, 55, 0, 0, -3, 0]], [85.9, [3650, 55, 0, 0, -2, 0]], [92, [4100, 56, 0, 0, -2, 0]],
  [100.7, [4700, 60, 0, 0, 0, 0]], [105, [5000, 72, 60, 14, 3, 9]], [109.9, [5300, 95, 230, 28, 4, 12]], [113.7, [5500, 105, 380, 36, 3, 10]]]);
const LAND = track([[113.8, [-2400, 120, -20, 0, -4, 0]], [117, [-1200, 45, -4, 0, -3, 0]], [119.5, [-250, 9, 0, 0, 2, 0]], [120.4, [80, 0, 0, 0, 3, 0]], [121.4, [350, 0, 0, 0, 0, 0]], [170, [700, 0, 0, 0, 0, 0]]]);
const HOOK = track([[0, [2750, 57, 8, 0, 0, 0]], [14.5, [3500, 57, 8, 0, 0, 0]]]);
function planeState(t) { return t < 14.5 ? HOOK(t) : (t < 113.8 ? FLIGHT(t) : LAND(t)); }
function setPlane(t) {
  setEng(t); const engOn = engG.visible; plane.visible = !engOn; world.visible = !engOn;
  const s = planeState(t); const [x, y, z, yaw, pitch, roll] = s; plane.position.set(x, y, z); plane.rotation.set(0, 0, 0); plane.rotation.order = 'YZX'; plane.rotation.y = -yaw * Math.PI / 180; plane.rotation.z = pitch * Math.PI / 180; plane.rotation.x = roll * Math.PI / 180;
  const fail = t >= VO.e1; eng[3].material = fail ? M.red : M.white; waterJet.visible = t >= VO.e2 && t < VO.e2 + 7;
  const gp = t < VO.m1 ? 1 : 1 - eio(seg(t, VO.m1 + 0.3, VO.m1 + 2.2)); const landing = t >= 113.8 ? eio(seg(t, 114.5, 116.5)) : 0; const g2 = t >= 113.8 ? Math.max(gp, landing) : gp; gearG.scale.set(1, Math.max(0.001, g2), 1); gearG.position.y = (1 - g2) * 3;
  for (const sm of smoke) { const u = (t - VO.e1 - sm.i * 0.35); const on = fail && t < 113.8 && u > 0; sm.m.visible = on; if (on) { const a = (u % 5.6) / 5.6; sm.m.position.set(-8 - a * 30 - sm.i * 0.4, 7.6 - 3.6 + a * 6, 11.5 + Math.sin(sm.i) * 1.2); sm.m.scale.setScalar(0.8 + a * 3.2); sm.m.visible = on && a < 0.98; } }
  return s;
}
// ---------- cameras ----------
const mainCam = new THREE.PerspectiveCamera(30, PX / PY, 1, 40000); const tgtV = new THREE.Vector3();
function camFrom(arr, jit, cam = mainCam) {
  const [az, el, ld, lx, ly, lz, ox, oy] = arr; const dist = Math.exp(ld); tgtV.set(lx, ly, lz); const a = az * Math.PI / 180, e = el * Math.PI / 180;
  cam.position.set(tgtV.x + Math.sin(a) * Math.cos(e) * dist, tgtV.y + Math.sin(e) * dist, tgtV.z + Math.cos(a) * Math.cos(e) * dist); cam.up.set(0, 1, 0); cam.lookAt(tgtV);
  cam.near = clamp(dist * 0.02, 0.5, 60); cam.far = 40000; cam.updateMatrixWorld(); cam.setViewOffset(PX, PY, ox + jit[0], oy + jit[1], PX, PY); cam.updateProjectionMatrix(); return cam;
}
const lp = (a, b, u) => a + (b - a) * clamp(u);
function camAt(t, jit = [0, 0]) {
  if (t >= VO.e2 - 0.3 && t < VO.m1 - 0.3) { const u = eio(seg(t, VO.e2 - 0.3, VO.m1 - 0.3)); return camFrom([lp(18, -35, u), lp(10, 22, u), L_(620), -10, 4, 0, 0, -260], jit); }
  const s = planeState(t), px = s[0], py = s[1] + 4, pz = s[2], u = (a, b) => eio(seg(t, a, b));
  let az, el, d, ox = 0, oy = 120, tx = px, ty = py, tz = pz;
  if (t < VO.h2) { az = lp(25, 80, u(0, VO.h2)); el = 10; d = 150; }
  else if (t < VO.p1) { az = lp(-40, -15, u(VO.h2, VO.p1)); el = 9; d = 170; }
  else if (t < VO.p2) { az = lp(-30, -8, u(VO.p1, VO.p2)); el = 7; d = 150; }
  else if (t < VO.e1) { az = lp(14, 3, u(VO.p2, VO.e1)); el = 6; d = lp(210, 150, u(VO.p2, VO.e1)); }
  else if (t < VO.e2) { az = lp(55, 70, u(VO.e1, VO.e2)); el = 9; d = lp(95, 70, u(VO.e1, VO.e2)); tz = pz + 11; ty = py - 1; tx = px - 2; }
  else if (t < VO.m1) { az = lp(70, 20, u(VO.e2, VO.m1)); el = 8; d = lp(110, 150, u(VO.e2, VO.m1)); oy = -250; }
  else if (t < VO.m2) { az = lp(32, 40, u(VO.m1, VO.m2)); el = 3; d = 62; ty = py - 5; tx = px + 12; }
  else if (t < VO.m3) { az = lp(20, 8, u(VO.m2, VO.m3)); el = 4; d = 140; ty = py - 10; }
  else if (t < VO.m4) { az = lp(12, -30, u(VO.m3, VO.m4)); el = 6; d = 130; ty = py - 8; }
  else if (t < VO.m5) { az = -88; el = lp(10, 14, u(VO.m4, VO.m5)); d = 120; tx = px + 40; ty = py - 8; }
  else if (t < VO.m6) { az = lp(-70, 25, u(VO.m5, VO.m6)); el = lp(32, 74, u(VO.m5, VO.m6)); d = lp(500, 1500, u(VO.m5, VO.m6)); tx = px + 150; tz = pz + 40; ty = 0; }
  else if (t < VO.f1) { az = 25; el = 74; d = 1500; tx = 4900; ty = 0; tz = 160; }
  else if (t < VO.f2) { az = lp(10, 32, u(VO.f1, VO.f2)); el = 7; d = lp(180, 120, u(VO.f1, VO.f2)); }
  else { az = lp(30, 150, u(VO.f2, FILM)); el = 12; d = 150; ty = py; oy = -430; }
  const KD = (t < VO.m5 || t >= VO.f1) ? 1.9 : 1.0; return camFrom([az, el, L_(d * KD), tx, ty, tz, ox, oy], jit);
}
const which3D = t => (t >= 0 && t < VO.c1 - 0.3) ? 1 : 0;
const proj3 = (v) => { const p = v.clone().project(mainCam); return [(p.x + 1) / 2 * PX, (1 - p.y) / 2 * PY, p.z]; };
