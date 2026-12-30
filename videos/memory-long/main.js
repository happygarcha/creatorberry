// 2D outlined characters, props, labels and camera, composited over the 3D backdrops.
import { backdrop } from './sets.js';
const LOGO = new Image(); LOGO.src = '/logo.png'; await LOGO.decode();

const W = 1920, H = 1080, TAU = Math.PI * 2, INK = '#241a52';
const cv = document.getElementById('c'), g = cv.getContext('2d');
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const ease = x => { x = clamp(x); return x * x * (3 - 2 * x); };
const pop = x => { x = clamp(x); const s = 1.9; return 1 + (s + 1) * (x - 1) ** 3 + s * (x - 1) ** 2; };
const rnd = i => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

// ---------- primitives (all outlined) ----------
function paint(c, lw = 6) { g.fillStyle = c; g.fill(); if (lw) { g.lineWidth = lw; g.strokeStyle = INK; g.lineJoin = g.lineCap = 'round'; g.stroke(); } }
function rr(x, y, w, h, r, c, lw) { g.beginPath(); g.roundRect(x, y, w, h, r); paint(c, lw); }
function el(x, y, rx, ry, c, lw, rot = 0) { g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, TAU); paint(c, lw); }
function poly(pts, c, lw) { g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.closePath(); paint(c, lw); }
function line(pts, c, w) { g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.stroke(); }
function limb(pts, c, w) { line(pts, INK, w + 12); line(pts, c, w); }
function tx(s, x, y, size, c = INK, stroke = null, sw = 0) { g.font = `900 ${size}px "Inter Display", Inter, "DejaVu Sans"`; g.textAlign = 'center'; g.textBaseline = 'middle'; if (stroke) { g.lineJoin = 'round'; g.strokeStyle = stroke; g.lineWidth = sw; g.strokeText(s, x, y); } g.fillStyle = c; g.fillText(s, x, y); }

// ---------- cast (all original) ----------
const me = a => ({ top: '#2fae66', trim: '#ff8a3d', legs: '#3a3f6b', shoe: '#ff8a3d', skin: '#fff6ea', hair: 'tuft', eye: '#3a2a8a', h: a === 0 ? .42 : a === 1 ? .5 : a <= 3 ? .62 : a <= 7 ? .72 : a <= 11 ? .83 : 1, age: a });
const CAST = {
  mom: { top: '#ff6f91', trim: '#fff', legs: '#54608f', shoe: '#b8405e', skin: '#ffe9dc', hair: 'pony', hc: '#9c3b28', apron: '#ffd45c', h: 1.12, eye: '#6b2a3a' },
  manA: { top: '#5d8ad6', trim: '#fff', legs: '#4a4f66', shoe: '#2c2c38', skin: '#ffe4cf', hair: 'side', hc: '#5a3b26', h: 1.14 },
  womanA: { top: '#8d5bd1', trim: '#fff', legs: '#3f4466', shoe: '#2c2c38', skin: '#ffd9bd', hair: 'bob', hc: '#2d2433', h: 1.08 },
  ben: { top: '#ffb12e', trim: '#fff', legs: '#41618f', shoe: '#e5533d', skin: '#e0a47c', hair: 'cap', hc: '#e5533d', h: .95, eye: '#3a1d10' },
  vic: { top: '#e8b923', trim: '#7a2f8a', legs: '#2b2440', shoe: '#1c1830', skin: '#f3f0ff', hair: 'slick', hc: '#cfd6e6', h: .98, eye: '#1d6b9a' },
  teach: { top: '#8a6a4f', trim: '#fff', legs: '#3d3a4a', shoe: '#2c2c38', skin: '#ffd9c0', hair: 'bald', hc: '#6d6d72', glasses: 1, h: 1.14 },
  gran: { top: '#8a4fb0', trim: '#ffd45c', legs: '#4a3d6b', shoe: '#5a2f46', skin: '#ffe6d6', hair: 'bun', hc: '#e9e9f2', glasses: 1, h: .98 },
  host: { top: '#c22f4c', trim: '#ffd45c', legs: '#22203a', shoe: '#111', skin: '#c98a62', hair: 'wave', hc: '#241a1a', h: 1.14, eye: '#24140c' },
  coach: { top: '#2f3b57', trim: '#4fe3d0', legs: '#22283d', shoe: '#111', skin: '#ffe0c8', hair: 'side', hc: '#c9c9d4', glasses: 1, h: 1.14 },
  kidA: { top: '#3ec1d3', trim: '#fff', legs: '#40507a', shoe: '#2c2c38', skin: '#8d5a3c', hair: 'afro', hc: '#1e1414', h: .88, eye: '#1a0d08' },
  kidB: { top: '#f2789f', trim: '#fff', legs: '#40507a', shoe: '#2c2c38', skin: '#ffdcc2', hair: 'bob', hc: '#e3a12d', h: .86 },
};
const who = id => id.startsWith('me') ? me(+id.slice(2)) : CAST[id];

function hair(c, R, back) {
  const h = c.hc;
  if (back) {
    if (c.hair === 'pony') { el(R * .85, -R * .75, R * .42, R * .75, h, 6, .7); el(0, -R * .08, R * 1.1, R * 1.06, h); }
    if (c.hair === 'bob') rr(-R * 1.14, -R * 1.05, R * 2.28, R * 1.9, R * .8, h);
    if (c.hair === 'bun') el(0, -R * 1.08, R * .55, R * .42, h);
    if (c.hair === 'afro') el(0, -R * .28, R * 1.36, R * 1.26, h);
    return;
  }
  g.beginPath();
  if (c.hair === 'tuft') { g.moveTo(-R * .08, -R * .98); g.bezierCurveTo(-R * .35, -R * 1.5, R * .45, -R * 1.62, R * .38, -R * 1.22); g.bezierCurveTo(R * .15, -R * 1.34, R * .05, -R * 1.15, R * .16, -R * .97); paint('#6a3df0', 5); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) el(s * R * (.5 + i * .1), R * (.2 + (i % 2) * .08), R * .022, R * .022, '#c9906a', 0); }
  else if (c.hair === 'pony') { g.moveTo(-R, -R * .15); g.bezierCurveTo(-R * 1.05, -R * 1.35, R * 1.05, -R * 1.35, R, -R * .15); g.bezierCurveTo(R * .55, -R * .75, R * .1, -R * .5, -R * .2, -R * .72); g.bezierCurveTo(-R * .4, -R * .45, -R * .8, -R * .45, -R, -R * .15); paint(h); el(R * .68, -R * .82, R * .17, R * .17, '#ffd45c', 5); }
  else if (c.hair === 'bob' || c.hair === 'bun') { g.moveTo(-R, -R * .1); g.bezierCurveTo(-R * 1.02, -R * 1.33, R * 1.02, -R * 1.33, R, -R * .1); g.bezierCurveTo(R * .6, -R * .6, -R * .3, -R * .85, -R, -R * .1); paint(h); }
  else if (c.hair === 'side') { g.moveTo(-R, -R * .2); g.bezierCurveTo(-R * 1.1, -R * 1.45, R * 1.15, -R * 1.3, R * .98, -R * .25); g.bezierCurveTo(R * .6, -R * .7, 0, -R * .5, -R * .55, -R * .72); g.closePath(); paint(h); }
  else if (c.hair === 'slick') { g.moveTo(-R, -R * .25); g.bezierCurveTo(-R * 1.2, -R * 1.2, -R * .2, -R * 1.75, R * 1.15, -R * 1.2); g.bezierCurveTo(R * .9, -R * 1.05, R * 1.08, -R * .6, R * .98, -R * .25); g.bezierCurveTo(R * .5, -R * .85, -R * .4, -R * .85, -R, -R * .25); paint(h); line([[-R * .4, -R * 1.05], [R * .6, -R * 1.25]], '#fff', R * .07); }
  else if (c.hair === 'cap') { g.arc(0, -R * .35, R * .96, Math.PI, TAU); g.closePath(); paint(h); rr(-R * .2, -R * .5, R * 1.45, R * .2, R * .1, h); el(0, -R * 1.3, R * .1, R * .08, '#fff', 4); }
  else if (c.hair === 'wave') { for (let i = 0; i < 6; i++) el(-R * .7 + i * R * .28, -R * .82 - Math.sin(i / 5 * Math.PI) * R * .2, R * .28, R * .26, h, 4); }
  else if (c.hair === 'afro') { for (let i = 0; i < 7; i++) el(-R * .78 + i * R * .26, -R * .72 - Math.sin(i / 6 * Math.PI) * R * .2, R * .24, R * .22, h, 0); }
  else if (c.hair === 'bald') { for (const s of [-1, 1]) el(s * R * .92, -R * .25, R * .18, R * .32, h, 5); }
}

function face(c, R, mood, t, seed, o) {
  const blink = (t + seed * .91) % 3.7 < .12, eye = c.eye || '#2c2168';
  const look = o.look || 0;
  if (o.blind) { rr(-R * 1.03, -R * .28, R * 2.06, R * .38, R * .12, '#e5533d'); line([[R * .98, -R * .08], [R * 1.35, R * .12]], '#e5533d', R * .14); }
  else for (const s of [-1, 1]) {
    const x = s * R * .38, y = -R * .08;
    if (mood === 'closed' || mood === 'happy' && seed % 2 === 0 || blink) { g.beginPath(); g.arc(x, y + (mood === 'happy' ? R * .06 : -R * .04), R * .17, mood === 'happy' ? Math.PI + .25 : .25, mood === 'happy' ? TAU - .25 : Math.PI - .25); g.strokeStyle = INK; g.lineWidth = R * .08; g.lineCap = 'round'; g.stroke(); }
    else if (mood === 'shock') { el(x, y, R * .24, R * .28, '#fff', R * .06); el(x + look * R * .05, y, R * .07, R * .08, eye, 0); }
    else {
      el(x, y, R * .21, R * .25, '#fff', R * .055);
      el(x + look * R * .07, y + R * .03, R * .14, R * .18, eye, 0); el(x + look * R * .07 + R * .05, y - R * .05, R * .055, R * .065, '#fff', 0);
      const lid = { neutral: .32, sleepy: .62, smug: .48, smirk: .4, think: .2, proud: .4, angry: .25 }[mood];
      if (lid) { g.save(); g.beginPath(); g.ellipse(x, y, R * .235, R * .275, 0, 0, TAU); g.clip(); const ly = y - R * .25 + lid * R * .5; g.fillStyle = c.skin; g.fillRect(x - R * .3, y - R * .35, R * .6, ly - y + R * .35); line([[x - R * .26, ly], [x + R * .26, ly]], INK, R * .075); g.restore(); }
    }
    const b = { angry: [.16, -.06], sad: [-.1, .08], shock: [-.12, -.12], smug: [s > 0 ? -.14 : .04, s > 0 ? -.1 : .02], think: [s > 0 ? -.14 : 0, s > 0 ? -.14 : 0], happy: [-.06, -.06], proud: [-.04, -.04] }[mood] || [0, 0];
    line([[x - s * R * .18, y - R * .4 + b[0] * R], [x + s * R * .18, y - R * .4 + b[1] * R]], INK, R * .085);
  }
  for (const s of [-1, 1]) el(s * R * .62, R * .27, R * .15, R * .085, 'rgba(255,105,125,.45)', 0);
  const my = R * .46, talking = o.talk && Math.sin(t * 16 + seed) > -.1;
  g.lineCap = 'round';
  if (mood === 'shock') el(0, my + R * .04, R * .15, R * .21, '#7a2440', R * .06);
  else if (talking) el(0, my, R * .14, R * (.07 + .09 * Math.abs(Math.sin(t * 11 + seed))), '#7a2440', R * .055);
  else if (mood === 'happy' || mood === 'proud') { g.beginPath(); g.arc(0, my - R * .1, R * .25, .08, Math.PI - .08); g.closePath(); paint('#7a2440', R * .06); }
  else {
    g.beginPath();
    if (mood === 'angry' || mood === 'sad') g.arc(0, my + R * .16, R * .18, Math.PI * 1.22, Math.PI * 1.78);
    else if (mood === 'smirk' || mood === 'smug') g.arc(R * .06, my - R * .14, R * .22, .25, 1.9);
    else { g.moveTo(-R * .1, my); g.lineTo(R * .1, my); }
    g.strokeStyle = INK; g.lineWidth = R * .07; g.stroke();
  }
  if (c.glasses) { for (const s of [-1, 1]) { g.beginPath(); g.arc(s * R * .38, -R * .07, R * .31, 0, TAU); g.strokeStyle = '#8a5a2a'; g.lineWidth = R * .07; g.stroke(); } line([[-R * .08, -R * .12], [R * .08, -R * .12]], '#8a5a2a', R * .07); }
}

// Feet at (0,0), adult is ~640px tall.
function character(id, pose, mood, x, y, scale, t, seed, o = {}) {
  const c = who(id), s = scale * c.h, baby = c.age !== undefined && c.age <= 1;
  g.save(); g.translate(x, y);
  g.fillStyle = 'rgba(20,10,50,.22)'; g.beginPath(); g.ellipse(0, 4, 150 * s, 30 * s, 0, 0, TAU); g.fill();
  g.scale(s, s);
  const R = baby ? 160 : c.age !== undefined && c.age <= 7 ? 148 : 128;
  const bob = Math.sin(t * 2.6 + seed * 2) * 4;
  let hipY = -190, bodyL = 175, lean = 0;
  if (pose === 'sit' || pose === 'held') hipY = -70;
  if (pose === 'lie') { g.translate(-60, -90); g.rotate(-1.35); g.translate(0, 120); }
  if (pose === 'dance') { lean = Math.sin(t * 8) * .14; g.translate(0, -Math.abs(Math.sin(t * 8)) * 40); }
  if (pose === 'run') { lean = .16; g.translate(0, -Math.abs(Math.sin(t * 12)) * 22); }
  if (pose === 'cheer') g.translate(0, -Math.abs(Math.sin(t * 7)) * 18);
  if (pose === 'panic') g.translate(Math.sin(t * 38) * 6, 0);
  // legs
  const stride = pose === 'walk' || pose === 'run' || pose === 'push' ? Math.sin(t * (pose === 'run' ? 12 : 7)) : 0;
  for (const k of [-1, 1]) {
    const hx = k * 38, fx = pose === 'sit' ? k * 120 : k * 44 + stride * k * (pose === 'run' ? 80 : 42), fy = pose === 'sit' ? -22 : -18 - Math.max(0, stride * k) * 30;
    limb(pose === 'sit' ? [[hx, hipY], [k * 110, hipY + 5], [fx, fy]] : [[hx, hipY], [fx, fy]], c.legs, 50);
    el(fx + k * 8, fy + 6, 44, 24, c.shoe); line([[fx - 24 + k * 8, fy + 16], [fx + 24 + k * 8, fy + 16]], '#fff', 8);
  }
  g.translate(0, hipY + bob * .5); g.rotate(lean);
  // torso
  g.beginPath(); g.moveTo(-72, 10); g.bezierCurveTo(-96, -110, -70, -bodyL, 0, -bodyL); g.bezierCurveTo(70, -bodyL, 96, -110, 72, 10); g.closePath(); paint(c.top);
  if (c.apron || o.apron) { rr(-52, -100, 104, 135, 24, c.apron || '#fff'); rr(-30, -52, 60, 40, 10, c.apron || '#fff', 4); }
  else if (c.age !== undefined) { rr(-46, -62, 92, 50, 18, c.top, 5); line([[-22, -bodyL + 30], [-28, -bodyL + 88]], c.trim, 10); line([[22, -bodyL + 30], [28, -bodyL + 88]], c.trim, 10); }
  else { poly([[-28, -bodyL + 4], [0, -bodyL + 52], [28, -bodyL + 4]], c.trim, 5); line([[0, -bodyL + 58], [0, -14]], INK, 5); }
  // arms: hand positions relative to hips
  const sh = k => [k * 66, -bodyL + 48], wig = Math.sin(t * 9 + seed);
  const H2 = {
    stand: [[-108, -12], [108, -12]], walk: [[-108 + stride * 30, -20], [108 + stride * 30, -20]], run: [[-130, -90 + stride * 80], [130, -90 - stride * 80]],
    wave: [[-108, -12], [150 + wig * 28, -235]], point: [[-108, -12], [200, -150]], reach: [[150, -125], [205, -105]], hold: [[-44, -62], [44, -62]], carry: [[-90, -48], [90, -48]],
    write: [[-50, -55], [40 + wig * 14, -60]], cheer: [[-165, -240], [165, -240]], shrug: [[-165, -120], [165, -120]], think: [[-40, -60], [42, -bodyL - 8]], shush: [[-105, -10], [8, -bodyL - 34]],
    cover: [[-55, -bodyL - 70], [55, -bodyL - 70]], panic: [[-150 - wig * 15, -bodyL - 40], [150 + wig * 15, -bodyL - 40]], cross: [[52, -92], [-52, -80]], phone: [[-105, -10], [62, -130]],
    push: [[170, -95], [185, -75]], cradle: [[-55, -75], [70, -100]], rub: [[-18 + wig * 8, -88], [18 - wig * 8, -88]], dance: [[-150, -150 + wig * 80], [150, -150 - wig * 80]],
    hug: [[-30, -105], [150, -115]], sit: [[-80, -20], [80, -20]], lie: [[-130, -60], [130, -60]], held: [[-60, -90], [60, -90]],
  };
  const hands = H2[pose] || H2.stand;
  const front = ['think', 'shush', 'cover', 'panic', 'cheer', 'phone'].includes(pose);
  const arms = () => hands.forEach((h, i) => { const k = i ? 1 : -1, a = sh(k); const mid = [(a[0] + h[0]) / 2 + k * (pose === 'cross' ? 20 : 34), (a[1] + h[1]) / 2 + 26]; limb([a, mid, h], c.top, 42); el(h[0], h[1], 30, 30, c.skin); });
  if (!front) arms();
  // head
  g.save(); g.translate(0, -bodyL - R * .72 + bob);
  g.rotate((pose === 'think' ? .08 : 0) + (mood === 'sad' ? .06 : 0) + Math.sin(t * 1.3 + seed) * .025);
  hair(c, R, true);
  el(0, 0, R, R * .98, c.skin, 7);
  face(c, R, mood, t, seed, o);
  hair(c, R, false);
  g.restore();
  if (front) arms();
  if (pose === 'phone') { rr(40, -190, 56, 96, 12, '#2b2b3d'); rr(48, -180, 40, 70, 6, '#8fe0ff', 0); }
  if (pose === 'write') rr(36, -110, 12, 70, 4, '#ffd45c', 4);
  g.restore();
  return { headX: x, headY: y + (hipY - bodyL - R * .72) * s };
}

// ---------- props (drawn around 0,0 ; about 200px at size 1) ----------
function paper(w, h, c = '#fffdf4') { rr(-w / 2, -h / 2, w, h, 14, c); for (let i = 0; i < Math.floor(h / 40) - 1; i++) line([[-w / 2 + 24, -h / 2 + 46 + i * 36], [w / 2 - 24, -h / 2 + 46 + i * 36]], '#b9b4d8', 5); }
function wrap(text, max) { const words = text.split(' '), out = ['']; for (const w of words) { if ((out.at(-1) + ' ' + w).trim().length > max && out.at(-1)) out.push(w); else out[out.length - 1] = (out.at(-1) + ' ' + w).trim(); } return out; }
const sockShape = c => { g.beginPath(); g.moveTo(-28, -70); g.lineTo(28, -70); g.lineTo(28, 5); g.quadraticCurveTo(75, 25, 68, 55); g.quadraticCurveTo(55, 82, 10, 62); g.quadraticCurveTo(-28, 45, -28, 10); g.closePath(); paint(c); line([[-26, -48], [26, -48]], '#e5533d', 9); };
const cardShape = (label, rot, x, y) => { g.save(); g.translate(x, y); g.rotate(rot); rr(-36, -54, 72, 108, 10, '#fff'); tx(label, 0, 2, 40, /[♥♦]/.test(label) ? '#d6284b' : INK); g.restore(); };
const PROPS = {
  cups(t, arg) { const n = +arg || 3, cols = Math.min(n, 3 + (n > 3 ? 2 : 0)); for (let i = 0; i < n; i++) { const r = Math.floor(i / cols), x = (i % cols - (cols - 1) / 2) * 100 + Math.sin(t * 4 + i * 2.1) * (n <= 3 ? 30 : 6), y = -r * 74; poly([[x - 30, y - 55], [x + 30, y - 55], [x + 43, y + 30], [x - 43, y + 30]], i % 2 ? '#ffd45c' : '#ff7b6b', 5); line([[x - 33, y - 30], [x + 33, y - 30]], '#fff', 8); } },
  book(t, arg) { rr(-90, -62, 180, 124, 12, '#3d7de5'); rr(-78, -52, 156, 104, 6, '#fffdf4'); line([[0, -52], [0, 52]], '#b9b4d8', 5); if (arg) { rr(-70, -22, 140, 44, 8, '#ffd45c', 4); tx(arg, 0, 1, arg.length > 6 ? 24 : 30); } },
  bubble(t, arg) { const lines = wrap(arg, 13), w = Math.max(...lines.map(l => l.length)) * 31 + 70, h = lines.length * 58 + 46; rr(-w / 2, -h / 2, w, h, 44, '#fff', 7); poly([[-20, h / 2 - 4], [4, h / 2 + 42], [30, h / 2 - 4]], '#fff', 0); line([[-20, h / 2], [4, h / 2 + 42], [30, h / 2]], INK, 7); lines.forEach((l, i) => tx(l, 0, -h / 2 + 52 + i * 58, 48)); },
  sock(t, arg) { g.rotate(Math.sin(t * 3) * .12); sockShape(arg || '#9aa0aa'); },
  socks(t, arg) { const n = +arg || 14; for (let i = 0; i < n; i++) { g.save(); g.translate((rnd(i) - .5) * 620, -rnd(i + 40) * rnd(i + 3) * 170); g.rotate((rnd(i + 9) - .5) * 3); g.scale(.62, .62); sockShape(['#9aa0aa', '#80848c', '#b4bac4', '#8a8f99'][i % 4]); g.restore(); } },
  basket(t) { for (let i = 0; i < 7; i++) { g.save(); g.translate(-90 + i * 30, -55 - (i % 2) * 18); g.rotate(i - 3); g.scale(.5, .5); sockShape(i % 2 ? '#9aa0aa' : '#b4bac4'); g.restore(); } poly([[-130, -40], [130, -40], [100, 70], [-100, 70]], '#d9a066'); for (let i = -2; i <= 2; i++) line([[i * 42, -30], [i * 34, 60]], '#a86b3a', 8); rr(-142, -54, 284, 30, 15, '#e8b577'); },
  keys(t) { g.rotate(Math.sin(t * 5) * .15); g.beginPath(); g.arc(0, -30, 34, 0, TAU); g.lineWidth = 20; g.strokeStyle = INK; g.stroke(); g.lineWidth = 9; g.strokeStyle = '#ffd45c'; g.stroke(); for (const r of [-.45, .35]) { g.save(); g.translate(0, 2); g.rotate(r); rr(-9, 0, 18, 80, 6, '#ffd45c', 5); rr(5, 46, 24, 13, 3, '#ffd45c', 5); rr(5, 66, 18, 13, 3, '#ffd45c', 5); g.restore(); } },
  list(t, arg) { const n = +arg || 8; paper(220, 310); tx('LIST', 0, -120, 40); for (let i = 0; i < Math.min(n, 7); i++) { tx(['eggs', 'milk', 'flour', 'onions', 'soap', 'AA x4', 'rice'][i], -5, -70 + i * 33, 25); el(-75, -70 + i * 33, 8, 8, '#3cae6b', 3); } if (n > 8) { rr(-10, 100, 130, 54, 24, '#e5533d', 5); tx('x' + n, 55, 128, 34, '#fff'); } },
  price(t, arg) { g.rotate(-.1); poly([[-105, -50], [60, -50], [112, 0], [60, 50], [-105, 50]], '#ffd45c'); el(70, 0, 10, 10, '#fff', 4); tx(arg, -22, 2, 46); },
  cart(t) { poly([[-150, -110], [140, -110], [105, 20], [-110, 20]], 'rgba(200,210,235,.85)', 7); for (let i = -2; i <= 2; i++) line([[i * 48, -100], [i * 36, 12]], INK, 5); line([[-150, -110], [-190, -150]], INK, 14); line([[-110, 20], [-90, 60], [110, 60]], INK, 10); for (const x of [-80, 90]) el(x, 82, 22, 22, '#444', 6); for (let i = 0; i < 5; i++) rr(-100 + i * 42, -150 - (i % 2) * 20, 36, 55, 8, ['#e5533d', '#3cae6b', '#ffd45c'][i % 3], 5); },
  plate(t, arg) { rr(-120, -45, 240, 90, 14, '#fff'); rr(-120, -45, 34, 90, 10, '#3d7de5', 4); tx(arg, 16, 2, 46); },
  paper(t, arg) { g.rotate(Math.sin(t * 2) * .04); paper(200, 260); rr(-70, -30, 140, 66, 14, '#fff', 4); tx(arg, 0, 4, arg.length > 4 ? 34 : 48, arg.includes('A') ? '#d6284b' : INK); },
  food(t, arg) { el(0, 20, 110, 42, '#fff'); poly([[-80, 5], [75, -30], [50, 40]], '#ffc94d'); line([[-80, 5], [75, -30]], '#c97a34', 18); for (let i = 0; i < 5; i++) el(-20 + rnd(i) * 70, -5 + rnd(i + 2) * 28, 11, 9, '#d6284b', 3); },
  cards(t, arg) { const n = +arg || 7, lab = ['A♠', 'K♥', '7♦', 'Q♣', '3♥', 'J♠', '9♦', '5♣', '2♠']; for (let i = 0; i < n; i++) { const a = (i - (n - 1) / 2) * .17; cardShape(lab[i % 9], a, Math.sin(a) * 320, (1 - Math.cos(a)) * 320 + Math.sin(t * 3 + i) * 5); } },
  suitcase(t) { rr(-45, -105, 90, 50, 18, 'rgba(0,0,0,0)', 16); rr(-130, -70, 260, 170, 24, '#b5723a'); for (const x of [-70, 70]) rr(x - 12, -70, 24, 170, 6, '#8a5228', 4); cardShape('A♠', -.3, -20, -90); cardShape('K♥', .25, 30, -92); },
  dog(t, arg) { const w = Math.sin(t * 12) * .4; limb([[70, 0], [130, -40 + w * 30]], '#c98a5b', 20); el(0, 10, 90, 55, '#c98a5b'); for (const x of [-55, -20, 35, 65]) rr(x - 12, 40, 24, 46, 10, '#c98a5b'); el(-75, -40, 58, 54, '#c98a5b'); el(-122, -55, 20, 42, '#8a5a36', 6, .5); el(-42, -68, 20, 40, '#8a5a36', 6, -.5); el(-95, -48, 8, 10, INK, 0); el(-60, -50, 8, 10, INK, 0); el(-80, -24, 13, 10, INK, 0); if (arg === 'card') cardShape('7♦', .2, -92, 20); },
  phone(t, arg) { rr(-80, -145, 160, 290, 26, '#2b2b3d'); rr(-66, -128, 132, 250, 14, '#8fd8ff', 0); if (arg === 'thumb') { el(0, 30, 62, 105, '#e0a47c'); rr(-30, -62, 60, 70, 28, '#f8d9c4', 5); for (const y of [30, 48]) line([[-30, y], [30, y]], '#b97a56', 6); } else { el(0, 0, 40, 40, '#fff'); poly([[-12, -18], [20, 0], [-12, 18]], '#e5533d', 0); } },
  screen(t, arg) { rr(-190, -120, 380, 240, 22, '#2b2b3d'); rr(-170, -102, 340, 200, 10, '#1d2b6b', 0); if (arg === 'NAMES') { const n = Math.floor(t * 1.4) % 4; el(0, -30, 50, 50, ['#ffe9dc', '#c98a62', '#fff6ea', '#8d5a3c'][n]); for (const s of [-1, 1]) el(s * 18, -36, 7, 9, INK, 0); g.beginPath(); g.arc(0, -16, 18, .2, 2.9); g.strokeStyle = INK; g.lineWidth = 6; g.stroke(); tx(['SUSAN', 'KEVIN', 'PRIYA', 'MOHAMMED'][n], 0, 58, 40, '#ffd45c'); } else if (arg === 'DOGS') { for (let i = 0; i < 24; i++) { const x = -140 + (i % 6) * 56, y = -66 + Math.floor(i / 6) * 46, c = ['#c98a5b', '#f4f0e6', '#5a3b26', '#e8b577'][(i * 7) % 4]; for (const s of [-1, 1]) el(x + s * 15, y - 8, 8, 15, '#8a5a36', 3, -s * .4); el(x, y, 18, 17, c, 3); for (const s of [-1, 1]) el(x + s * 6, y - 4, 2.5, 3, INK, 0); el(x, y + 6, 4, 3, INK, 0); } } else { tx('▶', 0, -20, 90, '#fff'); tx(arg + ' views', 0, 60, 40, '#ffd45c'); } },
  car(t) { poly([[-150, 0], [-100, -90], [80, -90], [140, 0]], '#7fd0c0'); rr(-180, -10, 360, 90, 34, '#7fd0c0'); poly([[-85, -74], [-8, -74], [-8, -12], [-118, -12]], '#d5f2ff', 5); poly([[14, -74], [70, -74], [112, -12], [14, -12]], '#d5f2ff', 5); for (const x of [-105, 105]) { el(x, 80, 42, 42, '#33334a'); el(x, 80, 16, 16, '#ddd', 4); } },
  limo(t) { rr(-330, -110, 560, 110, 50, '#1d1a2e'); rr(-420, -40, 760, 130, 44, '#2a2642'); for (let i = 0; i < 4; i++) rr(-295 + i * 128, -92, 108, 66, 16, '#8fb4e8', 5); for (const x of [-300, 230]) { el(x, 90, 58, 58, '#111'); el(x, 90, 22, 22, '#ffd45c', 4); } line([[-400, 20], [320, 20]], '#ffd45c', 9); },
  getaway(t) { rr(-220, -150, 440, 200, 40, '#f4f4f8'); poly([[90, -120], [190, -120], [210, -30], [90, -30]], '#a8dcff', 6); line([[-40, -130], [-40, 35]], INK, 5); el(30, -30, 30, 38, '#c9ccd8', 5, .4); for (const x of [-130, 130]) { el(x, 55, 48, 48, '#222'); el(x, 55, 18, 18, '#ddd', 4); } },
  gift(t, arg) { const c = arg || '#3d7de5'; rr(-80, -50, 160, 120, 10, c); rr(-90, -74, 180, 34, 8, c); rr(-14, -74, 28, 144, 4, '#ffd45c', 4); for (const s of [-1, 1]) el(s * 30, -92, 32, 18, '#ffd45c', 5, s * .4); },
  van(t) { rr(-220, -190, 440, 240, 40, '#fff'); poly([[90, -160], [190, -160], [210, -60], [90, -60]], '#a8dcff', 6); rr(-190, -130, 240, 80, 14, '#e5533d', 5); tx('NEWS 7', -70, -88, 52, '#fff'); el(-60, -225, 60, 26, '#cfd6e6', 6, -.3); line([[-60, -190], [-60, -220]], INK, 10); for (const x of [-130, 130]) { el(x, 55, 48, 48, '#222'); el(x, 55, 18, 18, '#ddd', 4); } },
  trophy(t) { for (const s of [-1, 1]) { g.beginPath(); g.arc(s * 76, -62, 36, 0, TAU); g.lineWidth = 24; g.strokeStyle = INK; g.stroke(); g.lineWidth = 12; g.strokeStyle = '#ffcb3d'; g.stroke(); } g.beginPath(); g.moveTo(-76, -110); g.lineTo(76, -110); g.bezierCurveTo(70, 5, 34, 20, 0, 26); g.bezierCurveTo(-34, 20, -70, 5, -76, -110); paint('#ffcb3d'); rr(-14, 24, 28, 46, 6, '#ffcb3d'); rr(-58, 68, 116, 36, 9, '#8a5a36'); tx('★', 0, -54, 54, '#fff'); if (Math.sin(t * 5) > .3) tx('✦', 52, -105, 46, '#fff'); },
  machine(t) { rr(-90, -150, 180, 260, 26, '#cfd6e6'); rr(-66, -124, 132, 90, 12, '#1d2b4b'); line(Array.from({ length: 12 }, (_, i) => [-60 + i * 11, -80 + Math.sin(i * 1.7 + t * 8) * 28]), '#4fe3a0', 6); for (let i = 0; i < 3; i++) el(-45 + i * 45, 10, 15, 15, Math.sin(t * 6 + i * 2) > 0 ? '#ff6b6b' : '#ffd45c', 5); el(0, -200, 58, 40, '#9aa6c0'); for (const x of [-30, 0, 30]) line([[x, -205], [x * 1.6, -250]], INK, 8); },
  palace(t) { rr(-190, -50, 380, 170, 10, '#ffd45c'); for (const x of [-150, -75, 75, 150]) rr(x - 20, -34, 40, 154, 8, '#ffe9a0', 5); poly([[-210, -50], [0, -175], [210, -50]], '#ffb52e'); rr(-34, 40, 68, 80, 30, '#7a2f8a'); for (let i = 0; i < 6; i++) tx('✦', Math.cos(t + i * 1.05) * 250, -30 + Math.sin(t + i * 1.05) * 180, 48, '#fff', INK, 6); },
  washer(t) { g.translate(Math.sin(t * 30) * 3, 0); rr(-130, -160, 260, 290, 24, '#fff'); el(0, 10, 86, 86, '#cfd6e6'); el(0, 10, 62, 62, '#7cc4f0', 5); line([[-40, 10 + Math.sin(t * 6) * 12], [40, 10 - Math.sin(t * 6) * 12]], '#fff', 12); for (const x of [-80, -30]) el(x, -122, 17, 17, '#ff7b6b', 5); },
  binder(t, arg) { rr(-110, -135, 220, 270, 18, arg === 'MOM' ? '#8a4fb0' : '#ff8fa3'); rr(-110, -135, 44, 270, 12, arg === 'MOM' ? '#6b358a' : '#e56b86'); for (const y of [-80, 0, 80]) el(-88, y, 9, 9, '#eee', 4); rr(-48, -90, 140, 86, 10, '#fff'); tx(arg === 'MOM' ? 'MOM' : 'PROJECT', 22, -63, 27); tx(arg === 'MOM' ? '✦' : arg || '', 22, -28, arg === 'ELEPHANT' ? 22 : 28); if (arg === 'MOM') rr(-60, 135, 190, 40, 6, '#fff4d8'); },
  page(t, arg) { g.rotate(-.02); paper(760, 440); if (arg !== '.') wrap(arg, 24).forEach((l, i) => tx(l, 0, -100 + i * 90, 56)); else for (const s of [-1, 1]) rr(s * 190 - 160, -180, 320, 360, 8, '#e8d9b8', 6); },
  gran_photo(t) { g.save(); g.translate(-190, 170); g.filter = 'sepia(1)'; character('gran', 'cheer', 'happy', 0, 0, .46, 0, 1); g.restore(); g.save(); g.translate(190, 30); g.filter = 'sepia(1)'; PROPS.trophy(0); g.restore(); },
  star(t) { g.rotate(Math.sin(t * 3) * .2); const p = []; for (let i = 0; i < 10; i++) { const r = i % 2 ? 36 : 82, a = -Math.PI / 2 + i * Math.PI / 5; p.push([Math.cos(a) * r, Math.sin(a) * r]); } poly(p, '#ffd23f', 7); },
  photo(t) { [[-60, -40, -.15], [70, 10, .12], [-20, 70, .05]].forEach(([x, y, r]) => { g.save(); g.translate(x, y); g.rotate(r); rr(-65, -75, 130, 155, 6, '#fff'); rr(-52, -62, 104, 100, 4, '#9fd8ff', 4); el(0, -10, 32, 32, '#fff6ea', 4); for (const s of [-1, 1]) el(s * 11, -14, 4, 6, INK, 0); el(0, 36, 36, 16, '#2fae66', 4); g.restore(); }); },
  chart(t) { rr(-150, -120, 300, 240, 12, '#fff'); for (let i = 0; i < 6; i++) rr(-122 + i * 43, 90 - (30 + i * 27), 30, 30 + i * 27, 4, i % 2 ? '#3d7de5' : '#ff7b6b', 4); line([[-120, 40], [-40, 0], [40, -40], [125, -92]], '#3cae6b', 10); },
  case(t) { rr(-80, 50, 160, 70, 8, '#8a5a36'); g.save(); g.translate(-5, -20); sockShape('#9aa0aa'); g.restore(); g.beginPath(); g.roundRect(-85, -120, 170, 180, [80, 80, 6, 6]); paint('rgba(190,235,255,.35)', 6); },
  heart(t) { g.scale(1 + Math.sin(t * 6) * .08, 1 + Math.sin(t * 6) * .08); g.beginPath(); g.moveTo(0, 70); g.bezierCurveTo(-150, -30, -60, -130, 0, -55); g.bezierCurveTo(60, -130, 150, -30, 0, 70); paint('#ff5c7a', 8); },
  onion(t, arg) { const a = t * 5 + g.getTransform().e; g.translate(Math.cos(a) * 40, Math.sin(a) * 60); el(0, 0, 44, 42, '#d9a0c8'); poly([[-10, -38], [0, -72], [12, -38]], '#8bc34a', 5); },
  megaphone(t) { g.rotate(-.1); poly([[-90, -22], [70, -85], [70, 85], [-90, 22]], '#e5533d'); el(72, 0, 22, 86, '#fff'); rr(-120, -24, 36, 48, 8, '#444'); for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(90, 0, 40 + i * 34 + (t * 90) % 30, -.6, .6); g.strokeStyle = '#fff'; g.lineWidth = 10; g.stroke(); } },
  money(t) { for (let i = 0; i < 6; i++) { g.save(); g.translate(Math.sin(i * 2) * 40, -i * 22 + Math.sin(t * 4 + i) * 4); g.rotate(Math.sin(i * 5) * .12); rr(-120, -35, 240, 70, 10, '#5fd68a'); el(0, 0, 24, 24, '#b9f2cc', 4); tx('$', 0, 2, 32); g.restore(); } },
  score(t, arg) { rr(-105, -68, 210, 136, 26, '#1d1a3e', 8); tx(arg, 0, 4, 82, '#ffd23f'); },
  box(t) { rr(-90, -40, 180, 110, 10, '#c98a5b'); for (let i = 0; i < 11; i++) el(-70 + (i % 6) * 28, -44 - Math.floor(i / 6) * 26, 18, 18, '#4a5fd6', 4); },
  smoke(t) { for (let i = 0; i < 14; i++) { const q = (t * .25 + rnd(i)) % 1; g.fillStyle = `rgba(190,190,205,${.55 * (1 - q)})`; g.beginPath(); g.arc((rnd(i + 5) - .5) * 520 + Math.sin(t + i) * 30, 80 - q * 420, 40 + q * 90, 0, TAU); g.fill(); } },
  crowd(t) { for (let r = 0; r < 2; r++) for (let i = 0; i < 17; i++) { const x = (i - 8) * 125 + r * 60, y = r * 75 - 30 + Math.sin(t * 5 + i * 1.7 + r) * 7; el(x, y + 80, 62, 60, ['#3d4a7b', '#4b7160', '#7b4469', '#8a6a3f'][(i + r) % 4], 6); el(x, y, 44, 44, ['#fff6ea', '#c98a62', '#ffdcc2', '#8d5a3c'][(i * 3 + r) % 4], 6); g.beginPath(); g.arc(x, y - 6, 45, Math.PI, TAU); paint(['#241a1a', '#9c3b28', '#e3a12d', '#555'][(i + 2 * r) % 4], 5); } },
};

// ---------- car interior is its own set ----------
function carSet(t) {
  const sky = g.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, '#7fc6ff'); sky.addColorStop(1, '#d9f1ff'); g.fillStyle = sky; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 9; i++) { const x = ((i * 330 - t * 420) % 2800 + 2800) % 2800 - 300; el(x, 640, 260, 190, i % 2 ? '#79c25a' : '#63ad4c', 0); el(x + 160, 440, 60, 80, '#3f9d52', 5); rr(x + 148, 500, 24, 100, 6, '#8a5a36', 4); }
  g.fillStyle = '#7a8090'; g.fillRect(0, 660, W, 420);
  for (const [sp, y, c] of [[700, 640, '#e5533d'], [-500, 690, '#ffd45c']]) { const x = ((t * sp) % 3200 + 3200) % 3200 - 500; g.save(); g.translate(x, y); g.scale(.8, .8); rr(-180, -10, 360, 90, 34, c); poly([[-120, -10], [-80, -90], [80, -90], [125, -10]], c); for (const k of [-105, 105]) el(k, 80, 42, 42, '#33334a'); g.restore(); }
}
function carFrame() {
  g.fillStyle = '#3d4a7b';
  g.beginPath(); g.rect(-50, -50, W + 100, H + 100); g.roundRect(120, 90, 1680, 660, 90); g.fill('evenodd');
  g.lineWidth = 14; g.strokeStyle = INK; g.beginPath(); g.roundRect(120, 90, 1680, 660, 90); g.stroke();
  rr(940, 90, 44, 660, 4, '#3d4a7b'); rr(40, 850, 1840, 300, 80, '#54639b', 10);
}

// ---------- shot parsing & render ----------
const cache = new Map();
function parse(shot) {
  if (cache.has(shot)) return cache.get(shot);
  const out = { chars: [], props: [], label: null, close: null, dark: false, set: '', angle: 0 };
  shot.split(';').map(s => s.trim()).filter(Boolean).forEach((part, i) => {
    if (!i) { const [s, a] = part.split('.'); out.set = s; out.angle = +a; return; }
    if (part === 'dark') out.dark = true;
    else if (part[0] === '!') out.label = part.slice(1);
    else if (part[0] === '^') out.close = part.slice(1);
    else if (part[0] === '+') { const [name, x, y, s, ...rest] = part.slice(1).split(','); out.props.push({ name, x: +x * W, y: +y * H, s: +s, arg: rest.join(',') }); }
    else if (part[0] !== '~') { const [id, x, pose, mood, flag] = part.split(','); out.chars.push({ id, x: +x * W, pose, mood, flag }); }
  });
  cache.set(shot, out); return out;
}
const BACK = new Set(['palace', 'screen', 'washer', 'limo', 'van', 'machine']);

window.renderShot = (shot, t, dur, n) => {
  if (shot.startsWith('endcard')) return endCard(t);
  const S = parse(shot), p = clamp(t / dur);
  const heads = {};
  g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
  g.save();
  // camera: gentle push / pull, or a punch-in on one face
  let z = n % 2 ? 1.07 - .07 * ease(p) : 1 + .07 * ease(p), cx = W / 2, cy = H * .6;
  // long shots cut to a closer framing for the last part
  let close = S.close;
  if (!close && dur > 6 && p > .58 && S.chars.length && !S.props.length) { const f = S.chars.find(c => !['lie', 'held', 'run', 'walk'].includes(c.pose)); if (f) close = f.id; }
  if (close) { const c = S.chars.find(c => c.id === close); if (c) { const k = who(c.id), R = k.age !== undefined && k.age <= 1 ? 160 : 128, s = k.h; z = clamp(1.55 / Math.max(.75, s), 1.3, 1.75) + .08 * p; cx = c.x; cy = c.pose === 'lie' ? 900 : clamp(1040 - (365 + R * .72) * s, 300, 760); } }
  const vw = W / z, vh = H / z;
  g.translate(W / 2, H / 2); g.scale(z, z); g.translate(-clamp(cx, vw / 2, W - vw / 2), -clamp(cy, vh / 2, H - vh / 2));
  if (S.set === 'car') carSet(t); else g.drawImage(backdrop(S.set, S.angle), 0, 0);
  if (S.dark) { g.fillStyle = 'rgba(8,6,35,.62)'; g.fillRect(0, 0, W, H); }
  const prop = pr => { const k = pop((t - .15) * 3); if (k <= 0) return; g.save(); g.translate(pr.x, pr.y); g.scale(pr.s * k, pr.s * k); PROPS[pr.name](t, pr.arg); g.restore(); };
  S.props.filter(pr => BACK.has(pr.name)).forEach(prop);
  const floor = S.set === 'car' ? 880 : 1035;
  S.chars.forEach((c, i) => {
    const y = c.pose === 'held' ? floor - 190 : c.pose === 'lie' ? floor - 40 : floor;
    let x = c.x; const inK = ease(t * 2.2);
    if (c.pose === 'walk') x += (p - .5) * 150;
    if (c.pose === 'run') x += (p - .5) * 420;
    const k = who(c.id);
    if (c.pose === 'held') return;
    character(c.id, c.pose, c.mood, x, y + (1 - inK) * 50, k.age === 0 ? 1.15 : 1, t, i * 3 + c.id.length, { blind: c.flag === 'blind', apron: c.flag === 'apron', talk: i === 0 && t > .2 && t < dur - .5 && ['point', 'shrug', 'panic'].includes(c.pose), look: S.chars.length > 1 ? (c.x < W / 2 ? 1 : -1) : 0 });
  });
  S.chars.filter(c => c.pose === 'held').forEach(c => { const parent = S.chars.find(o => o.pose === 'cradle'); character(c.id, 'held', c.mood, (parent ? parent.x : c.x) + 20, floor - 130, .9, t, 5); });
  if (S.set === 'car') carFrame();
  S.props.filter(pr => !BACK.has(pr.name)).forEach(prop);
  if (S.dark) { const G = g.createRadialGradient(W / 2, H * .55, 200, W / 2, H * .55, 1150); G.addColorStop(0, 'rgba(5,3,25,0)'); G.addColorStop(1, 'rgba(5,3,25,.78)'); g.fillStyle = G; g.fillRect(0, 0, W, H); }
  g.restore();
  g.save(); g.globalAlpha = .9; brand(W - 150, H - 46, 40); g.restore();
  if (S.label) {
    const k = pop((t - .25) * 2.6);
    if (k > 0) { let size = 112; g.font = `900 ${size}px "Inter Display", Inter`; const w = g.measureText(S.label).width; if (w > 1500) size *= 1500 / w;
      // keep labels clear of speech bubbles and big pages at the top
      const low = S.props.some(pr => ['bubble', 'page', 'screen', 'score'].includes(pr.name) && pr.y < H * .5);
      g.save(); g.translate(W / 2, low ? H - 105 : 118); g.scale(k, k); g.rotate(-.025); tx(S.label, 0, 0, size, '#ffe23d', INK, size * .26); g.restore(); }
  }
  return cv.toDataURL('image/jpeg', .9);
};
window.ready = document.fonts.load('900 100px "Inter Display"').then(() => true);

// thumbnail in the channel's split "before / after" layout
window.thumb = () => {
  g.setTransform(1, 0, 0, 1, 0, 0);
  const half = (pts, set, draw) => { g.save(); g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.closePath(); g.clip(); g.drawImage(backdrop(set, 0), 0, 0); draw(); g.restore(); };
  half([[0, 0], [1010, 0], [890, H], [0, H]], 'laundry', () => { character('mom', 'shush', 'smirk', 700, 1150, 1.3, .5, 1); character('me5', 'panic', 'shock', 270, 1090, 1.45, .5, 3); g.save(); g.translate(440, 1010); g.scale(1.2, 1.2); PROPS.socks(.5, '22'); g.restore(); });
  half([[1010, 0], [W, 0], [W, H], [890, H]], 'stage', () => { character('me14', 'cross', 'smug', 1400, 1290, 1.5, .5, 4); g.save(); g.translate(1770, 760); g.scale(1.9, 1.9); PROPS.trophy(0); g.restore(); });
  line([[1010, -20], [890, H + 20]], '#fff', 26);
  tx('DAY 1', 420, 150, 190, '#fff', INK, 46); tx('15 YEARS', 1455, 130, 160, '#ffe23d', INK, 42); tx('LATER', 1455, 300, 160, '#ffe23d', INK, 42);
  return cv.toDataURL('image/jpeg', .92);
};

// high-contrast thumbnail: big faces, one giant object, two short labels
window.thumb2 = (day = 'DAY 1', top = '15 YEARS', bottom = 'LATER') => {
  g.setTransform(1, 0, 0, 1, 0, 0);
  const clip = (pts, draw) => { g.save(); g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.closePath(); g.clip(); draw(); g.restore(); };
  const rays = (cx, cy, a, b) => { g.fillStyle = a; g.fillRect(0, 0, W, H); g.fillStyle = b; for (let i = 0; i < 18; i++) { const q = i * TAU / 18; g.beginPath(); g.moveTo(cx, cy); g.arc(cx, cy, 1800, q, q + TAU / 36); g.fill(); } };
  const big = (s, x, y, size, c, rot) => {
    // any script, shrunk to stay inside its half
    const font = px => `900 ${px}px "Inter Display", "Noto Sans Devanagari", "Noto Sans Thai", "Noto Kufi Arabic", "Noto Sans Arabic", "Noto Sans CJK KR", Inter`;
    g.save(); g.translate(x, y); g.rotate(rot); g.font = font(size);
    const w = g.measureText(s).width; if (w > 830) size *= 830 / w;
    g.font = font(size); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    g.lineWidth = size * .3; g.strokeStyle = INK; g.strokeText(s, 0, 0); g.fillStyle = c; g.fillText(s, 0, 0); g.restore();
  };
  const drop = (x, y, s, r) => { g.save(); g.translate(x, y); g.rotate(r); g.beginPath(); g.moveTo(0, -48 * s); g.bezierCurveTo(34 * s, -4 * s, 30 * s, 30 * s, 0, 30 * s); g.bezierCurveTo(-30 * s, 30 * s, -34 * s, -4 * s, 0, -48 * s); paint('#7fd4ff', 7); g.restore(); };
  const sock = (x, y, s, r, c) => { g.save(); g.translate(x, y); g.rotate(r); g.scale(s, s); sockShape(c); g.restore(); };
  clip([[0, 0], [1000, 0], [900, H], [0, H]], () => {
    rays(420, 640, '#ff9a3d', '#ffb347');
    character('mom', 'shush', 'smirk', 715, 1270, 1.5, .5, 1);
    character('me5', 'panic', 'shock', 270, 1190, 1.65, .5, 3);
    for (const [x, y, r] of [[55, 520, -.6], [500, 480, .6], [70, 690, -.9]]) drop(x, y, 1, r);
    for (let i = 0; i < 34; i++) sock(30 + rnd(i) * 880, 990 + rnd(i + 7) * 110, 1.15, (rnd(i + 3) - .5) * 3, ['#e9ecf2', '#9aa0aa', '#c5cbd6'][i % 3]);
  });
  clip([[1000, 0], [W, 0], [W, H], [900, H]], () => {
    rays(1420, 620, '#3b2bd6', '#5541ee');
    const G = g.createRadialGradient(1360, 640, 60, 1360, 640, 560); G.addColorStop(0, 'rgba(255,230,90,.95)'); G.addColorStop(1, 'rgba(255,230,90,0)'); g.fillStyle = G; g.fillRect(900, 0, 1100, H);
    character('vic', 'cover', 'shock', 1765, 1120, 1.02, .5, 2);
    character('me14', 'cross', 'smug', 1340, 1400, 1.8, .5, 4);
    g.save(); g.translate(1060, 880); g.scale(1.55, 1.55); PROPS.trophy(0); g.restore();
  });
  line([[1000, -20], [900, H + 20]], INK, 46); line([[1000, -20], [900, H + 20]], '#fff', 22);
  big(day, 450, 150, 215, '#fff', -.05);
  big(top, 1470, 120, 175, '#ffe23d', .035);
  big(bottom, 1500, 300, 175, '#ffe23d', .035);
  brand(1590, 1015, 74);
  return cv.toDataURL('image/jpeg', .93);
};

// closing screen: like / share / subscribe and a comment prompt
function endCard(t) {
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.fillStyle = '#3b2bd6'; g.fillRect(0, 0, W, H); g.fillStyle = '#4a37e4';
  for (let i = 0; i < 18; i++) { const q = i * TAU / 18 + t * .05; g.beginPath(); g.moveTo(960, 540); g.arc(960, 540, 1800, q, q + TAU / 36); g.fill(); }
  brand(960, 108, 120);
  tx('THANKS FOR WATCHING!', 960, 232, 66, '#fff', INK, 17);
  const button = (i, x, w, col, label, icon) => {
    const k = pop((t - .3 - i * .45) * 2.6); if (k <= 0) return;
    g.save(); g.translate(x, 380); g.scale(k * (1 + .035 * Math.sin(t * 4 - i)), k * (1 + .035 * Math.sin(t * 4 - i)));
    rr(-w / 2, -85, w, 170, 85, col, 12); g.save(); g.translate(-w / 2 + 92, 0); icon(); g.restore();
    tx(label, 58, 4, 70, '#fff', INK, 14); g.restore();
  };
  button(0, 360, 440, '#2f9bff', 'LIKE', () => { rr(-38, -4, 24, 56, 6, '#fff', 7); poly([[-6, -4], [14, -52], [30, -46], [24, -10], [52, -8], [42, 52], [-6, 52]], '#fff'); });
  button(1, 862, 470, '#22b573', 'SHARE', () => { poly([[-44, 46], [-30, -6], [6, -16], [6, -46], [52, -2], [6, 42], [6, 12], [-22, 18]], '#fff'); });
  button(2, 1490, 690, '#ff2d3d', 'SUBSCRIBE', () => { g.save(); g.rotate(Math.sin(t * 9) * .16); poly([[-42, 24], [-30, 6], [-26, -26], [0, -46], [26, -26], [30, 6], [42, 24]], '#fff'); rr(-11, 28, 22, 18, 9, '#fff', 7); g.restore(); });
  const k = pop((t - 1.7) * 2.6);
  if (k > 0) { g.save(); g.translate(960, 545); g.scale(k, k); tx('Would YOU want this memory? Comment!', 0, 0, 68, '#fff', INK, 17); g.restore(); }
  character('mom', 'shush', 'smirk', 440, 1350, 1.05, t, 1);
  character('me14', 'wave', 'happy', 960, 1350, 1.12, t, 4);
  character('gran', 'point', 'smirk', 1480, 1350, 1.05, t, 2);
  return cv.toDataURL('image/jpeg', .9);
}

// channel brand: the Zapzaper logo (logo.png) and wordmark
function zapLogo(x, y, r) {
  g.save(); g.beginPath(); g.arc(x, y, r, 0, TAU); g.clip(); g.drawImage(LOGO, x - r * 1.005, y - r * 1.005, r * 2.01, r * 2.01); g.restore();
  g.beginPath(); g.arc(x, y, r, 0, TAU); g.strokeStyle = '#fff'; g.lineWidth = Math.max(2, r * .07); g.stroke();
}
function brand(cx, cy, size) {
  g.font = `900 ${size}px "Inter Display", Inter`;
  const a = g.measureText('Zap').width, b = g.measureText('zaper').width, r = size * .62, gap = size * .28;
  const x = cx - (2 * r + gap + a + b) / 2;
  zapLogo(x + r, cy, r);
  tx('Zap', x + 2 * r + gap + a / 2, cy, size, '#ffe23d', INK, size * .24);
  tx('zaper', x + 2 * r + gap + a + b / 2, cy, size, '#fff', INK, size * .24);
}
