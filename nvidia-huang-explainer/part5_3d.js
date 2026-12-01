// ---------- 3D helpers ----------
const box = (w, h, d, x, y, z) => new THREE.BoxGeometry(w, h, d).translate(x, y + h / 2, z);
const cyl = (r, h, x, y, z, s = 24, open = false) => new THREE.CylinderGeometry(r, r, h, s, 1, open).translate(x, y + h / 2, z);
function bar(a, b, r = 1.1, sg = 6) { const A = V3(...a), B = V3(...b), d = B.clone().sub(A), len = d.length(); const g = new THREE.CylinderGeometry(r, r, len, sg); g.translate(0, len / 2, 0); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V3(0, 1, 0), d.normalize())); g.translate(A.x, A.y, A.z); return g; }
function clean(g) { g = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k); if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2)); return g; }
function add(group, geos, m) { if (!geos.length) return null; const mesh = new THREE.Mesh(mergeGeometries(geos.map(clean)), m); group.add(mesh); return mesh; }
const grp = () => { const g = new THREE.Group(); root.add(g); g.visible = false; return g; };
// ---------- A: the AI chip, exploded (heat-spreader lid lifts, die and memory stacks rise) ----------
const chipG = grp(), chipPcb = new THREE.Group(), chipDie = new THREE.Group(), chipLid = new THREE.Group(), chipHbm = new THREE.Group(); chipG.add(chipPcb, chipDie, chipLid, chipHbm);
{ add(chipPcb, [box(220, 6, 220, 0, -6, 0)], M.ground);
  const pads = []; for (let i = 0; i < 40; i++) { const o = -97 + i * 5; pads.push(box(3, 1.2, 8, o, 0, 106), box(3, 1.2, 8, o, 0, -106), box(8, 1.2, 3, 106, 0, o), box(8, 1.2, 3, -106, 0, o)); } add(chipPcb, pads, M.metal2);
  const balls = []; for (let i = 0; i < 9; i++) for (let j = 0; j < 9; j++) balls.push(new THREE.SphereGeometry(5, 10, 8).translate(-80 + i * 20, -12, -80 + j * 20)); add(chipPcb, balls, M.metal);
  add(chipPcb, [box(160, 3, 160, 0, 0, 0)], M.white);
  add(chipDie, [box(74, 6, 74, 0, 0, 0)], M.silicon);
  const tr = []; for (let i = 0; i < 4; i++) { tr.push(box(56, 0.6, 1.0, 0, 6.2, -24 + i * 16)); tr.push(box(1.0, 0.6, 56, -24 + i * 16, 6.2, 0)); } add(chipDie, tr, M.dark);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const st = []; for (let k = 0; k < 4; k++) st.push(box(30, 3, 46, sx * 62, k * 4.4, sz * 28)); add(chipHbm, st, M.yellow); }
  add(chipLid, [box(150, 8, 150, 0, 0, 0), box(160, 2, 160, 0, 8, 0)], M.white);
  const fins = []; for (let i = 0; i < 9; i++) fins.push(box(130, 10, 2.6, 0, 10, -60 + i * 15)); add(chipLid, fins, M.metal2); }
function setChip(t) {
  const lift = eio(seg(t, 4.0, 6.4)), l2 = eio(seg(t, 4.6, 6.8)), back_ = eio(seg(t, 17.4, 18.8));
  chipLid.position.set(0, 12 + 110 * lift * (1 - back_), 0); chipLid.rotation.y = 0.35 * lift * (1 - back_);
  chipDie.position.set(0, 8 + 34 * l2 * (1 - back_), 0); chipHbm.position.set(0, 8 + 22 * l2 * (1 - back_), 0);
  chipG.rotation.y = 0.2 * t; chipG.position.y = 0;
}
// ---------- B: the globe, the chip route and the export wall ----------
const GR = 100, globeG = grp();
const LL = (lat, lon, r = GR) => { const a = lat * Math.PI / 180, o = lon * Math.PI / 180; return V3(r * Math.cos(a) * Math.cos(o), r * Math.sin(a), -r * Math.cos(a) * Math.sin(o)); };
const SITES = { us: [38, -100], sg: [3, 104], cn: [34, 108] };
{ add(globeG, [new THREE.SphereGeometry(GR, 56, 40)], M.ground);
  const gr = []; for (const lat of [-60, -30, 0, 30, 60]) { const r = GR * Math.cos(lat * Math.PI / 180); gr.push(new THREE.TorusGeometry(r * 1.003, 0.45, 5, 90).rotateX(Math.PI / 2).translate(0, GR * Math.sin(lat * Math.PI / 180), 0)); }
  for (let k = 0; k < 6; k++) gr.push(new THREE.TorusGeometry(GR * 1.003, 0.45, 5, 90).rotateY(k * Math.PI / 6)); add(globeG, gr, M.mid);
  for (const [k, [la, lo]] of Object.entries(SITES)) { const p = LL(la, lo), n = p.clone().normalize(); const g = new THREE.CylinderGeometry(1.4, 1.4, 22, 8); g.translate(0, 11, 0); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V3(0, 1, 0), n)); g.translate(p.x, p.y, p.z); add(globeG, [g], M.dark);
    const s = new THREE.SphereGeometry(5.5, 14, 10); const q = n.clone().multiplyScalar(GR + 24); s.translate(q.x, q.y, q.z); add(globeG, [s], k === 'cn' ? M.red : M.blue); }
}
function arcPts(a, b, lift = 0.30, n = 40) { const A = LL(...a).normalize(), B = LL(...b).normalize(), om = Math.acos(clamp(A.dot(B), -1, 1)), pts = [];
  for (let i = 0; i <= n; i++) { const u = i / n, v = A.clone().multiplyScalar(Math.sin((1 - u) * om) / Math.sin(om)).add(B.clone().multiplyScalar(Math.sin(u * om) / Math.sin(om))).normalize(); pts.push(v.multiplyScalar(GR * (1.02 + lift * Math.sin(Math.PI * u) * Math.min(1, om)))); } return pts; }
const ARC1 = arcPts(SITES.us, SITES.sg, 0.22), ARC2 = arcPts(SITES.sg, SITES.cn, 0.36, 30);
{ add(globeG, [new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ARC1), 80, 1.5, 6, false)], M.blue);
  const dash = []; for (let i = 0; i < ARC2.length - 2; i += 2) dash.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([ARC2[i], ARC2[i + 1], ARC2[i + 2]]), 4, 1.5, 6, false)); add(globeG, dash, M.red);
  const mid = ARC2[22], nrm = mid.clone().normalize(), tan = ARC2[23].clone().sub(ARC2[21]).normalize();
  const wall = new THREE.Mesh(mergeGeometries([clean(new THREE.BoxGeometry(30, 26, 3))]), M.redHatch); wall.position.copy(mid); wall.up.copy(nrm); wall.lookAt(mid.clone().add(tan)); globeG.add(wall); }
const packs = []; for (let k = 0; k < 4; k++) { const m = add(globeG, [new THREE.BoxGeometry(6, 6, 6)], M.white); packs.push({ m, arc: k < 3 ? ARC1 : ARC2, k }); }
function setGlobe(t) {
  const u0 = Math.max(0, t - SEC.s4[0]);
  for (const p of packs) { const per = p.arc === ARC1 ? 7 : 9, ph = ((u0 * 0.9 + p.k * 2.2) % per) / per, i = Math.min(p.arc.length - 2, Math.floor(ph * (p.arc.length - 1))), q = ph * (p.arc.length - 1) - i;
    p.m.position.copy(p.arc[i]).lerp(p.arc[i + 1], q); p.m.visible = p.arc === ARC1 ? u0 > 1.0 : u0 > 4.0; p.m.rotation.y = t * 2; }
}
// ---------- C: the market fall as 3D candlesticks ----------
const candG = grp(), CND = [];
{ const gl = []; for (let i = 0; i <= 10; i++) gl.push(box(300, 0.5, 0.8, 0, 0, -60 + i * 12)); for (let i = 0; i <= 12; i++) gl.push(box(0.8, 0.5, 120, -150 + i * 25, 0, 0)); add(candG, [box(310, 2, 130, 0, -2, 0)], M.ground); add(candG, gl, M.mid);
  const r = mulberry(11); const N = 26;
  for (let i = 0; i < N; i++) { const u = i / (N - 1), base = 120 - 100 * (u < 0.15 ? ss(u / 0.15) * 0.04 : 0.04 + 0.96 * ss((u - 0.15) / 0.85)), o = base + (r() - 0.35) * 8, cl = base + (r() - 0.6) * 8 - 2, hi = Math.max(o, cl) + r() * 6, lo = Math.min(o, cl) - r() * 6, down = cl < o;
    const g = new THREE.Group(); const body = add(g, [box(7, Math.max(2.5, Math.abs(o - cl)), 7, 0, 0, 0)], down ? M.red : M.blue); body.position.y = Math.min(o, cl);
    add(g, [bar([0, lo, 0], [0, hi, 0], 0.7, 5)], M.dark); g.position.set(-132 + i * 10.2, 0, 0); candG.add(g); CND.push({ g, u, i, top: hi }); }
  add(candG, [bar([-140, 6, -30], [140, 6, -30], 0.6, 5)], M.dark); }
function setCandles(t) { const u0 = (t - VO.m2 - 0.6) / 5.6; if (!Number.isFinite(u0)) return; for (const c of CND) { const k = clamp((u0 - c.u * 0.92) / 0.12); c.g.scale.set(1, Math.max(0.001, back(k, 1.4)), 1); c.g.visible = k > 0.001; } }
// ---------- D: the Capitol dome ----------
const domeG = grp();
{ const prof = [[0, 120], [8, 118], [16, 112], [22, 104], [28, 94], [33, 82], [36, 70], [38, 58]].map(([x, y]) => new THREE.Vector2(x, y)); add(domeG, [new THREE.LatheGeometry(prof, 40)], M.white);
  const rib = []; for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6; rib.push(bar([Math.cos(a) * 38, 58, Math.sin(a) * 38], [Math.cos(a) * 2, 118, Math.sin(a) * 2], 0.6, 4)); } add(domeG, rib, M.dark);
  add(domeG, [cyl(40, 26, 0, 34, 0, 40), cyl(44, 4, 0, 30, 0, 40), cyl(46, 6, 0, 56, 0, 40)], M.white);
  const cols = []; for (let k = 0; k < 16; k++) { const a = k * Math.PI / 8; cols.push(cyl(2.4, 24, Math.cos(a) * 42, 34, Math.sin(a) * 42, 8)); } add(domeG, cols, M.metal2);
  add(domeG, [cyl(8, 10, 0, 118, 0, 12), cone_(6, 16, 0, 126, 0)], M.white);
  add(domeG, [box(150, 34, 70, 0, 0, 0), box(190, 6, 90, 0, -6, 0), box(220, 6, 110, 0, -12, 0), box(250, 6, 130, 0, -18, 0)], M.white);
  const pc = []; for (let k = 0; k < 8; k++) pc.push(cyl(3.2, 30, -70 + k * 20, 0, 40, 10)); add(domeG, pc, M.metal2); add(domeG, [box(160, 6, 14, 0, 30, 40)], M.white);
  add(domeG, [bar([0, 142, 0], [0, 170, 0], 0.8, 5)], M.dark); add(domeG, [box(26, 14, 1.2, 14, 150, 0)], M.red);
  for (const sx of [-1, 1]) add(domeG, [box(70, 24, 60, sx * 120, 0, 0), box(80, 5, 70, sx * 120, 24, 0)], M.white); }
function cone_(r, h, x, y, z) { return new THREE.ConeGeometry(r, h, 10).translate(x, y + h / 2, z); }
// ---------- E: the balance scale: proven (left, heavier) against unproven (right, lighter) ----------
const scaleG = grp(), scaleBeam = new THREE.Group(), panL = new THREE.Group(), panR = new THREE.Group(); scaleG.add(scaleBeam, panL, panR);
{ add(scaleG, [cyl(4, 130, 0, 0, 0, 14), cyl(34, 6, 0, -6, 0, 28), box(110, 6, 60, 0, -12, 0)], M.white); add(scaleG, [new THREE.SphereGeometry(8, 14, 10).translate(0, 134, 0)], M.dark);
  add(scaleBeam, [box(220, 5, 7, 0, -2.5, 0), cyl(3, 14, -110, 0, 0, 8), cyl(3, 14, 110, 0, 0, 8)], M.metal2);
  for (const [P_, col, hat] of [[panL, M.blue, false], [panR, M.redHatch, true]]) { add(P_, [cyl(36, 3, 0, 0, 0, 30), bar([-34, 3, 0], [0, 96, 0], 0.9, 5), bar([34, 3, 0], [0, 96, 0], 0.9, 5), bar([0, 3, 30], [0, 96, 0], 0.9, 5)], M.metal2);
    const bl = hat ? [box(16, 16, 16, 0, 3, 0)] : [box(16, 16, 16, -12, 3, 0), box(16, 16, 16, 12, 3, 6), box(16, 16, 16, 0, 19, 2)]; add(P_, bl, col); } }
function setScale(t) {
  const u = eio(seg(t, VO.z3 - 0.4, VO.z3 + 1.6)), th = 0.26 * u, mid = 134;     // left (proven) goes down
  scaleBeam.position.set(0, mid, 0); scaleBeam.rotation.z = th;
  panL.position.set(-110 * Math.cos(th), mid - 110 * Math.sin(th) - 96, 0); panR.position.set(110 * Math.cos(th), mid + 110 * Math.sin(th) - 96, 0);
}
// ---------- scene switch + cameras ----------
const mainCam = new THREE.PerspectiveCamera(18, PX / PY, 1, 30000);
const tgtV = new THREE.Vector3();
function camFrom(arr, jit, cam = mainCam) {
  const [az, el, ld, lx, ly, lz, ox, oy] = arr; const dist = Math.exp(ld); tgtV.set(lx, ly, lz); const a = az * Math.PI / 180, e = el * Math.PI / 180;
  cam.position.set(tgtV.x + Math.sin(a) * Math.cos(e) * dist, tgtV.y + Math.sin(e) * dist, tgtV.z + Math.cos(a) * Math.cos(e) * dist); cam.up.set(0, 1, 0); cam.lookAt(tgtV);
  cam.near = clamp(dist * 0.02, 0.5, 60); cam.far = 30000; cam.updateMatrixWorld(); cam.setViewOffset(PX, PY, ox + jit[0], oy + jit[1], PX, PY); cam.updateProjectionMatrix(); return cam;
}
const lerpA = (a, b, u) => a + (b - a) * clamp(u);
const lonAz = lon => Math.atan2(Math.cos(lon * Math.PI / 180), -Math.sin(lon * Math.PI / 180)) * 180 / Math.PI;
const W3 = { A: [0, VO.n1 - 0.3], B: SEC.s4, C: SEC.s7, D: SEC.s9, E: SEC.s10 };
function which3D(t) { for (const [k, [a, b]] of Object.entries(W3)) if (t >= a - 0.1 && t <= b + 0.1) return k; return null; }
function show3D(k) { chipG.visible = k === 'A'; globeG.visible = k === 'B'; candG.visible = k === 'C'; domeG.visible = k === 'D'; scaleG.visible = k === 'E'; }
function camAt3(k, t, jit) {
  const u = (a, b) => seg(t, a, b);
  if (k === 'A') return camFrom([lerpA(24, 82, u(0, 19)), lerpA(30, 24, u(0, 19)), L_(1150), 0, 52, 0, -520, 100], jit);
  if (k === 'B') { const t0 = SEC.s4[0]; const a1 = lonAz(-100), a2 = lonAz(104);   // from the US, across to Singapore, then China; the camera turns the globe toward each
    const az = t < t0 + 3.0 ? lerpA(-32, -6, u(t0, t0 + 3.0)) : lerpA(-6, -150, eio(u(t0 + 3.0 + 1.0, t0 + 3.0 + 6.0))); const el = lerpA(26, 14, u(t0 + 4, t0 + 10));
    return camFrom([az + (t > t0 + 9 ? lerpA(0, -12, u(t0 + 9, t0 + 18)) : 0), el, L_(1010), 0, 0, 0, -470, 120], jit); }
  if (k === 'C') return camFrom([lerpA(-34, 24, u(SEC.s7[0], SEC.s7[1])), lerpA(18, 28, u(SEC.s7[0], SEC.s7[1])), L_(900), 0, 66, 0, -330, 80], jit);
  if (k === 'D') return camFrom([lerpA(-26, 34, u(SEC.s9[0], SEC.s9[1])), 10, L_(1100), 0, 90, 0, -700, 100], jit);
  return camFrom([lerpA(-18, 18, u(SEC.s10[0], SEC.s10[1])), 10, L_(1400), 0, 105, 0, 0, 60], jit);
}
function setScene3D(k, t) { show3D(k); if (k === 'A') setChip(t); if (k === 'B') setGlobe(t); if (k === 'C') setCandles(t); if (k === 'E') setScale(t); root.updateMatrixWorld(true); }
const proj3 = (v, cam = mainCam) => { const p = v.clone().project(cam); return [(p.x + 1) / 2 * PX, (1 - p.y) / 2 * PY, p.z]; };
