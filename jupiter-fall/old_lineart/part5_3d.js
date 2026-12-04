// ---------- helpers ----------
const box = (w, h, d, x, y, z) => new THREE.BoxGeometry(w, h, d).translate(x, y + h / 2, z);
const cylY = (r, h, x, y, z, s = 20) => new THREE.CylinderGeometry(r, r, h, s).translate(x, y + h / 2, z);
function bar(a, b, r = 0.5, sg = 6) { const A = V3(...a), B = V3(...b), d = B.clone().sub(A), len = d.length(); const g = new THREE.CylinderGeometry(r, r, len, sg); g.translate(0, len / 2, 0); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V3(0, 1, 0), d.normalize())); g.translate(A.x, A.y, A.z); return g; }
function clean(g) { g = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k); if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2)); return g; }
function add(group, geos, m) { if (!geos.length) return null; const mesh = new THREE.Mesh(mergeGeometries(geos.map(clean)), m); group.add(mesh); return mesh; }
const rng = mulberry(5);
// ---------- the column: layers (schematic, log-like scale), cut open by the section plane ----------
const LAY = [
  { id: 'haze', y0: 0, y1: -80, mat: M.ground }, { id: 'nh3', y0: -80, y1: -200, mat: M.plastic }, { id: 'nh4sh', y0: -200, y1: -320, mat: M.ground }, { id: 'water', y0: -320, y1: -440, mat: M.silicon },
  { id: 'deep', y0: -440, y1: -900, mat: M.plastic }, { id: 'h2', y0: -900, y1: -1500, mat: M.ground }, { id: 'metal', y0: -1500, y1: -2300, mat: M.redHatch }, { id: 'core', y0: -2300, y1: -3000, mat: M.plastic }];
const colG = new THREE.Group(); root.add(colG);
for (const L of LAY) { add(colG, [box(200, L.y0 - L.y1, 70, 0, L.y1, 0)], L.mat); add(colG, [box(200.4, 1.4, 70.4, 0, L.y1 - 0.4, 0)], M.dark); }
add(colG, [box(200, 3, 70, 0, -3000, 0)], M.dark);
{ const dots = []; for (let i = 0; i < 70; i++) { const y = -2300 - Math.pow(rng(), 0.7) * 690, r = 2.2 + rng() * (3 + (2300 + y) / -160); dots.push(new THREE.SphereGeometry(r, 10, 8).translate((rng() - .5) * 170, y, -4 - rng() * 22)); } add(colG, dots, M.mid); }   // dilute core: heavy-element blobs
// metallic hydrogen: current loops (accent) and the field lines that leave the layer
const loops = []; for (let i = 0; i < 9; i++) { const m = add(colG, [new THREE.TorusGeometry(40 + (i % 3) * 18, 0.7, 6, 60).rotateX(Math.PI / 2).translate(0, -1580 - i * 78, -16)], M.blue); loops.push(m); }
const fieldArcs = add(colG, [0, 1, 2, 3].map(k => { const s = k < 2 ? -1 : 1, off = 0.4 + (k % 2) * 0.5; return new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V3(s * 30, -1520, -14), V3(s * (70 + 30 * off), -1280, -14), V3(s * (96 + 10 * off), -1000, -14), V3(s * (72 + 20 * off), -760, -14)]), 24, 0.8, 5, false); }), M.blue);
// ---------- the falling figure (a mannequin), the radiation belt, entry streaks, the Galileo probe ----------
const man = new THREE.Group(); root.add(man); const manMeshes = [];
manMeshes.push(add(man, [new THREE.SphereGeometry(2.4, 14, 10).translate(0, 9.2, 0), box(5.6, 7.6, 3.2, 0, 1.2, 0), box(1.7, 7.2, 1.9, -1.3, -7, 0), box(1.7, 7.2, 1.9, 1.3, -7, 0)], M.white));
manMeshes.push(add(man, [box(1.5, 6.6, 1.7, -3.9, 1.6, 0).rotateZ(0.3), box(1.5, 6.6, 1.7, 3.9, 1.6, 0).rotateZ(-0.3)], M.white));
const streaks = add(root, Array.from({ length: 9 }, (_, i) => bar([-14 + i * 3.5, 14 + (i % 3) * 9, -9], [-14 + i * 3.5, 44 + (i % 4) * 14, -9], 0.35, 4)), M.red);
const belt = []; for (let i = 0; i < 24; i++) belt.push({ m: add(root, [new THREE.SphereGeometry(1.5, 8, 6)], M.red), a: i * 0.7, r: 26 + (i % 5) * 7, y: (i % 7 - 3) * 6 });
const probe = new THREE.Group(); root.add(probe); probe.position.set(-58, -640, -8);
add(probe, [new THREE.ConeGeometry(4.5, 7, 16).translate(0, -3.5, 0).rotateX(Math.PI), new THREE.CylinderGeometry(4.5, 3, 4, 16).translate(0, 2, 0)], M.white);
add(probe, [new THREE.SphereGeometry(16, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2).translate(0, 36, 0), ...[-1, 1].flatMap(s => [bar([s * 3, 4, 0], [s * 14, 36, 0], 0.25, 4), bar([0, 4, s * 3], [0, 36, s * 14], 0.25, 4)])], M.metal2);
// ---------- Jupiter (opening shot): bands, the Great Red Spot ----------
const jup = new THREE.Group(); root.add(jup); jup.position.set(0, 1150, -420);
{ add(jup, [new THREE.SphereGeometry(430, 56, 40)], M.ground); const bands = []; for (const la of [-62, -42, -24, -8, 10, 28, 48, 66]) bands.push(new THREE.TorusGeometry(430 * Math.cos(la * Math.PI / 180) * 1.002, 2.2, 5, 90).rotateX(Math.PI / 2).translate(0, 430 * Math.sin(la * Math.PI / 180), 0)); add(jup, bands, M.mid); add(jup, [new THREE.SphereGeometry(50, 16, 10).scale(1.5, 0.8, 0.4).translate(120, -90, 418)], M.red); }
// ---------- state over the story ----------
const FALL = track([[0, [1150]], [VO.j3, [440]], [VO.j4, [400]], [VO.j5, [330]], [VO.j5 + 5, [40]], [VO.j6, [-10]], [VO.j7, [-110]], [VO.j8, [-270]], [VO.j9, [-470]], [VO.j9 + 9, [-660]], [VO.j10, [-900]], [VO.j11, [-1250]], [VO.j12, [-1500]], [VO.j13, [-1950]], [VO.j14, [-2400]], [VO.j15, [-2880]], [VO.j16, [-2950]], [FILM, [-2950]]]);
const figY = t => FALL(t)[0];
function setScene(t) {
  const y = figY(t); man.position.set(0, y, -12); man.rotation.z = Math.sin(t * 0.8) * 0.45; man.rotation.y = t * 0.6; man.visible = t >= VO.j2 - 0.5;
  const hot = t >= VO.j5 + 2.5 && t < VO.j6 + 3; for (const m of manMeshes) m.material = hot ? M.red : M.white;
  streaks.visible = t >= VO.j4 + 3 && t < VO.j7 + 0.5; streaks.position.set(0, y - 8, 0);
  for (const b of belt) { const on = t >= VO.j3 && t < VO.j4 + 1; b.m.visible = on; if (on) { const a = b.a + t * (0.9 + (b.r % 3) * 0.2); b.m.position.set(Math.cos(a) * b.r, 430 + b.y + Math.sin(t * 3 + b.a) * 3, -12 + Math.sin(a) * 12); } }
  probe.visible = t >= VO.j9 - 0.5 && t < VO.j10; probe.rotation.y = t * 0.4;
  loops.forEach((l, i) => { l.visible = t >= VO.j12 - 0.5; l.rotation.y = t * (0.5 + i * 0.12); }); fieldArcs.visible = t >= VO.j13 - 0.8;
  root.updateMatrixWorld(true);
}
// ---------- camera ----------
const mainCam = new THREE.PerspectiveCamera(30, PX / PY, 1, 60000); const tgtV = new THREE.Vector3();
function camFrom(arr, jit, cam = mainCam) {
  const [az, el, ld, lx, ly, lz, ox, oy] = arr; const dist = Math.exp(ld); tgtV.set(lx, ly, lz); const a = az * Math.PI / 180, e = el * Math.PI / 180;
  cam.position.set(tgtV.x + Math.sin(a) * Math.cos(e) * dist, tgtV.y + Math.sin(e) * dist, tgtV.z + Math.cos(a) * Math.cos(e) * dist); cam.up.set(0, 1, 0); cam.lookAt(tgtV);
  cam.near = clamp(dist * 0.02, 0.5, 90); cam.far = 60000; cam.updateMatrixWorld(); cam.setViewOffset(PX, PY, ox + jit[0], oy + jit[1], PX, PY); cam.updateProjectionMatrix(); return cam;
}
const lp = (a, b, u) => a + (b - a) * clamp(u);
function camAt(t, jit = [0, 0]) {
  const y = figY(t), u = (a, b) => eio(seg(t, a, b)); let az, el, d, ty = y, tx = 0, tz = 0, oy = 150;
  if (t < VO.j3) { az = lp(8, -6, u(0, VO.j3)); el = 6; d = lp(2700, 700, u(VO.j2, VO.j3)); ty = lp(1150, 440, u(VO.j2, VO.j3 + 0.5)); tz = lp(-420, 0, u(VO.j2, VO.j3)); }
  else if (t < VO.j16) { az = 14 + 8 * Math.sin(t * 0.25); el = 3.5; d = 520 + 40 * Math.sin(t * 0.17); ty = y - 6; }
  else { const k = u(VO.j16, FILM - 5.0); az = lp(14, 24, k); el = lp(4, 9, k); d = lp(520, 4300, k); ty = lp(y, -1450, k); }
  return camFrom([az, el, L_(d), tx, ty, tz, 0, oy], jit);
}
const proj3 = (v) => { const p = v.clone().project(mainCam); return [(p.x + 1) / 2 * PX, (1 - p.y) / 2 * PY, p.z]; };
