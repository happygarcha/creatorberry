/* RETURN TO SENDER - 2D cel-style rigs and sets. World units = pixels of a 1920x1080 wide shot. */
const W = 1920, H = 1080, FPS = 24;
const cv = document.getElementById('c'), c = cv.getContext('2d');
const INK = '#0c0d12';
let Z = 1;                                    // camera zoom, keeps line weight steady on screen
const LW = (m = 1) => 3.6 * m / Z;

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

/* ================= PEOPLE =================
   Figure local space: feet at (0,0), standing height about 700. */
const CAST = {
  leah:   { skin: '#b07c58', sh: '#8f5f42', hair: '#2a1a14', hairStyle: 'pony', top: '#3b3d44', coat: '#232c4a', coatSh: '#19203a', legs: '#4f6d8c', shoes: '#2b2a2c', lip: '#8a4a44', iris: '#4a2a18', tear: true },
  daniel: { skin: '#a97654', sh: '#86593e', hair: '#1c120f', hairStyle: 'short', beard: true, tired: true, top: '#6d7078', legs: '#2c2f36', shoes: '#1d1c1f', lip: '#7d463f', iris: '#3f2416', wrists: true },
  elder:  { skin: '#b48a70', sh: '#916b55', hair: '#b9bbc0', hairStyle: 'bald', tired: true, top: '#7a6f5c', legs: '#55524c', shoes: '#7a3f38', lip: '#855850', iris: '#3c3a34', slippers: true },
  cyclist:{ skin: '#c99a7c', sh: '#a87b60', hair: '#6a3a22', hairStyle: 'bob', tired: true, top: '#8b4a3c', legs: '#33353d', shoes: '#26262a', lip: '#935650', iris: '#41553f', helmet: true },
  driver: { skin: '#7d5138', sh: '#633e2a', hair: '#141010', hairStyle: 'short', tired: true, top: '#2f5a54', legs: '#2a2c33', shoes: '#1d1c1f', lip: '#5e332c', iris: '#2a170d', bag: true },
};
function eyeShape(x, y, o, gx, gy, k) {
  if (o < .12) { line([[x - 9, y], [x, y + 3], [x + 9, y]], INK, LW(.8)); return; }
  const h = 6.2 * o, lens = () => { c.beginPath(); c.moveTo(x - 10, y); c.quadraticCurveTo(x, y - h * 1.7, x + 10, y); c.quadraticCurveTo(x, y + h * 1.35, x - 10, y); c.closePath(); };
  lens(); c.fillStyle = '#eee9e2'; c.fill();
  clip(lens, () => { ell(x + gx, y + gy, 4.6, 4.6, k.iris, 0); ell(x + gx, y + gy, 2.1, 2.1, '#0a0505', 0); ell(x + gx - 1.6, y + gy - 1.8, 1.2, 1.2, '#fff', 0); });
  lens(); paint(null, .55); line([[x - 11, y], [x, y - h * 1.7], [x + 11, y - 1]], INK, LW(1.1));
}
function mouthShape(x, y, open, mood, lip) {
  if (open > .05) { const w = 11 - open * 2, h = 2 + open * 11; blob([[x - w, y], [x, y - 3], [x + w, y], [x, y + h]], '#35100f', .7); if (open > .35) line([[x - w * .55, y - .5], [x + w * .55, y - .5]], '#e8e0d4', 2.4); return; }
  const d = mood === 'sad' ? 4 : mood === 'tense' ? 1 : mood === 'smile' ? -4 : 0;
  line([[x - 11, y + d], [x, y - (d > 0 ? 1 : 0)], [x + 11, y + d]], INK, LW(.85)); line([[x - 6, y + 6], [x, y + 7], [x + 6, y + 6]], lip, 2.6);
}
/* head local: centre (0,0), about 130 tall */
function head(k, p = {}) {
  const { turn = 0, look = [0, 0], open = 1, brow = 0, worry = 0, mouth = 0, mood = 'flat', nod = 0, wrong = 0 } = p;
  const dx = turn * 16, dy = nod * 12;
  if (k.hairStyle === 'pony') blob([[34 - dx, -40], [66 - dx, -16], [72 - dx, 40], [58 - dx, 90], [44 - dx, 78], [46 - dx, 30], [30 - dx, -6]], k.hair, 1);
  if (k.hairStyle === 'bob') blob([[-56, -30], [-40, -68], [40, -68], [56, -30], [58, 48], [36, 52], [30, 0], [-30, 0], [-36, 52], [-58, 48]], k.hair, 1);
  for (const s of [-1, 1]) ell(s * 49 - dx * .35, 6, 8, 14, k.skin, .8);
  const face = [[-47, -22], [-40, -54], [0, -66], [40, -54], [47, -22], [46, 14], [35, 44], [16, 62], [0, 65], [-16, 62], [-35, 44], [-46, 14]];
  blob(face, k.skin, 0);
  clip(() => smooth(face), () => { poly([[24 + dx * .5, -70], [70, -70], [70, 80], [6 + dx, 80], [30 + dx, 42], [34 + dx, 0]], k.sh, 0);
    if (k.beard) blob([[-50, 8], [-30, 30], [-14 + dx, 30], [dx, 34], [14 + dx, 30], [30, 30], [50, 8], [48, 50], [20, 74], [-20, 74], [-48, 50]], '#2b1c17', 0);
    if (k.tired) for (const s of [-1, 1]) blob([[s * 8 + dx, 0 + dy], [s * 20 + dx, 6 + dy], [s * 34 + dx, 0 + dy], [s * 20 + dx, 13 + dy]], k.sh, 0); });
  blob(face, null, 1);
  for (const s of [-1, 1]) eyeShape(s * 20 + dx, -6 + dy, open * (k.tired ? .8 : 1), look[0], look[1], k);
  for (const s of [-1, 1]) line([[s * 8 + dx, -20 + dy - brow - worry * 6], [s * 20 + dx, -24 + dy - brow - worry * 2], [s * 33 + dx, -19 + dy - brow + worry * 2]], k.hairStyle === 'bald' ? '#8c8e94' : k.hair, 6);
  const nx = dx * 1.3; line([[nx - 2, -2 + dy], [nx - 7, 20 + dy], [nx - 3, 25 + dy]], k.sh, LW(1.2)); line([[nx - 7, 22 + dy], [nx, 26 + dy], [nx + 8, 21 + dy]], INK, LW(.8));
  if (wrong > 0) { const w = 14 + wrong * 12; blob([[dx - w, 40], [dx, 36 - wrong * 4], [dx + w, 40], [dx + w * .7, 52 + wrong * 40], [dx, 60 + wrong * 58], [dx - w * .7, 52 + wrong * 40]], '#090406', 1); for (let i = -2; i <= 2; i++) line([[dx + i * 7, 40], [dx + i * 7, 46]], '#e8e0d4', 4); }
  else mouthShape(dx + nx * .2, 40 + dy * .7, mouth, mood, k.lip);
  // hair on top
  if (k.hairStyle === 'pony') { blob([[-50, 8], [-55, -38], [-34, -68], [4, -78], [40, -68], [55, -38], [50, 8], [44, -24], [26, -44], [4, -52], [-6, -38], [-30, -30], [-43, -10]], k.hair, 1); line([[-4, -74], [-26, -52], [-44, -22]], '#4a3125', 3); ell(52 - dx, -18, 9, 12, '#6c3a3a', .7); }
  if (k.hairStyle === 'short') { blob([[-49, -6], [-52, -44], [-28, -70], [8, -75], [38, -66], [52, -40], [49, -6], [42, -34], [22, -46], [-4, -42], [-30, -46], [-42, -28]], k.hair, 1); }
  if (k.hairStyle === 'bald') { for (const s of [-1, 1]) blob([[s * 44, -34], [s * 55, -22], [s * 52, 6], [s * 45, -6]], k.hair, .8); for (const s of [-1, 1]) line([[s * 12, -44], [s * 30, -46]], k.sh, LW()); }
  if (k.hairStyle === 'bob') blob([[-52, 4], [-52, -46], [-22, -70], [26, -70], [52, -46], [52, 4], [40, -30], [14, -46], [-30, -38], [-44, -16]], k.hair, 1);
}
/* pose: {turn, tilt, eyes..., armL:[elbow,hand], armR, handL, handR, phone:'L'|'R', coat:bool} */
function figure(who, x, y, s, p = {}) {
  const k = CAST[who];
  at(x, y, s, 0, () => {
    const br = p.breath || 0, coat = !!k.coat && p.coat !== false;
    for (const d of [-1, 1]) {
      limb([[[d * 30, -350], [d * 36, -185], 62, 46], [[d * 36, -185], [d * 40, -34], 46, 34]], k.legs);
      if (k.tear && d === -1) { poly([[d * 36 - 14, -198], [d * 36 + 12, -192], [d * 36 - 4, -180]], k.skin, .7); line([[d * 36 - 14, -198], [d * 36 + 14, -200]], '#dfe6ec', 3); }
      blob([[d * 22, -36], [d * 56, -34], [d * 70, -4], [d * 30, 2], [d * 20, -10]], k.slippers ? '#8a4038' : k.shoes, 1);
    }
    const nk = [0, -548 - br];
    limb([[[0, -545], [0, -580], 46, 40]], k.sh);
    const torso = [[-26, -560], [-78, -538 - br], [-86, -470], [-66, -400], [-70, -340], [70, -340], [66, -400], [86, -470], [78, -538 - br], [26, -560], [0, -540]];
    blob(torso, k.top, 1, .5);
    if (who === 'leah') { line([[-30, -556], [-12, -528], [12, -528], [30, -556]], INK, LW()); }
    if (coat) {
      const hem = -205;
      for (const d of [-1, 1]) { blob([[d * 24, -568], [d * 92, -544 - br], [d * 104, -430], [d * 96, -300], [d * 108, hem], [d * 40, hem + 8], [d * 34, -330], [d * 20, -470]], k.coat, 1, .4);
        poly([[d * 24, -568], [d * 56, -548], [d * 40, -488], [d * 62, -472], [d * 22, -430]], k.coatSh, .9); rect(d > 0 ? 50 : -90, -330, 40, 46, k.coatSh, .8, 4); }
      rect(-84, -468, 34, 16, '#b9bec9', .6, 2);
    }
    if (k.bag) { line([[-70, -540], [66, -380]], '#111', 16); rect(16, -430, 112, 108, '#c2552e', 1, 12); line([[26, -395], [118, -395]], '#8e3a1e', 6); }
    const arm = (d, a, hand) => {
      const sh = [d * 76, -522 - br], el = a[0], wr = a[1], col = coat ? k.coat : k.top;
      limb([[sh, el, coat ? 54 : 44, coat ? 44 : 36], [el, wr, coat ? 44 : 34, coat ? 36 : 24]], col);
      ell(sh[0] - d * 9, sh[1] + 13, 19, 27, col, 0, d * -.35);                 // hide the shoulder seam
      const g = Math.atan2(wr[1] - el[1], wr[0] - el[0]) - Math.PI / 2;
      if (k.wrists) { const u = [wr[0] - Math.cos(g + Math.PI / 2) * 9, wr[1] - Math.sin(g + Math.PI / 2) * 9]; ell(u[0], u[1], 15, 7, '#b0493f', 0, g); }
      hand2(wr[0], wr[1], g, d, hand || 'relax', k);
    };
    const aL = p.armL || [[-106, -420], [-104, -318]], aR = p.armR || [[106, -420], [104, -318]];
    arm(-1, aL, p.handL); arm(1, aR, p.handR);
    if (p.phone) { const h = (p.phone === 'L' ? aL : aR)[1]; at(h[0], h[1] - 12, 1, p.phoneRot || 0, () => { rect(-15, -32, 30, 56, '#0d0e12', 1, 6); rect(-11, -27, 22, 44, p.phoneLit ? '#bfe3ff' : '#1b2230', 0, 3); }); }
    if (k.helmet) { const h = aR[1]; at(h[0] + 4, h[1] + 34, 1, .15, () => { c.beginPath(); c.arc(0, 0, 44, Math.PI, 0); c.closePath(); paint('#d9b23c', 1); line([[-30, -10], [-10, -38]], '#8a6d1c', 5); line([[0, -6], [14, -42]], '#8a6d1c', 5); line([[-40, 0], [0, 22], [40, 0]], INK, 4); }); }
    at(p.headX || 0, -640 - br + (p.headY || 0), 1.06, p.tilt || 0, () => head(k, p));
    if (coat) for (const d of [-1, 1]) poly([[d * 22, -578], [d * 60, -562], [d * 50, -536], [d * 26, -550]], k.coatSh, .9);
  });
}
function hand2(x, y, ang, side, type, k) {
  at(x, y, 1, ang, () => {
    const f = type === 'open' ? [[-13, 34], [-4, 40], [5, 39], [14, 32]] : type === 'fist' || type === 'hold' ? [[-9, 22], [-2, 24], [5, 23], [11, 20]] : [[-9, 32], [-2, 37], [5, 35], [11, 29]];
    limb([[[0, -2], [0, 14], 21, 27], ...f.map(q => [[q[0] * .6, 14], q, 9.5, 8]), [[side * 9, 6], [side * 19, type === 'open' ? 18 : 25], 11, 9]], k.skin);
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
function lobby(t, o = {}) {
  const { open = 1, dim = 0, chair = [640, 860], screen = null, inner = null, doorOpen = 0 } = o;
  rect(-400, -300, 2720, 1150, '#566069', 0); rect(-400, -300, 2720, 340, '#454e58', 0);
  rect(-400, 830, 2720, 600, '#6b665e', 0); line([[-400, 830], [2320, 830]], INK, LW(1.4));
  for (let i = -8; i < 24; i++) line([[i * 130, 830], [i * 200 - 600, 1400]], '#57534c', 3); for (const y of [870, 935, 1030, 1170]) line([[-400, y], [2320, y]], '#57534c', 3);
  // ceiling lamp and its flat light pool
  rect(820, 30, 280, 26, '#dfe9ea', 1, 8); if (!dim) { poly([[840, 56], [1080, 56], [1360, 830], [560, 830]], 'rgba(205,230,235,.09)', 0); ell(960, 900, 420, 62, 'rgba(205,230,235,.10)', 0); }
  // glass street entrance (screen left)
  rect(90, 150, 500, 680, '#2b3038', 1.4); rect(112, 172, 456, 658, '#141c2c', 1);
  rect(112, 620, 456, 210, '#1d2638', 0); for (const [px, w] of [[150, 40], [300, 26], [470, 34]]) { rect(px, 640, w, 8, '#c89a4a', 0); poly([[px + 6, 660], [px + w - 6, 660], [px + w - 14, 790], [px + 14, 790]], 'rgba(200,154,74,.28)', 0); }
  rect(150, 300, 90, 320, '#0c121f', 0); rect(430, 260, 120, 360, '#0c121f', 0); for (const [a, b] of [[170, 340], [205, 420], [455, 300], [505, 380], [470, 500]]) rect(a, b, 18, 26, '#9b8350', 0);
  rain(t, 112, 172, 568, 830, 150, 60, 'rgba(170,200,235,.40)');
  if (doorOpen) poly([[340, 172], [340 - 150 * doorOpen, 200], [340 - 150 * doorOpen, 862], [340, 830]], 'rgba(120,150,180,.35)', 1.2); else { line([[340, 172], [340, 830]], '#2b3038', 16); line([[316, 470], [316, 560]], '#aab4bf', 10); line([[364, 470], [364, 560]], '#aab4bf', 10); }
  poly([[130, 190], [200, 190], [120, 420], [112, 380]], 'rgba(220,235,255,.10)', 0);
  rect(70, 96, 540, 44, '#232830', 1, 6); text('RESIDENTS ONLY', 340, 118, 22, '#8c96a2');
  // caretaker desk
  rect(700, 610, 300, 220, '#5a4535', 1); rect(680, 588, 340, 30, '#6d5441', 1, 4); rect(740, 650, 100, 130, '#49372a', .8); rect(866, 650, 100, 130, '#49372a', .8);
  rect(890, 520, 70, 68, '#20242c', 1, 6); rect(720, 566, 66, 22, '#c9c2ae', .8); line([[985, 588], [985, 510], [950, 494]], '#2a2e36', 8); ell(946, 497, 22, 13, '#d7c27a', 1);
  // notice board
  rect(700, 260, 240, 190, '#6b4c34', 1); for (const [a, b, w, h, col] of [[716, 276, 86, 112, '#d8d3c4'], [814, 282, 106, 66, '#c7d2c9'], [820, 362, 90, 70, '#d9c9b2']]) { rect(a, b, w, h, col, .6); for (let i = 1; i < 5; i++) line([[a + 10, b + i * 13], [a + w - 14, b + i * 13]], '#6d6a64', 2); }
  // parcel locker wall (screen right)
  const { x, y, w, h, cols, rows } = LOCK; rect(x - 190, y - 44, w * cols + 214, h * rows + 62, '#414955', 1.3, 8);
  text('PARCEL LOCKERS', x + w * cols / 2, y - 21, 24, '#c3ccd6');
  let n = 9; for (let r = 0; r < rows; r++) for (let q = 0; q < cols; q++, n++) {
    const bx = x + q * w, by = y + r * h; rect(bx, by, w, h, '#8b95a3', 1); poly([[bx + w * .72, by + 3], [bx + w - 3, by + 3], [bx + w - 3, by + h - 3], [bx + w * .55, by + h - 3]], '#7d8794', 0); rect(bx, by, w, h, null, 1);
    ell(bx + w - 20, by + h / 2, 6, 6, '#2a2f38', .7); rect(bx + 12, by + 12, 40, 26, '#e3e6ea', .6, 3); text(String(n), bx + 32, by + 26, 19, '#1c2027');
  }
  locker18(open, t, inner);
  const [ox, oy] = L18; rect(ox + 12, oy + (open > 0 ? -2 : 12), 40, 26, '#e8d68a', .7, 3); text('18', ox + 32, oy + (open > 0 ? 12 : 26), 19, '#1c2027');
  // loose service panel under the lockers
  rect(x + 250, y + h * rows + 22, 250, 80, '#59616c', 1.2); for (const [a, b] of [[262, 34], [488, 34], [262, 90]]) ell(x + a, y + h * rows + b - 2, 5, 5, '#2a2f38', .6);
  // touchscreen
  rect(x - 164, 410, 138, 210, '#181c23', 1.2, 12); rect(x - 152, 424, 114, 168, screen ? '#123a4a' : '#0d141c', .6, 4);
  if (screen) { rect(x - 140, 450, 90, 58, '#3f8fa6', 0, 4); for (const b of [528, 548, 568]) line([[x - 140, b], [x - 56, b]], '#9fe3f2', 6); }
  ell(x - 95, 607, 6, 6, '#3a4150', .6);
  // movable chair by the entrance
  at(chair[0], chair[1], 1, chair[2] || 0, () => { for (const a of [-42, 42]) line([[a, 0], [a * .8, -90]], '#20242b', 10); rect(-52, -106, 104, 22, '#7c4a3c', 1, 8); line([[-44, -100], [-52, -212]], '#20242b', 10); rect(-68, -226, 30, 92, '#7c4a3c', 1, 9); });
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
