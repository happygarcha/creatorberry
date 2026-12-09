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
  const size = 80, f = font(800, size), sp = tw(' ', f), ws = ch.words.map(w => ({ w, wd: tw(w[0], f) })), total = ws.reduce((a, b) => a + b.wd, 0) + sp * (ws.length - 1);
  const lines = total > 900 ? [ws.slice(0, Math.ceil(ws.length / 2)), ws.slice(Math.ceil(ws.length / 2))] : [ws], pop = back(clamp((t - ch.t0) / 0.18), 2);
  c.save(); c.translate(PX / 2, 1500); c.scale(0.92 + 0.08 * pop, 0.92 + 0.08 * pop); c.translate(-PX / 2, -1500);
  lines.forEach((ln, li) => { const lw = ln.reduce((a, b) => a + b.wd, 0) + sp * (ln.length - 1); let x = PX / 2 - lw / 2; const y = 1500 + li * 100;
    for (const { w, wd } of ln) { const cur = t >= w[1] && t < w[2] + 0.02; if (cur) rr(x - 8, y - size * 0.82, wd + 16, size * 1.06, 12, YE); text(w[0], x + wd / 2, y, f, cur ? '#0a0f1a' : '#ffffff', { align: 'center', stroke: cur ? null : 'rgba(2,4,12,0.92)', lw: 14 }); x += wd + sp; } });
  c.restore();
}
function topBar(t) { c.save(); c.beginPath(); c.arc(96, 112, 36, 0, Math.PI * 2); c.clip(); c.drawImage(LOGO, 60, 76, 72, 72); c.restore(); c.beginPath(); c.arc(96, 112, 38, 0, Math.PI * 2); c.lineWidth = 3; c.strokeStyle = '#59c8ff'; c.stroke(); text('ZAPZAPPER', 150, 124, font(700, 32, SANS), '#eaf6ff', { ls: 3 }); text('MARS · ONE-WAY TRIP', 1010, 122, font(500, 24, MONO), '#8fb4cc', { align: 'right', ls: 1 }); }


// ---------- layer table ----------
const PL = 'rgba(4,8,20,0.80)', EDGE = 'rgba(89,200,255,0.85)', TX = '#eaf6ff', DIM = '#8fb4cc', CY = '#59c8ff', OR = '#ffa05c', GR = '#7dffb0', RUST = '#ff8a5c';
const KMT = [[0, 100], [-150, 50], [-380, 0], [-480, 35], [-1400, 1590], [-2300, 2790], [-3400, 3390]];
function interp(tb, y) { if (y >= 0) return tb[0][1] + y * 0.05; for (let i = 0; i < tb.length - 1; i++) { const [y0, v0] = tb[i], [y1, v1] = tb[i + 1]; if (y <= y0 && y >= y1) return v0 + (v1 - v0) * (y0 - y) / (y0 - y1); } return tb[tb.length - 1][1]; }
const fmt = v => Math.round(v).toLocaleString('en-US');
const altKm = y => y > -380 ? interp(KMT, y) : 0, depKm = y => interp(KMT, y);
const LINFO = [
  { y0: 1e9, y1: 0, n: 'Space', rows: [], note: '' },
  { y0: 0, y1: -150, n: 'Upper air', rows: [['ALTITUDE', y => '≈ ' + fmt(altKm(y)) + ' km'], ['AIR', 'Almost nothing here']], note: 'Phobos orbits just above' },
  { y0: -150, y1: -355, n: 'Thin lower air', rows: [['ALTITUDE', y => '≈ ' + fmt(altKm(y)) + ' km'], ['AIR', '95% carbon dioxide']], note: 'Over 100 times thinner than ours' },
  { y0: -355, y1: -372, n: 'Surface', rows: [['TEMP', '≈ −59 °C average'], ['GRAVITY', '38% of Earth’s']], note: 'Pressure ≈ 0.6% of Earth’s' },
  { y0: -372, y1: -480, n: 'Crust', rows: [['DEPTH', y => '≈ ' + fmt(depKm(y)) + ' km'], ['STATE', 'Solid rock']], note: '≈ 25 to 40 km under InSight' },
  { y0: -480, y1: -1400, n: 'Mantle', rows: [['DEPTH', y => '≈ ' + fmt(depKm(y)) + ' km'], ['STATE', 'Rock · cold rigid lid on top']], note: 'Lid ≈ 500 km thick' },
  { y0: -1400, y1: -2300, n: 'Liquid core', rows: [['DEPTH', y => '≈ ' + fmt(depKm(y)) + ' km'], ['STATE', 'Liquid · radius ≈ 1,800 km']], note: 'Bigger than scientists expected' },
  { y0: -2300, y1: -3401, n: 'Inner core?', rows: [['DEPTH', y => '≈ ' + fmt(depKm(y)) + ' km'], ['STATE', 'Maybe solid · one study']], note: 'Estimate · a single 2025 result', est: true }];
const layerAt = y => LINFO.find(L => y <= L.y0 && y > L.y1) || LINFO[LINFO.length - 1];
const fadeCut = t => 1 - seg(t, CUT0 - 0.3, CUT0 + 0.2);
function hud(t) {
  const a = seg(t, VO.m2, VO.m2 + 0.5) * fadeCut(t); if (a <= 0) return; const y = figY(t), L = layerAt(y); c.save(); c.globalAlpha = a;
  rr(50, 180, 860, 250, 20, PL, EDGE, 3); text(L.n, 80, 252, font(800, 52), TX);
  L.rows.forEach(([k, v], i) => { const val = typeof v === 'function' ? v(y) : v; text(k, 80, 316 + i * 50, font(500, 24, MONO), DIM, { ls: 1 }); text(val, 300, 318 + i * 50, font(700, 34), L.est ? OR : i ? TX : CY); });
  if (L.note) text(L.note, 80, 412, font(600, 26), DIM); c.restore();
}
function gauge(t) {
  const a = seg(t, VO.m2, VO.m2 + 0.5) * fadeCut(t); if (a <= 0) return; c.save(); c.globalAlpha = a;
  const X = 990, Y0 = 800, Y1 = 1250, f = y => Y0 + (Y1 - Y0) * (0 - y) / 3400;
  BOUND.forEach((b, i) => { const y1 = i + 1 < BOUND.length ? BOUND[i + 1] : -3400, col = colorAt(b - 6).map(v => Math.round(v * 255)); c.fillStyle = `rgba(${col[0]},${col[1]},${col[2]},0.55)`; c.fillRect(X - 12, f(b), 24, f(y1) - f(b)); c.strokeStyle = 'rgba(255,255,255,0.35)'; c.lineWidth = 1.5; c.strokeRect(X - 12, f(b), 24, f(y1) - f(b)); });
  const y = clamp(figY(t), -3400, 0); c.fillStyle = '#ffffff'; c.shadowColor = '#59c8ff'; c.shadowBlur = 16; c.beginPath(); c.arc(X, f(y), 12, 0, Math.PI * 2); c.fill(); c.shadowBlur = 0;
  text('SCHEMATIC SCALE', X + 14, Y1 + 40, font(500, 22), DIM, { align: 'right' }); c.restore();
}
function shieldLabel(t) {
  const a = seg(t, VO.m7 + 0.4, VO.m7 + 1.2) * fadeCut(t); if (a <= 0) return; const p = proj3(V3(0, figY(t), -12)); c.save(); c.globalAlpha = a;
  c.strokeStyle = CY; c.lineWidth = 2; c.beginPath(); c.moveTo(p[0] + 70, p[1] - 70); c.lineTo(p[0] + 120, p[1] - 120); c.lineTo(p[0] + 330, p[1] - 120); c.stroke();
  text('IMAGINED SUIT', p[0] + 130, p[1] - 130, font(700, 30), CY, { stroke: 'rgba(2,4,12,0.9)', lw: 8 }); c.restore();
}
function title(t) {
  const a = seg(t, 0.5, 1.0) * (1 - seg(t, VO.m1 + 6, VO.m1 + 7)); if (a <= 0) return; c.save(); c.globalAlpha = a; rr(60, 190, 960, 240, 22, PL, EDGE, 3); text('Falling into', 100, 318, font(800, 84), TX); text('Mars', 100, 410, font(800, 110), RUST); c.restore();
}
const PY0 = 470;
function pbox(a, h, col, title_) { c.save(); c.globalAlpha = a; rr(50, PY0, 860, h, 20, PL, col, 3); text(title_, 80, PY0 + 48, font(500, 24, MONO), DIM, { ls: 2 }); }
const win = (t, a, b) => seg(t, a, a + 0.5) * (1 - seg(t, b - 0.4, b));
function hbar(x, y, w, h, col, label, val, vcol = TX) { c.fillStyle = col; c.beginPath(); c.roundRect(x, y, Math.max(6, w), h, 8); c.fill(); if (label) text(label, x + 12, y + h - 10, font(800, h * 0.58), '#08101c'); if (val) text(val, x + w + 14, y + h - 8, font(800, h * 0.7), vcol); }
function dayYear(t) {
  const a = win(t, VO.m1b + 0.3, BE('m1b') + 0.2); if (a <= 0) return; const k = eo(seg(t, VO.m1b + 0.6, VO.m1b + 3)), k2 = eo(seg(t, W('m1b', 15), W('m1b', 15) + 2.5)); pbox(a, 300, RUST, 'A DAY AND A YEAR ON MARS');
  text('DAY', 80, PY0 + 90, font(500, 22, MONO), DIM, { ls: 1 }); hbar(80, PY0 + 100, 500 * k, 36, '#ff8a5c', 'MARS', '24 h 40 min', TX); hbar(80, PY0 + 142, 500 * (24 / 24.66) * k, 30, '#59c8ff', 'EARTH', '24 h', TX);
  text('YEAR', 80, PY0 + 215, font(500, 22, MONO), DIM, { ls: 1 }); hbar(80, PY0 + 225, 560 * k2, 30, '#ff8a5c', 'MARS', k2 > 0.5 ? '687 days' : '', TX); hbar(80, PY0 + 262, 560 * (365 / 687) * k2, 26, '#59c8ff', 'EARTH', k2 > 0.5 ? '365 days' : '', TX); c.restore();
}
function airP(t) {
  const a = win(t, VO.m2 + 0.5, BE('m2')); if (a <= 0) return; const k = eo(seg(t, VO.m2 + 1, VO.m2 + 3.5)); pbox(a, 290, RUST, 'WHAT MARS AIR IS MADE OF');
  let x = 80; [['CO₂ 95.1%', 95.1, '#ff8a5c'], ['', 2.6, '#c9a27a'], ['', 1.9, '#8fb4cc'], ['', 0.4, '#ffffff']].forEach(([lb, v, col]) => { const w = 780 * v / 100 * k; c.fillStyle = col; c.fillRect(x, PY0 + 80, w, 56); if (lb && w > 120) text(lb, x + 14, PY0 + 118, font(800, 32), '#08101c'); x += w; });
  text('+ nitrogen 2.6%, argon 1.9%, oxygen 0.2%', 80, PY0 + 175, font(600, 27), DIM); text('Pressure ≈ 0.6% of Earth’s', 80, PY0 + 225, font(800, 38), TX); text('too thin for liquid water to last', 80, PY0 + 266, font(600, 27), CY); c.restore();
}
function phobosP(t) {
  const a = win(t, VO.m3 + 1.2, BE('m3')); if (a <= 0) return; const k = eo(seg(t, VO.m3 + 1.5, VO.m3 + 3)); pbox(a, 290, '#c9c2b8', 'PHOBOS · MOON OF MARS');
  text('6,000 km', 80, PY0 + 118, font(800, 66), TX); text('above the surface', 470, PY0 + 118, font(600, 30), DIM);
  text('7 h 39 min', 80, PY0 + 180, font(800, 52), TX); text('per lap of Mars', 470, PY0 + 180, font(600, 30), DIM);
  const kk = eo(seg(t, W('m3', 22), W('m3', 22) + 2.5)); text('2 cm / year closer', 80, PY0 + 238, font(800, 40), OR); if (kk > 0) text('→ torn apart in ≈ 50 million years', 80, PY0 + 276, font(700, 28), '#ffe0b0', { alpha: kk }); c.restore();
}
function tempP(t) {
  const a = win(t, T_SURF + 0.5, W('m4', 25) - 0.2); if (a <= 0) return; const k = eo(seg(t, T_SURF + 0.8, T_SURF + 3)); pbox(a, 290, RUST, 'MARS TEMPERATURE');
  const zx = 600; c.strokeStyle = 'rgba(255,255,255,0.6)'; c.lineWidth = 2; c.beginPath(); c.moveTo(zx, PY0 + 70); c.lineTo(zx, PY0 + 260); c.stroke(); text('0 °C', zx, PY0 + 280, font(500, 22, MONO), DIM, { align: 'center' });
  [['WARM DAY', 20, '#ffa05c', '+20 °C'], ['AVERAGE', -59, '#8fb4cc', '−59 °C'], ['COLDEST', -153, '#59c8ff', '−153 °C']].forEach(([n, v, col, lb], i) => { const y0 = PY0 + 70 + i * 66, w = v * 1.9 * k; text(n, 80, y0 + 46, font(500, 22, MONO), DIM, { ls: 1 }); c.fillStyle = col; c.fillRect(w >= 0 ? zx : zx + w, y0 + 22, Math.abs(w), 30); text(lb, 830, y0 + 48, font(800, 30), TX, { align: 'right' }); });
  c.restore();
}
function gravP(t) {
  const a = win(t, W('m4', 25) - 0.2, BE('m4')); if (a <= 0) return; const k = eo(seg(t, W('m4', 25), W('m4', 25) + 2.5)); pbox(a, 250, CY, 'WEIGHT OF A 100 kg PERSON');
  hbar(80, PY0 + 80, 700, 50, '#59c8ff', 'EARTH', '100 kg'); hbar(80, PY0 + 150, 700 * 0.38 * k, 50, '#ff8a5c', 'MARS', Math.round(38 * k) + ' kg'); text('gravity = 38% of Earth’s', 80, PY0 + 232, font(600, 28), DIM); c.restore();
}
function olyP(t) {
  const a = win(t, VO.m5 + 0.8, W('m5', 21) - 0.1); if (a <= 0) return; const k = eo(seg(t, VO.m5 + 1.2, VO.m5 + 4)); pbox(a, 270, RUST, 'TALLEST VOLCANO KNOWN');
  hbar(80, PY0 + 80, 700 * (8.85 / 21.3) * k, 54, '#59c8ff', 'EVEREST', '8.8 km'); hbar(80, PY0 + 150, 700 * k, 54, '#ff8a5c', 'OLYMPUS MONS', '≈ 21 km'); text('≈ 600 km wide · height above Mars’s reference level', 80, PY0 + 245, font(600, 24), DIM); c.restore();
}
function vallesP(t) {
  const a = win(t, W('m5', 21) - 0.1, BE('m5')); if (a <= 0) return; const k = eo(seg(t, W('m5', 21), W('m5', 21) + 3)); pbox(a, 270, RUST, 'VALLES MARINERIS · CANYON SYSTEM');
  text('≈ ' + fmt(3870 * k) + ' km long', 80, PY0 + 130, font(800, 66), TX); text('up to ≈ ' + (9.3 * k).toFixed(1) + ' km deep', 80, PY0 + 200, font(800, 50), OR); text('far deeper than the Grand Canyon', 80, PY0 + 245, font(600, 27), CY); c.restore();
}
function robotP(t) {
  const a = win(t, W('m6', 5) - 0.2, BE('m6')); if (a <= 0) return; pbox(a, 320, '#ffe0b0', 'ROBOTS ON MARS NOW');
  [['PERSEVERANCE', 'landed in Jezero Crater · 2021', W('m6', 7)], ['INGENUITY', 'first powered flight on another planet · 72 flights', W('m6', 13)], ['MOXIE', 'made oxygen from the CO₂ air', W('m6', 29)]].forEach(([n, v, tt0], i) => { const y0 = PY0 + 70 + i * 82; popIn(seg(t, tt0 - 0.2, tt0 + 0.3), 80, y0, () => { text(n, 80, y0 + 28, font(800, 34), '#ffe0b0'); text(v, 80, y0 + 62, font(600, 26), TX); }); }); c.restore();
}
function crustP(t) {
  const a = win(t, VO.m8 + 0.5, BE('m8')); if (a <= 0) return; const k = eo(seg(t, W('m8', 12), W('m8', 12) + 3)); pbox(a, 290, '#c9a27a', 'INSIGHT LANDER · MARSQUAKES');
  text('25–40 km', 80, PY0 + 110, font(800, 60), TX); text('crust thickness there', 440, PY0 + 110, font(600, 28), DIM);
  text(fmt(1300 * k) + '+', 80, PY0 + 185, font(800, 60), OR); text('marsquakes recorded', 440, PY0 + 185, font(600, 28), DIM);
  c.strokeStyle = '#7dffb0'; c.lineWidth = 3; c.beginPath(); for (let x = 0; x <= 780; x += 4) { const env = Math.exp(-Math.pow(((x - ((t * 200) % 900)) / 120), 2)); const yy = PY0 + 245 + env * 22 * Math.sin(x * 0.2 - t * 12); x ? c.lineTo(80 + x, yy) : c.moveTo(80 + x, yy); } c.stroke(); c.restore();
}
function mantleP(t) {
  const a = win(t, VO.m9 + 0.5, BE('m9')); if (a <= 0) return; const k = eo(seg(t, VO.m9 + 1, VO.m9 + 3.5)); pbox(a, 300, OR, 'MANTLE');
  text('Cold rigid lid ≈ 500 km thick', 80, PY0 + 105, font(800, 40), TX); hbar(80, PY0 + 125, 700 * 0.5 * k, 20, '#c9a27a', '', '');
  const kk = seg(t, W('m9', 9), W('m9', 9) + 0.6); text('Global magnetic field today', 80, PY0 + 200, font(700, 32), TX, { alpha: kk }); if (kk > 0) text('NONE', 700, PY0 + 200, font(800, 36), '#ff6a6a', { alpha: kk });
  const k3 = seg(t, W('m9', 20), W('m9', 20) + 0.8); text('Southern crust patches: strongly magnetised', 80, PY0 + 255, font(600, 27), CY, { alpha: k3 }); c.restore();
}
function coreP(t) {
  const a = win(t, VO.m10 + 0.5, T_IN - 0.2); if (a <= 0) return; const k = eo(seg(t, VO.m10 + 1, VO.m10 + 4)); pbox(a, 300, '#ffe0b0', 'MARS’S CORE · A SURPRISE');
  hbar(80, PY0 + 80, 760, 40, '#ffffff', '', ''); c.fillStyle = '#ffb347'; c.beginPath(); c.roundRect(80, PY0 + 80, Math.max(6, 760 * 0.53 * k), 40, 8); c.fill(); text('CORE ≈ 1,800 km radius', 92, PY0 + 110, font(800, 26), '#1a0a02'); text('Mars ≈ 3,390 km radius', 840, PY0 + 110, font(700, 22), '#08101c', { align: 'right' });
  text('LIQUID · more than half the radius of Mars', 80, PY0 + 180, font(800, 33), TX); text('Later studies: it may be a little smaller', 80, PY0 + 235, font(600, 28), CY); c.restore();
}
function innerP(t) {
  const a = win(t, T_IN - 0.2, BE('m10') + 1.0); if (a <= 0) return; pbox(a, 250, OR, 'SOLID INNER CORE?');
  text('radius ≈ 600 km?', 80, PY0 + 120, font(800, 60), OR); text('One 2025 study · a single result', 80, PY0 + 175, font(700, 32), TX); text('Treat as an estimate, not a fact', 80, PY0 + 222, font(600, 27), DIM); c.restore();
}
function seisP(t) {
  const a = win(t, VO.m11 + 0.5, VO.m12 - 0.1); if (a <= 0) return; pbox(a, 280, CY, 'INSIGHT SEISMOMETER · A GIANT ULTRASOUND');
  c.strokeStyle = '#7dffb0'; c.lineWidth = 4; c.beginPath(); for (let x = 0; x <= 780; x += 4) { const env = Math.exp(-Math.pow(((x - ((t * 220) % 900)) / 160), 2)); const yy = PY0 + 130 + env * 46 * Math.sin(x * 0.18 - t * 12); x ? c.lineTo(80 + x, yy) : c.moveTo(80 + x, yy); } c.stroke();
  text('Quake waves bend and bounce', 80, PY0 + 220, font(800, 38), TX); text('inside the planet', 80, PY0 + 262, font(600, 28), CY); c.restore();
}
function pullback(t) {
  const a = seg(t, CUT0 + 0.5, CUT0 + 1.2); if (a <= 0) return; c.save(); c.globalAlpha = a;
  const labs = [['Inner core?', 'maybe solid · one study', 0.05, CUT0 + 0.9], ['Liquid core', 'radius ≈ 1,800 km', 0.36, CUT0 + 1.8], ['Mantle', 'rock · cold rigid lid', 0.75, CUT0 + 2.7], ['Crust', '≈ 25–40 km (drawn thicker)', 0.985, CUT0 + 3.6]];
  labs.forEach(([n, v, f, tt0]) => { const p = proj3(V3(0, -9000 - CUTR * f, 1)); popIn(seg(t, tt0 - 0.2, tt0 + 0.3), p[0] + 40, p[1], () => { c.strokeStyle = '#ffffff'; c.lineWidth = 2; c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(p[0] + 60, p[1]); c.stroke(); text(n, p[0] + 70, p[1] + 4, font(700, 36), '#ffffff', { stroke: 'rgba(2,4,12,0.9)', lw: 9 }); text(v, p[0] + 70, p[1] + 40, font(600, 26), '#ffe9a0', { stroke: 'rgba(2,4,12,0.9)', lw: 7 }); }); });
  text('NOT TO SCALE · CRUST DRAWN THICKER · INNER CORE UNCERTAIN', 540, 1700, font(500, 24), DIM, { align: 'center' }); c.restore();
}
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
  text('FOR THE NEXT PLANET', 540, 1380, font(600, 32, SANS), DIM, { align: 'center', ls: 4 });
  c.restore();
}
function flash(t) { let k = 0; for (const ct of CROSS) { const d = t - ct; if (d > 0 && d < 0.5) k = Math.max(k, (1 - d / 0.5) * 0.25); } const di = t - T_SURF; if (di > 0 && di < 0.4) k = Math.max(k, 0.5 * (1 - di / 0.4)); const f = Math.abs(t - CUT0); if (f < 0.35) k = Math.max(k, 1 - f / 0.35); if (k > 0) { c.save(); c.globalAlpha = k; c.fillStyle = f < 0.35 ? '#000' : '#ffffff'; c.fillRect(0, 0, PX, PY); c.restore(); } }
const glC = document.getElementById('gl');
function frameAt(T) {
  drawPaper(); c.clearRect(0, 0, PX, PY); const on3 = T < VO.c1 - 0.2; glC.style.opacity = on3 ? 1 : 0;
  if (on3) { setScene(T); camAt(T); renderer.render(scene, mainCam);
    c.save(); c.globalCompositeOperation = 'lighter'; c.filter = 'blur(18px)'; c.globalAlpha = 0.40; c.drawImage(glC, 0, 0); c.filter = 'blur(5px)'; c.globalAlpha = 0.20; c.drawImage(glC, 0, 0); c.restore();
    topBar(T); title(T); dayYear(T); airP(T); phobosP(T); tempP(T); gravP(T); olyP(T); vallesP(T); robotP(T); crustP(T); mantleP(T); coreP(T); innerP(T); seisP(T); hud(T); gauge(T); shieldLabel(T); pullback(T); flash(T); }
  ctaCard(T); if (T < VO.c1 - 0.1) captions(T);
}
function buildEV() {
  const ev = [{ t: 0.3, type: 'whoosh', d: 0.6, pan: 0 }, { t: VO.m1b + 1, type: 'dive', d: VO.m2 - VO.m1b - 1, pan: 0 }, { t: VO.m2 + 0.5, type: 'wind', d: DU.m2 + 2, pan: 0 }, { t: VO.m3 - 0.5, type: 'train', d: DU.m3 + 0.5, pan: -0.6, pan1: 0.6 }, { t: T_SURF - 2.5, type: 'sizzle', d: 2.5, pan: 0 }, { t: T_SURF, type: 'touch', pan: 0 }, { t: T_SURF + 0.6, type: 'wind', d: 12, pan: 0.3 },
    { t: W('m4', 25), type: 'zone', pan: 0 }, { t: W('m6', 7), type: 'zone', pan: 0 }, { t: HELI_UP - 0.2, type: 'heli', d: HELI_DN - HELI_UP + 0.6, pan: 0.3 }, { t: W('m6', 29), type: 'zone', pan: 0 },
    { t: DIG - 0.2, type: 'crack', pan: 0 }, { t: DIG + 0.3, type: 'drill', d: 6, pan: 0 }, { t: VO.m7 + 0.7, type: 'latch', pan: 0 }, { t: VO.m7 + 1.1, type: 'seat', pan: 0, v: 0.8 },
    { t: VO.m8 + 2.5, type: 'quake', d: 9, pan: 0 }, { t: VO.m9, type: 'rumble', d: DU.m9, pan: 0 }, { t: VO.m9 + 1, type: 'magma', d: DU.m9 - 2, pan: 0 }, { t: VO.m9 + 6.5, type: 'hum', d: 5, pan: 0 }, { t: VO.m10 - 0.2, type: 'boom', pan: 0 }, { t: T_IN - 0.2, type: 'boom', pan: 0 }, { t: VO.m11 + 1.0, type: 'sonar', d: VO.m12 - VO.m11 - 1.5, pan: 0 }, { t: CUT0 - 0.2, type: 'whoosh', d: 1.2, pan: 0 }];
  for (const id of ['m2', 'm5', 'm8', 'm9', 'm10']) ev.push({ t: VO[id], type: 'tick', pan: 0.2 });
  return ev.filter(e => e.t >= FROM && e.t < TO).sort((a, b) => a.t - b.t).map(e => ({ ...e, t: +(e.t - FROM).toFixed(4) }));
}
window.DUR = +(TO - FROM).toFixed(4); window.TEXTS = () => []; window.render = (t) => frameAt(FROM + t);
await Promise.all([[800, 20, 'Plex Sans'], [600, 20, 'Plex Sans'], [700, 20, 'Plex Sans'], [500, 20, 'Plex Sans'], [500, 20, 'Plex Mono']].map(([w, s, f]) => document.fonts.load(`${w} ${s}px "${f}"`, 'ABC abc 0123 ≈ °C ₂ ✓')));
await document.fonts.ready; window.EV = buildEV(); window.render(0); window.READY = true;
