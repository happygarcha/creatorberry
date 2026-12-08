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
function topBar(t) { c.save(); c.beginPath(); c.arc(96, 112, 36, 0, Math.PI * 2); c.clip(); c.drawImage(LOGO, 60, 76, 72, 72); c.restore(); c.beginPath(); c.arc(96, 112, 38, 0, Math.PI * 2); c.lineWidth = 3; c.strokeStyle = '#59c8ff'; c.stroke(); text('ZAPZAPPER', 150, 124, font(700, 32, SANS), '#eaf6ff', { ls: 3 }); text('EARTH · ONE-WAY TRIP', 1010, 122, font(500, 24, MONO), '#8fb4cc', { align: 'right', ls: 1 }); }


// ---------- layer table ----------
const PL = 'rgba(4,8,20,0.80)', EDGE = 'rgba(89,200,255,0.85)', TX = '#eaf6ff', DIM = '#8fb4cc', CY = '#59c8ff', OR = '#ffa05c', GR = '#7dffb0';
const KMT = [[0, 100], [-120, 85], [-200, 50], [-300, 12], [-420, 0], [-520, 35], [-1100, 2890], [-1700, 5150], [-3400, 6371]];
function interp(tb, y) { if (y >= 0) return tb[0][1] + y * 0.05; for (let i = 0; i < tb.length - 1; i++) { const [y0, v0] = tb[i], [y1, v1] = tb[i + 1]; if (y <= y0 && y >= y1) return v0 + (v1 - v0) * (y0 - y) / (y0 - y1); } return tb[tb.length - 1][1]; }
const fmt = v => Math.round(v).toLocaleString('en-US');
const altKm = y => y > -420 ? interp(KMT, y) : 0, depKm = y => interp(KMT, y);
const trT = y => -55 + 70 * clamp((-300 - y) / 120);
const LINFO = [
  { y0: 1e9, y1: 0, n: 'Space', rows: [], note: '' },
  { y0: 0, y1: -120, n: 'Thermosphere', rows: [['ALTITUDE', y => '≈ ' + fmt(altKm(y)) + ' km'], ['AIR', 'Very hot, almost empty']], note: 'Auroras and the space station' },
  { y0: -120, y1: -200, n: 'Mesosphere', rows: [['ALTITUDE', y => '≈ ' + fmt(altKm(y)) + ' km'], ['TEMP', 'Down to ≈ −90 °C']], note: 'Space rocks burn up here' },
  { y0: -200, y1: -300, n: 'Stratosphere', rows: [['ALTITUDE', y => '≈ ' + fmt(altKm(y)) + ' km'], ['OZONE', 'Blocks harmful UV light']], note: 'The ozone layer' },
  { y0: -300, y1: -390, n: 'Troposphere', rows: [['ALTITUDE', y => '≈ ' + fmt(altKm(y)) + ' km'], ['TEMP', y => '≈ ' + Math.round(trT(y)) + ' °C']], note: 'Almost all our weather' },
  { y0: -390, y1: -408, n: 'Surface', rows: [['TEMP', '≈ 15 °C average'], ['PRESSURE', '≈ 1 atmosphere']], note: '71% of the surface is ocean' },
  { y0: -408, y1: -520, n: 'Crust', rows: [['DEPTH', y => '≈ ' + fmt(depKm(y)) + ' km'], ['STATE', 'Solid rock']], note: '5 km under oceans · 30 km on land' },
  { y0: -520, y1: -1100, n: 'Mantle', rows: [['DEPTH', y => '≈ ' + fmt(depKm(y)) + ' km'], ['STATE', 'Hot rock that slowly flows']], note: 'The thickest layer · ≈ 2,900 km' },
  { y0: -1100, y1: -1700, n: 'Outer core', rows: [['DEPTH', y => '≈ ' + fmt(depKm(y)) + ' km'], ['STATE', 'Liquid iron and nickel']], note: 'Its swirling makes the magnetic field' },
  { y0: -1700, y1: -3401, n: 'Inner core', rows: [['DEPTH', y => '≈ ' + fmt(depKm(y)) + ' km'], ['STATE', 'Solid iron and nickel']], note: '≈ 5,400 °C · over 3 million atm' }];
const layerAt = y => LINFO.find(L => y <= L.y0 && y > L.y1) || LINFO[LINFO.length - 1];
const fadeCut = t => 1 - seg(t, CUT0 - 0.3, CUT0 + 0.2);
function hud(t) {
  const a = seg(t, VO.e2, VO.e2 + 0.5) * fadeCut(t); if (a <= 0) return; const y = figY(t), L = layerAt(y); c.save(); c.globalAlpha = a;
  rr(50, 180, 860, 250, 20, PL, EDGE, 3); text(L.n, 80, 252, font(800, 52), TX);
  L.rows.forEach(([k, v], i) => { const val = typeof v === 'function' ? v(y) : v; text(k, 80, 316 + i * 50, font(500, 24, MONO), DIM, { ls: 1 }); text(val, 300, 318 + i * 50, font(700, 34), i ? TX : CY); });
  if (L.note) text(L.note, 80, 412, font(600, 26), DIM); c.restore();
}
function gauge(t) {
  const a = seg(t, VO.e2, VO.e2 + 0.5) * fadeCut(t); if (a <= 0) return; c.save(); c.globalAlpha = a;
  const X = 990, Y0 = 800, Y1 = 1250, f = y => Y0 + (Y1 - Y0) * (0 - y) / 3400;
  BOUND.forEach((b, i) => { const y1 = i + 1 < BOUND.length ? BOUND[i + 1] : -3400, col = colorAt(b - 6).map(v => Math.round(v * 255)); c.fillStyle = `rgba(${col[0]},${col[1]},${col[2]},0.55)`; c.fillRect(X - 12, f(b), 24, f(y1) - f(b)); c.strokeStyle = 'rgba(255,255,255,0.35)'; c.lineWidth = 1.5; c.strokeRect(X - 12, f(b), 24, f(y1) - f(b)); });
  const y = clamp(figY(t), -3400, 0); c.fillStyle = '#ffffff'; c.shadowColor = '#59c8ff'; c.shadowBlur = 16; c.beginPath(); c.arc(X, f(y), 12, 0, Math.PI * 2); c.fill(); c.shadowBlur = 0;
  text('SCHEMATIC SCALE', X + 14, Y1 + 40, font(500, 22), DIM, { align: 'right' }); c.restore();
}
function shieldLabel(t) {
  const a = seg(t, VO.e7 + 0.4, VO.e7 + 1.2) * fadeCut(t); if (a <= 0) return; const p = proj3(V3(0, figY(t), -12)); c.save(); c.globalAlpha = a;
  c.strokeStyle = CY; c.lineWidth = 2; c.beginPath(); c.moveTo(p[0] + 70, p[1] - 70); c.lineTo(p[0] + 120, p[1] - 120); c.lineTo(p[0] + 330, p[1] - 120); c.stroke();
  text('IMAGINED SUIT', p[0] + 130, p[1] - 130, font(700, 30), CY, { stroke: 'rgba(2,4,12,0.9)', lw: 8 }); c.restore();
}
function title(t) {
  const a = seg(t, 0.5, 1.0) * (1 - seg(t, VO.e1 + 6, VO.e1 + 7)); if (a <= 0) return; c.save(); c.globalAlpha = a; rr(60, 190, 960, 240, 22, PL, EDGE, 3); text('Falling into', 100, 318, font(800, 84), TX); text('Earth', 100, 410, font(800, 110), '#6fd4ff'); c.restore();
}
// info panels live below the HUD card (y 470..770) so nothing overlaps
const PY0 = 470;
function pbox(a, h, col, title_) { c.save(); c.globalAlpha = a; rr(50, PY0, 860, h, 20, PL, col, 3); text(title_, 80, PY0 + 48, font(500, 24, MONO), DIM, { ls: 2 }); }
const win = (t, a, b) => seg(t, a, a + 0.5) * (1 - seg(t, b - 0.4, b));
function karman(t) {
  const a = win(t, VO.e2 - 0.2, VO.e2 + 5.0); if (a <= 0) return; pbox(a, 230, CY, 'KARMAN LINE'); text('100 km', 80, PY0 + 150, font(800, 110), TX); text('where space officially begins', 80, PY0 + 205, font(600, 30), CY); c.restore();
}
function ocean(t) {
  const a = win(t, T_SURF + 0.8, VO.e5 - 0.2); if (a <= 0) return; const k = eo(seg(t, T_SURF + 1.0, T_SURF + 3.5)); pbox(a, 290, CY, 'EARTH’S SURFACE');
  const W0 = 780, ow = W0 * 0.71 * k; c.fillStyle = '#1f7aff'; c.beginPath(); c.roundRect(80, PY0 + 70, ow, 50, 10); c.fill(); c.fillStyle = '#3fbf6a'; c.beginPath(); c.roundRect(80 + ow + 4, PY0 + 70, W0 * 0.29 * k - 4, 50, 10); c.fill();
  text('OCEAN 71%', 90, PY0 + 108, font(800, 30), '#ffffff'); text('LAND 29%', 80 + W0 * 0.71 * k + 14, PY0 + 108, font(800, 26), '#06210f');
  text('Average ocean depth ≈ 3.6 km', 80, PY0 + 185, font(700, 34), TX); text('97% of all Earth’s water is in the ocean', 80, PY0 + 235, font(600, 30), CY); c.restore();
}
function crustBars(t) {
  const a = win(t, VO.e5 + 0.3, VO.e6 - 0.1); if (a <= 0) return; const k = eo(seg(t, VO.e5 + 0.8, VO.e5 + 3.5)); pbox(a, 290, '#c9a27a', 'CRUST THICKNESS');
  [['UNDER OCEANS', 5, '#59c8ff'], ['ON LAND', 30, '#7dffb0'], ['UNDER BIG MOUNTAINS', 70, '#ffa05c']].forEach(([n, v, col], i) => { const y0 = PY0 + 90 + i * 74; text(n, 80, y0, font(500, 22, MONO), DIM, { ls: 1 }); c.fillStyle = col; c.beginPath(); c.roundRect(80, y0 + 14, Math.max(6, 560 * v / 70 * k), 28, 8); c.fill(); text((v === 70 ? 'up to ' : '≈ ') + Math.round(v * k) + ' km', 96 + 560 * v / 70 * k, y0 + 38, font(800, 32), TX); }); c.restore();
}
function kola(t) {
  const a = win(t, VO.e6 + 0.2, VO.e7 - 0.2); if (a <= 0) return; const k = eo(seg(t, VO.e6 + 0.8, VO.e6 + 5)); pbox(a, 290, '#c9a27a', 'KOLA SUPERDEEP BOREHOLE · 1989');
  text((12.262 * k).toFixed(3) + ' km', 80, PY0 + 140, font(800, 84), TX); text('deepest hole ever drilled', 80, PY0 + 185, font(600, 30), CY);
  c.fillStyle = 'rgba(255,255,255,0.18)'; c.beginPath(); c.roundRect(80, PY0 + 215, 780, 22, 8); c.fill(); c.fillStyle = '#ffa05c'; c.fillRect(80, PY0 + 215, Math.max(4, 780 * 0.0019 * k), 22);
  text('only 0.19% of the way to the centre (6,371 km)', 80, PY0 + 268, font(600, 26), DIM); text('≈ 180 °C', 760, PY0 + 185, font(800, 40), OR, { align: 'right' }); c.restore();
}
function mantleP(t) {
  const a = win(t, VO.e8 + 2.5, VO.e9 - 0.3); if (a <= 0) return; const k = eo(seg(t, VO.e8 + 3, VO.e8 + 6)); pbox(a, 290, OR, 'MANTLE');
  text('≈ ' + fmt(2900 * k) + ' km thick', 80, PY0 + 120, font(800, 64), TX); text('Solid, but flows like thick syrup', 80, PY0 + 175, font(700, 32), OR);
  const x0 = 80 + ((t * 18) % 60); c.fillStyle = '#ffd36a'; for (let i = 0; i < 5; i++) { const x = 80 + (i * 150 + t * 6) % 760; c.beginPath(); c.arc(x, PY0 + 212, 8, 0, 7); c.fill(); }
  text('Continents drift a few cm a year', 80, PY0 + 258, font(600, 28), TX); c.restore();
}
function fieldP(t) {
  const a = win(t, VO.e9 + 0.8, VO.e10 - 0.3); if (a <= 0) return; pbox(a, 280, CY, 'EARTH’S MAGNETIC FIELD'); const sc = (t - VO.e9) * 90;
  for (let i = 0; i < 9; i++) { const x = 80 + ((i * 110 - sc) % 990 + 990) % 990, w = 100; if (x + w > 880) continue; const n = Math.floor((i * 110 - sc + 9900) / 110) % 2; c.fillStyle = n ? '#59c8ff' : '#ff6a6a'; c.fillRect(x, PY0 + 90, w, 46); }
  text('NORTH', 90, PY0 + 170, font(700, 26), '#59c8ff'); text('SOUTH', 230, PY0 + 170, font(700, 26), '#ff6a6a'); text('Flips about every 300,000 years', 80, PY0 + 225, font(700, 34), TX); text('Shield against the solar wind', 80, PY0 + 262, font(600, 26), DIM); c.restore();
}
function coreP(t) {
  const a = win(t, VO.e10 + 0.6, VO.e11 - 0.3); if (a <= 0) return; const k = eo(seg(t, VO.e10 + 1.0, VO.e10 + 4)); pbox(a, 290, '#ffe9a0', 'HOW HOT?');
  [['SUN’S SURFACE', 5500, '#ffb347'], ['EARTH’S INNER CORE', 5400, '#fff0c0']].forEach(([n, v, col], i) => { const y0 = PY0 + 90 + i * 80; text(n, 80, y0, font(500, 22, MONO), DIM, { ls: 1 }); c.fillStyle = col; c.beginPath(); c.roundRect(80, y0 + 10, 560 * v / 5500 * k, 36, 8); c.fill(); text('≈ ' + fmt(v * k) + ' °C', 96 + 560 * v / 5500 * k, y0 + 40, font(800, 32), TX); });
  text('Pressure: over 3 million atm · radius ≈ 1,221 km', 80, PY0 + 268, font(600, 26), CY); c.restore();
}
function seisP(t) {
  const a = win(t, VO.e11 + 0.5, VO.e12 - 0.1); if (a <= 0) return; pbox(a, 280, CY, 'EARTHQUAKE WAVES · A GIANT ULTRASOUND');
  c.strokeStyle = '#7dffb0'; c.lineWidth = 4; c.beginPath(); for (let x = 0; x <= 780; x += 4) { const env = Math.exp(-Math.pow(((x - ((t * 220) % 900)) / 160), 2)); const yy = PY0 + 120 + env * 46 * Math.sin(x * 0.18 - t * 12); x ? c.lineTo(80 + x, yy) : c.moveTo(80 + x, yy); } c.stroke();
  text('INGE LEHMANN · 1936', 80, PY0 + 200, font(800, 40), TX); text('Danish seismologist: discovers the solid inner core', 80, PY0 + 245, font(600, 27), CY); c.restore();
}
function pullback(t) {
  const a = seg(t, CUT0 + 0.5, CUT0 + 1.2); if (a <= 0) return; c.save(); c.globalAlpha = a;
  const labs = [['Inner core', 'solid · radius ≈ 1,221 km', 0.05, CUT0 + 0.9], ['Outer core', 'liquid · ≈ 2,300 km thick', 0.37, CUT0 + 1.8], ['Mantle', 'hot flowing rock · ≈ 2,900 km', 0.75, CUT0 + 2.7], ['Crust', '5 to 70 km (drawn thicker)', 0.985, CUT0 + 3.6]];
  labs.forEach(([n, v, f, tt0]) => { const p = proj3(V3(0, -9000 - CUTR * f, 1)); popIn(seg(t, tt0 - 0.2, tt0 + 0.3), p[0] + 40, p[1], () => { c.strokeStyle = '#ffffff'; c.lineWidth = 2; c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(p[0] + 60, p[1]); c.stroke(); text(n, p[0] + 70, p[1] + 4, font(700, 36), '#ffffff', { stroke: 'rgba(2,4,12,0.9)', lw: 9 }); text(v, p[0] + 70, p[1] + 40, font(600, 26), '#ffe9a0', { stroke: 'rgba(2,4,12,0.9)', lw: 7 }); }); });
  text('LAYER SIZES NOT TO SCALE · CRUST DRAWN THICKER', 540, 1700, font(500, 24), DIM, { align: 'center' }); c.restore();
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
    topBar(T); title(T); karman(T); ocean(T); crustBars(T); kola(T); mantleP(T); fieldP(T); coreP(T); seisP(T); hud(T); gauge(T); shieldLabel(T); pullback(T); flash(T); }
  ctaCard(T); if (T < VO.c1 - 0.1) captions(T);
}
function buildEV() {
  const ev = [{ t: 0.3, type: 'whoosh', d: 0.6, pan: 0 }, { t: VO.e1 + 6, type: 'dive', d: VO.e2 - VO.e1 - 6, pan: 0 }, { t: VO.e2 + 0.1, type: 'zone', pan: 0 }, { t: VO.e2 + 3, type: 'aurora', d: T_ME - VO.e2 - 3, pan: 0 }, { t: T_TH + 0.6, type: 'iss', pan: 0.3 }, { t: T_ME - 0.5, type: 'meteor', d: BE('e2') - T_ME + 0.5, pan: 0 }, { t: VO.e3 + 2.0, type: 'zone', pan: 0 },
    { t: T_TR - 0.5, type: 'wind', d: BE('e3') - T_TR + 5, pan: 0 }, { t: T_SURF - 2.5, type: 'sizzle', d: 2.5, pan: 0 }, { t: T_SURF, type: 'touch', pan: 0 }, { t: T_SURF + 0.6, type: 'ocean', d: VO.e5 - T_SURF - 0.4, pan: 0 },
    { t: VO.e5 - 0.2, type: 'crack', pan: 0 }, { t: VO.e6 + 0.2, type: 'drill', d: DU.e6 - 2, pan: 0 }, { t: VO.e7 + 0.7, type: 'latch', pan: 0 }, { t: VO.e7 + 1.1, type: 'seat', pan: 0, v: 0.8 },
    { t: VO.e8, type: 'rumble', d: DU.e8, pan: 0 }, { t: VO.e8 + 1, type: 'magma', d: DU.e8 - 2, pan: 0 }, { t: VO.e9 + 0.8, type: 'hum', d: DU.e9 - 1.5, pan: 0 }, { t: VO.e10 - 0.2, type: 'boom', pan: 0 }, { t: VO.e11 + 1.0, type: 'sonar', d: VO.e12 - VO.e11 - 1.5, pan: 0 }, { t: CUT0 - 0.2, type: 'whoosh', d: 1.2, pan: 0 }];
  for (const id of ['e2', 'e5', 'e8', 'e9', 'e10']) ev.push({ t: VO[id], type: 'tick', pan: 0.2 });
  return ev.filter(e => e.t >= FROM && e.t < TO).sort((a, b) => a.t - b.t).map(e => ({ ...e, t: +(e.t - FROM).toFixed(4) }));
}
window.DUR = +(TO - FROM).toFixed(4); window.TEXTS = () => []; window.render = (t) => frameAt(FROM + t);
await Promise.all([[800, 20, 'Plex Sans'], [600, 20, 'Plex Sans'], [700, 20, 'Plex Sans'], [500, 20, 'Plex Sans'], [500, 20, 'Plex Mono']].map(([w, s, f]) => document.fonts.load(`${w} ${s}px "${f}"`, 'ABC abc 0123 ≈ °C ₂ ✓')));
await document.fonts.ready; window.EV = buildEV(); window.render(0); window.READY = true;
