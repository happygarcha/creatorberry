/* 2D puppet-rig animation. All drawing is flat cel colour + uniform black outline. */
const W = 1080, H = 1920, FPS = 24, SRC_FPS = 30000 / 1001;
const cv = document.getElementById('c'), c = cv.getContext('2d');
const INK = '#17100e';
let CAM = 1;                     // current world->screen scale, keeps outlines uniform
const LW = (m = 1) => 7 * m / CAM;

/* ---------- primitives ---------- */
function paint(fill, line = 1) {
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (line) { c.lineWidth = LW(line); c.strokeStyle = INK; c.lineJoin = 'round'; c.lineCap = 'round'; c.stroke(); }
}
function poly(p, fill, line = 1) { c.beginPath(); p.forEach((q, i) => i ? c.lineTo(...q) : c.moveTo(...q)); c.closePath(); paint(fill, line); }
function smoothPath(p, t = 1) {
  const n = p.length; c.beginPath(); c.moveTo(...p[0]);
  for (let i = 0; i < n; i++) {
    const a = p[(i - 1 + n) % n], b = p[i], d = p[(i + 1) % n], e = p[(i + 2) % n];
    c.bezierCurveTo(b[0] + (d[0] - a[0]) / 6 * t, b[1] + (d[1] - a[1]) / 6 * t, d[0] - (e[0] - b[0]) / 6 * t, d[1] - (e[1] - b[1]) / 6 * t, d[0], d[1]);
  }
  c.closePath();
}
function blob(p, fill, line = 1, t = 1) { smoothPath(p, t); paint(fill, line); }
function rect(x, y, w, h, fill, line = 1, r = 0) { c.beginPath(); r ? c.roundRect(x, y, w, h, r) : c.rect(x, y, w, h); paint(fill, line); }
function ell(x, y, rx, ry, fill, line = 1, rot = 0) { c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); paint(fill, line); }
function stroke(p, col = INK, w = null) {
  c.beginPath(); c.moveTo(...p[0]);
  if (p.length === 3) c.quadraticCurveTo(...p[1], ...p[2]);
  else if (p.length === 4) c.bezierCurveTo(...p[1], ...p[2], ...p[3]);
  else p.slice(1).forEach(q => c.lineTo(...q));
  c.strokeStyle = col; c.lineWidth = w ?? LW(); c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke();
}
function clipIn(pathFn, body) { c.save(); pathFn(); c.clip(); body(); c.restore(); }
function at(x, y, rot, sx, sy, body) { c.save(); c.translate(x, y); c.rotate(rot); c.scale(sx, sy); const o = CAM; CAM *= Math.abs(sx); body(); CAM = o; c.restore(); }
/* union of thick segments: outline pass then fill pass -> one clean silhouette */
function limb(segs, col) {
  for (const pass of [0, 1])
    for (const [a, b, wa, wb] of segs) {
      const ang = Math.atan2(b[1] - a[1], b[0] - a[0]), nx = -Math.sin(ang), ny = Math.cos(ang);
      c.beginPath();
      c.moveTo(a[0] + nx * wa / 2, a[1] + ny * wa / 2); c.lineTo(b[0] + nx * wb / 2, b[1] + ny * wb / 2);
      c.arc(b[0], b[1], wb / 2, ang + Math.PI / 2, ang - Math.PI / 2, true);
      c.lineTo(a[0] - nx * wa / 2, a[1] - ny * wa / 2);
      c.arc(a[0], a[1], wa / 2, ang - Math.PI / 2, ang + Math.PI / 2, true); c.closePath();
      if (pass === 0) { c.strokeStyle = INK; c.lineWidth = LW(2); c.lineJoin = 'round'; c.stroke(); }
      else { c.fillStyle = col; c.fill(); }
    }
}

/* ---------- hands: local frame, wrist at origin, fingers toward +y ---------- */
function hand(x, y, ang, type, side, skin, size = 1) {
  at(x, y, ang, size * side, size, () => {
    const f = [];
    if (type === 'open') {
      [[-30, 92], [-8, 112], [15, 110], [36, 92]].forEach(([fx, fy], i) => f.push([[fx * .45, 40], [fx * 1.25, fy], 21, 17]));
      f.push([[-18, 22], [-60, 55], 26, 18]);
    } else if (type === 'grip') {
      [[-22, 68], [-4, 74], [14, 72], [30, 62]].forEach(([fx, fy]) => f.push([[fx * .6, 36], [fx, fy], 23, 19]));
      f.push([[-16, 18], [-36, 52], 26, 20]);
    } else {
      [[-20, 88], [-3, 98], [14, 94], [29, 80]].forEach(([fx, fy]) => f.push([[fx * .6, 36], [fx, fy], 21, 17]));
      f.push([[-18, 20], [-34, 62], 24, 18]);
    }
    limb([[[0, 0], [0, 40], 46, 66], ...f], skin);
  });
}
function watch(x, y, ang) {
  at(x, y, ang, 1, 1, () => { rect(-33, -11, 66, 22, '#5a3424', 1, 6); ell(0, 0, 22, 22, '#b9bdc4'); ell(0, 0, 15, 15, '#f4f1e6', .5); stroke([[0, -10], [0, 0], [8, 3]], INK, LW(.5)); });
}

/* ---------- mouth shapes: closed small wide oo ee fv ---------- */
function mouth(x, y, w, shape, mood, lip) {
  const teeth = '#fbf6e9', dark = '#4a1712', tongue = '#c4544e';
  const h = w / 2;
  if (shape === 'closed') {
    if (mood === 'sad') { stroke([[x - h, y + 13], [x - h * .4, y - 9], [x + h * .4, y - 9], [x + h, y + 13]], INK, LW(1.1)); stroke([[x - h * .45, y + 17], [x, y + 9], [x + h * .45, y + 17]], lip, LW(1.3)); }
    else if (mood === 'purse') { stroke([[x - h * .6, y + 3], [x, y - 5], [x + h * .6, y + 3]], INK, LW(1.1)); stroke([[x - h * .3, y + 14], [x, y + 11], [x + h * .3, y + 14]], lip, LW(1.1)); stroke([[x - h * .8, y - 3], [x - h * .68, y + 9]], INK, LW(.6)); stroke([[x + h * .8, y - 3], [x + h * .68, y + 9]], INK, LW(.6)); }
    else if (mood === 'grim') { stroke([[x - h, y + 2], [x, y - 7], [x + h, y + 2]], INK, LW(1.1)); stroke([[x - h * .4, y + 13], [x, y + 9], [x + h * .4, y + 13]], lip, LW()); }
    else stroke([[x - h, y], [x, y + 6], [x + h, y]]);
    return;
  }
  let pts, th = 0;
  if (shape === 'small') { pts = [[x - h * .7, y], [x, y - 10], [x + h * .7, y], [x, y + 20]]; th = 8; }
  else if (shape === 'wide') { pts = [[x - h, y - 6], [x, y - 17], [x + h, y - 6], [x + h * .55, y + 34], [x, y + 43], [x - h * .55, y + 34]]; th = 15; }
  else if (shape === 'ee') { pts = [[x - h * 1.12, y - 7], [x, y - 14], [x + h * 1.12, y - 7], [x + h * .6, y + 18], [x, y + 23], [x - h * .6, y + 18]]; th = 17; }
  else if (shape === 'oo') { blob([[x - h * .5, y + 6], [x, y - 17], [x + h * .5, y + 6], [x, y + 33]], lip); ell(x, y + 7, h * .24, 14, dark, .6); return; }
  else { /* fv: teeth on lower lip */ pts = [[x - h * .9, y - 5], [x, y - 12], [x + h * .9, y - 5], [x, y + 13]]; th = 14; blob([[x - h * .7, y + 7], [x, y + 8], [x + h * .7, y + 7], [x, y + 25]], lip, .8); }
  blob(pts, dark, 0);
  clipIn(() => smoothPath(pts), () => { ell(x, y + 36, h * .6, 17, tongue, 0); c.fillStyle = teeth; c.fillRect(x - w, y - 30, w * 2, 30 - 12 + th); if (shape === 'ee') c.fillRect(x - w, y + 15, w * 2, 20); });
  blob(pts, null, 1);
}

/* ---------- eyes ---------- */
function eye(x, y, rx, ry, open, gx, gy, skin, lid) {
  if (open < .12) { stroke([[x - rx, y], [x, y + 9], [x + rx, y]], INK, LW(1.1)); return; }
  ell(x, y, rx, ry, '#fffdf7', 0);
  clipIn(() => { c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 7); }, () => {
    ell(x + gx, y + gy, ry * .66, ry * .66, '#3a1f12', 0); ell(x + gx, y + gy, ry * .34, ry * .34, '#0c0503', 0);
    ell(x + gx - ry * .22, y + gy - ry * .26, ry * .17, ry * .17, '#fff', 0);
    if (open < .98) { const ly = y - ry + (1 - open) * ry * 1.75; c.fillStyle = lid; c.fillRect(x - rx - 2, y - ry - 4, rx * 2 + 4, ly - (y - ry) + 4); stroke([[x - rx, ly], [x, ly - 3], [x + rx, ly]], INK, LW(.9)); }
  });
  ell(x, y, rx, ry, null, .8);
  stroke([[x - rx, y - 2], [x - rx * .5, y - ry * 1.12], [x + rx * .5, y - ry * 1.12], [x + rx, y - 2]], INK, LW(1.2));
}
function brow(x, y, w, inner, raise, side, th, col) { // side -1 left of face, +1 right
  const xi = x - side * w / 2, xo = x + side * w / 2, yi = y - raise - inner, yo = y - raise + inner * .35;
  blob([[xi, yi - th * .5], [(xi + xo) / 2, (yi + yo) / 2 - th * 1.1], [xo, yo - th * .2], [xo, yo + th * .25], [(xi + xo) / 2, (yi + yo) / 2 + th * .1], [xi, yi + th * .55]], col, .4, .8);
}

/* =================================================================== BHIDE */
const BS = { skin: '#d99a6c', sh: '#bd7c52', hair: '#231713', lip: '#a65a4c', frame: '#4a1420' };
function bhideHead(p) {
  const { turn = 0, nod = 0, open = 1, gx = 0, gy = 0, inner = 8, raise = 0, m = 'closed', mood = 'sad' } = p;
  const dx = turn * 26, dy = nod * 34;
  // ears
  for (const s of [-1, 1]) { const ex = s * 102 - dx * .35, ey = 18 - nod * 8; ell(ex, ey, 19 - s * turn * 7, 31, BS.skin); stroke([[ex - s * 3, ey - 14], [ex + s * 9, ey - 2], [ex - s * 2, ey + 14]], INK, LW(.6)); }
  const face = [[-98, -35], [-92, -100], [-50, -138], [0, -146], [50, -138], [92, -100], [98, -35], [101, 40], [88, 100], [55, 134], [0, 148], [-55, 134], [-88, 100], [-101, 40]];
  blob(face, BS.skin, 0);
  clipIn(() => smoothPath(face), () => {
    blob([[62, -60], [130, -60], [130, 170], [10, 170], [68, 118], [80, 30]], BS.sh, 0);
    // thinning hair: receding cap, lowers when head nods
    const hl = -97 + nod * 44;
    blob([[-130, -200], [130, -200], [130, 30], [92, 22], [88, -48 + nod * 20], [70, -72 + nod * 30], [60, hl - 17], [32, hl - 3], [0, hl + 9], [-32, hl - 3], [-60, hl - 17], [-70, -72 + nod * 30], [-88, -48 + nod * 20], [-92, 22], [-130, 30]], BS.hair, .7, .8);
    for (const s of [-1, 1]) { stroke([[s * 20, hl - 14], [s * 30, -128], [s * 52, -130]], '#4b352b', LW(.8)); }
    stroke([[-8, hl - 10], [-4, -126], [8, -138]], '#4b352b', LW(.8));
  });
  blob(face, null, 1);
  // forehead crease
  stroke([[dx - 14, -42 + dy], [dx - 9, -28 + dy], [dx - 11, -16 + dy]], BS.sh, LW(.9));
  stroke([[dx + 8, -44 + dy], [dx + 6, -30 + dy], [dx + 10, -18 + dy]], BS.sh, LW(.9));
  if (nod < .5) { stroke([[-40 + dx, -66 + dy], [dx, -70 + dy], [40 + dx, -66 + dy]], BS.sh, LW(.8)); }
  // eyes + brows
  for (const s of [-1, 1]) eye(s * 42 + dx, 14 + dy, 24, 18, open, gx, gy, BS.skin, BS.sh);
  for (const s of [-1, 1]) brow(s * 45 + dx, -14 + dy, 54, inner, raise, s, 13, BS.hair);
  // glasses: half-rim rectangular
  for (const s of [-1, 1]) {
    const gxm = s * 43 + dx;
    rect(gxm - 36, -3 + dy, 72, 42, null, .75, 11);
    stroke([[gxm - 38, 6 + dy], [gxm - 30, -5 + dy], [gxm + 30, -5 + dy], [gxm + 38, 6 + dy]], BS.frame, LW(1.9));
    stroke([[gxm + s * 36, 3 + dy], [s * 103 - dx * .3, 8]], BS.frame, LW(1.5));
    stroke([[gxm - s * 4, 5 + dy], [gxm + s * 12, 30 + dy]], '#ffffffaa', LW(.6));
  }
  stroke([[-8 + dx, 4 + dy], [dx, -3 + dy], [8 + dx, 4 + dy]], BS.frame, LW(1.6));
  // nose
  const nx = dx * 1.25, ny = dy * 1.1;
  blob([[nx - 7, 24 + ny], [nx + 8, 24 + ny], [nx + 17, 55 + ny], [nx + 29, 70 + ny], [nx + 12, 80 + ny], [nx, 75 + ny], [nx - 13, 80 + ny], [nx - 29, 70 + ny], [nx - 16, 55 + ny]], BS.skin, 0);
  stroke([[nx - 9, 30 + ny], [nx - 16, 56 + ny], [nx - 33, 66 + ny], [nx - 22, 77 + ny]], INK, LW(.85));
  stroke([[nx - 22, 77 + ny], [nx - 12, 72 + ny], [nx, 80 + ny], [nx + 12, 72 + ny]], INK, LW(.85));
  stroke([[nx + 12, 72 + ny], [nx + 22, 77 + ny], [nx + 33, 67 + ny], [nx + 21, 56 + ny]], INK, LW(.85));
  stroke([[nx - 40, 72 + ny], [nx - 52, 90 + ny], [nx - 50, 112 + ny]], BS.sh, LW(.9));
  stroke([[nx + 40, 72 + ny], [nx + 52, 90 + ny], [nx + 50, 112 + ny]], BS.sh, LW(.9));
  mouth(dx + 2, 103 + dy * .8, 66, m, mood, BS.lip);
  stroke([[dx - 22, 128 + dy * .4], [dx, 123 + dy * .4], [dx + 22, 128 + dy * .4]], BS.sh, LW(.9));
}

/* torso local: origin at neck base, 1 unit = head unit */
const PANT = '#1d1226', PANT_HI = '#2e1f3d';
function pants(P) {
  const [hx, hy] = P.hip, up = P.cuff;  // cuff = how far trousers ride up
  const feet = [[390, 1785], [712, 1785]];
  feet.forEach(([fx, fy], i) => { const s = i ? 1 : -1;
    limb([[[fx - s * 8, 1640], [fx - s * 6, 1752], 62, 58], [[fx - s * 8, 1748], [fx + s * 22, 1800], 76, 58]], BS.skin);
    for (let k = 0; k < 4; k++) ell(fx + s * (48 - k * 19) , 1810 + k * 3 - (k === 0 ? 4 : 0), k === 3 ? 15 : 11, 13, BS.skin, .7);
  });
  const b = 1755 - up, L = hx - 182, R = hx + 186, top = Math.min(hy - 45, P.hem - 55);
  blob([[L + 16, top + 6], [hx, top - 6], [R - 14, top + 6], [R + 4, hy + 120], [735, 1420], [772, b - 8], [712, b + 8], [646, b - 2], [590, 1420], [536, 1225], [522, 1215], [506, 1420], [464, b - 2], [400, b + 8], [334, b - 8], [322, 1420], [L - 4, hy + 130]], PANT, 1, .18);
  stroke([[hx + 8, hy + 40], [hx + 30, hy + 130], [527, 1215]], '#000', LW(.8));
  stroke([[L + 62, hy + 120], [401, b - 60]], PANT_HI, LW(2.2));
  stroke([[R - 62, hy + 120], [708, b - 60]], PANT_HI, LW(2.2));
}
function belt(P) { const hx = P.hip[0], hy = P.hem + 42; rect(hx - 140, hy - 62, 270, 40, '#0d0b10', 1, 8); rect(hx - 34, hy - 62, 56, 40, '#c8ccd2', .7, 5); rect(hx - 20, hy - 52, 30, 20, '#0d0b10', .5, 3); }

function shirtShape(P) {
  const [nx, ny] = P.neck, L = P.shl, R = P.shr, h = P.hem, [hx] = P.hip, fl = P.flap || 0;
  const hemW = P.shirt === 'red' ? 232 : 205;
  return [[nx - 66, ny - 22], [L[0] + 40, L[1] - 34], [L[0], L[1] + 6], [L[0] + 36, L[1] + 120], [hx - hemW + 18, (L[1] + h) / 2 + 40], [hx - hemW, h - fl * .2], [hx - 80, h + 6 + fl], [hx - 14, h - 26 - fl * .2], [hx + 70, h + 12 + fl * .7], [hx + hemW, h - 8 - fl * .4], [hx + hemW - 14, (R[1] + h) / 2 + 40], [R[0] - 36, R[1] + 120], [R[0], R[1] + 6], [R[0] - 40, R[1] - 34], [nx + 66, ny - 22], [nx, ny + 20]];
}
function zig(y, x0, x1, amp, step) { const p = []; for (let x = x0, i = 0; x <= x1; x += step, i++) p.push([x, y + (i % 2 ? amp : -amp)]); return p; }
function diamond(x, y, rx, ry) { const d = (k, f) => poly([[x, y - ry * k], [x + rx * k, y], [x, y + ry * k], [x - rx * k, y]], f, 0); d(1.42, '#1c1430'); d(1.14, '#d9cbb4'); d(.9, '#27255c'); d(.74, '#f2bd1e'); d(.34, '#e8d49c'); poly([[x, y - ry * 1.42], [x + rx * 1.42, y], [x, y + ry * 1.42], [x - rx * 1.42, y]], null, .7); }

function shirt(P) {
  const col = { blue: ['#8fdcf2', '#6cc0dd'], navy: ['#261536', '#180c25'], red: ['#f5401f', '#c92b15'] }[P.shirt];
  const pts = shirtShape(P), [nx, ny] = P.neck, lean = Math.atan2(P.shr[1] - P.shl[1], P.shr[0] - P.shl[0]);
  blob(pts, col[0], 1, .5);
  clipIn(() => smoothPath(pts, .5), () => {
    blob([[nx + 150, ny + 90], [nx + 420, ny + 20], [nx + 420, P.hem + 90], [P.hip[0] + 80, P.hem + 90], [P.hip[0] + 165, P.hem - 120]], col[1], 0);
    at(nx, ny, lean * .6, .92, .92 * Math.min(1.06, Math.max(.86, (P.hem - ny) / 645)), () => {
      if (P.shirt === 'blue') {
        stroke([[-22, 40], [-6, 760]], col[1], LW(.8)); stroke([[22, 40], [34, 760]], col[1], LW(.8));
        for (let i = 0; i < 6; i++) ell(2 + i * 4, 92 + i * 116, 13, 13, '#221a4e', .6);
        rect(68, 148, 138, 24, '#2b1c60', .7, 4);
        for (let i = 0; i < 12; i++) stroke([[74 + i * 11.5, 172], [73 + i * 11.5, 208 + [30, 54, 22, 62, 38, 70][i % 6]]], '#241a5c', LW(.8));
      } else if (P.shirt === 'navy') {
        [[122, 205, -6], [228, 160, 8], [330, 124, 12], [430, 80, 10]].forEach(([y, hw, ox], i) => {
          rect(ox - hw, y - 29, hw * 2, 56, '#bfe0ee', .8);
          clipIn(() => { c.beginPath(); c.rect(ox - hw, y - 29, hw * 2, 56); }, () => {
            for (let k = 0; k < 9; k++) { const px = ox - hw + 12 + k * (hw * 2) / 8.4; ell(px, y - 8 + (k * 17 % 26), 15, 12, k % 3 === 1 ? '#ef7b55' : '#6fa9c9', 0); ell(px + 17, y + 14 - (k * 11 % 22), 9, 7, '#fff4e2', 0); }
          });
          rect(ox - hw, y - 29, hw * 2, 56, null, .8);
        });
        stroke([[0, 40], [20, 760]], '#0c0614', LW(.8));
        for (let i = 0; i < 6; i++) ell(2 + i * 4, 122 + i * 103, 12, 12, '#0b0710', .6);
      } else {
        const panel = [[-150, -20], [150, -20], [118, 190], [106, 455], [-72, 520], [-112, 250]];
        clipIn(() => { c.beginPath(); panel.forEach((q, i) => i ? c.lineTo(...q) : c.moveTo(...q)); c.closePath(); }, () => {
          c.fillStyle = '#b81f16'; c.fillRect(-200, -40, 400, 600);
          const band = (y, a, col2, w) => stroke(zig(y, -190, 190, a, 50), col2, w);
          band(62, 30, '#d9cbb4', 20); band(32, 30, '#1c1430', 26); band(232, 36, '#1c1430', 30); band(266, 36, '#d9cbb4', 24); band(318, 36, '#ea6a1c', 30); band(372, 40, '#d9cbb4', 16); band(410, 40, '#f2a31e', 24); band(470, 38, '#d9cbb4', 20);
          diamond(-96, 135, 40, 56); diamond(2, 135, 46, 64); diamond(100, 135, 40, 56);
        });
        poly(panel, null, .8);
                for (let i = 0; i < 22; i++) { stroke([[118 - i * .6 + (i % 2) * 14, 40 + i * 19], [118 - i * .6 + ((i + 1) % 2) * 14, 59 + i * 19]], INK, LW(.5)); }
        stroke([[4, 30], [20, 760]], '#9d1c0d', LW(3.2));
        poly([[125, 262], [205, 215], [190, 285]], '#c9a27c', .7); stroke(zig(248, 130, 200, 6, 10), '#b3261a', LW(.8));
        for (const [bx, by] of [[118, 30], [-128, 120], [104, 440], [-90, 480]]) ell(bx, by, 9, 9, '#e8b83c', .5);
      }
    });
  });
  blob(pts, null, 1, .5);
}
function collar(P) {
  const [nx, ny] = P.neck, col = { blue: '#8fdcf2', navy: '#bfe0ee', red: '#f5401f' }[P.shirt];
  at(nx, ny, (P.head[2] || 0) * .25, .92, .92, () => {
    poly([[-42, -20], [42, -20], [0, 62]], BS.skin, .8);
    if (P.chain !== 0) stroke([[-30, -6], [-18, 34], [-2, 52]], '#e3b12f', LW(.9));
    for (const s of [-1, 1]) {
      poly([[s * 70, -46], [s * 132, 34], [s * 76, 68], [s * 6, 58], [s * 40, 0]], col, 1);
      poly([[s * 68, -42], [s * 40, 0], [s * 8, 56], [s * 44, 10], [s * 74, -30]], P.shirt === 'red' ? '#8e1b10' : '#2b1c60', .5);
      if (P.shirt === 'blue') for (let i = 0; i < 6; i++) stroke([[s * (82 + i * 7), -16 + i * 10], [s * (70 + i * 7), -4 + i * 10]], '#241a5c', LW(.6));
      if (P.shirt === 'red') ell(s * 96, 30, 9, 9, '#e8b83c', .5);
      if (P.shirt === 'navy') { ell(s * 82, 20, 14, 11, '#ef7b55', 0); ell(s * 56, 44, 11, 8, '#6fa9c9', 0); }
    }
  });
}
function arm(P, side) {
  const S = side < 0 ? P.shl : P.shr, E = side < 0 ? P.el : P.er, Hd = side < 0 ? P.hl : P.hr;
  const sh = [S[0] - side * 28, S[1] + 34];
  const ang = Math.atan2(Hd[1] - E[1], Hd[0] - E[0]);
  limb([[[sh[0] + (E[0] - sh[0]) * .42, sh[1] + (E[1] - sh[1]) * .42], E, 90, 80], [E, Hd, 80, 52]], BS.skin);
  for (let i = 0; i < 7; i++) { const u = .2 + i * .09; const x = E[0] + (Hd[0] - E[0]) * u - side * 6 * (i % 2), y = E[1] + (Hd[1] - E[1]) * u; stroke([[x + side * 14, y], [x + side * 19, y + 9]], '#6b4430', LW(.35)); }
  const type = side < 0 ? P.tl : P.tr;
  if (type !== 'hidden') {
    hand(Hd[0], Hd[1], (side < 0 ? P.al : P.ar) ?? (ang - Math.PI / 2), type, side < 0 ? 1 : -1, BS.skin, .98);
    if (side > 0) watch(Hd[0] - Math.cos(ang) * 16, Hd[1] - Math.sin(ang) * 16, ang + Math.PI / 2);
    else stroke([[Hd[0] - 28, Hd[1] - 12], [Hd[0], Hd[1] - 2], [Hd[0] + 28, Hd[1] - 14]], '#7a1d18', LW(.9));
  }
  // short sleeve over the upper arm
  const col = { blue: '#8fdcf2', navy: '#261536', red: '#f5401f' }[P.shirt];
  const u = P.shirt === 'red' ? .74 : .68, end = [sh[0] + (E[0] - sh[0]) * u, sh[1] + (E[1] - sh[1]) * u];
  const len = Math.hypot(end[0] - sh[0], end[1] - sh[1]) || 1;
  let px = -(end[1] - sh[1]) / len, py = (end[0] - sh[0]) / len;
  if (px * side - py * .4 < 0) { px = -px; py = -py; }           // p points to the outer edge
  const w = P.shirt === 'red' ? 66 : 58;
  const root = [S[0] - side * 62, S[1] - 24], top = [S[0] - side * 2, S[1] - 4], outer = [end[0] + px * w, end[1] + py * w], inner = [end[0] - px * w, end[1] - py * w], pit = [S[0] - side * 58, S[1] + 112];
  c.beginPath(); c.moveTo(...root); c.quadraticCurveTo(top[0] - side * 14, top[1] - 14, ...top); c.quadraticCurveTo((top[0] + outer[0]) / 2 + px * 18, (top[1] + outer[1]) / 2 + py * 18, ...outer); c.lineTo(...inner); c.lineTo(...pit); c.closePath();
  c.fillStyle = col; c.fill();
  // outline everything except the seam that joins the body
  c.beginPath(); c.moveTo(...root); c.quadraticCurveTo(top[0] - side * 14, top[1] - 14, ...top); c.quadraticCurveTo((top[0] + outer[0]) / 2 + px * 18, (top[1] + outer[1]) / 2 + py * 18, ...outer); c.lineTo(...inner); c.lineTo(...pit);
  c.strokeStyle = INK; c.lineWidth = LW(); c.lineJoin = 'round'; c.lineCap = 'round'; c.stroke();
  if (P.shirt === 'red') { const q = (a, b, v) => [a[0] + (b[0] - a[0]) * v, a[1] + (b[1] - a[1]) * v]; poly([outer, inner, q(inner, pit, .3), q(outer, top, .3)], '#e8a22a', .8); stroke([q(outer, top, .13), q(inner, pit, .13)], '#8e1b10', LW(1.4)); }
}
function bhide(P) {
  const [hx, hy, rot] = P.head;
  pants(P);
  if (P.belt) belt(P);
  limb([[[P.neck[0], P.neck[1] + 10], [hx + (P.neck[0] - hx) * .35, hy + 70], 132, 122]], BS.sh);
  shirt(P);
  collar(P);
  const headDraw = () => at(hx, hy, rot, .92, .92, () => bhideHead(P));
  arm(P, -1); arm(P, 1);
  headDraw();
}

/* ================================================================ JETHALAL */
const JS = { skin: '#d38f63', sh: '#b4714a', hair: '#1c120e', lip: '#a4534a' };
function jethaHead(p) {
  const { turn = -.35, open = 1, gx = 0, gy = 0, inner = 15, raise = 0, m = 'closed' } = p;
  const dx = turn * 26;
  for (const s of [-1, 1]) { const ex = s * 101 - dx * .3; ell(ex, 18, 19, 33, JS.skin); stroke([[ex - s * 3, 3], [ex + s * 9, 16], [ex - s * 2, 33]], INK, LW(.6)); }
  blob([[-108, 10], [-112, -70], [-85, -130], [-30, -150], [10, -160], [68, -142], [105, -95], [112, -30], [106, 10], [92, -20], [-92, -20]], JS.hair, 1);
  const face = [[-95, -40], [-86, -95], [-45, -108], [0, -112], [50, -106], [88, -88], [97, -35], [99, 45], [84, 105], [48, 135], [0, 145], [-48, 135], [-84, 105], [-99, 45]];
  blob(face, JS.skin, 0);
  clipIn(() => smoothPath(face), () => blob([[60, -80], [130, -80], [130, 170], [5, 170], [65, 120], [78, 30]], JS.sh, 0));
  blob(face, null, 1);
  blob([[-100, -20], [-104, -78], [-70, -128], [-18, -146], [28, -156], [80, -130], [102, -80], [100, -20], [88, -68], [56, -100], [20, -92], [-10, -108], [-48, -96], [-84, -72]], JS.hair, .8);
  stroke([[-62, -112], [-20, -134], [30, -132]], '#4a3429', LW(1.2));
  stroke([[dx - 8, -45], [dx - 4, -30], [dx - 7, -20]], JS.sh, LW(.9)); stroke([[dx + 10, -46], [dx + 8, -32], [dx + 12, -22]], JS.sh, LW(.9));
  for (const s of [-1, 1]) eye(s * 41 + dx, 0, 25, 19, open, gx, gy, JS.skin, JS.sh);
  for (const s of [-1, 1]) brow(s * 45 + dx, -26, 56, inner, raise, s, 14, JS.hair);
  for (const s of [-1, 1]) stroke([[s * 62 + dx, 22], [s * 42 + dx, 29], [s * 22 + dx, 23]], JS.sh, LW(.8));
  const nx = dx * 1.3;
  blob([[nx - 8, 8], [nx + 8, 8], [nx + 18, 40], [nx + 30, 52], [nx + 12, 62], [nx, 58], [nx - 13, 62], [nx - 30, 52], [nx - 18, 40]], JS.skin, 0);
  stroke([[nx - 9, 14], [nx - 17, 40], [nx - 33, 48], [nx - 22, 60]], INK, LW(.85));
  stroke([[nx - 22, 60], [nx - 12, 54], [nx, 63], [nx + 12, 54]], INK, LW(.85));
  stroke([[nx + 12, 54], [nx + 22, 60], [nx + 33, 49], [nx + 21, 40]], INK, LW(.85));
  stroke([[nx - 36, 56], [nx - 56, 80], [nx - 52, 108]], JS.sh, LW(.9)); stroke([[nx + 36, 56], [nx + 56, 80], [nx + 52, 108]], JS.sh, LW(.9));
  mouth(dx, 94, 74, m, 'grim', JS.lip);
  // pencil moustache
  blob([[dx - 43, 80], [dx - 28, 67], [dx - 2, 66], [dx, 70], [dx + 2, 66], [dx + 28, 67], [dx + 43, 80], [dx + 24, 76], [dx, 79], [dx - 24, 76]], '#150d0a', .6, .7);
}
function kurta(t) {
  const br = Math.sin(t * 3.1) * 3;
  const body = [[455, 575], [300, 640], [170, 720 + br], [110, 900], [70, 1100], [0, 1400], [-40, 1600], [130, 1640], [170, 1450], [150, 1900], [130, 2000], [950, 2000], [955, 1500], [980, 1640], [1120, 1580], [1080, 1300], [1035, 1000], [970, 760 + br], [820, 640], [680, 565], [580, 640]];
  // arms (skin) then garment
  limb([[[60, 1500], [25, 1700], 130, 100], [[25, 1700], [45, 1820], 100, 80]], JS.skin);
  limb([[[1040, 1480], [1050, 1650], 130, 100]], JS.skin);
  limb([[[570, 500], [570, 640], 232, 250]], JS.sh);
  blob(body, '#f7b43b', 0, .5);
  clipIn(() => smoothPath(body, .5), () => {
    const cols = ['#f15a24', '#fb8a2e', '#f47c62', '#fde6b0', '#fcc52f', '#fbb040', '#f47c62', '#e8381b', '#f9a04a', '#fde6b0', '#fcc52f', '#f47c62', '#fb8a2e', '#fde6b0', '#f15a24', '#fcc52f'];
    for (let i = 0; i < 16; i++) {
      const y = 620 + i * 92, top = [], n = 34;
      for (let k = 0; k <= n; k++) { const x = -80 + k * 37; const spike = (i % 2 ? [0, -30, 6, -52, 0, -22] : [0, -8, 0, -14, 4, -8])[(k + i * 2) % 6]; top.push([x, y + spike + (x - 540) * .09]); }
      poly([...top, [1200, 2200], [-100, 2200]], cols[i], 0);
    }
    blob([[800, 640], [1150, 600], [1150, 2000], [900, 2000], [930, 1300], [880, 900]], 'rgba(150,40,10,.22)', 0);
  });
  blob(body, null, 1, .5);
  // sleeve seams and cuffs
  stroke([[205, 880], [185, 1150], [170, 1450]]); stroke([[900, 1000], [940, 1250], [955, 1500]]);
  poly([[-40, 1540], [140, 1575], [128, 1660], [-52, 1625]], '#f9b134'); poly([[962, 1500], [1100, 1440], [1125, 1560], [985, 1625]], '#f9b134');
  // collar band and placket
  const trim = (p) => { poly(p, '#f2c9a0', 1); clipIn(() => { c.beginPath(); p.forEach((q, i) => i ? c.lineTo(...q) : c.moveTo(...q)); c.closePath(); }, () => { for (let y = 560; y < 1220; y += 17) for (let x = 370; x < 760; x += 17) ell(x + (y % 34 ? 8 : 0), y, 4, 4, (x + y) % 3 ? '#fff6e4' : '#a98c6a', 0); }); poly(p, null, .9); };
  poly([[470, 600], [520, 690], [520, 730], [600, 700], [660, 590], [570, 650]], '#fcc52f', .8);
  trim([[432, 608], [470, 590], [505, 700], [488, 900], [462, 1150], [440, 1200], [388, 1140], [418, 900], [462, 720]]);
  trim([[655, 578], [705, 555], [748, 600], [660, 668], [578, 800], [537, 960], [505, 1160], [440, 1200], [462, 1150], [492, 950], [535, 780], [625, 655]]);
  for (const [x, y] of [[498, 728], [503, 828], [472, 955]]) { ell(x, y, 13, 13, '#ffd21e', .7); }
}
function jethalal(P, t) {
  kurta(t);
  at(P.x, P.y, P.rot, 1.85, 1.85, () => jethaHead(P));
}

/* ============================================================= BACKGROUNDS */
function bgStairs() {
  c.fillStyle = '#efe0c2'; c.fillRect(-100, -100, 1300, 2150);
  rect(-100, -100, 440, 2150, '#efdfba', 0);
  poly([[-100, 960], [340, 1000], [340, 2050], [-100, 2050]], '#cfc6b4', 0);
  // curtain
  rect(340, -100, 270, 2150, '#f4f1ea', 1); for (const x of [385, 430, 500, 560]) stroke([[x, -100], [x - 6, 2000]], '#d8d4cb', 9);
  // wooden door
  rect(600, -100, 420, 2150, '#7a3d18', 1); rect(645, -100, 330, 900, '#8c481d', .8); rect(690, -40, 240, 760, '#6e3514', .8);
  for (const x of [720, 790, 880]) stroke([[x, -30], [x + 8, 700]], '#5a2a0e', 6);
  rect(645, 900, 330, 1000, '#8c481d', .8); rect(1010, -100, 180, 2150, '#3c2418', 1);
  // sconce
  blob([[-60, 340], [30, 300], [90, 250], [120, 270], [60, 330], [130, 320], [40, 370], [-60, 390]], '#3b2a20', 1);
  stroke([[0, 360], [70, 400], [120, 350], [90, 320]], INK, 14);
  poly([[-40, 110], [85, 120], [105, 245], [-60, 250]], '#fff3cf'); stroke([[-42, 104], [87, 114]], '#c5261c', 18);
  // tassel chandelier above the hanging
  stroke([[165, -20], [165, 410]], INK, 7);
  for (let i = 0; i < 6; i++) { const y = 20 + i * 52; ell(165, y, 20 - (i % 2) * 7, 22 - (i % 2) * 6, ['#c5261c', '#e2a21c'][i % 2], .8); }
  // diamond wall hanging
  const d = (k, col) => poly([[160, 680 - 280 * k], [160 + 170 * k, 680], [160, 680 + 280 * k], [160 - 170 * k, 680]], col, .9);
  d(1, '#b8735a'); d(.86, '#e7cda2'); d(.72, '#a94a38'); d(.54, '#d9b98e'); d(.36, '#7b8f8a'); d(.18, '#c2603f');
  for (let i = 0; i < 9; i++) { const u = i / 9; for (const s of [-1, 1]) { ell(160 + s * 155 * (1 - u), 680 + 255 * u, 8, 8, i % 2 ? '#e7cda2' : '#a94a38', .4); } }
  for (let i = 0; i < 6; i++) { const x = 8 + i * 20, y = 760 + i * 27; stroke([[x, y], [x, y + 45]], INK, 4); poly([[x - 11, y + 45], [x + 11, y + 45], [x + 15, y + 92], [x - 15, y + 92]], ['#3566a8', '#c5261c', '#e2a21c', '#5a3b8c', '#2e8a67', '#d8542a'][i], .7); }
}
function railing() {
  poly([[-30, 1668], [960, 1795], [958, 1850], [-30, 1722]], '#1d2a55');
  stroke([[-30, 1683], [955, 1808]], '#4a62a8', 9);
  for (const x of [120, 430, 760]) { const y = 1718 + x * .129; poly([[x, y], [x + 34, y + 4], [x + 34, 2000], [x, 2000]], '#1d2a55'); }
}
function painting(x, y, w, h, kind) {
  rect(x, y, w, h, kind === 'beach' ? '#2a2230' : '#8a5a2c', 1.1);
  const ix = x + 13, iy = y + 13, iw = w - 26, ih = h - 26;
  if (kind === 'beach') {
    rect(ix, iy, iw, ih, '#8d79bd', .6); c.fillStyle = '#c99ac0'; c.fillRect(ix + 2, iy + ih * .42, iw - 4, ih * .16); c.fillStyle = '#5a63ab'; c.fillRect(ix + 2, iy + ih * .56, iw - 4, ih * .18); c.fillStyle = '#e3b184'; c.fillRect(ix + 2, iy + ih * .72, iw - 4, ih * .27);
    for (const [bx, by] of [[.42, .78], [.62, .86]]) blob([[ix + iw * (bx - .28), iy + ih * by], [ix + iw * bx, iy + ih * (by - .04)], [ix + iw * (bx + .28), iy + ih * by], [ix + iw * bx, iy + ih * (by + .06)]], '#8e2f22', .7);
    stroke([[ix + iw * .82, iy + ih * .6], [ix + iw * .7, iy + ih * .1]], '#3a2a20', 6); for (const [a, b] of [[.45, .1], [.55, 0], [.9, .06], [.5, .24]]) stroke([[ix + iw * .7, iy + ih * .1], [ix + iw * a, iy + ih * b + 8]], '#24402e', 9);
  } else if (kind === 'plant') {
    rect(ix, iy, iw, ih, '#f1d9a0', .6); poly([[ix + iw * .3, iy + ih * .68], [ix + iw * .7, iy + ih * .68], [ix + iw * .62, iy + ih * .94], [ix + iw * .38, iy + ih * .94]], '#b4432c', .7);
    stroke([[ix + iw * .5, iy + ih * .68], [ix + iw * .42, iy + ih * .4], [ix + iw * .56, iy + ih * .1]], '#4d6b2c', 5); for (const [a, b] of [[.32, .34], [.66, .3], [.4, .18]]) ell(ix + iw * a, iy + ih * b, 9, 5, '#5c7f32', .4);
  } else {
    rect(ix, iy, iw, ih, '#c9925a', .6); blob([[ix + 4, iy + ih * .7], [ix + iw * .35, iy + ih * .35], [ix + iw * .65, iy + ih * .6], [ix + iw - 4, iy + ih * .45], [ix + iw - 4, iy + ih - 4], [ix + 4, iy + ih - 4]], '#6d7a45', .6); ell(ix + iw * .7, iy + ih * .25, 10, 10, '#d8542a', .4);
  }
}
function flower(x, y, r, col) {
  for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + x; ell(x + Math.cos(a) * r * .62, y + Math.sin(a) * r * .62, r * .58, r * .3, col, .55, a); }
  ell(x, y, r * .22, r * .22, '#f6d84a', .5);
}
function bgRoom() {
  // walls
  c.fillStyle = '#f6e8bd'; c.fillRect(-60, -60, 1200, 1300);
  rect(-60, -60, 250, 1100, '#c39a9a', 1); rect(400, -60, 75, 1240, '#eadfd2', 1);
  poly([[900, -60], [1140, -60], [1140, 400], [960, 400]], '#e9e3f2', 0);
  // lamp
  poly([[158, -10], [232, -10], [224, 40], [186, 62]], '#fff8d8');
  painting(48, 160, 92, 142, 'land'); painting(56, 340, 84, 128, 'land'); painting(545, -12, 98, 148, 'plant'); painting(800, 198, 142, 195, 'beach');
  // door
  poly([[188, 45], [322, -10], [322, 1085], [208, 990]], '#a9674a'); poly([[220, 90], [296, 62], [296, 1000], [232, 950]], '#bd8064', .8);
  rect(312, -60, 84, 1140, '#1d1a33', 1); stroke([[366, -60], [368, 1070]], '#383267', 12); rect(330, 62, 20, 80, '#a7a49a', .8, 4);
  // floor
  poly([[-60, 942], [200, 970], [330, 1075], [620, 1075], [780, 1105], [1140, 1180], [1140, 1990], [-60, 1990]], '#d59a5e');
  for (let i = -6; i < 14; i++) stroke([[540 + i * 55, 1076], [540 + i * 210, 1990]], '#c4854b', 4);
  for (const [a, b, d] of [[200, 1280, 160], [620, 1400, 190], [90, 1540, 220], [760, 1660, 240], [330, 1850, 250]]) stroke([[a, b], [a + d, b + 14]], '#c4854b', 4);
  blob([[860, 1335], [930, 1318], [990, 1338], [930, 1362]], '#d9b8d8', 0); blob([[870, 1372], [920, 1362], [965, 1378], [915, 1394]], '#d9b8d8', 0);
  // corner shelf with vase
  for (const [sx, col] of [[628, '#4a2417'], [762, '#4a2417']]) { rect(sx, 395, 20, 620, col, 1); for (let y = 450; y < 1000; y += 120) ell(sx + 10, y, 16, 22, col, .8); }
  for (const [y, w] of [[432, 160], [622, 178], [808, 196], [985, 200]]) { blob([[702 - w / 2, y], [702, y - 16], [702 + w / 2, y], [702, y + 24]], '#8a4a2c', 1, .9); stroke([[702 - w / 2 + 12, y + 8], [702, y + 20], [702 + w / 2 - 12, y + 8]], '#5b2d19', 6); }
  blob([[668, 548], [662, 500], [682, 476], [702, 500], [696, 550], [712, 606], [652, 606]], '#8d2f22', 1); ell(682, 470, 17, 19, '#c98a5a', .7);
  blob([[640, 690], [662, 660], [684, 690], [696, 780], [638, 780]], '#3d9ac4', 1); ell(662, 654, 18, 19, '#d99a6c', .7);
  blob([[690, 712], [708, 690], [724, 712], [738, 780], [678, 780]], '#e9819a', 1); ell(708, 684, 15, 16, '#d99a6c', .7);
  blob([[680, 900], [720, 885], [725, 935], [700, 965], [668, 930]], '#e9e3d6', 1);
  poly([[655, 325], [715, 325], [700, 430], [668, 430]], '#cdb46a'); stroke([[668, 345], [672, 420]], '#efe0a8', 9);
  for (const [x, y, a] of [[612, 330, -.5], [750, 335, .5], [640, 250, -1], [722, 245, 1], [690, 340, 0]]) ell(x, y, 46, 18, '#3f6b36', .8, a);
  for (const [x, y, r, col] of [[628, 282, 52, '#e58fce'], [690, 244, 56, '#f2a9dc'], [726, 300, 44, '#d977c0'], [666, 320, 40, '#f6c3e6'], [604, 246, 34, '#f2a9dc']]) flower(x, y, r, col);
  // computer desk unit
  blob([[850, 405], [1140, 405], [1140, 1175], [800, 1120], [785, 690], [850, 640], [885, 560], [850, 470]], '#7c3f26', 1, .35);
  rect(845, 405, 300, 30, '#9c5634'); rect(882, 385, 118, 26, '#cfc4b4'); rect(890, 368, 100, 18, '#9db0c4');
  rect(915, 448, 240, 225, '#4a2316'); rect(962, 470, 190, 180, '#14131c', 1.1, 8); rect(980, 488, 150, 140, '#202a55', .7);
  blob([[862, 690], [990, 683], [1030, 700], [1000, 718], [868, 715]], '#23212b');
  for (let x = 880; x < 1000; x += 18) stroke([[x, 697], [x + 8, 697]], '#77747f', 6);
  poly([[795, 722], [1140, 740], [1140, 790], [795, 765]], '#b0673f');
  rect(815, 785, 190, 105, '#98503a'); ell(910, 836, 11, 11, '#d8b25a', .7);
  rect(815, 925, 330, 92, '#3b1c13'); rect(815, 1038, 330, 92, '#3b1c13');
  for (const [x, y, w] of [[858, 958, 128], [870, 1055, 112]]) { poly([[x, y], [x + w, y + 14], [x + w, y + 68], [x, y + 54]], '#1f57c8'); ell(x + w - 24, y + 40, 11, 11, '#e8eef8', .7); rect(x + 30, y + 16, 34, 22, '#eef2fa', .6); }
  // office chair
  const ch = '#1c1a20';
  stroke([[800, 1040], [800, 1180]], INK, 46); stroke([[800, 1040], [800, 1180]], '#3b3942', 30);
  for (const [x, y] of [[692, 1244], [748, 1205], [880, 1196], [950, 1232], [812, 1265]]) { stroke([[800, 1178], [x, y - 10]], INK, 30); stroke([[800, 1178], [x, y - 10]], '#34323b', 16); ell(x, y, 20, 20, ch); }
  blob([[655, 945], [800, 925], [935, 958], [940, 990], [800, 1045], [660, 1010]], '#7b3430', 1, .6);
  stroke([[668, 985], [805, 1022], [930, 978]], '#5b2220', 8);
  for (const p of [[[655, 815], [700, 770], [800, 780], [808, 812]], [[752, 872], [760, 800], [960, 820], [925, 915]]]) { stroke(p, INK, 34); stroke(p, '#2c2a33', 20); }
  stroke([[736, 870], [820, 985]], INK, 22); stroke([[736, 870], [820, 985]], '#6b5a4c', 10); stroke([[860, 910], [905, 975]], INK, 22); stroke([[860, 910], [905, 975]], '#6b5a4c', 10);
  // dark carved cabinet + lamp + flowers
  rect(-60, 615, 255, 340, '#2e1a16'); poly([[-60, 595], [205, 605], [200, 640], [-60, 635]], '#4a2a20');
  for (const x of [15, 108]) { rect(x, 660, 80, 260, '#3b211b', .9, 4); stroke([[x + 40, 690], [x + 15, 750], [x + 62, 830], [x + 38, 895]], '#6a3f2e', 7); }
  for (const x of [-20, 172]) rect(x, 940, 26, 42, '#2e1a16');
  blob([[75, 562], [112, 540], [150, 562], [140, 598], [85, 598]], '#26232c'); rect(92, 482, 44, 68, '#eadfcd', 1, 8); stroke([[114, 482], [114, 410], [134, 385]], '#c99a2c', 9); blob([[106, 385], [130, 370], [142, 392], [126, 420]], '#e0b23c', .9);
  poly([[158, 560], [196, 560], [190, 604], [165, 604]], '#c9b26a');
  for (const [x, y, col] of [[160, 525, '#f08a3c'], [192, 510, '#f4a05a'], [183, 545, '#e0603a']]) flower(x, y, 26, col);
}
function bgCloseBlue() {
  c.fillStyle = '#e3cba6'; c.fillRect(-100, -600, 1300, 2900);
  rect(-100, -600, 280, 2900, '#a99a98', 1); blob([[-100, -200], [170, -200], [160, 110], [40, 150], [-100, 90]], '#9a6253', 1);
  rect(175, -600, 290, 1500, '#241d28', 1); rect(215, -40, 100, 190, '#4a3a36', .8, 8); rect(330, -600, 85, 1500, '#1d1a40', .8);
  rect(455, -600, 185, 2900, '#e9e4ea', 1); rect(462, -600, 90, 2900, '#c3bfe4', 0); stroke([[552, -600], [548, 2300]], '#aaa6d0', 8);
  painting(955, -140, 210, 215, 'land');
  // floor behind the legs
  rect(-100, 2300, 1300, 5200, '#c0844f', 1);
  for (let i = -4; i < 8; i++) stroke([[540 + i * 150, 2305], [540 + i * 450, 7500]], '#a96e3c', 5);
  for (const [a, b] of [[250, 2900], [620, 3500], [120, 4200], [700, 4700], [300, 5000]]) stroke([[a, b], [a + 320, b + 30]], '#a96e3c', 5);
  rect(960, 1150, 220, 1150, '#6e3323', 1);
}
function bgCloseRed() {
  c.fillStyle = '#ecd8ac'; c.fillRect(-100, -100, 1300, 2150);
  rect(-100, -100, 218, 2150, '#17142e', 1); rect(30, -100, 40, 2150, '#262152', 0);
  rect(118, -100, 150, 2150, '#b9b3df', 1); stroke([[165, -100], [170, 2000]], '#9e98c8', 10); rect(268, -100, 80, 2150, '#eee7e2', .8);
  painting(612, -70, 282, 262, 'plant');
  rect(700, 720, 480, 900, '#5e3a2a', 1);
  for (const [x, y, a] of [[790, 700, -.6], [900, 760, .2], [1040, 690, .7], [840, 610, -.2], [990, 790, 0]]) ell(x, y, 90, 36, '#4c6b3c', .8, a);
  for (const [x, y, r, col] of [[830, 640, 90, '#dc8fd4'], [940, 530, 100, '#eeb0e4'], [1050, 620, 95, '#dc8fd4'], [960, 690, 80, '#f3c6ea'], [790, 530, 60, '#eeb0e4'], [1070, 480, 70, '#f3c6ea']]) flower(x, y, r, col);
}

/* ============================================================== ANIMATION */
const lerp = (a, b, u) => Array.isArray(a) ? a.map((v, i) => lerp(v, b[i], u)) : typeof a === 'number' ? a + (b - a) * u : (u < .5 ? a : b);
const ease = u => u * u * (3 - 2 * u);
function key(keys, f) {
  if (f <= keys[0][0]) return { ...keys[0][1] };
  for (let i = 1; i < keys.length; i++) if (f <= keys[i][0]) {
    const [f0, a] = keys[i - 1], [f1, b] = keys[i], u = ease((f - f0) / (f1 - f0)), o = {};
    for (const k in a) o[k] = lerp(a[k], b[k], u);
    return o;
  }
  return { ...keys[keys.length - 1][1] };
}
/* cumulative: every key inherits fields from the previous one */
function chain(list) { let prev = {}; return list.map(([f, o]) => [f, prev = { ...prev, ...o }]); }
function blink(t, times) { for (const b of times) { const d = (t - b) * FPS; if (d >= 0 && d < 4) return [.45, .05, .05, .55][Math.floor(d)]; } return 1; }

const S3 = chain([
  [133, { shirt: 'blue', head: [478, 238, .0], neck: [466, 362], shl: [262, 418], shr: [700, 418], el: [200, 690], er: [806, 684], hl: [214, 872], hr: [742, 868], tl: 'open', tr: 'open', al: .35, ar: -.35, hip: [492, 1030], hem: 1010, flap: 0, cuff: 0, turn: 0, nod: .45, openE: .85, gx: 0, gy: 6, inner: 9, raise: 0, m: 'closed', mood: 'sad' }],
  [136, {}],
  [142, { head: [494, 230, .08], neck: [478, 352], shl: [268, 408], shr: [716, 402], el: [158, 600], er: [866, 600], hl: [252, 800], hr: [752, 784], tl: 'grip', tr: 'grip', al: -.75, ar: .8, hem: 925, belt: 1, flap: 14, nod: .3, openE: .55, mood: 'purse' }],
  [152, { head: [502, 228, .16], neck: [484, 346], shl: [268, 410], shr: [724, 392], el: [164, 626], er: [842, 618], hl: [268, 826], hr: [700, 830], hem: 942, flap: 0, openE: .45, inner: 4, turn: -.1 }],
  [161, { head: [528, 222, .23], neck: [500, 340], shl: [282, 402], shr: [732, 378], el: [158, 592], er: [852, 616], hl: [268, 752], hr: [714, 764], hem: 872, cuff: 55, flap: 24, openE: .08, nod: .05 }],
  [170, { head: [504, 222, .13], neck: [488, 342], shl: [268, 402], shr: [728, 388], el: [140, 580], er: [850, 618], hl: [258, 728], hr: [664, 752], hem: 850, cuff: 105, openE: .3 }],
  [175, { hl: [272, 756], hr: [690, 736], hem: 868, flap: 10 }],
  [182, { head: [492, 222, .07], neck: [478, 342], el: [150, 586], er: [862, 590], hl: [264, 736], hr: [686, 722], hem: 842, flap: 28, cuff: 100, openE: .15 }],
]);
const S4 = chain([
  [183, { shirt: 'navy', head: [522, 258, .34], neck: [478, 374], shl: [262, 424], shr: [690, 418], el: [204, 646], er: [690, 632], hl: [292, 838], hr: [386, 812], tl: 'grip', tr: 'grip', al: -.5, ar: .95, hip: [458, 1000], hem: 1000, cuff: 0, belt: 0, chain: 0, turn: -.2, nod: .4, openE: .12, gx: -5, gy: 8, inner: 7, raise: 0, m: 'closed', mood: 'purse' }],
  [195, { head: [480, 262, .2], neck: [466, 376], hl: [308, 850], hr: [380, 822], nod: .55, openE: .35 }],
  [199, { hr: [398, 800] }],
  [207, { head: [388, 300, -.14], neck: [420, 388], shl: [230, 432], shr: [640, 432], el: [232, 676], er: [690, 648], hl: [318, 848], hr: [420, 828], nod: .75, openE: .65, turn: -.3 }],
  [216, { head: [318, 372, -.38], neck: [404, 440], shl: [232, 452], shr: [668, 446], el: [236, 700], er: [738, 644], hl: [290, 836], hr: [556, 862], tl: 'relax', tr: 'relax', al: 0, ar: .55, nod: .95, openE: .75, mood: 'sad' }],
  [221, { head: [344, 392, -.3], hr: [590, 880] }],
  [225, { head: [330, 398, -.3], neck: [420, 438], er: [738, 636], hr: [620, 836], tr: 'open', ar: -.15, hl: [284, 850] }],
  [228, { hr: [668, 812], ar: -.75 }],
  [231, { head: [396, 372, -.08], neck: [440, 424], shr: [678, 440], er: [726, 640], hr: [640, 846], ar: -1.0 }],
]);
const S5 = chain([
  [233, { shirt: 'red', head: [424, 270, -.36], neck: [484, 372], shl: [240, 452], shr: [736, 444], el: [72, 548], er: [928, 552], hl: [38, 820], hr: [956, 822], tl: 'relax', tr: 'relax', al: .12, ar: -.12, hip: [494, 1030], hem: 1046, cuff: 0, chain: 1, turn: -.55, nod: .6, openE: .8, gx: -7, gy: 7, inner: 10, raise: 0, m: 'closed', mood: 'sad' }],
  [239, {}],
  [244, { head: [458, 242, -.1], neck: [482, 358], turn: -.2, nod: .25, openE: .85, gx: -3, gy: 4, inner: 14 }],
  [249, { head: [466, 232, 0], neck: [478, 352], turn: 0, nod: 0, openE: 1, gx: 0, gy: 0, inner: 17, raise: 5, m: 'closed', mood: 'grim' }],
  [256, { head: [464, 228, .02], openE: 1, inner: 19, raise: 8 }],
  [260, {}],
]);

function bhidePose(keys, f, t) {
  const P = key(keys, f), br = Math.sin(t * 3.4) * 3;
  P.shl = [P.shl[0], P.shl[1] + br]; P.shr = [P.shr[0], P.shr[1] + br];
  P.head = [P.head[0] + Math.sin(t * 1.9) * 1.8, P.head[1] + br * .7, P.head[2] + Math.sin(t * 2.3) * .008];
  P.open = P.openE * blink(t, [3.62, 4.12, 4.68, 6.75, 8.42, 9.12]);
  return P;
}
const interpList = (l, f) => key(l.map(([a, v]) => [a, { v }]), f).v;

/* viseme list per 24fps output frame, filled from the audio analysis */
let VIS = [];

function drawShot(n) {
  const t = n / FPS, f = t * SRC_FPS, cam = window.CAMDATA;
  const fi = Math.min(296, Math.max(0, Math.round(f)));
  const shot = t >= 261 / SRC_FPS - 1e-3 ? 6 : t >= 233 / SRC_FPS - 1e-3 ? 5 : t >= 183 / SRC_FPS - 1e-3 ? 4 : t >= 133 / SRC_FPS - 1e-3 ? 3 : t >= 62 / SRC_FPS - 1e-3 ? 2 : 1;
  const first = [0, 0, 62, 133, 183, 233, 261][shot], last = [0, 61, 132, 182, 232, 260, 296][shot];
  const camAt = () => { const i = Math.min(last, Math.max(first, fi)); return cam[i]; };
  c.setTransform(1, 0, 0, 1, 0, 0); CAM = 1;
  if (shot === 1) {
    const [s, tx, ty] = camAt(); c.translate(tx, ty); c.scale(s, s);
    // slight overscan so the drifting camera never shows an edge
    c.translate(540, 960); c.scale(1.035, 1.035); c.translate(-540, -960); CAM = s * 1.035;
    bgStairs();
    const v = VIS[n] || 'closed', op = { closed: 0, fv: .2, oo: .4, small: .35, ee: .6, wide: 1 }[v];
    const P = key(chain([[0, { x: 566, y: 328, rot: -.02, inner: 14, raise: 0, gx: 3, gy: -3 }], [14, { rot: .012, raise: 5 }], [28, { rot: -.03, raise: 0, inner: 16 }], [42, { rot: .025, x: 574, raise: 7, inner: 19 }], [55, { rot: -.012, raise: 2 }], [61, { rot: .01 }]]), f);
    P.y += op * 7 + Math.sin(t * 3.1) * 2; P.raise += op * 3; P.m = v; P.open = blink(t, [1.12]) * .94;
    jethalal(P, t);
    railing();
  } else if (shot === 2) {
    const camY = interpList([[62, 3460], [64, 3400], [66, 2930], [68, 2420], [73, 1870], [77, 1650], [79, 1575], [85, 1350], [86, 1280], [88, 960], [90, 470], [92, 150], [94, -20], [97, -30], [104, 0], [118, -8], [125, 4], [132, 0]], f);
    const camX = interpList([[62, -62], [66, -20], [68, 30], [79, 10], [88, -10], [97, 0], [132, 0]], f);
    c.translate(camX, -camY); bgCloseBlue();
    const K = chain([
      [62, { nod: .55, openE: .6, gx: 0, gy: 9, inner: -9, raise: -3, hx: 470, hy: 240, rot: .03 }],
      [92, {}], [99, { nod: .5, openE: .75, gy: 8 }],
      [103, { nod: .3, openE: .82, gy: 1, inner: -10, hy: 237 }],
      [112, { nod: .18, openE: .9, gy: -2, rot: .0, inner: -6 }],
      [118, {}], [124, { nod: .12, openE: 1, gy: -3, inner: 8, raise: 3, hy: 234, rot: -.025 }],
      [132, { inner: 11 }]]);
    const q = key(K, f);
    const P = { shirt: 'blue', neck: [464, 360], shl: [252, 424], shr: [690, 424], el: [196, 690], er: [770, 690], hl: [226, 920], hr: [738, 920], tl: 'relax', tr: 'relax', al: 0, ar: 0, hip: [492, 1030], hem: 1010, cuff: 0, belt: 0, head: [q.hx, q.hy + Math.sin(t * 3.4) * 1.2, q.rot], turn: 0, nod: q.nod, open: q.openE * blink(t, [3.62, 4.12]), gx: q.gx, gy: q.gy, inner: q.inner, raise: q.raise, m: 'closed', mood: 'sad' };
    const S = 2.88; c.translate(360, 930); c.scale(S, S); c.translate(-464, -360); CAM = S;
    bhide(P);
  } else if (shot <= 5) {
    const [s, tx, ty] = camAt(); c.translate(tx, ty); c.scale(s, s); c.translate(540, 960); c.scale(1.012, 1.012); c.translate(-540, -960); CAM = s * 1.012;
    bgRoom();
    c.fillStyle = 'rgba(90,45,15,.28)'; c.beginPath(); c.ellipse(550, 1808, 290, 34, 0, 0, 7); c.fill();
    bhide(bhidePose([S3, S4, S5][shot - 3], f, t));
  } else {
    const [s, tx, ty] = cam[Math.min(292, Math.max(261, fi))]; c.translate(tx, ty); c.scale(s, s); c.translate(540, 960); c.scale(1.015, 1.015); c.translate(-540, -960); CAM = s * 1.015;
    bgCloseRed();
    const q = key(chain([[261, { hx: 472, hy: 236, rot: .06, inner: 17, raise: 4, gx: 0, gy: -2, openE: .92, nod: 0 }], [268, {}], [276, { rot: .085, inner: 20, hy: 240, raise: 7 }], [285, { rot: .07, gx: -3, openE: .85 }], [296, { rot: .09, gy: 3, openE: .75, inner: 21 }]]), f);
    const P = { shirt: 'red', neck: [466, 362], shl: [248, 448], shr: [704, 440], el: [90, 600], er: [900, 570], hl: [40, 850], hr: [960, 820], tl: 'relax', tr: 'relax', al: .1, ar: -.1, hip: [492, 1030], hem: 1046, cuff: 0, head: [q.hx, q.hy + Math.sin(t * 3.4) * 1.3, q.rot], turn: 0, nod: q.nod, open: q.openE * blink(t, [9.12]), gx: q.gx, gy: q.gy, inner: q.inner, raise: q.raise, m: 'closed', mood: 'sad' };
    const S = 2.77; c.translate(475, 800); c.scale(S, S); c.translate(-464, -362); CAM = CAM * S;
    bhide(P);
    c.setTransform(1, 0, 0, 1, 0, 0);
    const br = interpList(window.FADE, f);
    if (br < .999) { c.fillStyle = `rgba(0,0,0,${1 - br})`; c.fillRect(0, 0, W, H); }
  }
}
window.render = n => { c.save(); drawShot(n); c.restore(); return cv.toDataURL('image/png').slice(22); };
window.setData = (cam, fade, vis) => { window.CAMDATA = cam; window.FADE = fade; VIS = vis; };
