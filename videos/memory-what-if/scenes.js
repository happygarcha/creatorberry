// Hand-drawn (canvas) storybook scenes. Design space 1080x1920; captions live below y=1500.
const W = 1080, H = 1920;
const cv = document.getElementById('c'), g = cv.getContext('2d');
const TAU = Math.PI * 2;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const ease = x => { x = clamp(x); return x * x * (3 - 2 * x); };
const rnd = i => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

function rr(x, y, w, h, r, c) { g.beginPath(); g.roundRect(x, y, w, h, r); g.fillStyle = c; g.fill(); }
function el(x, y, rx, ry, c, rot = 0) { g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, TAU); g.fillStyle = c; g.fill(); }
function poly(pts, c) { g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.closePath(); g.fillStyle = c; g.fill(); }
function line(pts, c, w) { g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.stroke(); }
function arc(x, y, r, a, b, c, w) { g.beginPath(); g.arc(x, y, r, a, b); g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.stroke(); }
function vg(y0, y1, a, b) { const G = g.createLinearGradient(0, y0, 0, y1); G.addColorStop(0, a); G.addColorStop(1, b); return G; }
function glow(x, y, r, c) { const G = g.createRadialGradient(x, y, 0, x, y, r); G.addColorStop(0, c); G.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = G; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
function tx(s, x, y, size, c, font = 'Inter', weight = 700) { g.font = `${weight} ${size}px "${font}"`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = c; g.fillText(s, x, y); }

// ---------- cast ----------
const CAST = {
  mom:    { skin: '#b97a56', hair: '#3a2b2a', top: '#d9a32b', glasses: true },
  kid:    { skin: '#c08460', hair: '#2e211f', top: '#1f8a86', mole: true },
  marcus: { skin: '#f2cdb4', hair: '#c4622d', top: '#27386b' },
  bf:     { skin: '#e8b996', hair: '#6b4428', top: '#8d5a8f' },
  okafor: { skin: '#7a4a35', hair: '#bdbdbd', top: '#4d7c4a' },
};
function hairBack(who, r) {
  const c = CAST[who].hair;
  if (who === 'mom') for (let i = 0; i < 15; i++) { const a = Math.PI * (0.82 + i * 0.098); el(Math.cos(a) * r * 1.05, Math.sin(a) * r * 0.98, r * .34, r * .34, i % 5 === 2 ? '#a9a5a8' : c); }
  if (who === 'kid') { el(0, -r * 1.22, r * .5, r * .42, c); el(0, -r * .12, r * 1.1, r * 1.08, c); }
}
function hairFront(who, r) {
  const c = CAST[who].hair;
  g.fillStyle = c; g.beginPath();
  if (who === 'mom') {
    for (let i = 0; i < 7; i++) el(-r * .75 + i * r * .25, -r * .82 + Math.abs(i - 3) * r * .06, r * .26, r * .24, i === 4 ? '#b3afb2' : c);
  } else if (who === 'kid') {
    g.arc(0, 0, r * 1.02, Math.PI * 1.02, Math.PI * 1.98); g.quadraticCurveTo(r * .1, -r * .35, -r * 1.0, -r * .1); g.fill();
    g.beginPath(); g.moveTo(r * .35, -r * .85); g.bezierCurveTo(r * 1.15, -r * .45, r * .6, -r * .05, r * .98, r * .28); g.strokeStyle = c; g.lineWidth = r * .09; g.lineCap = 'round'; g.stroke();
  } else if (who === 'marcus') {
    g.arc(0, 0, r * 1.04, Math.PI * .98, Math.PI * 2.02); g.quadraticCurveTo(r * .2, -r * .55, -r * .45, -r * .62); g.lineTo(-r * 1.02, -r * .15); g.fill();
    line([[-r * .42, -r * 1.0], [-r * .5, -r * .62]], '#f2cdb4', 4);
  } else if (who === 'bf') {
    for (let i = 0; i < 9; i++) { const a = Math.PI * (1.02 + i * .12); el(Math.cos(a) * r * .93, Math.sin(a) * r * .93, r * .3, r * .3, c); }
  } else { g.arc(0, 0, r * 1.02, Math.PI * 1.08, Math.PI * 1.92); g.quadraticCurveTo(0, -r * .75, -r * .97, -r * .25); g.fill(); }
}
function face(who, r, o, t) {
  const blink = ((t + (who.length * 0.77)) % 3.4) < 0.13;
  const mood = o.mood || 'calm', ink = '#2a1c1a', lx = (o.look || 0) * r * .09, ly = (o.lookY || 0) * r * .07;
  for (const s of [-1, 1]) {
    const x = s * r * .36, y = -r * .04;
    if (o.closed || blink) arc(x, y - r * .03, r * .13, .15, Math.PI - .15, ink, r * .055);
    else if (mood === 'shock') { el(x, y, r * .17, r * .19, '#fff'); el(x + lx, y + ly, r * .065, r * .065, ink); }
    else { el(x + lx, y + ly, r * .085, r * .115, ink); el(x + lx + r * .025, y + ly - r * .04, r * .03, r * .03, '#fff'); }
    const b = { sad: [.0, -.12], angry: [-.13, .03], shock: [-.14, -.14], calm: [0, 0], happy: [-.04, -.02], smug: [-.1, .02] }[mood];
    line([[x - s * r * .17, y - r * .3 + b[1] * r], [x + s * r * .16, y - r * .3 + b[0] * r]], ink, r * .06);
  }
  el(-r * .55, r * .27, r * .15, r * .09, 'rgba(230,90,80,.28)'); el(r * .55, r * .27, r * .15, r * .09, 'rgba(230,90,80,.28)');
  line([[0, r * .06], [r * .07, r * .23], [-r * .02, r * .25]], 'rgba(60,20,10,.28)', r * .045);
  const my = r * .47;
  if (o.talk && Math.sin(t * 17) > -.2) el(0, my, r * .13, r * (.07 + .07 * Math.abs(Math.sin(t * 11))), '#5a2020');
  else if (mood === 'happy') { g.beginPath(); g.arc(0, my - r * .08, r * .23, .1, Math.PI - .1); g.closePath(); g.fillStyle = '#5a2020'; g.fill(); }
  else if (mood === 'sad' || mood === 'angry') arc(0, my + r * .16, r * .17, Math.PI * 1.25, Math.PI * 1.75, ink, r * .06);
  else if (mood === 'shock') el(0, my + r * .03, r * .12, r * .16, '#5a2020');
  else if (mood === 'smug') arc(r * .05, my - r * .12, r * .2, .35, 1.9, ink, r * .06);
  else arc(0, my - r * .14, r * .2, .65, Math.PI - .65, ink, r * .06);
  if (CAST[who].mole) el(-r * .47, r * .42, r * .035, r * .035, '#3b1d14');
  if (CAST[who].glasses) { for (const s of [-1, 1]) { g.beginPath(); g.arc(s * r * .36, -r * .02, r * .25, 0, TAU); g.strokeStyle = '#7a3f22'; g.lineWidth = r * .065; g.stroke(); } line([[-r * .11, -r * .06], [r * .11, -r * .06]], '#7a3f22', r * .06); }
}
function head(who, x, y, r, o = {}, t = 0) {
  g.save(); g.translate(x, y); g.rotate(o.tilt || 0);
  hairBack(who, r);
  el(-r * .97, r * .08, r * .14, r * .2, CAST[who].skin); el(r * .97, r * .08, r * .14, r * .2, CAST[who].skin);
  el(0, 0, r, who === 'marcus' ? r * 1.14 : r * 1.03, CAST[who].skin);
  hairFront(who, r); face(who, r, o, t); g.restore();
}
// person: (x, y) = base of torso; s = scale. o.hands = [[x,y],[x,y]] in local units
function person(who, x, y, s, o, t) {
  g.save(); g.translate(x, y); g.scale(s, s);
  const top = o.top || CAST[who].top, b = Math.sin(t * 2 + who.length) * 3;
  if (o.legs) for (const k of [-1, 1]) { const sw = o.run ? Math.sin(t * 11) * k * 55 : 0; line([[k * 38, -10], [k * 42 + sw, o.legs]], '#3c3550', 46); el(k * 42 + sw + 10, o.legs + 8, 38, 20, '#2a2030'); }
  poly([[-105, 0], [-82, -205 + b], [-45, -235 + b], [45, -235 + b], [82, -205 + b], [105, 0]], top);
  rr(-26, -270 + b, 52, 55, 14, CAST[who].skin);
  if (o.coat) { line([[0, -230 + b], [0, 0]], 'rgba(120,80,0,.4)', 6); for (let i = 0; i < 3; i++) el(18, -180 + i * 60, 9, 9, '#8a6210'); poly([[-55, -238 + b], [0, -185 + b], [55, -238 + b], [30, -250 + b], [-30, -250 + b]], '#e9b80f'); }
  if (who === 'marcus') { poly([[-30, -232 + b], [0, -150 + b], [30, -232 + b]], '#fff'); poly([[-9, -225 + b], [9, -225 + b], [14, -165 + b], [0, -145 + b], [-14, -165 + b]], '#b3263a'); }
  const hands = o.hands || [[-112, -20], [112, -20]];
  hands.forEach((h, i) => { const k = i ? 1 : -1; line([[k * 70, -190 + b], [k * 120 + (h[0] - k * 112) * .4, (h[1] - 190) / 2 + 10], h], top, 44); el(h[0], h[1], 25, 25, CAST[who].skin); });
  head(who, 0, -360 + b, 100, o, t);
  g.restore();
}

// ---------- props ----------
function timer(x, y, s, t, ring) {
  g.save(); g.translate(x + (ring ? Math.sin(t * 60) * 7 : 0), y); g.scale(s, s);
  el(0, 62, 72, 16, 'rgba(0,0,0,.2)'); el(0, 0, 66, 72, '#d0342c'); el(-22, -26, 16, 24, 'rgba(255,255,255,.35)', .5);
  rr(-68, 4, 136, 30, 8, '#f6efe2'); for (let i = -3; i <= 3; i++) line([[i * 18, 6], [i * 18, i ? 16 : 26]], '#4a2b22', 3);
  poly([[0, -68], [-30, -92], [-6, -84], [0, -100], [8, -84], [32, -90]], '#3f7d3a'); g.restore();
}
function cup(x, y, c, t) { rr(x - 38, y - 50, 76, 62, 16, c); arc(x + 42, y - 22, 18, -1.6, 1.6, c, 11); el(x, y - 48, 36, 9, '#7a4a2a'); for (let i = 0; i < 2; i++) { g.beginPath(); for (let k = 0; k < 9; k++) g.lineTo(x - 12 + i * 24 + Math.sin(k * .8 - t * 3 + i) * 7, y - 62 - k * 9); g.strokeStyle = 'rgba(255,255,255,.4)'; g.lineWidth = 5; g.stroke(); } }
function book(x, y, s, rot = 0) { g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); rr(-80, -55, 160, 110, 10, '#2f6b47'); rr(-70, -48, 140, 96, 5, '#f4ecd8'); line([[0, -48], [0, 48]], '#c9bfa6', 4); for (let i = 0; i < 4; i++) { line([[-58, -28 + i * 18], [-14, -28 + i * 18]], '#8a857a', 3); line([[14, -28 + i * 18], [58, -28 + i * 18]], '#8a857a', 3); } g.restore(); }
function pen(x, y, rot, click) { g.save(); g.translate(x, y); g.rotate(rot); rr(-9, -90, 18, 150, 7, '#24406e'); poly([[-9, 60], [9, 60], [0, 90]], '#d8d8d8'); rr(-5, -112 + click * 14, 10, 26, 3, '#c9c9c9'); g.restore(); }
function card(x, y, rot, label, s = 1) { g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); rr(-40, -58, 80, 116, 10, '#fffdf6'); tx(label, 0, 0, 52, /[♥♦]/.test(label) ? '#c5283d' : '#22222a', 'DejaVu Sans'); g.restore(); }

// ---------- sets ----------
function kitchen(t, night) {
  g.fillStyle = vg(0, 1200, night ? '#1e2547' : '#f6d9a8', night ? '#39325a' : '#efc08a'); g.fillRect(0, 0, W, H);
  for (let i = 0; i < 9; i++) for (let j = 0; j < 4; j++) rr(i * 122 - 4, 760 + j * 100, 112, 90, 8, night ? '#2c2c50' : (i + j) % 2 ? '#e7b27c' : '#f0c592');
  rr(640, 170, 340, 420, 20, '#7a5138'); rr(662, 192, 296, 376, 8, night ? '#131a38' : '#aee0ee');
  if (night) { el(880, 270, 42, 42, '#f4eecb'); for (let i = 0; i < 25; i++) el(675 + rnd(i) * 270, 200 + rnd(i + 40) * 340, 3, 3, '#fff'); }
  else { el(870, 280, 56, 56, '#ffe27a'); el(740, 540, 130, 90, '#7fb36a'); el(900, 560, 130, 80, '#679b5a'); }
  line([[810, 192], [810, 568]], '#7a5138', 14); line([[662, 380], [958, 380]], '#7a5138', 14);
  rr(90, 300, 380, 22, 8, '#7a5138'); [['#d0655a', 130], ['#5a8fb0', 240], ['#8aa86a', 350]].forEach(([c, x]) => { rr(x, 210, 80, 90, 18, c); rr(x + 12, 195, 56, 22, 8, '#5c4030'); });
  el(200, 520, 80, 80, '#fff'); line([[200, 520], [200, 468]], '#333', 8); line([[200, 520], [236, 530]], '#333', 8);
  if (!night) glow(810, 380, 600, 'rgba(255,230,150,.35)');
}
function table(y) { rr(20, y, 1040, 64, 24, '#9a623c'); rr(40, y + 56, 1000, 26, 10, '#7c4a2c'); for (const x of [110, 920]) rr(x, y + 70, 56, 620, 16, '#6b3f26'); }
function rain(t, n = 190, a = .45) { for (let i = 0; i < n; i++) { const x = (rnd(i) * 1500 - t * 260) % 1400, y = (rnd(i + 500) * 2000 + t * 1700) % 2000; const X = x < -100 ? x + 1400 : x; line([[X, y], [X - 9, y + 46]], `rgba(210,230,255,${a})`, 3); } }
function street(t, dusk) {
  g.fillStyle = vg(0, 1300, dusk ? '#2b3560' : '#7d93ad', dusk ? '#c97f6c' : '#b9c6d2'); g.fillRect(0, 0, W, H);
  for (let i = 0; i < 7; i++) { const x = i * 165 - 30, h = 330 + rnd(i) * 300; rr(x, 1180 - h, 150, h, 8, dusk ? '#3c3558' : '#5f6e85'); for (let j = 0; j < 4; j++) for (let k = 0; k < 2; k++) rr(x + 26 + k * 60, 1210 - h + j * 70, 36, 44, 4, rnd(i * 9 + j * 3 + k) > .5 ? '#ffd98a' : '#4a5470'); }
  g.fillStyle = dusk ? '#4b4560' : '#66707e'; g.fillRect(0, 1180, W, 740);
  for (let i = 0; i < 6; i++) el(100 + i * 190, 1330 + rnd(i) * 140, 90, 14, 'rgba(200,215,240,.25)');
}
function bench(x, y) { for (const dx of [-330, 310]) rr(x + dx, y - 20, 30, 190, 8, '#27324a'); rr(x - 370, y - 190, 740, 56, 14, '#2f63c4'); rr(x - 370, y - 118, 740, 56, 14, '#2f63c4'); rr(x - 390, y - 20, 780, 50, 14, '#3d77dd'); }
function stopSign(x, y) { line([[x, y], [x, y - 620]], '#4a5466', 18); el(x, y - 660, 72, 72, '#e24b3a'); rr(x - 40, y - 684, 80, 44, 10, '#fff'); el(x - 20, y - 636, 9, 9, '#fff'); el(x + 20, y - 636, 9, 9, '#fff'); }
function theatre(t) {
  g.fillStyle = vg(0, 1920, '#140d24', '#2b1830'); g.fillRect(0, 0, W, H);
  for (let i = 0; i < 6; i++) { el(i * 45, 500, 46, 560, i % 2 ? '#8e1f33' : '#a3283d'); el(W - i * 45, 500, 46, 560, i % 2 ? '#8e1f33' : '#a3283d'); }
  rr(-20, -20, 1120, 130, 40, '#8e1f33');
}
function beam(x, y, w) { poly([[x - 50, -20], [x + 50, -20], [x + w, y], [x - w, y]], 'rgba(255,240,190,.13)'); el(x, y, w, 46, 'rgba(255,240,190,.16)'); }
function podium(x, y, label) { poly([[x - 140, y], [x + 140, y], [x + 115, y + 300], [x - 115, y + 300]], '#6a3f8f'); rr(x - 165, y - 30, 330, 44, 14, '#8a58b4'); el(x, y + 120, 56, 56, '#f2c94c'); tx(label, x, y + 123, 58, '#3b1d55'); line([[x + 80, y - 30], [x + 70, y - 90]], '#ccc', 9); el(x + 70, y - 98, 15, 18, '#333'); }
function seats(y, emptyIdx, t, momHere) {
  for (let row = 0; row < 3; row++) for (let i = 0; i < 6; i++) {
    const x = 95 + i * 178 + (row % 2) * 40 - 20, yy = y + row * 175, me = row === 1 && i === emptyIdx;
    rr(x - 66, yy - 70, 132, 150, 40, me ? '#d13b50' : '#5a1f35');
    if (me && momHere) person('mom', x, yy + 85, .52, { top: '#f5c518', coat: true, mood: 'happy', hands: [[-60, -20], [60, -20]] }, t);
    if (!me) { el(x, yy - 55, 46, 50, ['#2a1d2e', '#3a2a28', '#4a3550', '#6b5a50'][(i + row * 2) % 4]); rr(x - 55, yy - 15, 110, 70, 30, ['#3d4a6b', '#4b6150', '#6b4459'][(i + row) % 3]); }
  }
}

// ---------- scenes: (t = seconds into scene, p = 0..1) ----------
const tally = (x, y, n, s, c) => { for (let i = 0; i < n; i++) { const gx = x + Math.floor(i / 5) * 70 * s, k = i % 5; if (k < 4) line([[gx + k * 12 * s, y], [gx + k * 12 * s - 3, y + 48 * s]], c, 5 * s); else line([[gx - 9 * s, y + 36 * s], [gx + 46 * s, y + 10 * s]], c, 5 * s); } };

const SCENES = [
  (t, p) => { kitchen(t);
    person('mom', 260, 1240, 1.35, { look: 1, mood: 'calm', hands: [[30, -30], [125, -70]] }, t);
    person('kid', 820, 1240, 1.35, { closed: true, talk: t > 6 }, t);
    table(1200); timer(540, 1140, 1.1, t); cup(150, 1195, '#e8e0d0', t); cup(930, 1195, '#3b9d98', t); book(350, 1180, .9, -.08); pen(440, 1130, .5, 0);},
  (t, p) => { g.fillStyle = vg(0, 1920, '#a86b42', '#8a5230'); g.fillRect(0, 0, W, H);
    for (let i = 0; i < 12; i++) line([[0, i * 170 + 40], [W, i * 170 + 90]], 'rgba(60,25,5,.18)', 6);
    book(520, 830, 4.6, -.06);
    const click = (t % 4 > .5 && t % 4 < .65) || (t % 4 > .9 && t % 4 < 1.05) ? 1 : 0;
    line([[1120, 330], [900, 560]], '#d9a32b', 190); el(880, 580, 110, 95, '#b97a56');
    pen(800, 650, .8, click); el(850, 615, 45, 40, '#b97a56');
    if (click) for (let i = 0; i < 6; i++) { const a = -2.4 + i * .3; line([[905 + Math.cos(a) * 80, 560 + Math.sin(a) * 80], [905 + Math.cos(a) * 130, 560 + Math.sin(a) * 130]], '#fff', 9); }
    el(230, 1300, 15, 11, '#e8c27a'); el(236, 1297, 6, 5, '#fbe1a8');
    if (p > .55) { arc(232, 1300, 70 + Math.sin(t * 6) * 5, 0, TAU, '#fff', 8); tx('#41', 232, 1190, 70, '#fff'); }
    timer(880, 1250, 1.8, t); cup(160, 560, '#3b9d98', t); },
  (t, p) => { g.fillStyle = '#d8e4c8'; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) { g.strokeStyle = '#aab89a'; g.lineWidth = 5; g.strokeRect(i * 180, j * 110, 180, 110); if (j * 6 + i <= t * 2.2) tx(String(j * 6 + i + 1), i * 180 + 90, j * 110 + 55, 44, '#8a9a78'); }
    rr(90, 420, 560, 340, 16, '#7a5138'); rr(108, 438, 524, 304, 8, '#2f5a48'); tx('POP QUIZ', 370, 520, 70, '#e8f3e8'); tx('7 × 8 = ?', 370, 640, 64, '#e8f3e8');
    person('marcus', 790, 1180, 1.05, { mood: 'smug', hands: [[-110, -20], [150, -330]] }, t);
    rr(880, 690, 170, 130, 8, '#fffbe8'); tx('★', 965, 755, 90, '#e7b416', 'DejaVu Sans');
    rr(640, 1140, 340, 50, 10, '#a86b42'); rr(670, 1190, 30, 250, 6, '#7a4a2c'); rr(920, 1190, 30, 250, 6, '#7a4a2c');
    person('kid', 320, 1330, 1.0, { lookY: -1.6, look: .5, tilt: -.14 }, t);
    rr(130, 1290, 390, 55, 10, '#a86b42'); rr(165, 1345, 30, 200, 6, '#7a4a2c'); rr(455, 1345, 30, 200, 6, '#7a4a2c'); },
  (t, p) => { kitchen(t);
    person('mom', 300, 1220, 1.3, { look: 1, mood: 'happy', hands: [[20, -40], [150, -90]] }, t);
    person('kid', 800, 1250, .95, { mood: p > .6 ? 'happy' : 'calm', lookY: 1, look: -.5, hands: p > .6 ? [[-60, -130], [110, -20]] : [[-110, -20], [110, -20]] }, t);
    table(1190);
    el(420, 1170, 22, 22, '#d9b23c'); line([[440, 1170], [485, 1175]], '#d9b23c', 10); rr(520, 1140, 26, 56, 8, '#c5283d'); el(600, 1172, 26, 26, '#4a78c0'); el(655, 1180, 18, 18, '#f6efe2');
    const lift = ease((p - .25) * 3) * (1 - ease((p - .5) * 3));
    poly([[380, 1185 - lift * 260], [700, 1185 - lift * 260], [730, 1130 - lift * 260], [640, 1095 - lift * 260], [450, 1100 - lift * 260], [350, 1135 - lift * 260]], '#e9e4d6'); line([[390, 1160 - lift * 260], [700, 1158 - lift * 260]], '#c5283d', 9);
    el(p > .6 ? 745 : 880, p > .6 ? 1085 : 1170, 46, 46, '#c98a45'); for (let i = 0; i < 5; i++) el((p > .6 ? 745 : 880) - 20 + rnd(i) * 40, (p > .6 ? 1085 : 1170) - 20 + rnd(i + 9) * 40, 5, 5, '#5a3218'); },
  (t, p) => { street(t); stopSign(960, 1420); bench(470, 1290);
    person('mom', 290, 1290, 1.2, { top: '#f5c518', coat: true, mood: 'happy', look: 1, legs: 150 }, t);
    person('kid', 690, 1290, 1.02, { top: '#f5c518', coat: true, closed: true, talk: true, legs: 170 }, t);
    if (p < .42) { rr(330, 370, 420, 160, 20, '#fff'); rr(330, 370, 70, 160, 20, '#2f63c4'); tx('KLM·482', 575, 452, 74, '#1d2438', 'DejaVu Sans Mono'); }
    else { const times = ['18:52', '18:31', '18:07', '17:44', '17:19', '16:55']; times.forEach((s, i) => { const a = clamp((t - p * 0 - 3.6 - i * .45) * 4); g.globalAlpha = a; tx('← ' + s, 540 + Math.sin(i * 2) * 250, 250 + i * 90, 60, '#fff', 'DejaVu Sans Mono'); }); g.globalAlpha = 1; }
    rain(t); },
  (t, p) => { g.fillStyle = vg(0, 1920, '#f4cfd0', '#d99aa6'); g.fillRect(0, 0, W, H);
    for (let i = 0; i < 9; i++) el(i * 135, 120 + Math.sin(i) * 12, 80, 80, i % 2 ? '#b4485c' : '#fff3ee'); rr(-10, -10, 1100, 130, 0, '#b4485c');
    
    const facts = ['14 MARCH', 'PIN ••••', '“...soup boat...”', '02 JUNE', '“...not the geese”'];
    facts.forEach((s, i) => { const a = clamp(t - 1.2 - i * 1.2); if (a > 0) { g.globalAlpha = a; const x = [350, 790, 350, 790, 560][i], y = [240, 310, 390, 460, 540][i]; rr(x - 210, y - 48, 420, 96, 46, '#fff'); tx(s, x, y, 42, '#4a2b3a', 'DejaVu Sans'); g.globalAlpha = 1; } });
    person('kid', 270, 1240, 1.3, { look: 1, talk: true, mood: 'calm' }, t);
    person('bf', 810, 1240, 1.3, { look: -1, mood: 'shock', hands: [[-150, -95], [60, -30]] }, t + Math.sin(t * 30) * .001);
    table(1200); cup(610, 1110 + Math.sin(t * 40) * 3, '#fff', t); cup(200, 1195, '#3b9d98', t); },
  (t, p) => { g.fillStyle = '#cfe3da'; g.fillRect(0, 0, W, H);
    rr(60, 260, 380, 900, 16, '#2f63c4'); rr(95, 300, 310, 420, 10, '#a9cdf5'); el(380, 800, 18, 18, '#f2c94c'); tx('OKAFOR’S', 700, 230, 80, '#27506e');
    for (let j = 0; j < 3; j++) { rr(520, 420 + j * 170, 500, 22, 6, '#7a5138'); for (let i = 0; i < 6; i++) rr(540 + i * 78, 330 + j * 170 + rnd(i + j) * 30, 58, 90 - rnd(i + j) * 30, 10, ['#d0655a', '#e7b416', '#5a8fb0', '#8aa86a'][(i + j) % 4]); }
    person('kid', 380, 1290, 1.2, { closed: true, talk: true, legs: 180 }, t);
    person('okafor', 770, 1290, 1.15, { look: -1, mood: 'shock', legs: 180, hands: [[-190, -200], [-40, -200]] }, t);
    const len = 150 + ease(p * 1.6) * 520; poly([[580, 1060], [690, 1060], [690, 1060 + len], [580, 1060 + len]], '#fffdf2'); for (let k = 30; k < len; k += 34) line([[598, 1060 + k], [650 + rnd(k) * 25, 1060 + k]], '#777', 5);
    for (const [x, rot] of [[70, .15], [1000, -.15]]) { g.save(); g.translate(x, 1330); g.rotate(rot); rr(-70, -140, 140, 270, 22, '#1b1b24'); rr(-58, -122, 116, 228, 8, '#8fd0d8'); el(0, -10, 30, 30, '#c08460'); el(-40, -100, 10, 10, '#f33'); g.restore(); }
    if (p > .45) { const n = Math.floor(9 * ease((p - .45) * 3) * 10) / 10; rr(250, 290, 580, 230, 34, '#111827ee'); tx('▶ ' + n.toFixed(1) + 'M views', 540, 360, 66, '#fff', 'DejaVu Sans'); if (p > .72) tx('top comment: “witch.”', 540, 455, 48, '#ffb4c0'); } },
  (t, p) => { theatre(t); beam(260, 1060, 210); beam(820, 1060, 210);
    tx('NATIONAL MEMORY FINAL', 540, 230, 62, '#f2c94c');
    person('kid', 270, 860, .92, { look: .6 }, t); podium(270, 800, 'YOU');
    person('marcus', 810, 860, .92, { look: -1, mood: 'smug' }, t); podium(810, 800, 'MV');
    rr(0, 1095, W, 40, 0, '#7a4a2c'); seats(1250, 2, t, true); tx('ROW C', 150, 1425, 34, '#f2c94c'); },
  (t, p) => { g.fillStyle = vg(0, 1920, '#141a33', '#26203c'); g.fillRect(0, 0, W, H);
    rr(700, 180, 280, 660, 14, '#3a2c3f'); el(840, 260, 16, 16, '#888');
    poly([[780, 290], [900, 290], [955, 640], [725, 640]], '#b98f16'); el(840, 300, 55, 40, '#a57f10');
    glow(250, 640, 700, 'rgba(255,200,110,.45)'); poly([[170, 500], [330, 500], [370, 640], [130, 640]], '#e8a857'); rr(238, 640, 24, 260, 6, '#5c4030'); rr(90, 890, 340, 40, 10, '#6b3f26');
    person('kid', 560, 1330, 1.55, { lookY: 1.4, mood: p > .65 ? 'sad' : 'calm', hands: [[-85, -95], [85, -95]] }, t);
    book(560, 1205, 2.0, Math.sin(t * .7) * .02);
    rr(0, 1330, W, 600, 30, '#4a3a66'); rr(0, 1330, W, 60, 30, '#5b4a7c'); },
  (t, p) => { g.fillStyle = '#2a2233'; g.fillRect(0, 0, W, H); glow(540, 700, 900, 'rgba(255,205,130,.35)');
    g.save(); g.translate(540, 780); g.rotate(-.025); rr(-460, -620, 920, 1220, 24, '#2f6b47'); rr(-435, -595, 870, 1170, 10, '#f4ecd8');
    for (let i = 0; i < 17; i++) line([[-390, -480 + i * 62], [390, -480 + i * 62]], '#d8cfb6', 3);
    const stage = p < .12 ? 0 : p < .40 ? 1 : p < .67 ? 2 : 3;
    if (stage === 0) { tally(-360, -420, 60, 1, '#3a4a6b'); tally(-360, -300, 45, 1, '#3a4a6b'); tally(-360, -180, 55, 1, '#3a4a6b'); }
    if (stage === 1) { tx('p. 1', 300, -540, 54, '#8a5a3a', 'DejaVu Serif'); rr(-140, -220, 280, 240, 70, '#5a8fb0'); arc(0, -220, 120, Math.PI, TAU, '#33536b', 22); poly([[130, -140], [260, -220], [130, -60]], '#5a8fb0'); tx('the kettle', 0, 140, 92, '#33354a', 'DejaVu Serif', 400); }
    if (stage === 2) { tx('p. 60', 300, -540, 54, '#8a5a3a', 'DejaVu Serif'); poly([[-180, -130], [0, -310], [180, -130]], '#b4485c'); rr(-140, -140, 280, 210, 6, '#d9a066'); rr(-40, -60, 80, 130, 4, '#6b3f26'); tx('?', 250, -200, 180, '#b4485c', 'DejaVu Serif'); tx('the way home', 0, 180, 92, '#33354a', 'DejaVu Serif', 400); }
    if (stage === 3) { tx('p. 200', 290, -540, 54, '#8a5a3a', 'DejaVu Serif'); tx('her name', 0, -140, 130, '#33354a', 'DejaVu Serif', 400); tx('(one minute)', 0, 20, 70, '#7a3f22', 'DejaVu Serif', 400); el(140, 190, 70, 55, 'rgba(90,143,176,.35)'); }
    g.restore();
    el(130, 1340, 90, 70, '#c08460'); el(960, 1300, 90, 70, '#c08460'); },
  (t, p) => { kitchen(t, true); glow(540, 800, 620, 'rgba(255,190,100,.28)');
    line([[540, -10], [540, 420]], '#222', 8); poly([[470, 470], [610, 470], [575, 415], [505, 415]], '#e8a857');
    person('mom', 290, 1260, 1.25, { mood: 'sad', lookY: p > .55 ? 1.3 : 0, look: p > .55 ? 0 : 1, hands: [[30, -40], [110, -40]] }, t);
    person('kid', 800, 1130, 1.35, { mood: p < .55 ? 'angry' : 'sad', talk: p < .55, look: -1, legs: 330, hands: [[-190, -100], [90, 0]] }, t);
    table(1200); book(520, 1185, 1.2, .1); cup(150, 1195, '#e8e0d0', t); },
  (t, p) => { theatre(t); const z = ease((p - .45) / .5);
    g.save(); g.translate(540, 1280); g.scale(1 + z * .75, 1 + z * .75); g.translate(-540 - z * 20, -1280 + z * -120);
    seats(1140, 2, t, p < .5); g.restore();
    g.save(); g.globalAlpha = 1 - z; beam(540, 940, 260); person('kid', 540, 760, .9, { mood: p > .6 ? 'shock' : 'calm', lookY: 1.5 }, t); podium(540, 700, 'YOU'); ['A♠', '7♦', 'K♣'].forEach((c, i) => card(380 + i * 70, 640, -.3 + i * .3, c, .8)); g.restore();
    rr(330, 120, 420, 120, 30, '#111827'); tx('$50,000', 540, 182, 72, '#7ee08a');
    if (p > .75) tx('row C', 540, 420, 80, '#fff'); },
  (t, p) => { theatre(t); const run = ease((p - .45) / .55);
    person('marcus', 830, 760, .8, { mood: 'shock', look: -1 }, t); podium(830, 700, 'MV');
    podium(250, 700, 'YOU'); rr(0, 1000, W, 40, 0, '#7a4a2c'); poly([[330, 1040], [750, 1040], [1000, 1920], [80, 1920]], '#8e1f33');
    if (p < .45) { person('kid', 250, 760, .9, { mood: p > .25 ? 'sad' : 'calm', look: 1, hands: [[-110, -20], [120, -250]] }, t); card(380, 505, .1, p > .12 ? 'Q♥' : '?', 1.9); }
    else { const y = 900 + run * 460, s = .8 + run * .7;
      for (let i = 0; i < 22; i++) { const q = clamp(run * 1.5 - i * .03); card(260 + q * (rnd(i) * 800 - 150), 650 + q * q * (500 + rnd(i + 30) * 500) - q * 300, t * (rnd(i) * 6 - 3), ['Q♥', '3♠', '9♦', 'J♣'][i % 4], .75); }
      person('kid', 420 + run * 120, y - 150 * s + Math.abs(Math.sin(t * 11)) * -25, s, { mood: 'angry', legs: 150, run: true, tilt: .12, hands: [[-150, -80 + Math.sin(t * 11) * 100], [150, -80 - Math.sin(t * 11) * 100]] }, t); } },
  (t, p) => { if (p < .5) { street(t, true); bench(540, 1300);
      person('mom', 370, 1290, 1.2, { top: '#f5c518', coat: true, mood: 'happy', talk: true, look: 1, legs: 150 }, t);
      person('kid', 750, 1300, .8, { lookY: -1, legs: 120 }, t);
      rr(380, 260, 320, 320, 160, '#fff'); tx('♥', 540, 430, 190, '#c5283d', 'DejaVu Sans'); }
    else { street(t * 5, true); const bx = Math.sin(t * 23) * 6, by = Math.abs(Math.sin(t * 14)) * 9;
      g.save(); g.translate(bx, by);
      poly([[230, 930], [330, 720], [760, 720], [880, 930]], '#7fc3b5'); poly([[345, 750], [530, 750], [530, 920], [260, 920]], '#cfeaf2'); poly([[560, 750], [745, 750], [840, 920], [560, 920]], '#cfeaf2');
      person('kid', 420, 1040, .62, { mood: 'shock', look: 1, hands: [[-60, -40], [230, -200]] }, t); person('marcus', 690, 1040, .62, { mood: 'shock', hands: [[-60, -90], [60, -90]] }, t);
      rr(120, 920, 850, 250, 90, '#7fc3b5'); rr(540, 940, 220, 210, 20, '#d9704c'); el(940, 1000, 28, 36, '#ffe9a0'); glow(1040, 1010, 200, 'rgba(255,233,160,.5)');
      for (const x of [300, 800]) { el(x, 1180, 105, 105, '#1c1a24'); el(x, 1180, 46, 46, '#aaa'); line([[x, 1180], [x + Math.cos(t * 18) * 44, 1180 + Math.sin(t * 18) * 44]], '#555', 9); }
      g.restore(); for (let i = 0; i < 5; i++) { const q = (t * 1.3 + i / 5) % 1; el(100 - q * 160, 1130 - q * 90, 25 + q * 60, 25 + q * 60, `rgba(220,220,225,${.5 * (1 - q)})`); } }
    rain(t, 190, .5); },
  (t, p) => { street(t, true); stopSign(985, 1420); bench(520, 1290); glow(520, 850, 700, 'rgba(255,210,140,.2)');
    const sit = ease((p - .78) / .14);
    person('mom', 330, 1290, 1.22, { top: '#f5c518', coat: true, mood: p > .9 ? 'happy' : 'calm', look: 1, talk: p > .22 && p < .43, legs: 150 }, t);
    person('kid', 790 - sit * 80, 1150 + sit * 140, 1.15, { mood: p > .85 ? 'happy' : 'sad', look: -1, legs: 290 - sit * 140 }, t);
    rain(t, 190 - 130 * sit, .5 - .2 * sit); },
  (t, p) => { g.fillStyle = '#1d1930'; g.fillRect(0, 0, W, H); glow(540, 650, 950, 'rgba(255,200,120,.4)');
    g.save(); g.translate(540, 760); g.rotate(.02); rr(-450, -600, 900, 1190, 24, '#2f6b47'); rr(-425, -575, 850, 1140, 10, '#f4ecd8');
    tx('yesterday', 0, -500, 50, '#8a5a3a', 'DejaVu Serif', 400);
    const lines = [[.22, 'If she stays'], [.30, 'on the stage,'], [.40, 'I only taught her'], [.47, 'to remember.'], [.62, 'If she comes for me,'], [.75, 'I taught her'], [.84, 'the rest.']];
    lines.forEach(([at, s], i) => { g.globalAlpha = clamp((p - at) * 14); tx(s, 0, -380 + i * 108 + (i > 3 ? 40 : 0), 70, i > 3 ? '#7a2f45' : '#33354a', 'DejaVu Serif', 400); }); g.globalAlpha = 1;
    rr(-120, 450, 240, 26, 8, '#2f63c4'); rr(-120, 410, 240, 26, 8, '#2f63c4'); line([[-95, 450], [-95, 520]], '#27324a', 10); line([[95, 450], [95, 520]], '#27324a', 10); g.restore();
    el(120, 1340, 95, 72, '#c08460'); el(970, 1330, 95, 72, '#c08460'); },
  (t, p) => { kitchen(t);
    person('mom', 260, 1240, 1.35, { closed: p < .86, mood: p > .7 ? 'happy' : 'calm', talk: p > .72 && p < .95, look: 1 }, t);
    person('kid', 820, 1240, 1.35, { look: -1, mood: p > .8 ? 'happy' : 'calm', talk: p > .34 && p < .55, hands: [[-150, -70], [-20, -30]] }, t);
    table(1200); const ring = t > 2.2 && t < 3.4; timer(540, 1140, 1.1, t, ring); cup(150, 1195, '#e8e0d0', t); cup(930, 1195, '#3b9d98', t); book(720, 1180, .9, .08);
    pen(640, 1120, -.5, p > .3 && p < .34 ? 1 : 0); },
];

// camera: [zoom start, zoom end, cx, cy]
const CAM = [[1, 1.1, 540, 900], [1.16, 1, 560, 800], [1.04, 1.08, 540, 850], [1.03, 1.1, 540, 1000], [1.06, 1.06, 540, 850], [1, 1.14, 760, 850], [1.02, 1.08, 540, 800], [1, 1.07, 540, 900],
  [1, 1.14, 560, 1050], [1, 1.08, 540, 780], [1.02, 1.06, 540, 900], [1, 1, 540, 900], [1.02, 1.08, 540, 900], [1.02, 1.08, 540, 850], [1, 1.14, 520, 1000], [1, 1.1, 540, 700], [1.1, 1, 540, 950]];

function caption(words, T) {
  if (!words.length) return;
  let i = 0; while (i < words.length - 1 && words[i + 1].s <= T) i++;
  const grp = words.filter(w => w.g === words[i].g);
  g.font = '800 62px "Inter"'; g.textBaseline = 'middle'; g.textAlign = 'left';
  const rows = [[]]; let wsum = 0;
  for (const w of grp) { const m = g.measureText(w.w + ' ').width; if (wsum + m > 900 && rows.at(-1).length) { rows.push([]); wsum = 0; } rows.at(-1).push([w, m]); wsum += m; }
  rows.forEach((r, k) => { let x = 540 - r.reduce((a, [, m]) => a + m, 0) / 2; const y = 1600 + k * 86;
    for (const [w, m] of r) { g.lineWidth = 14; g.lineJoin = 'round'; g.strokeStyle = '#1a1220'; g.strokeText(w.w, x, y); g.fillStyle = w === words[i] ? '#ffd23f' : '#fff'; g.fillText(w.w, x, y); x += m; } });
}

window.render = (i, t, dur, words) => {
  const p = clamp(t / dur), [z0, z1, cx, cy] = CAM[i], z = z0 + (z1 - z0) * ease(p);
  g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
  g.save(); g.translate(cx, cy); g.scale(z, z); g.translate(-cx, -cy); SCENES[i](t, p); g.restore();
  const label = i === 0 || i === 16 ? 'TUESDAY 7:00' : i === 3 ? 'AGE 6' : i === 4 ? (p < .42 ? 'AGE 9' : 'AGE 13') : i === 13 && p < .5 ? 'AGE 7' : '';
  if (label) { g.font = '800 58px "Inter"'; const w = g.measureText(label).width + 80; rr(540 - w / 2, 80, w, 100, 50, 'rgba(26,18,32,.75)'); tx(label, 540, 133, 58, '#fff', 'Inter', 800); }
  g.fillStyle = vg(1430, 1920, 'rgba(10,6,16,0)', 'rgba(10,6,16,.72)'); g.fillRect(0, 1430, W, 490);
  caption(words, t);
  if (i === 16 && p > .93) { g.fillStyle = `rgba(10,6,16,${(p - .93) * 12})`; g.fillRect(0, 0, W, H); }
  return cv.toDataURL('image/jpeg', .9);
};

window.thumb = () => {
  render(14, 6, 7, []);
  g.fillStyle = vg(0, 700, 'rgba(10,6,16,.85)', 'rgba(10,6,16,0)'); g.fillRect(0, 0, W, 700);
  tx('MOM TRAINED ME', 540, 210, 104, '#fff', 'Inter', 800); tx('TO NEVER FORGET', 540, 340, 104, '#ffd23f', 'Inter', 800); tx('15 years later, I know why.', 540, 460, 58, '#fff');
  return cv.toDataURL('image/jpeg', .92);
};
