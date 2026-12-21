/* RETURN TO SENDER - 2D cel-style rigs and sets. World units = pixels of a 1920x1080 wide shot. */
const W = 1920, H = 1080, FPS = 24;
const cv = document.getElementById('c'), MAIN = cv.getContext('2d');
let c = MAIN;                                 // drawing target; layers swap it
const INK = '#171219';
let Z = 1;                                    // camera zoom, keeps line weight steady on screen
const LW = (m = 1) => 2.3 * m / Z;

function paint(f, l = 1) { if (f) { c.fillStyle = f; c.fill(); } if (l) { c.lineWidth = LW(l); c.strokeStyle = INK; c.lineJoin = c.lineCap = 'round'; c.stroke(); } }
function path(p) { c.beginPath(); p.forEach((q, i) => i ? c.lineTo(...q) : c.moveTo(...q)); c.closePath(); }
function poly(p, f, l = 1) { path(p); paint(f, l); }
function smooth(p, t = 1) {
  const n = p.length; c.beginPath(); c.moveTo(...p[0]);
  for (let i = 0; i < n; i++) { const a = p[(i - 1 + n) % n], b = p[i], d = p[(i + 1) % n], e = p[(i + 2) % n];
    c.bezierCurveTo(b[0] + (d[0] - a[0]) / 6 * t, b[1] + (d[1] - a[1]) / 6 * t, d[0] - (e[0] - b[0]) / 6 * t, d[1] - (e[1] - b[1]) / 6 * t, d[0], d[1]); }
  c.closePath();
}
function blob(p, f, l = 1, t = 1) { smooth(p, t); paint(f, l); }
function rect(x, y, w, h, f, l = 1, r = 0) { c.beginPath(); r ? c.roundRect(x, y, w, h, r) : c.rect(x, y, w, h); paint(f, l); }
function ell(x, y, rx, ry, f, l = 1, rot = 0) { c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, 7); paint(f, l); }
function line(p, col = INK, w = LW()) { c.beginPath(); c.moveTo(...p[0]); if (p.length === 3) c.quadraticCurveTo(...p[1], ...p[2]); else p.slice(1).forEach(q => c.lineTo(...q)); c.strokeStyle = col; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.stroke(); }
function clip(fn, body) { c.save(); fn(); c.clip(); body(); c.restore(); }
function at(x, y, s, rot, body, flip = 1) { c.save(); c.translate(x, y); c.rotate(rot); c.scale(s * flip, s); const o = Z; Z *= s; body(); Z = o; c.restore(); }
function text(t, x, y, size, col, align = 'center', font = 'DejaVu Sans Mono', weight = 'bold') { c.fillStyle = col; c.font = `${weight} ${size}px "${font}"`; c.textAlign = align; c.textBaseline = 'middle'; c.fillText(t, x, y); }
function limb(segs, col) {
  for (const pass of [0, 1]) for (const [a, b, wa, wb] of segs) {
    const g = Math.atan2(b[1] - a[1], b[0] - a[0]), nx = -Math.sin(g), ny = Math.cos(g);
    c.beginPath(); c.moveTo(a[0] + nx * wa / 2, a[1] + ny * wa / 2); c.lineTo(b[0] + nx * wb / 2, b[1] + ny * wb / 2);
    c.arc(b[0], b[1], wb / 2, g + Math.PI / 2, g - Math.PI / 2, true); c.lineTo(a[0] - nx * wa / 2, a[1] - ny * wa / 2);
    c.arc(a[0], a[1], wa / 2, g - Math.PI / 2, g + Math.PI / 2, true); c.closePath();
    if (!pass) { c.strokeStyle = INK; c.lineWidth = LW(2); c.stroke(); } else { c.fillStyle = col; c.fill(); }
  }
}

/* ---- colour and layer helpers ---- */
const tone = (hex, k) => '#' + [1, 3, 5].map(i => { const v = parseInt(hex.slice(i, i + 2), 16); return Math.round(Math.max(0, Math.min(255, k < 0 ? v * (1 + k) : v + (255 - v) * k))).toString(16).padStart(2, '0'); }).join('');
function lin(x0, y0, x1, y1, stops) { const g = c.createLinearGradient(x0, y0, x1, y1); stops.forEach((q, i) => g.addColorStop(q[1] ?? i / (stops.length - 1), q[0])); return g; }
function rad(x, y, r0, r1, a, b) { const g = c.createRadialGradient(x, y, r0, x, y, r1); g.addColorStop(0, a); g.addColorStop(1, b); return g; }
function glow(x, y, r, col, a = 1) { c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = a; c.fillStyle = rad(x, y, 0, r, col, 'rgba(0,0,0,0)'); c.fillRect(x - r, y - r, r * 2, r * 2); c.restore(); }
const POOL = [];
function layer(i) { let l = POOL[i]; if (!l) l = POOL[i] = document.createElement('canvas'); if (l.width !== cv.width || l.height !== cv.height) { l.width = cv.width; l.height = cv.height; } const x = l.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-over'; x.filter = 'none'; x.clearRect(0, 0, l.width, l.height); return [l, x]; }
/* draw fn out of focus (depth of field) */
function soft(px, fn) { const prev = c, m = c.getTransform(), [l, x] = layer(0); x.setTransform(m); c = x; fn(); c = prev; c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.filter = `blur(${px}px)`; c.drawImage(l, 0, 0); c.restore(); }
/* scene light: rim colour, the side it comes from, strength of the shadow side */
const LIGHT0 = { rim: '#a9d4ee', side: 1, rimA: .5, shade: .46, warm: .10, cast: .30 };
let LIGHT = Object.assign({}, LIGHT0);

/* smooth tube through joints with a width at each, as two edges */
function edges(pts, w) {
  const L = [], R = [];
  pts.forEach((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], g = Math.atan2(b[1] - a[1], b[0] - a[0]), nx = -Math.sin(g) * w[i] / 2, ny = Math.cos(g) * w[i] / 2; L.push([p[0] + nx, p[1] + ny]); R.push([p[0] - nx, p[1] - ny]); });
  return [L, R];
}
function through(p, move = true) { if (move) c.moveTo(...p[0]); else c.lineTo(...p[0]); for (let i = 0; i < p.length - 1; i++) { const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)]; c.bezierCurveTo(b[0] + (d[0] - a[0]) / 6, b[1] + (d[1] - a[1]) / 6, d[0] - (e[0] - b[0]) / 6, d[1] - (e[1] - b[1]) / 6, d[0], d[1]); } }
function tube(pts, w) { const [L, R] = edges(pts, w), r = [...R].reverse(); c.beginPath(); through(L); const e = pts.length - 1, g = Math.atan2(pts[e][1] - pts[e - 1][1], pts[e][0] - pts[e - 1][0]); c.quadraticCurveTo(pts[e][0] + Math.cos(g) * w[e] * .25, pts[e][1] + Math.sin(g) * w[e] * .25, ...r[0]); through(r, false); const g0 = Math.atan2(pts[0][1] - pts[1][1], pts[0][0] - pts[1][0]); c.quadraticCurveTo(pts[0][0] + Math.cos(g0) * w[0] * .3, pts[0][1] + Math.sin(g0) * w[0] * .3, ...L[0]); c.closePath(); }
const mid = (a, b, k = .5) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];

/* ================= PEOPLE =================
   Figure local space: feet at (0,0), standing height about 710. */
const CAST = {
  leah:   { skin: '#b98260', sh: '#955f45', hair: '#2b1a14', hairStyle: 'pony', top: '#44474f', coat: '#27335a', legs: '#51749a', shoes: '#33333a', lip: '#9a514c', iris: '#5a3420', tear: true, fem: true },
  daniel: { skin: '#ac7856', sh: '#885a40', hair: '#1f1410', hairStyle: 'short', beard: true, tired: true, top: '#72767f', legs: '#31343d', shoes: '#222126', lip: '#84483f', iris: '#43281a', wrists: true },
  elder:  { skin: '#bb9077', sh: '#976e58', hair: '#c3c5cb', hairStyle: 'bald', tired: true, top: '#837661', legs: '#5b5751', shoes: '#7a3f38', lip: '#8d5c54', iris: '#46443c', slippers: true },
  cyclist:{ skin: '#cfa183', sh: '#ab8064', hair: '#77422a', hairStyle: 'bob', tired: true, top: '#96503f', legs: '#383a43', shoes: '#2b2b30', lip: '#a25c55', iris: '#4a6147', helmet: true, fem: true },
  driver: { skin: '#85573d', sh: '#66422d', hair: '#161111', hairStyle: 'short', tired: true, top: '#35655e', legs: '#2e3038', shoes: '#222126', lip: '#66372f', iris: '#31190e', bag: true },
};
function eyeShape(x, y, o, gx, gy, k, sx, side) {
  c.save(); c.translate(x, y); c.scale(sx, 1);
  const lid = tone(k.skin, -.42);
  if (o < .12) { line([[-12, 0], [0, 4], [12, -1]], INK, LW(1.2)); c.restore(); return; }
  const h = 7.2 * o, lens = () => { c.beginPath(); c.moveTo(-12.5, 1); c.bezierCurveTo(-7, -h * 1.25, 6, -h * 1.3, 12.5, -1); c.bezierCurveTo(7, h * .95, -6, h, -12.5, 1); c.closePath(); };
  lens(); c.fillStyle = '#e9e2da'; c.fill();
  clip(lens, () => { c.fillStyle = lin(0, -h, 0, h, [['rgba(70,45,50,.55)'], ['rgba(70,45,50,0)'], ['rgba(70,45,50,0)']]); c.fillRect(-14, -h - 2, 28, h * 2 + 4);
    ell(gx, gy - .4, 6.2, 6.2, tone(k.iris, -.45), 0); ell(gx, gy - .4, 5, 5, k.iris, 0); ell(gx + .4, gy + 1.6, 3.4, 2.4, tone(k.iris, .3), 0); ell(gx, gy - .4, 2.6, 2.6, '#0a0505', 0); ell(gx - 2.2, gy - 2.6, 1.7, 1.7, '#fff', 0); ell(gx + 2.4, gy + 1.6, .9, .9, 'rgba(255,255,255,.7)', 0); });
  c.beginPath(); c.moveTo(-13, 1); c.bezierCurveTo(-7, -h * 1.3, 6, -h * 1.38, 13.5, -1.5); c.lineWidth = LW(k.fem ? 1.5 : 1.15); c.strokeStyle = INK; c.lineCap = 'round'; c.stroke();
  if (k.fem) line([[side * 12.5, -1], [side * 16.5, -4]], INK, LW(.9));
  line([[-9, h * .7 + 1], [0, h * .95 + 1.4], [9, h * .6]], lid, 1.2);
  line([[-11, -h * 1.1 - 2.5], [0, -h * 1.45 - 4.5], [11, -h * 1.1 - 3]], lid, 1.3);
  c.restore();
}
function mouthShape(x, y, open, mood, k) {
  const d = mood === 'sad' ? 3.5 : mood === 'smile' ? -4 : mood === 'tense' ? .8 : 0, w = (k.fem ? 13 : 14) - open * 2, o = open * 11;
  const up = () => { c.beginPath(); c.moveTo(x - w, y + d); c.quadraticCurveTo(x - 7, y - 4, x - 2.5, y - 3); c.quadraticCurveTo(x, y - 1.6, x + 2.5, y - 3); c.quadraticCurveTo(x + 7, y - 4, x + w, y + d); c.quadraticCurveTo(x, y + .6, x - w, y + d); c.closePath(); };
  if (open > .05) { c.beginPath(); c.moveTo(x - w, y + d); c.quadraticCurveTo(x, y - 1, x + w, y + d); c.bezierCurveTo(x + w * .6, y + o + 3, x - w * .6, y + o + 3, x - w, y + d); c.closePath(); paint('#3a1213', .5);
    if (open > .3) { c.fillStyle = '#e6ded2'; c.fillRect(x - w * .55, y - .2, w * 1.1, 2.6); } if (open > .55) ell(x, y + o * .8, w * .45, 2.6, '#8a3b3d', 0); }
  up(); c.fillStyle = tone(k.lip, -.18); c.fill();
  c.beginPath(); c.moveTo(x - w * .78, y + d * .5 + o * .55 + 1); c.quadraticCurveTo(x, y + o + 10, x + w * .78, y + d * .5 + o * .55 + 1); c.quadraticCurveTo(x, y + o + 2.6, x - w * .78, y + d * .5 + o * .55 + 1); c.closePath(); c.fillStyle = k.lip; c.fill();
  line([[x - 5, y + o + 4.6], [x, y + o + 5.2], [x + 4, y + o + 4.6]], tone(k.lip, .3), 1.4);
  if (open <= .05) line([[x - w, y + d], [x, y + 1.2], [x + w, y + d]], tone(k.lip, -.55), LW(.8));
}
function hairFill(k, x0 = -60, y0 = -80, x1 = 40, y1 = 70) { return lin(x0, y0, x1, y1, [[tone(k.hair, .16), 0], [k.hair, .35], [tone(k.hair, -.3), 1]]); }
function strands(list, col, w = 1.25) { for (const p of list) line(p, col, w); }
/* head local: centre (0,0), about 130 tall */
function head(k, p = {}) {
  const { turn = 0, look = [0, 0], open = 1, brow = 0, worry = 0, mouth = 0, mood = 'flat', nod = 0, wrong = 0, t = 0 } = p;
  const dx = turn * 17, dy = nod * 12, hl = tone(k.hair, .11), sway = Math.sin(t * 1.3) * 1.5;
  if (k.hairStyle === 'pony') { blob([[26 - dx, -52], [62 - dx, -34], [74 - dx + sway, 14], [68 - dx + sway, 64], [52 - dx + sway * 2, 106], [46 - dx, 70], [40 - dx, 26], [30 - dx, -10]], hairFill(k), 1);
    strands([[[52 - dx, -28], [70 - dx, 24], [56 - dx + sway * 2, 90]], [[42 - dx, -20], [58 - dx, 30], [50 - dx + sway, 72]]], hl); }
  if (k.hairStyle === 'bob') blob([[-58, -30], [-42, -70], [42, -70], [58, -30], [60, 52], [36, 56], [30, 0], [-30, 0], [-36, 56], [-60, 52]], hairFill(k), 1);
  for (const s of [-1, 1]) { const ex = s * 46 - dx * .45; ell(ex, 7, 8.5, 14, lin(ex - 8, 0, ex + 8, 0, [[k.skin], [k.sh]]), .8, s * .12); line([[ex - s, -1], [ex + s * 3.5, 6], [ex - s, 14]], k.sh, 1.8); }
  /* jaw shifts toward the side the head turns to */
  const q = (x, y) => [x + dx * (.16 + Math.max(0, y) / 130) - (Math.sign(x) === Math.sign(turn) ? turn * 5 : 0), y];
  const jw = k.fem ? 1 : 1.07;
  const face = [q(-45, -24), q(-39, -55), q(0, -66), q(39, -55), q(45, -24), q(44 * jw, 12), q(35 * jw, 40), q(18 * jw, 59), q(0, 65), q(-18 * jw, 59), q(-35 * jw, 40), q(-44 * jw, 12)];
  smooth(face); c.fillStyle = k.skin; c.fill();
  clip(() => smooth(face), () => {
    c.fillStyle = lin(-48, -30, 52, 30, [['rgba(255,232,205,.20)', 0], ['rgba(255,232,205,0)', .45], ['rgba(60,22,30,0)', .55], ['rgba(60,22,30,.30)', 1]]); c.fillRect(-80, -90, 160, 180);
    blob([[30 + dx * .4, -44], [62, -40], [62, 70], [6 + dx, 70], [30 + dx, 40], [37 + dx * .6, 8]], 'rgba(80,32,32,.22)', 0);
    for (const s of [-1, 1]) { c.fillStyle = rad(s * 26 + dx, 17 + dy * .5, 2, 19, 'rgba(178,62,58,.11)', 'rgba(178,62,58,0)'); c.fillRect(-70, -20, 140, 80);
      c.fillStyle = rad(s * 21 + dx, -9 + dy, 3, 21, k.tired ? 'rgba(62,22,40,.40)' : 'rgba(80,32,36,.22)', 'rgba(80,32,36,0)'); c.fillRect(-70, -45, 140, 70); }
    if (k.beard) { blob([[-50, 6], [-32, 28], [-16 + dx, 31], [dx, 33], [16 + dx, 31], [32, 28], [50, 6], [50, 56], [20, 76], [-20, 76], [-50, 56]], 'rgba(36,22,18,.90)', 0);
      for (let i = 0; i < 90; i++) { const u = Math.sin(i * 91.7) * 4375.85, v = Math.sin(i * 47.3) * 9631.1, x = (u - Math.floor(u)) * 84 - 42 + dx * .6, y = 30 + (v - Math.floor(v)) * 34; line([[x, y], [x + x * .03, y + 4]], 'rgba(120,86,70,.55)', 1); } }
    if (k.tired) for (const s of [-1, 1]) line([[s * 10 + dx, 4 + dy], [s * 21 + dx, 9 + dy], [s * 32 + dx, 3 + dy]], tone(k.skin, -.3), 1.5);
  });
  smooth(face); paint(null, 1);
  const far = s => 1 - (Math.sign(s) === Math.sign(turn) ? Math.abs(turn) * .22 : 0);
  for (const s of [-1, 1]) eyeShape(s * 20.5 * far(s) + dx, -7 + dy, open * (k.tired ? .78 : 1), look[0], look[1], k, far(s) * .98, s);
  const bc = k.hairStyle === 'bald' ? '#9a9ca2' : tone(k.hair, .06);
  for (const s of [-1, 1]) { const f = far(s), ix = s * 8 * f + dx, mx = s * 22 * f + dx, ox = s * 35 * f + dx, iy = -21 + dy - brow - worry * 6, my = -27 + dy - brow - worry * 2, oy = -21 + dy - brow + worry * 2, th = k.fem ? 4.6 : 6.4;
    c.beginPath(); c.moveTo(ix, iy - th / 2); c.quadraticCurveTo(mx, my - th * .7, ox, oy); c.quadraticCurveTo(mx, my + th * .5, ix, iy + th / 2); c.closePath(); c.fillStyle = bc; c.fill(); }
  const nx = dx * 1.28, ns = turn < 0 ? -1 : 1;
  blob([[nx + ns * 1, -8 + dy], [nx + ns * 6, 10 + dy], [nx + ns * 9, 21 + dy], [nx + ns * 3, 24 + dy], [nx + ns * 2, 8 + dy]], 'rgba(90,36,30,.20)', 0);
  line([[nx + ns * 1, -6 + dy], [nx + ns * 4.5, 12 + dy], [nx + ns * 7, 19 + dy]], tone(k.skin, -.28), 1.7);
  line([[nx - 8, 20.5 + dy], [nx - 3.5, 25.5 + dy], [nx, 25 + dy]], tone(k.skin, -.45), LW(.9)); line([[nx, 25 + dy], [nx + 4, 26 + dy], [nx + 8.5, 20.5 + dy]], tone(k.skin, -.45), LW(.9));
  ell(nx - ns * 1.5, 17 + dy, 3, 4.5, 'rgba(255,230,205,.28)', 0);
  line([[dx + nx * .1, 29 + dy], [dx + nx * .12, 34 + dy]], 'rgba(90,40,30,.20)', 2);
  if (wrong > 0) { const w = 15 + wrong * 14, mx = dx * 1.2; const m = [[mx - w, 40], [mx - w * .4, 34 - wrong * 3], [mx + w * .4, 34 - wrong * 3], [mx + w, 40], [mx + w * .75, 56 + wrong * 40], [mx, 66 + wrong * 60], [mx - w * .75, 56 + wrong * 40]];
    blob(m, rad(mx, 60 + wrong * 20, 4, 60, '#000000', '#2a0709'), 1.2); for (let i = -3; i <= 3; i++) { const x = mx + i * w * .24; poly([[x - 2.6, 36 - wrong * 2], [x + 2.6, 36 - wrong * 2], [x, 46 + wrong * 5 + Math.abs(i % 2) * 3]], '#d8cfbd', .4); } }
  else mouthShape(dx + nx * .18, 41 + dy * .7, mouth, mood, k);
  line([[dx * 1.1 - 9, 57 + dy * .3], [dx * 1.1, 59.5 + dy * .3], [dx * 1.1 + 9, 57 + dy * .3]], 'rgba(70,28,25,.22)', 2);
  /* hair on top */
  const hf = hairFill(k);
  if (k.hairStyle === 'pony') { blob([[-49, 14], [-57, -30], [-40, -66], [-4, -82], [34, -76], [54, -50], [57, -14], [49, 14], [44, -16], [36, -34], [18, -46], [0 + dx * .3, -55], [-14, -42], [-30, -34], [-42, -16]], hf, 1, .85);
    strands([[[dx * .3 + 2, -57], [-24, -56], [-44, -22]], [[dx * .3, -68], [-32, -62], [-52, -20]], [[dx * .3 + 6, -62], [30, -56], [46, -22]], [[dx * .3 + 4, -74], [36, -66], [52, -30]], [[-6, -78], [-42, -60], [-50, -34]]], hl);
    line([[-24 + dx * .3, -44], [-48 + dx * .2, -6], [-41 + dx * .4 + sway, 34]], k.hair, 2.6); line([[24 + dx * .4, -46], [49, -16], [47 + sway, 24]], k.hair, 2);
    ell(52 - dx, -28, 8, 12, '#7c4247', .8, .35); }
  if (k.hairStyle === 'short') { blob([[-48, -2], [-54, -42], [-34, -70], [-12, -76], [6, -84], [22, -77], [40, -72], [54, -42], [48, -2], [43, -30], [30, -44], [12, -40], [-4, -49], [-22, -42], [-40, -36]], hf, 1, .8);
    strands([[[-36, -50], [-22, -66], [-6, -68]], [[-10, -56], [4, -72], [22, -68]], [[14, -52], [30, -64], [42, -52]], [[-44, -30], [-44, -48], [-34, -58]]], hl); }
  if (k.hairStyle === 'bald') { c.fillStyle = rad(-10 + dx * .3, -46, 2, 34, 'rgba(255,240,225,.30)', 'rgba(255,240,225,0)'); c.fillRect(-45, -66, 90, 45); for (const s of [-1, 1]) blob([[s * 42, -36], [s * 56, -24], [s * 53, 8], [s * 44, -6]], tone(k.hair, -.08), .8); line([[-20, -44], [0, -48], [20, -44]], k.sh, 1.6); line([[-14, -36], [0, -39], [14, -36]], k.sh, 1.3); }
  if (k.hairStyle === 'bob') { blob([[-54, 6], [-54, -46], [-24, -72], [26, -72], [54, -46], [54, 6], [42, -28], [16, -46], [-28, -38], [-44, -14]], hf, 1); strands([[[-6, -66], [-38, -52], [-48, -16]], [[4, -66], [34, -54], [46, -14]]], hl); }
}
/* pose: {turn, tilt, eyes..., armL:[elbow,hand], armR, handL, handR, phone:'L'|'R', coat:bool} */
function figureBody(who, k, p) {
  const br = p.breath || 0, coat = !!k.coat && p.coat !== false;
  const vol = (x0, x1, col) => lin(x0, 0, x1, 0, [[tone(col, .10), 0], [col, .45], [tone(col, -.28), 1]]);
  /* legs */
  for (const d of [-1, 1]) {
    const pts = [[d * 30, -365], [d * 36, -268], [d * 36, -188], [d * 39, -112], [d * 40, -30]], w = [62, 52, 41, 41, 29];
    tube(pts, w); paint(vol(d * 36 - 32, d * 36 + 32, k.legs), 1);
    line([[d * 34, -340], [d * 36, -188], [d * 40, -40]], tone(k.legs, -.22), 1.6);
    line([[d * 36 - 17, -200], [d * 36 - 2, -192], [d * 36 + 16, -201]], tone(k.legs, -.3), 1.8); line([[d * 36 - 14, -176], [d * 36 + 2, -180], [d * 36 + 13, -174]], tone(k.legs, -.3), 1.5);
    line([[d * 40 - 14, -52], [d * 40, -46], [d * 40 + 14, -55]], tone(k.legs, -.3), 1.8);
    if (k.tear && d === -1) { blob([[-52, -198], [-36, -201], [-22, -194], [-32, -183], [-46, -185]], k.skin, .5); for (const x of [-46, -39, -31]) line([[x, -199], [x + 3, -184]], '#dfe6ec', 1.3); line([[-54, -199], [-22, -195]], '#dfe6ec', 2); }
    blob([[d * 27, -38], [d * 52, -38], [d * 60, -20], [d * 74, -10], [d * 72, 1], [d * 34, 3], [d * 23, -4], [d * 24, -26]], vol(d * 20, d * 74, k.slippers ? '#8a4038' : k.shoes), 1);
    line([[d * 24, -7], [d * 48, -3], [d * 72, -6]], k.slippers ? '#5c2a26' : '#c7c6c2', 3.4);
    if (!k.slippers) for (const i of [0, 1, 2]) line([[d * (38 + i * 7), -34 + i * 6], [d * (50 + i * 6), -37 + i * 7]], '#b9b8b5', 1.8);
  }
  /* neck */
  const hy = -640 - br + (p.headY || 0);
  tube([[0, -543], [(p.headX || 0) * .5, -576], [(p.headX || 0), -598]], [44, 36, 38]); paint(lin(-22, 0, 22, 0, [[k.skin], [k.sh]]), 1);
  blob([[-20, -596], [20, -596], [18, -574], [0, -566], [-18, -576]], 'rgba(60,20,24,.32)', 0);
  /* torso */
  const t0 = k.fem ? 62 : 76, sw = k.fem ? 76 : 88;
  const torso = [[-24, -562], [-58, -550 - br], [-sw, -522 - br], [-t0, -462], [-t0 + 8, -420], [-t0 + 2, -352], [0, -346], [t0 - 2, -352], [t0 - 8, -420], [t0, -462], [sw, -522 - br], [58, -550 - br], [24, -562], [0, -542]];
  blob(torso, vol(-sw, sw, k.top), 1, .8);
  rect(-t0 + 2, -362, t0 * 2 - 4, 14, tone(k.top, -.2), .7, 4);
  line([[-22, -561], [0, -534], [22, -561]], tone(k.top, -.38), 6); line([[-19, -561], [0, -538], [19, -561]], tone(k.top, .1), 2);
  for (const d of [-1, 1]) { line([[d * 44, -470], [d * 22, -446], [d * 26, -416]], tone(k.top, -.24), 2); line([[d * 50, -392], [d * 28, -384], [d * 10, -390]], tone(k.top, -.24), 2); if (who === 'leah') line([[d * 7, -538], [d * 9, -510], [d * 8, -486]], '#b8b8bc', 2.2); }
  /* open work coat */
  const hem = -200;
  if (coat) for (const d of [-1, 1]) {
    const panel = [[d * 22, -564], [d * 62, -554 - br], [d * 92, -522 - br], [d * 80, -440], [d * 76, -372], [d * 92, -280], [d * 104, hem], [d * 70, hem + 12], [d * 30, hem + 4], [d * 30, -340], [d * 26, -440], [d * 17, -520]];
    blob(panel, vol(-112, 112, k.coat), 1, .55);
    line([[d * 36, -350], [d * 36, -270], [d * 42, hem + 6]], tone(k.coat, -.35), 2.2); line([[d * 68, -340], [d * 56, -290], [d * 74, -236]], tone(k.coat, -.28), 2); line([[d * 70, -386], [d * 44, -374], [d * 36, -380]], tone(k.coat, -.3), 2);
    poly([[d * 20, -564], [d * 56, -552], [d * 66, -522], [d * 50, -512], [d * 58, -500], [d * 24, -440], [d * 17, -520]], lin(d * 18, -560, d * 66, -450, [[tone(k.coat, .14)], [tone(k.coat, -.12)]]), 1);
    rect(d > 0 ? 44 : -82, -322, 38, 46, tone(k.coat, -.1), .8, 4); poly([[d * 41, -324], [d * 85, -324], [d * 81, -310], [d * 63, -304], [d * 45, -310]], tone(k.coat, .06), .8);
    if (d > 0) for (const y of [-430, -370, -310]) ell(34, y, 4.5, 4.5, '#10162a', .5);
  }
  if (coat) { rect(-74, -470, 36, 15, lin(-74, -470, -38, -455, [['#dfe3ea'], ['#9ea4b0']]), .7, 2); line([[-69, -464], [-44, -464]], '#2b3040', 1.6); line([[-69, -459], [-52, -459]], '#2b3040', 1.2); }
  if (k.bag) { line([[-62, -546], [70, -396]], '#15161a', 15); line([[-62, -546], [70, -396]], '#33353c', 7); rect(14, -428, 116, 110, lin(14, -428, 130, -318, [['#d8623a'], ['#94381d']]), 1, 14); rect(14, -428, 116, 30, '#a8421f', .8, 14); rect(56, -408, 32, 14, '#20242c', .8, 3); }
  /* arms: one continuous sleeve each, joined into the shoulder */
  const col = coat ? k.coat : k.top;
  const arm = (d, a, hand) => {
    const sh = [d * (sw - 17), -515 - br], el = a[0], wr = a[1], pts = [sh, mid(sh, el), el, mid(el, wr), wr], w = coat ? [50, 44, 40, 37, 31] : [44, 36, 33, 29, 23];
    const [L, R] = edges(pts, w), inner = d < 0 ? R : L, outer = d < 0 ? L : R;
    const x0 = coat ? -112 : -sw - 14, x1 = -x0;
    const bend = Math.abs(Math.atan2(Math.sin(Math.atan2(wr[1] - el[1], wr[0] - el[0]) - Math.atan2(el[1] - sh[1], el[0] - sh[0])), Math.cos(Math.atan2(wr[1] - el[1], wr[0] - el[0]) - Math.atan2(el[1] - sh[1], el[0] - sh[0]))));
    if (bend > 1.2) {                                        // sharply bent: upper arm, then forearm over it
      for (const [q, v] of [[pts.slice(0, 3), w.slice(0, 3)], [pts.slice(2), w.slice(2)]]) { tube(q, v); paint(vol(x0, x1, col), 1); }
    } else {
    tube(pts, w); c.fillStyle = vol(x0, x1, col); c.fill();
    c.beginPath(); through(inner.slice(1)); c.strokeStyle = INK; c.lineWidth = LW(); c.stroke();
    c.beginPath(); c.moveTo(d * (sw - 24), -546 - br); c.quadraticCurveTo(outer[0][0] - d * 3, outer[0][1] - 12, ...outer[0]); through(outer, false); c.stroke();
    }
    const g = Math.atan2(wr[1] - el[1], wr[0] - el[0]) - Math.PI / 2;
    line([mid(el, sh, .12), [el[0] - d * 6, el[1] - 4]], tone(col, -.34), 2); line([mid(el, wr, .1), [el[0] - d * 8, el[1] + 10]], tone(col, -.34), 2);
    at(wr[0], wr[1], 1, g, () => { rect(-w[4] / 2 - 1, -12, w[4] + 2, 13, tone(col, -.16), .8, 4); });
    if (k.wrists) at(wr[0], wr[1], 1, g, () => { ell(0, 5, 11, 4.5, '#b0493f', 0); });
    hand2(wr[0], wr[1], g, d, hand || 'relax', k);
  };
  const aL = p.armL || [[-101, -424], [-101, -322]], aR = p.armR || [[101, -424], [101, -322]];
  arm(-1, aL, p.handL); arm(1, aR, p.handR);
  if (p.phone) { const h = (p.phone === 'L' ? aL : aR)[1], d = p.phone === 'L' ? -1 : 1; at(h[0] - d * 4, h[1] - 20, 1, p.phoneRot || d * -.12, () => { rect(-16, -34, 32, 60, lin(-16, -34, 16, 26, [['#3a3d46'], ['#0b0c10']]), 1, 6); rect(-12, -29, 24, 48, p.phoneLit ? lin(0, -29, 0, 19, [['#e4f5ff'], ['#8fc4ee']]) : '#1b2230', 0, 3); });
    at(h[0], h[1] - 4, 1, 0, () => { for (let i = 0; i < 3; i++) limb([[[d * 8, -14 + i * 10], [-d * 14, -12 + i * 10], 10, 8]], k.skin); }); }
  if (k.helmet) { const h = aR[1]; at(h[0] + 4, h[1] + 40, 1, .15, () => { c.beginPath(); c.arc(0, 0, 44, Math.PI, 0); c.closePath(); paint(lin(-44, -40, 44, 0, [['#eec54a'], ['#a77d1c']]), 1); for (const x of [-18, 6, 26]) line([[x, -8], [x - 4, -34]], '#7c5c14', 5); line([[-40, 0], [0, 22], [40, 0]], INK, 4); }); }
  at(p.headX || 0, hy, .98, p.tilt || 0, () => head(k, p));
  if (coat) for (const d of [-1, 1]) poly([[d * 18, -573], [d * 45, -566], [d * 56, -540], [d * 34, -543], [d * 20, -557]], tone(k.coat, .05), .9);
}
function figure(who, x, y, s, p = {}) {
  const k = CAST[who], dest = c, m = dest.getTransform(), [A, a] = layer(1), [B, b] = layer(2);
  a.setTransform(m); c = a;
  at(x, y, s, 0, () => figureBody(who, k, p));
  const k2 = m.a * s;                                               // figure units to device pixels
  const cx = m.a * x + m.e, fy = m.d * y + m.f, top = fy - 710 * k2;
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-atop';
  const near = cx + LIGHT.side * 120 * k2, away = cx - LIGHT.side * 120 * k2;
  c.fillStyle = lin(away, 0, near, 0, [[`rgba(10,10,34,${LIGHT.shade})`, 0], ['rgba(10,10,34,0.06)', .55], [`rgba(255,226,190,${LIGHT.warm})`, 1]]); c.fillRect(0, 0, A.width, A.height);
  c.fillStyle = lin(0, top, 0, fy, [['rgba(8,8,24,0)', 0], ['rgba(8,8,24,0)', .45], ['rgba(8,8,24,.42)', 1]]); c.fillRect(0, 0, A.width, A.height);
  c.restore();
  b.drawImage(A, 0, 0); b.globalCompositeOperation = 'destination-out'; b.drawImage(A, -LIGHT.side * 3.2 * k2, 2 * k2); b.globalCompositeOperation = 'source-in'; b.fillStyle = LIGHT.rim; b.fillRect(0, 0, B.width, B.height);
  c = dest; c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
  if (LIGHT.cast) { c.save(); c.filter = `brightness(0) blur(${Math.max(2, 9 * k2)}px)`; c.globalAlpha = LIGHT.cast; c.drawImage(A, -LIGHT.side * 30 * k2, -6 * k2); c.restore();
    c.fillStyle = rad(cx, fy, 0, 120 * k2, 'rgba(0,0,0,.55)', 'rgba(0,0,0,0)'); c.save(); c.translate(cx, fy); c.scale(1, .17); c.translate(-cx, -fy); c.fillRect(cx - 130 * k2, fy - 130 * k2, 260 * k2, 260 * k2); c.restore(); }
  c.drawImage(A, 0, 0); c.globalAlpha = LIGHT.rimA; c.drawImage(B, 0, 0); c.restore();
}
/* hand hanging from a wrist: one silhouette with separated fingers */
function hand2(x, y, ang, side, type, k) {
  at(x, y, 1, ang, () => {
    c.scale(side, 1); const L = type === 'open' ? 1.18 : type === 'fist' || type === 'hold' ? .68 : .96;
    const out = [[-11, -2], [11, -2], [14, 13], [13, 28 * L], [10, 39 * L], [5.5, 38 * L], [2, 43 * L], [-3, 41 * L], [-7, 42 * L], [-11, 36 * L], [-13, 22], [-13, 8]];
    const thumb = [[-9, 3], [-18, 12], [-21, type === 'open' ? 22 : 27], [-17, type === 'open' ? 26 : 31], [-13, 22], [-8, 16]];
    blob(thumb, tone(k.skin, -.06), 1, .8);
    blob(out, lin(-13, 0, 14, 0, [[tone(k.skin, .06)], [k.sh]]), 1, .7);
    for (const [fx, a] of [[5.5, 38], [-1, 41], [-7, 40]]) line([[fx + 1, 21 * L], [fx + .4, a * L - 1]], tone(k.skin, -.45), 1.4);
    line([[-8, 17], [-1, 20], [9, 17]], k.sh, 1.2);
  });
}
/* large close-up hand reaching out, crooked little finger and bitten nails (Daniel / the thing) */
function bigHand(x, y, s, k = CAST.daniel) {
  at(x, y, s, 0, () => {
    const segs = [[[260, 0], [60, 4], 118, 96], [[60, 4], [-20, 6], 100, 118], [[-30, -42], [-150, -52], 34, 28], [[-35, -6], [-170, -8], 35, 29], [[-30, 30], [-155, 36], 34, 28], [[-20, 62], [-96, 72], 30, 26], [[-96, 72], [-122, 98], 26, 24], [[20, -44], [-52, -96], 40, 30]];
    limb(segs, k.skin); for (const [px, py] of [[-150, -52], [-170, -8], [-155, 36], [-122, 98], [-52, -96]]) rect(px - 9, py - 5, 13, 10, '#d9a892', .6, 3);
    ell(96, 4, 14, 52, '#b0493f', 0);
  });
}

/* ================= SETS ================= */
const LOCK = { x: 1180, y: 250, w: 132, h: 150, cols: 4, rows: 4 };          // parcel wall
const L18 = [LOCK.x + 1 * LOCK.w, LOCK.y + 4 / 4 * LOCK.h * 2];              // column 2, row 3 = number 18
function rain(t, x0, y0, x1, y1, n, len, col) { clip(() => path([[x0, y0], [x1, y0], [x1, y1], [x0, y1]]), () => { for (let i = 0; i < n; i++) { const r = a => { const v = Math.sin(i * 127.1 + a) * 43758.5453; return v - Math.floor(v); }; const sp = 500 + r(1) * 500, x = x0 + r(2) * (x1 - x0), y = y0 + ((r(3) * (y1 - y0) + t * sp) % (y1 - y0 + len)) - len; line([[x, y], [x - len * .12, y + len * (.5 + r(4) * .5)]], col, 2); } }); }
function locker18(open, t, inner) {
  const [x, y] = L18, { w, h } = LOCK;
  if (open > 0) {
    rect(x, y, w, h, '#05060a', 1); poly([[x + 6, y + h - 6], [x + 30, y + h - 34], [x + w - 30, y + h - 34], [x + w - 6, y + h - 6]], '#12151d', .6); line([[x + 30, y + 26], [x + 30, y + h - 34], [x + w - 30, y + h - 34], [x + w - 30, y + 26]], '#1b2030', 2);
    if (inner) inner(x, y, w, h);
    const d = open * w * .62, sk = open * 22;                                  // door swings left on its hinge
    poly([[x, y], [x - d, y - sk], [x - d, y + h + sk], [x, y + h]], '#6f7885', 1);
  } else { rect(x, y, w, h, '#8b95a3', 1); ell(x + w - 20, y + h / 2, 6, 6, '#2a2f38', .7); }
}
const rnd = (i, a = 0) => { const v = Math.sin(i * 127.1 + a * 311.7) * 43758.5453; return v - Math.floor(v); };
function glass(t, x0, y0, x1, y1) {
  rect(x0, y0, x1 - x0, y1 - y0, lin(0, y0, 0, y1, [['#0b1224', 0], ['#22304c', .62], ['#141b2c', 1]]), 1);
  clip(() => path([[x0, y0], [x1, y0], [x1, y1], [x0, y1]]), () => {
    soft(5 * Z, () => {
      for (const [bx, by, bw] of [[120, 300, 130], [262, 380, 80], [420, 240, 150]]) { rect(bx, by, bw, 420, '#0a0f1c', 0); for (let i = 0; i < 24; i++) if (rnd(i, bx) > .62) rect(bx + 14 + (i % 4) * (bw - 30) / 4, by + 18 + Math.floor(i / 4) * 48, 14, 24, rnd(i, 2) > .5 ? '#d9a752' : '#7f9fb8', 0); }
      rect(x0, 640, x1 - x0, y1 - 640, '#172036', 0);
      line([[250, 330], [250, 660]], '#090c14', 9); ell(250, 326, 17, 11, '#ffd28a', 0);
    });
    glow(250, 328, 120, 'rgba(255,190,100,.55)'); glow(250, 720, 70, 'rgba(255,170,90,.30)');
    for (const [px, w, col] of [[250, 26, '255,176,90'], [470, 30, '110,160,215'], [150, 36, '214,160,80']]) for (let i = 0; i < 16; i++) { const y = 650 + i * 12, wob = Math.sin(t * 3 + i * 1.7) * 7; rect(px - w / 2 + wob, y, w * (1 - i / 30), 4, `rgba(${col},${.5 - i * .026})`, 0); }
    rain(t, x0, y0, x1, y1, 210, 66, 'rgba(180,208,240,.34)'); rain(t * .6, x0, y0, x1, y1, 80, 110, 'rgba(210,230,250,.18)');
    for (let i = 0; i < 90; i++) { const x = x0 + rnd(i, 1) * (x1 - x0), slide = rnd(i, 2) > .8 ? (t * (18 + rnd(i, 3) * 40)) % (y1 - y0) : 0, y = y0 + (rnd(i, 4) * (y1 - y0) + slide) % (y1 - y0), r = 1.4 + rnd(i, 5) * 2.8;
      ell(x, y, r, r * 1.35, 'rgba(150,185,220,.28)', 0); ell(x - r * .3, y - r * .4, r * .35, r * .35, 'rgba(235,245,255,.8)', 0); if (slide) line([[x, y - 26], [x, y - r]], 'rgba(170,200,230,.18)', r); }
  });
}
function lockerDoor(bx, by, n) {
  const { w, h } = LOCK;
  rect(bx, by, w, h, '#343b46', 0);
  rect(bx + 4, by + 4, w - 8, h - 8, lin(bx, by, bx + w, by + h, [['#a3adba', 0], ['#7f8a99', .55], ['#69737f', 1]]), .8, 5);
  line([[bx + 8, by + h - 9], [bx + 8, by + 8], [bx + w - 9, by + 8]], 'rgba(235,245,255,.40)', 2);
  for (let i = 0; i < 4; i++) line([[bx + 36, by + h - 34 + i * 6], [bx + w - 44, by + h - 34 + i * 6]], 'rgba(30,36,46,.55)', 2);
  ell(bx + w - 22, by + h / 2, 8, 8, lin(bx + w - 30, by + h / 2 - 8, bx + w - 14, by + h / 2 + 8, [['#d9dee6'], ['#39404b']]), .7); line([[bx + w - 22, by + h / 2 - 3], [bx + w - 22, by + h / 2 + 3]], '#14171d', 2);
  rect(bx + 14, by + 14, 40, 25, lin(0, by + 14, 0, by + 39, [['#eef0f3'], ['#c4c9d0']]), .6, 3); text(String(n), bx + 34, by + 27, 18, '#1c2027');
}
function lobby(t, o = {}) {
  const { open = 1, dim = 0, chair = [640, 860], screen = null, inner = null, doorOpen = 0 } = o;
  const flick = Math.sin(t * 17) + Math.sin(t * 5.3) > 1.82 ? .55 : 1;
  /* walls: paint, wainscot, skirting */
  rect(-400, -300, 2720, 1150, lin(0, -300, 0, 850, [['#1f2832', 0], ['#4f5f68', .42], ['#56666d', .75], ['#404d56', 1]]), 0);
  rect(-400, -300, 2720, 340, lin(0, -300, 0, 40, [['#141a22'], ['#2b343e']]), 0); line([[-400, 40], [2320, 40]], '#141920', 6);
  rect(-400, 628, 2720, 202, lin(0, 628, 0, 830, [['#35444b'], ['#27333a']]), 0); rect(-400, 620, 2720, 14, '#62727a', .7);
  for (let x = -360; x < 2300; x += 160) rect(x, 660, 120, 140, null, .5);
  rect(-400, 808, 2720, 24, '#1d252b', 1);
  for (let i = 0; i < 26; i++) { const x = rnd(i, 7) * 2000 - 40, y = 80 + rnd(i, 8) * 520; blob([[x, y], [x + 40 + rnd(i, 9) * 60, y + 6], [x + 30, y + 40], [x - 6, y + 26]], 'rgba(20,26,30,.07)', 0); }
  /* floor: polished tiles */
  rect(-400, 830, 2720, 600, lin(0, 830, 0, 1200, [['#4c4a47'], ['#77706a'], ['#4a4642']]), 0);
  for (let r = 0, y = 830; r < 7; r++) { const h = 34 + r * 20, step = 150 + r * 34; for (let i = -14; i < 16; i++) if ((i + r) % 2 === 0) { const x = 960 + i * step, x2 = 960 + i * (step + 34); poly([[x, y], [x + step, y], [x2 + step + 34, y + h], [x2, y + h]], 'rgba(20,18,22,.17)', 0); } line([[-400, y], [2320, y]], 'rgba(20,18,20,.45)', 2); y += h; }
  line([[-400, 830], [2320, 830]], INK, LW(1.6));
  /* glass street entrance */
  rect(78, 142, 524, 690, lin(78, 0, 602, 0, [['#4a525e'], ['#2b313a'], ['#424a55']]), 1.4, 6); rect(108, 172, 464, 660, '#0d1018', 1);
  glass(t, 112, 176, 568, 830);
  if (doorOpen) poly([[340, 172], [340 - 150 * doorOpen, 200], [340 - 150 * doorOpen, 862], [340, 830]], 'rgba(120,150,180,.35)', 1.2);
  else { rect(330, 172, 20, 658, lin(330, 0, 350, 0, [['#4d5662'], ['#1f242c']]), .8); for (const x of [308, 364]) rect(x, 462, 10, 112, lin(x, 0, x + 10, 0, [['#e1e8f0'], ['#6c7684']]), .7, 5); }
  poly([[150, 180], [232, 180], [128, 520], [114, 470]], 'rgba(220,235,255,.07)', 0); poly([[430, 180], [460, 180], [380, 560], [368, 530]], 'rgba(220,235,255,.05)', 0);
  rect(120, 92, 440, 46, '#1b2029', 1, 6); text('RESIDENTS ONLY', 340, 116, 22, '#98a4b2');
  /* caretaker desk, lamp, monitor */
  rect(700, 610, 300, 222, lin(700, 610, 1000, 832, [['#6b5140'], ['#3d2d23']]), 1); rect(680, 586, 340, 32, lin(0, 586, 0, 618, [['#8a6a52'], ['#5a4234']]), 1, 4);
  for (const x of [724, 862]) { rect(x, 646, 114, 140, '#4a372b', .8, 3); rect(x + 10, 656, 94, 120, null, .5, 2); ell(x + 57, 668, 5, 5, '#c9a862', .6); }
  rect(884, 510, 82, 74, '#14171e', 1, 6); rect(890, 516, 70, 56, '#1d3440', 0, 3); rect(912, 584, 26, 8, '#14171e', .6); rect(718, 566, 70, 22, '#cfc7b0', .8); line([[724, 572], [774, 572]], '#6d675a', 2);
  line([[996, 586], [996, 508], [956, 488]], '#20242c', 8); ell(950, 494, 25, 14, lin(930, 480, 970, 505, [['#f2d98e'], ['#9b7a34']]), 1, .3); glow(948, 512, 130, 'rgba(255,196,100,.34)');
  /* notice board */
  rect(694, 254, 252, 202, '#3b2a1e', 1, 4); rect(702, 262, 236, 186, '#7a5638', .6);
  for (let i = 0; i < 120; i++) ell(706 + rnd(i, 11) * 228, 266 + rnd(i, 12) * 178, 2, 2, 'rgba(40,24,12,.35)', 0);
  for (const [a, b, w, h, col] of [[716, 276, 86, 112, '#e0dbcb'], [814, 282, 106, 66, '#cdd9d0'], [820, 362, 90, 70, '#e2d1b8']]) { rect(a + 4, b + 5, w, h, 'rgba(0,0,0,.3)', 0); rect(a, b, w, h, col, .6); for (let i = 1; i < 5; i++) line([[a + 10, b + i * 13], [a + w - 14, b + i * 13]], '#77736c', 1.6); ell(a + w / 2, b + 4, 4, 4, '#a63b34', .5); }
  /* parcel locker wall */
  const { x, y, w, h, cols, rows } = LOCK;
  rect(x - 178, y - 34, w * cols + 214, h * rows + 62, 'rgba(0,0,0,.28)', 0, 12);
  rect(x - 190, y - 44, w * cols + 214, h * rows + 62, lin(x - 190, y, x + 560, y + 600, [['#535d6b'], ['#2f3641']]), 1.3, 8);
  text('PARCEL LOCKERS', x + w * cols / 2, y - 21, 24, '#cfd9e4');
  let n = 9; for (let r = 0; r < rows; r++) for (let q = 0; q < cols; q++, n++) lockerDoor(x + q * w, y + r * h, n);
  locker18(open, t, inner);
  const [ox, oy] = L18; rect(ox + 14, oy + (open > 0 ? -1 : 14), 40, 25, '#efdc8c', .7, 3); text('18', ox + 34, oy + (open > 0 ? 12 : 27), 18, '#1c2027');
  rect(x + 250, y + h * rows + 22, 250, 80, lin(0, 870, 0, 952, [['#6a7380'], ['#454d59']]), 1.2, 3); for (const [a, b] of [[262, 34], [488, 34], [262, 90]]) ell(x + a, y + h * rows + b - 2, 5, 5, '#20252d', .6);
  /* touchscreen */
  rect(x - 164, 410, 138, 210, lin(x - 164, 410, x - 26, 620, [['#333945'], ['#0e1116']]), 1.2, 12); rect(x - 152, 424, 114, 168, screen ? lin(0, 424, 0, 592, [['#1c5a70'], ['#0d2a38']]) : '#0a1017', .6, 4);
  if (screen) { rect(x - 140, 450, 90, 58, '#4aa3bc', 0, 4); for (const b of [528, 548, 568]) line([[x - 140, b], [x - 56, b]], '#b4eefa', 6); glow(x - 95, 508, 240, 'rgba(70,180,215,.42)'); }
  else poly([[x - 148, 428], [x - 100, 428], [x - 150, 520]], 'rgba(200,220,240,.07)', 0);
  ell(x - 95, 607, 6, 6, '#3a4150', .6);
  /* chair */
  at(chair[0], chair[1], 1, chair[2] || 0, () => { c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(0, 2, 70, 12, 0, 0, 7); c.fill(); for (const a of [-42, 42]) line([[a, 0], [a * .8, -90]], '#181b21', 10); rect(-52, -106, 104, 22, lin(0, -106, 0, -84, [['#9a5c4a'], ['#633a30']]), 1, 8); line([[-44, -100], [-52, -212]], '#181b21', 10); rect(-68, -226, 30, 92, lin(-68, 0, -38, 0, [['#9a5c4a'], ['#633a30']]), 1, 9); });
  /* ceiling lamp, cone of light, floor pool */
  rect(806, 24, 308, 36, '#2a313b', 1, 8); rect(822, 34, 276, 24, tone('#eaf6f6', flick - 1), .8, 8);
  if (!dim) { c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = lin(0, 56, 0, 860, [[`rgba(150,200,210,${.17 * flick})`], ['rgba(150,200,210,.02)']]); path([[830, 58], [1090, 58], [1420, 870], [500, 870]]); c.fill(); c.restore();
    c.save(); c.translate(960, 925); c.scale(1, .18); glow(0, 0, 520, `rgba(170,215,220,${.30 * flick})`); c.restore(); glow(960, 46, 230, `rgba(190,235,240,${.35 * flick})`); }
  /* reflections in the polished floor */
  for (const [rx, rw, col, a] of [[1444, 300, '140,160,190', .16], [340, 250, '110,150,200', .24], [960, 190, '200,235,240', .20]]) { c.save(); c.translate(rx, 850); c.scale(1, .55); glow(0, 0, rw, `rgba(${col},${a})`); c.restore(); }
  if (dim) { c.fillStyle = `rgba(4,8,20,${dim})`; c.fillRect(-400, -300, 2720, 1750); }
}
function basement(t, o = {}) {
  rect(-200, -200, 2320, 1500, '#3a3b3d', 0); for (let y = 0; y < 860; y += 74) for (let x = -200 + (y % 148 ? 70 : 0); x < 2100; x += 140) rect(x, y, 140, 74, null, .35);
  rect(-200, 850, 2320, 500, '#2d2c2b', 0); line([[-200, 850], [2120, 850]], INK, LW(1.4));
  // stairs coming down from the service door (screen left)
  rect(150, 80, 210, 120, '#14171d', 1.2); for (let i = 0; i < 11; i++) poly([[150 + i * 42, 200 + i * 60], [360 + i * 26, 200 + i * 60], [372 + i * 26, 250 + i * 60], [162 + i * 42, 250 + i * 60]], i % 2 ? '#57544f' : '#4c4944', .8);
  line([[350, 90], [730, 640]], '#6a6f78', 12);
  // wire glass partition with the corridor behind (screen right)
  rect(1020, 130, 760, 730, '#1b222a', 1.6);
  if (o.behind) o.behind();
  rect(1020, 130, 760, 730, 'rgba(150,190,200,.10)', 0);
  clip(() => path([[1020, 130], [1780, 130], [1780, 860], [1020, 860]]), () => { for (let i = -20; i < 36; i++) { line([[1020 + i * 58, 130], [1020 + i * 58 + 420, 860]], 'rgba(200,220,225,.16)', 2); line([[1020 + i * 58, 130], [1020 + i * 58 - 420, 860]], 'rgba(200,220,225,.16)', 2); } });
  poly([[1060, 150], [1190, 150], [1060, 420]], 'rgba(230,245,250,.09)', 0); rect(1020, 130, 760, 730, null, 2.4); line([[1400, 130], [1400, 860]], '#20252c', 14);
  rect(880, 420, 110, 190, '#181c23', 1.2, 10); rect(892, 434, 86, 130, '#123a4a', .6, 4); for (const y of [458, 482, 520]) line([[902, y], [966, y]], '#9fe3f2', 5);
  rect(878, 640, 114, 120, '#cfc8b6', .9); for (let y = 656; y < 750; y += 13) line([[890, y], [978, y]], '#57534c', 2.5);
  poly([[770, -200], [870, -200], [1130, 850], [560, 850]], 'rgba(190,215,225,.07)', 0); rect(770, 20, 100, 22, '#cfdde0', 1, 6);
}
function corridor(t) {
  const vx = 1400, vy = 430;
  rect(1020, 130, 760, 730, '#171d24', 0);
  clip(() => path([[1020, 130], [1780, 130], [1780, 860], [1020, 860]]), () => {
    poly([[1020, 860], [vx - 70, vy + 80], [vx + 70, vy + 80], [1780, 860]], '#23262a', 1);
    for (const s of [-1, 1]) for (let i = 0; i < 7; i++) { const u = a => 1 - Math.pow(.74, a), X = a => vx + s * (380 - 310 * u(a) / u(7)), T = a => 130 + (vy - 80 - 130) * u(a) / u(7), B = a => 860 - (860 - vy - 80) * u(a) / u(7);
      for (let r = 0; r < 4; r++) poly([[X(i), T(i) + (B(i) - T(i)) * r / 4], [X(i + 1), T(i + 1) + (B(i + 1) - T(i + 1)) * r / 4], [X(i + 1), T(i + 1) + (B(i + 1) - T(i + 1)) * (r + 1) / 4], [X(i), T(i) + (B(i) - T(i)) * (r + 1) / 4]], (i + r) % 2 ? '#4a5560' : '#424c57', .7); }
    rect(vx - 70, vy - 80, 140, 160, '#05070a', .8);
  });
}
