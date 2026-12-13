// ---------- 2D layer: paper, captions, HUD, explainer, fact-check ----------
const font = (w, px, fam = SANS) => `${w} ${px}px ${fam}`;
function tw(txt, f, ls = 0) { c.save(); c.font = f; if (ls) c.letterSpacing = ls + 'px'; const w = c.measureText(txt).width; c.restore(); return w; }
function text(txt, x, y, f, fill, { align = 'left', stroke = null, lw = 8, ls = 0, alpha = 1 } = {}) { c.save(); c.font = f; c.textAlign = align; c.textBaseline = 'alphabetic'; if (ls) c.letterSpacing = ls + 'px'; c.globalAlpha *= alpha; if (stroke) { c.lineJoin = 'round'; c.lineWidth = lw; c.strokeStyle = stroke; c.strokeText(txt, x, y); } c.fillStyle = fill; c.fillText(txt, x, y); c.restore(); }
function rr(x, y, w, h, r, fill, stroke = null, lw = 2) { c.beginPath(); c.roundRect(x, y, w, h, r); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.lineWidth = lw; c.strokeStyle = stroke; c.stroke(); } }
function popIn(p, cx, cy, fn) { if (p <= 0) return; const s = back(clamp(p), 1.8); c.save(); c.translate(cx, cy); c.scale(s, s); c.translate(-cx, -cy); c.globalAlpha *= clamp(p * 3); fn(); c.restore(); }
function drawPaper() { bgc.fillStyle = '#02030a'; bgc.fillRect(0, 0, PX, PY); return; bgc.fillStyle = PAPER; bgc.fillRect(0, 0, PX, PY); bgc.strokeStyle = 'rgba(20,20,20,0.04)'; bgc.lineWidth = 1; for (let x = 0; x <= PX; x += 40) { bgc.beginPath(); bgc.moveTo(x + .5, 0); bgc.lineTo(x + .5, PY); bgc.stroke(); } for (let y = 0; y <= PY; y += 40) { bgc.beginPath(); bgc.moveTo(0, y + .5); bgc.lineTo(PX, y + .5); bgc.stroke(); } }
const CHUNKS = {};
for (const id of Object.keys(WORDS)) { const ws = WORDS[id], out = []; let cur = []; for (const w of ws) { cur.push(w); const len = cur.map(x => x[0]).join(' ').length; if (len >= 15 || /[,.?!:;]$/.test(w[0])) { out.push(cur); cur = []; } } if (cur.length) out.push(cur); CHUNKS[id] = out.map((ch, i) => ({ words: ch, t0: ch[0][1], t1: i + 1 < out.length ? out[i + 1][0][1] : ch[ch.length - 1][2] + 0.45 })); }
function captions(t) {
  let ch = null; for (const id of Object.keys(CHUNKS)) for (const k of CHUNKS[id]) if (t >= k.t0 - 0.02 && t < k.t1) ch = k; if (!ch) return;
  const size = 68, f = font(800, size), sp = tw(' ', f), ws = ch.words.map(w => ({ w, wd: tw(w[0], f) })), total = ws.reduce((a, b) => a + b.wd, 0) + sp * (ws.length - 1);
  const lines = total > 900 ? [ws.slice(0, Math.ceil(ws.length / 2)), ws.slice(Math.ceil(ws.length / 2))] : [ws], pop = back(clamp((t - ch.t0) / 0.18), 2);
  c.save(); c.translate(PX / 2, 1285); c.scale(0.92 + 0.08 * pop, 0.92 + 0.08 * pop); c.translate(-PX / 2, -1285);
  lines.forEach((ln, li) => { const lw = ln.reduce((a, b) => a + b.wd, 0) + sp * (ln.length - 1); let x = PX / 2 - lw / 2; const y = 1285 + li * 82;
    for (const { w, wd } of ln) { const cur = t >= w[1] && t < w[2] + 0.02; if (cur) rr(x - 8, y - size * 0.82, wd + 16, size * 1.06, 12, YE); text(w[0], x + wd / 2, y, f, cur ? '#0a0f1a' : '#ffffff', { align: 'center', stroke: cur ? null : 'rgba(2,4,12,0.92)', lw: 14 }); x += wd + sp; } });
  c.restore();
}
function topBar(t) { c.save(); c.beginPath(); c.arc(96, 112, 36, 0, Math.PI * 2); c.clip(); c.drawImage(LOGO, 60, 76, 72, 72); c.restore(); c.beginPath(); c.arc(96, 112, 38, 0, Math.PI * 2); c.lineWidth = 3; c.strokeStyle = '#59c8ff'; c.stroke(); text('ZAPZAPPER', 150, 124, font(700, 32, SANS), '#eaf6ff', { ls: 3 }); text('COCKPIT JOURNEY · LEG 1', 1010, 122, font(500, 24, MONO), '#8fb4cc', { align: 'right', ls: 1 }); }



// ---------- palette ----------
const PL = 'rgba(4,8,20,0.82)', EDGE = 'rgba(89,200,255,0.85)', TX = '#eaf6ff', DIM = '#8fb4cc', CY = '#59c8ff', OR = '#ffa05c', GR = '#7dffb0', GOLD = '#ffd36a';
const fmt = v => Math.round(v).toLocaleString('en-US');
const fadeCut = t => 1 - seg(t, CUT0 - 0.3, CUT0 + 0.2);
const PY0 = 175;
function pbox(a, h, col, title_) { c.save(); c.globalAlpha = a; rr(50, PY0, 860, h, 20, PL, col, 3); text(title_, 80, PY0 + 46, font(500, 24, MONO), DIM, { ls: 2 }); }
const win = (t, a, b) => seg(t, a, a + 0.5) * (1 - seg(t, b - 0.4, b));
const rv = (t, t0, d = 0.6) => seg(t, t0, t0 + d);
function hbar(x, y, w, h, col, label, val, vcol = TX) { c.fillStyle = col; c.beginPath(); c.roundRect(x, y, Math.max(6, w), h, 8); c.fill(); if (label) text(label, x + 12, y + h - 10, font(800, h * 0.58), '#08101c'); if (val) text(val, x + w + 14, y + h - 8, font(800, h * 0.7), vcol); }
const tenth = v => v < 10 ? v.toFixed(1) : fmt(v);

// ---------- title ----------
function title(t) {
  const a = seg(t, 0.4, 0.9) * (1 - seg(t, 6.2, 7.0)); if (a <= 0) return; c.save(); c.globalAlpha = a; rr(60, 190, 960, 250, 22, PL, EDGE, 3);
  text('Cockpit journey · Leg 1', 100, 268, font(600, 40), DIM); text('Earth → Moon', 100, 366, font(800, 112), GOLD); text('to the edge of the universe, one leg at a time', 100, 416, font(600, 28), CY); c.restore();
}
// ---------- info cards ----------
function jetP(t) {
  const a = win(t, W('s1', 7), BE('s1') + 0.3); if (a <= 0) return; pbox(a, 300, GOLD, 'FLYING A JET AIRLINER TO THE MOON');
  text('384,400 km  ÷  900 km/h', 80, PY0 + 110, font(800, 46), TX, { alpha: rv(t, W('s1', 12)) });
  const k = rv(t, W('s1', 19), 0.8); text('≈ ' + (17.8 * eo(k)).toFixed(1) + ' days', 80, PY0 + 215, font(800, 92), GOLD, { alpha: k }); text('non-stop · no breaks', 650, PY0 + 215, font(600, 28), DIM, { alpha: k });
  text('calculated, at a typical cruising speed', 80, PY0 + 270, font(500, 24), DIM); c.restore();
}
function karP(t) {
  const a = win(t, VO.s2 + 0.4, BE('s2') + 0.3); if (a <= 0) return; pbox(a, 300, CY, 'WHERE DOES SPACE BEGIN?');
  const k1 = eo(rv(t, W('s2', 9), 1.2)), k2 = eo(rv(t, W('s2', 25), 1.2));
  hbar(80, PY0 + 80, 640 * k1, 54, '#59c8ff', 'KÁRMÁN LINE', k1 > 0.8 ? '100 km' : '', TX); text('international (FAI)', 80, PY0 + 160, font(600, 24), DIM, { alpha: k1 });
  hbar(80, PY0 + 175, 640 * 0.8 * k2, 54, '#ffa05c', 'US', k2 > 0.8 ? '80 km' : '', TX); text('US agencies', 80, PY0 + 255, font(600, 24), DIM, { alpha: k2 });
  text('depends on who you ask', 520, PY0 + 270, font(800, 30), GOLD, { alpha: rv(t, W('s2', 27)) }); c.restore();
}
function escP(t) {
  const a = win(t, VO.s2b + 0.3, BE('s2b') + 0.3); if (a <= 0) return; pbox(a, 290, '#ff9fe0', 'ESCAPE SPEED FROM EARTH');
  const k = eo(rv(t, W('s2b', 9), 1.6)); text((11.2 * k).toFixed(1), 80, PY0 + 175, font(800, 130), '#ffd2f0'); text('km/s', 420, PY0 + 175, font(700, 48), DIM);
  const k2 = rv(t, W('s2b', 16)); text('> 30 × the speed of sound', 80, PY0 + 245, font(800, 38), GOLD, { alpha: k2 }); text('≈ 40,300 km/h', 560, PY0 + 175, font(700, 36), CY, { alpha: k2 }); c.restore();
}
function issP(t) {
  const a = win(t, VO.s3 + 0.3, BE('s3') + 0.3); if (a <= 0) return; pbox(a, 330, CY, 'INTERNATIONAL SPACE STATION  (ENLARGED)');
  const rows = [['ALTITUDE', '≈ 400 km', W('s3', 2)], ['SPEED', '≈ 8 km/s', W('s3', 13)], ['ONE ORBIT', '≈ 90 minutes', W('s3', 20)], ['SUNRISES', '16 every day', W('s3', 26)], ['CREWED', 'since November 2000', W('s3', 35)]];
  rows.forEach(([k, v, t0], i) => { const q = rv(t, t0); text(k, 80, PY0 + 100 + i * 46, font(500, 22, MONO), DIM, { ls: 1, alpha: q }); text(v, 330, PY0 + 102 + i * 46, font(800, 34), i == 3 ? GOLD : TX, { alpha: q }); }); c.restore();
}
function satP(t) {
  const a = win(t, VO.s3b + 0.3, BE('s3b') + 0.3); if (a <= 0) return; pbox(a, 300, '#9cc7ff', 'LOW EARTH ORBIT IS CROWDED');
  const k = eo(rv(t, W('s3b', 6), 1.8)); text(fmt(17000 * k), 80, PY0 + 140, font(800, 96), TX); text('working satellites', 440, PY0 + 140, font(700, 34), DIM);
  const k2 = rv(t, W('s3b', 13), 0.8); hbar(80, PY0 + 170, 700 * 0.65 * k2, 36, '#59c8ff', 'STARLINK ≈ ⅔', ''); c.fillStyle = 'rgba(255,255,255,0.15)'; c.fillRect(80 + 700 * 0.65 * k2, PY0 + 170, 700 * 0.35 * k2, 36);
  const k3 = rv(t, W('s3b', 19)); text('+ tens of thousands of debris pieces', 80, PY0 + 245, font(800, 32), OR, { alpha: k3 }); text('each bigger than 10 cm', 80, PY0 + 282, font(600, 26), DIM, { alpha: k3 }); c.restore();
}
function gpsP(t) {
  const a = win(t, VO.s4 + 0.3, BE('s4') + 0.3); if (a <= 0) return; pbox(a, 330, GR, 'HIGHER ORBITS');
  const k1 = rv(t, W('s4', 4)); text('GPS', 80, PY0 + 110, font(800, 52), GR, { alpha: k1 }); text('≈ 20,200 km · about 30 satellites', 250, PY0 + 100, font(700, 30), TX, { alpha: k1 }); text('2 orbits a day', 250, PY0 + 138, font(600, 26), DIM, { alpha: rv(t, W('s4', 12)) });
  const k2 = rv(t, W('s4', 16)); text('GEO', 80, PY0 + 215, font(800, 52), GOLD, { alpha: k2 }); text('35,786 km · 1 orbit = 1 day', 250, PY0 + 205, font(700, 30), TX, { alpha: k2 });
  const k3 = rv(t, W('s4', 36)); text('hovers over one spot: geostationary', 250, PY0 + 243, font(700, 26), GOLD, { alpha: k3 }); text('≈ 3 km/s', 250, PY0 + 280, font(600, 26), DIM, { alpha: k3 }); c.restore();
}
function moonP(t) {
  const a = win(t, W('s5', 13) - 0.3, BE('s5') + 0.3); if (a <= 0) return; pbox(a, 340, '#e6e6f0', 'EARTH → MOON');
  const k = eo(rv(t, W('s5', 14), 2.4)); text(fmt(384400 * k) + ' km', 80, PY0 + 120, font(800, 80), TX); text('average distance', 80, PY0 + 160, font(600, 26), DIM);
  const k2 = rv(t, W('s5', 26), 0.7); text('range  363,300 – 405,500 km', 80, PY0 + 215, font(800, 36), GOLD, { alpha: k2 }); text('closest (perigee) → farthest (apogee)', 80, PY0 + 250, font(600, 24), DIM, { alpha: k2 });
  const k3 = rv(t, W('s5', 41), 0.7); text('light: ' + (1.28 * eo(rv(t, W('s5', 41), 1.6))).toFixed(2) + ' s', 80, PY0 + 315, font(800, 44), CY, { alpha: k3 }); c.restore();
}
function tripP(t) {
  const a = win(t, VO.s5b + 0.2, BE('s5b') + 0.3); if (a <= 0) return; pbox(a, 300, OR, 'TRAVEL TIME TO THE MOON');
  hbar(80, PY0 + 80, 700 * eo(rv(t, W('s5b', 4), 1.2)) , 46, '#ffa05c', 'VOYAGER 1 · 17 km/s', (rv(t, W('s5b', 16)) > 0 ? '≈ 6 h' : ''), TX);
  hbar(80, PY0 + 150, 700 * eo(rv(t, W('s5b', 19), 1.4)), 46, '#59c8ff', 'APOLLO', rv(t, W('s5b', 23)) > 0 ? '≈ 3 days' : '', TX);
  text('calculated at constant speed · Apollo ≈ 3 days', 80, PY0 + 255, font(600, 24), DIM); c.restore();
}
function moonSizeP(t) {
  const a = win(t, VO.s6 + 0.3, BE('s6') + 0.3); if (a <= 0) return; pbox(a, 330, '#e6e6f0', 'THE MOON · QUICK FACTS');
  const k = eo(rv(t, W('s6', 5), 1.4)); hbar(80, PY0 + 75, 700 * 0.2727 * k, 40, '#c9c9d6', 'MOON', '3,475 km'); hbar(80, PY0 + 125, 700 * k, 40, '#59c8ff', 'EARTH', '12,742 km');
  const k2 = rv(t, W('s6', 13)); text('drifting away  +3.8 cm / year', 80, PY0 + 215, font(800, 36), GOLD, { alpha: k2 });
  const k3 = rv(t, W('s6', 24)); text('same face always: tidally locked · 27.3 days', 80, PY0 + 265, font(700, 28), CY, { alpha: k3 }); text('spins once per orbit', 80, PY0 + 300, font(600, 24), DIM, { alpha: k3 }); c.restore();
}
const PLAN = [['Jupiter', 142984, '#e0b080'], ['Saturn', 120536, '#e8d29a'], ['Uranus', 51118, '#9fe6ee'], ['Neptune', 49528, '#6f9bff'], ['Venus', 12104, '#f0d9a8'], ['Mars', 6792, '#e07a5a'], ['Mercury', 4879, '#b0b0b0']];
function gapP(t) {
  const a = win(t, VO.s7 + 0.3, BE('s7') + 0.3); if (a <= 0) return; pbox(a, 380, GOLD, 'THE OTHER 7 PLANETS IN THE EARTH–MOON GAP');
  const X0 = 80, SW = 760, MAXK = 410000, f = km => X0 + SW * km / MAXK, k = eo(rv(t, W('s7', 9), 3.0)); let acc = 0;
  PLAN.forEach(([n, d, col]) => { const x0 = f(acc * k), x1 = f((acc + d) * k); c.fillStyle = col; c.fillRect(x0, PY0 + 90, Math.max(1, x1 - x0 - 1), 52); acc += d; });
  text('7 planets side by side = 387,941 km', 80, PY0 + 185, font(800, 32), TX, { alpha: rv(t, W('s7', 9) + 2.5) });
  const kk = rv(t, W('s7', 20)); [[363300, 'perigee', DIM], [384400, 'mean', CY], [405500, 'apogee', GOLD]].forEach(([km, n, col], i) => { const x = f(km); c.globalAlpha = a * kk; c.strokeStyle = col; c.lineWidth = 3; c.beginPath(); c.moveTo(x, PY0 + 78); c.lineTo(x, PY0 + 215 + (i == 1 ? 0 : 0)); c.stroke(); text(n, x + (i == 0 ? -8 : 0), PY0 + 238 + 0, font(600, 22), col, { align: i == 0 ? 'right' : i == 1 ? 'center' : 'left' }); });
  c.globalAlpha = a; text('fits only near the Moon’s farthest point', 80, PY0 + 320, font(800, 32), GOLD, { alpha: rv(t, W('s7', 33)) }); text('mean distance falls ≈ 3,500 km short', 80, PY0 + 356, font(600, 24), DIM, { alpha: rv(t, W('s7', 33)) }); c.restore();
}
function apolloP(t) {
  const a = win(t, VO.s8 + 0.3, BE('s8') + 0.3); if (a <= 0) return; pbox(a, 330, '#b8d9ff', 'HUMANS AROUND THE MOON');
  const k1 = rv(t, W('s8', 0)); text('1968', 80, PY0 + 130, font(800, 84), GOLD, { alpha: k1 }); text('Apollo 8 · first crew to leave Earth orbit', 300, PY0 + 100, font(800, 28), TX, { alpha: k1 }); text('Earthrise photo · William Anders', 300, PY0 + 140, font(600, 26), CY, { alpha: rv(t, W('s8', 16)) });
  const k2 = rv(t, W('s8', 19)); text('2026', 80, PY0 + 255, font(800, 84), GR, { alpha: k2 }); text('Artemis II · crew flew around the Moon', 300, PY0 + 225, font(800, 28), TX, { alpha: k2 }); text('launched 1 April · splashdown 10 April', 300, PY0 + 265, font(600, 26), CY, { alpha: rv(t, W('s8', 23)) }); c.restore();
}

// ---------- cockpit ----------
function milePos(km) { return (Math.log10(Math.max(km, 0.1)) + 1) / 6.7; }       // 0.1 km .. 500,000 km
function cockpit(t) {
  const a = seg(t, 0.0, 0.5) * fadeCut(t); if (a <= 0) return; c.save(); c.globalAlpha = a;
  const sx = 2.2 * Math.sin(t * 31) * clamp(1 - seg(t, 0.8, 4)) + 1.0 * Math.sin(t * 23), sy = 1.4 * Math.sin(t * 27 + 1); c.translate(sx, sy);
  const Y = 1392, km = altKm(t);
  // dash body + glowing top edge
  const g = c.createLinearGradient(0, Y, 0, 1920); g.addColorStop(0, '#0b1424'); g.addColorStop(0.15, '#060b16'); g.addColorStop(1, '#02040a');
  c.fillStyle = g; c.beginPath(); c.moveTo(-10, Y + 40); c.quadraticCurveTo(540, Y - 34, 1090, Y + 40); c.lineTo(1090, 1930); c.lineTo(-10, 1930); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(89,200,255,0.8)'; c.lineWidth = 3; c.shadowColor = '#59c8ff'; c.shadowBlur = 16; c.beginPath(); c.moveTo(-10, Y + 40); c.quadraticCurveTo(540, Y - 34, 1090, Y + 40); c.stroke(); c.shadowBlur = 0;
  // pillars (A-pillars of the open cockpit)
  c.fillStyle = '#05080f'; c.strokeStyle = 'rgba(89,200,255,0.5)'; c.lineWidth = 2;
  c.beginPath(); c.moveTo(-4, 760); c.lineTo(48, 780); c.lineTo(190, Y + 20); c.lineTo(-4, Y + 50); c.closePath(); c.fill(); c.stroke();
  c.beginPath(); c.moveTo(1084, 760); c.lineTo(1032, 780); c.lineTo(890, Y + 20); c.lineTo(1084, Y + 50); c.closePath(); c.fill(); c.stroke();
  // ----- centre screen: SCALE VIEW -----
  const CX0 = 300, CX1 = 780, CY0 = 1428, CY1 = 1752;
  rr(CX0, CY0, CX1 - CX0, CY1 - CY0, 22, 'rgba(3,10,24,0.96)', EDGE, 3);
  text('DISTANCE FROM EARTH', 540, CY0 + 38, font(500, 22, MONO), DIM, { align: 'center', ls: 2 });
  text(tenth(km) + ' km', 540, CY0 + 112, font(800, 72), km > 100000 ? GOLD : '#ffffff', { align: 'center' });
  const vis = t > T_MON; if (vis) { const left = Math.max(0, 384400 - km); text('to the Moon: ' + fmt(left) + ' km', 540, CY0 + 152, font(700, 28), CY, { align: 'center' }); } else { text('calculated · imagined ship', 540, CY0 + 152, font(500, 22), DIM, { align: 'center' }); }
  // scale bar, 1-2-5
  const width = Math.max(0.2, 2 * km), tgt = width * 0.5, p10 = Math.pow(10, Math.floor(Math.log10(tgt))), nn = [1, 2, 5, 10].find(n => n * p10 >= tgt * 0.7) || 10, nice = nn * p10, bl = clamp(nice / width * 400, 40, 400);
  text('WHAT THE WINDOW SPANS  ≈ ' + (width < 10 ? width.toFixed(1) : fmt(width)) + ' km', 540, CY0 + 196, font(500, 21, MONO), DIM, { align: 'center' });
  c.strokeStyle = '#fff'; c.lineWidth = 5; c.beginPath(); c.moveTo(540 - bl / 2, CY0 + 222); c.lineTo(540 + bl / 2, CY0 + 222); c.moveTo(540 - bl / 2, CY0 + 212); c.lineTo(540 - bl / 2, CY0 + 232); c.moveTo(540 + bl / 2, CY0 + 212); c.lineTo(540 + bl / 2, CY0 + 232); c.stroke();
  text(fmt(nice) + ' km', 540, CY0 + 258, font(800, 26), '#fff', { align: 'center' });
  // log gauge
  const GX0 = CX0 + 28, GX1 = CX1 - 28, GY = CY1 - 38; c.strokeStyle = 'rgba(143,180,204,0.5)'; c.lineWidth = 4; c.beginPath(); c.moveTo(GX0, GY); c.lineTo(GX1, GY); c.stroke();
  [[100, 'KÁRMÁN'], [400, 'ISS'], [20200, 'GPS'], [35786, 'GEO'], [384400, 'MOON']].forEach(([m, n], i) => { const x = GX0 + (GX1 - GX0) * milePos(m), on = km >= m * 0.98; c.strokeStyle = on ? GOLD : DIM; c.lineWidth = 3; c.beginPath(); c.moveTo(x, GY - 8); c.lineTo(x, GY + 8); c.stroke(); if (i == 0 || i == 2 || i == 4) text(n, x, GY - 14 - (i == 2 ? 0 : 0), font(600, 17), on ? GOLD : DIM, { align: 'center' }); });
  const sxp = GX0 + (GX1 - GX0) * milePos(km); c.fillStyle = '#fff'; c.shadowColor = '#59c8ff'; c.shadowBlur = 14; c.beginPath(); c.arc(sxp, GY, 8, 0, 7); c.fill(); c.shadowBlur = 0;
  text('log scale: each tick ×10', 540, CY1 - 6, font(500, 16, MONO), DIM, { align: 'center' });
  // ----- left screen: orbit map -----
  const LX0 = 40, LX1 = 288, LY0 = 1448, LY1 = 1722, mx = (LX0 + LX1) / 2, my = (LY0 + LY1) / 2 + 12;
  rr(LX0, LY0, LX1 - LX0, LY1 - LY0, 20, 'rgba(3,10,24,0.96)', EDGE, 3); text('ORBIT MAP · LOG', mx, LY0 + 30, font(500, 18, MONO), DIM, { align: 'center', ls: 1 });
  const rad = m => 10 + 100 * (Math.log10(Math.max(m, 100)) - 2) / 3.6;
  c.fillStyle = '#2a6fd8'; c.beginPath(); c.arc(mx, my, 8, 0, 7); c.fill();
  [[400, 'ISS', '#9fe6ff'], [20200, 'GPS', GR], [35786, 'GEO', GOLD], [384400, 'MOON', '#e6e6f0']].forEach(([m, n, col]) => { const r = rad(m); c.strokeStyle = col; c.globalAlpha = a * 0.7; c.lineWidth = 1.6; c.beginPath(); c.arc(mx, my, r, 0, 7); c.stroke(); c.globalAlpha = a; text(n, mx + r * 0.71 + 3, my - r * 0.71 + 2, font(600, 14), col); });
  const rs = rad(km), ang = -0.9; c.fillStyle = '#fff'; c.shadowColor = '#59c8ff'; c.shadowBlur = 12; c.beginPath(); c.arc(mx + rs * Math.cos(ang), my + rs * Math.sin(ang), 6, 0, 7); c.fill(); c.shadowBlur = 0;
  text('schematic · not to scale', mx, LY1 - 12, font(500, 15, MONO), DIM, { align: 'center' });
  // ----- right screen: target Moon -----
  const RX0 = 792, RX1 = 1040; rr(RX0, LY0, RX1 - RX0, LY1 - LY0, 20, 'rgba(3,10,24,0.96)', EDGE, 3); text('TARGET: MOON', (RX0 + RX1) / 2, LY0 + 30, font(500, 18, MONO), DIM, { align: 'center', ls: 1 });
  text('384,400 km', (RX0 + RX1) / 2, LY0 + 76, font(800, 34), '#fff', { align: 'center' });
  [['JET 900 km/h', '≈ 17.8 days', W('s1', 21), OR], ['LIGHT', '1.28 s', T_LIGHT, CY], ['VOYAGER 1', '≈ 6 h', W('s5b', 16), GR], ['APOLLO', '≈ 3 days', W('s5b', 23), GOLD]].forEach(([k, v, t0, col], i) => { const q = rv(t, t0, 0.5); text(k, RX0 + 14, LY0 + 120 + i * 36, font(500, 16, MONO), DIM, { alpha: q }); text(v, RX1 - 14, LY0 + 122 + i * 36, font(800, 24), col, { align: 'right', alpha: q }); });
  text('calculated', (RX0 + RX1) / 2, LY1 - 12, font(500, 15, MONO), DIM, { align: 'center' });
  // status lights
  for (let i = 0; i < 6; i++) { c.fillStyle = (Math.sin(t * 3 + i * 1.7) > 0.2) ? GR : '#16301f'; c.beginPath(); c.arc(330 + i * 28, 1790, 6, 0, 7); c.fill(); }
  text('ZAPZAPPER ONE', 540, 1818, font(700, 22, MONO), DIM, { align: 'center', ls: 6 });
  c.restore();
}
function flash(t) { let k = 0; const f = Math.abs(t - CUT0); if (f < 0.35) k = 1 - f / 0.35; const l = t - T_LIFT; if (l > 0 && l < 0.5) k = Math.max(k, 0.35 * (1 - l / 0.5)); if (k > 0) { c.save(); c.globalAlpha = k; c.fillStyle = f < 0.35 ? '#000' : '#ffffff'; c.fillRect(0, 0, PX, PY); c.restore(); } }
function heart(x, y, s) { c.beginPath(); c.moveTo(x, y + s * 0.9); c.bezierCurveTo(x - s * 1.6, y - s * 0.2, x - s * 0.8, y - s * 1.3, x, y - s * 0.4); c.bezierCurveTo(x + s * 0.8, y - s * 1.3, x + s * 1.6, y - s * 0.2, x, y + s * 0.9); c.closePath(); }
function bell(x, y, s, rot) { c.save(); c.translate(x, y - s); c.rotate(rot); c.translate(0, s); c.beginPath(); c.moveTo(-s, s * 0.7); c.bezierCurveTo(-s, s * 0.7, -s * 0.8, 0, -s * 0.8, -s * 0.4); c.bezierCurveTo(-s * 0.8, -s * 1.1, s * 0.8, -s * 1.1, s * 0.8, -s * 0.4); c.bezierCurveTo(s * 0.8, 0, s, s * 0.7, s, s * 0.7); c.closePath(); c.fill(); c.beginPath(); c.arc(0, s * 0.95, s * 0.25, 0, Math.PI * 2); c.fill(); c.restore(); }
function ctaBtn(p, cx, cy, w, fill, label, icon) { popIn(p, cx, cy, () => { rr(cx - w / 2, cy - 54, w, 108, 54, fill); c.fillStyle = '#ffffff'; icon(cx - w / 2 + 62, cy); text(label, cx + 30, cy + 20, font(800, 56, SANS), '#ffffff', { align: 'center', ls: 3 }); }); }
function ctaCard(t) {
  const a = seg(t, VO.c1 - 0.3, VO.c1 + 0.3); if (a <= 0) return; c.save(); c.globalAlpha = a; c.fillStyle = '#02030a'; c.fillRect(0, 0, PX, PY); const u = t - VO.c1, R = 150 * (1 + 0.03 * Math.sin(u * 5));
  c.save(); c.shadowColor = '#59c8ff'; c.shadowBlur = 40; c.beginPath(); c.arc(540, 500, R, 0, Math.PI * 2); c.clip(); c.drawImage(LOGO, 540 - R, 500 - R, 2 * R, 2 * R); c.restore(); c.beginPath(); c.arc(540, 500, R + 8, 0, Math.PI * 2); c.lineWidth = 4; c.strokeStyle = CY; c.stroke();
  text('ZAPZAPPER', 540, 770, font(800, 86, SANS), TX, { align: 'center', ls: 5 });
  const tL = W('c1', 0) - 0.05, tS = W('c1', 1) - 0.05, tB = W('c1', 3) - 0.05, pulse = k => 1 + 0.035 * Math.sin((t - k) * 7);
  ctaBtn(seg(t, tL, tL + 0.35), 540, 930, 560, '#e0245e', 'LIKE', (x, y) => { const s = 24 * pulse(tL); heart(x, y, s); c.fill(); });
  ctaBtn(seg(t, tS, tS + 0.35), 540, 1070, 560, '#1f7aff', 'SHARE', (x, y) => { c.lineWidth = 9; c.strokeStyle = '#ffffff'; c.lineCap = 'round'; c.lineJoin = 'round'; const k = 6 * Math.sin((t - tS) * 8); c.beginPath(); c.moveTo(x - 22 + k, y); c.lineTo(x + 22 + k, y); c.moveTo(x + 4 + k, y - 18); c.lineTo(x + 24 + k, y); c.lineTo(x + 4 + k, y + 18); c.stroke(); });
  ctaBtn(seg(t, tB, tB + 0.35), 540, 1210, 700, '#e02020', 'SUBSCRIBE', (x, y) => bell(x, y, 22, Math.sin((t - tB) * 12) * 0.35 * Math.exp(-(t - tB) * 0.6)));
  text('FOR THE NEXT LEG', 540, 1380, font(600, 32, SANS), DIM, { align: 'center', ls: 4 });
  c.restore();
}
const glC = document.getElementById('gl');
function frameAt(T) {
  drawPaper(); c.clearRect(0, 0, PX, PY); const on3 = T < VO.c1 - 0.2; glC.style.opacity = on3 ? 1 : 0;
  if (on3) { setScene(T); camAt(T); renderer.render(scene, mainCam);
    c.save(); c.globalCompositeOperation = 'lighter'; c.filter = 'blur(18px)'; c.globalAlpha = 0.34; c.drawImage(glC, 0, 0); c.filter = 'blur(5px)'; c.globalAlpha = 0.16; c.drawImage(glC, 0, 0); c.restore();
    topBar(T); title(T); jetP(T); karP(T); escP(T); issP(T); satP(T); gpsP(T); moonP(T); tripP(T); moonSizeP(T); gapP(T); apolloP(T); cockpit(T); flash(T); }
  ctaCard(T); if (T < VO.c1 - 0.1) captions(T);
}
function buildEV() {
  const ev = [{ t: 0.3, type: 'hum', d: BE('s1'), pan: 0 }, { t: T_LIFT - 0.3, type: 'rumble', d: 7, pan: 0 }, { t: T_LIFT, type: 'whoosh', d: 1.2, pan: 0 }, { t: T_KAR, type: 'ringpass', pan: 0 }, { t: T_ESC, type: 'telemetry', d: 4, pan: 0 },
    { t: T_ISS - 0.8, type: 'train', d: 6, pan: -0.6, pan1: 0.6 }, { t: T_ISS, type: 'ringpass', pan: 0 }, { t: T_LEO, type: 'orbit', d: 9, pan: 0 }, { t: T_GPS, type: 'ringpass', pan: 0 }, { t: T_GEO, type: 'ringpass', pan: 0 },
    { t: VO.s5 - 0.8, type: 'whoosh', d: 4, pan: 0 }, { t: T_MON, type: 'boom', pan: 0 }, { t: T_LIGHT, type: 'tick', pan: 0 }, { t: T_VOY, type: 'telemetry', d: 6, pan: 0 }, { t: T_APO, type: 'ringpass', pan: 0 },
    { t: VO.s7 + 0.3, type: 'whoosh', d: 2.5, pan: 0 }, { t: W('s7', 9), type: 'telemetry', d: 4, pan: 0 }, { t: VO.s8 + 0.7, type: 'latch', pan: 0 }, { t: CUT0 - 0.2, type: 'whoosh', d: 1.2, pan: 0 }];
  for (const id of ['s2', 's3', 's4', 's5', 's6', 's7', 's8']) ev.push({ t: VO[id], type: 'tick', pan: 0.2 });
  return ev.filter(e => e.t >= FROM && e.t < TO).sort((a, b) => a.t - b.t).map(e => ({ ...e, t: +(e.t - FROM).toFixed(4) }));
}
window.DUR = +(TO - FROM).toFixed(4); window.TEXTS = () => []; window.render = (t) => frameAt(FROM + t);
await Promise.all([[800, 20, 'Plex Sans'], [600, 20, 'Plex Sans'], [700, 20, 'Plex Sans'], [500, 20, 'Plex Sans'], [500, 20, 'Plex Mono']].map(([w, s, f]) => document.fonts.load(`${w} ${s}px "${f}"`, 'ABC abc 0123 ≈ °C ₂ ✓ → ⅔ ·')));
await document.fonts.ready; window.EV = buildEV(); window.render(0); window.READY = true;
