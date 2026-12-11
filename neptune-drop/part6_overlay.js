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
function topBar(t) { c.save(); c.beginPath(); c.arc(96, 112, 36, 0, Math.PI * 2); c.clip(); c.drawImage(LOGO, 60, 76, 72, 72); c.restore(); c.beginPath(); c.arc(96, 112, 38, 0, Math.PI * 2); c.lineWidth = 3; c.strokeStyle = '#59c8ff'; c.stroke(); text('ZAPZAPPER', 150, 124, font(700, 32, SANS), '#eaf6ff', { ls: 3 }); text('NEPTUNE · ONE-WAY TRIP', 1010, 122, font(500, 24, MONO), '#8fb4cc', { align: 'right', ls: 1 }); }


// ---------- layer table ----------
const PL = 'rgba(4,8,20,0.80)', EDGE = 'rgba(89,200,255,0.85)', TX = '#eaf6ff', DIM = '#8fb4cc', CY = '#59c8ff', OR = '#ffa05c', GR = '#7dffb0', GOLD = '#7fb2ff';
const KMT = [[0, 0], [-250, 300], [-3400, 24764]];
function interp(tb, y) { if (y >= 0) return 0; for (let i = 0; i < tb.length - 1; i++) { const [y0, v0] = tb[i], [y1, v1] = tb[i + 1]; if (y <= y0 && y >= y1) return v0 + (v1 - v0) * (y0 - y) / (y0 - y1); } return tb[tb.length - 1][1]; }
const fmt = v => Math.round(v).toLocaleString('en-US');
const depKm = y => interp(KMT, y);
const LINFO = [
  { y0: 1e9, y1: 0, n: 'Space', rows: [], note: '' },
  { y0: 0, y1: -250, n: 'Upper air', rows: [['AIR', '80% H₂ · 19% He · 1.5% CH₄'], ['WINDS', 'over 2,000 km/h']], note: '−201 °C at the 1-bar level' },
  { y0: -250, y1: -650, n: 'Methane haze', rows: [['DEPTH', y => '≈ ' + fmt(depKm(y)) + ' km'], ['STATE', 'Cold gas, methane clouds']], note: 'Methane makes it deep blue' },
  { y0: -650, y1: -1100, n: 'Hot icy fluid', rows: [['DEPTH', y => '≈ ' + fmt(depKm(y)) + ' km'], ['STATE', 'Water, methane, ammonia']], note: 'Over 80% of the mass · densest giant planet' },
  { y0: -1100, y1: -2400, n: 'Deep icy fluid', rows: [['DEPTH', y => '≈ ' + fmt(depKm(y)) + ' km'], ['STATE', 'Hot, dense fluid']], note: 'Diamond rain: a hypothesis', est: true },
  { y0: -2400, y1: -3401, n: 'Rocky core', rows: [['DEPTH', y => '≈ ' + fmt(depKm(y)) + ' km'], ['STATE', 'Small rocky core']], note: '≈ Earth’s mass · size and heat are models', est: true }];
const layerAt = y => LINFO.find(L => y <= L.y0 && y > L.y1) || LINFO[LINFO.length - 1];
const fadeCut = t => 1 - seg(t, CUT0 - 0.3, CUT0 + 0.2);
function hud(t) {
  const a = seg(t, VO.s5, VO.s5 + 0.5) * fadeCut(t); if (a <= 0) return; const y = figY(t), L = layerAt(y); c.save(); c.globalAlpha = a;
  rr(50, 180, 860, 250, 20, PL, EDGE, 3); text(L.n, 80, 252, font(800, 52), TX);
  L.rows.forEach(([k, v], i) => { const val = typeof v === 'function' ? v(y) : v; text(k, 80, 316 + i * 50, font(500, 24, MONO), DIM, { ls: 1 }); text(val, 300, 318 + i * 50, font(700, 32), L.est ? OR : i ? TX : CY); });
  if (L.note) text(L.note, 80, 412, font(600, 26), DIM); c.restore();
}
function gauge(t) {
  const a = seg(t, VO.s5, VO.s5 + 0.5) * fadeCut(t); if (a <= 0) return; c.save(); c.globalAlpha = a;
  const X = 990, Y0 = 800, Y1 = 1250, f = y => Y0 + (Y1 - Y0) * (0 - y) / 3400;
  BOUND.forEach((b, i) => { const y1 = i + 1 < BOUND.length ? BOUND[i + 1] : -3400, col = colorAt(b - 6).map(v => Math.round(v * 255)); c.fillStyle = `rgba(${col[0]},${col[1]},${col[2]},0.55)`; c.fillRect(X - 12, f(b), 24, f(y1) - f(b)); c.strokeStyle = 'rgba(255,255,255,0.35)'; c.lineWidth = 1.5; c.strokeRect(X - 12, f(b), 24, f(y1) - f(b)); });
  const y = clamp(figY(t), -3400, 0); c.fillStyle = '#ffffff'; c.shadowColor = '#59c8ff'; c.shadowBlur = 16; c.beginPath(); c.arc(X, f(y), 12, 0, Math.PI * 2); c.fill(); c.shadowBlur = 0;
  text('SCHEMATIC SCALE', X + 14, Y1 + 40, font(500, 22), DIM, { align: 'right' }); c.restore();
}
function shieldLabel(t) {
  const a = seg(t, VO.s8 + 0.4, VO.s8 + 1.2) * fadeCut(t); if (a <= 0) return; const p = proj3(V3(0, figY(t), -12)); c.save(); c.globalAlpha = a;
  c.strokeStyle = CY; c.lineWidth = 2; c.beginPath(); c.moveTo(p[0] + 70, p[1] - 70); c.lineTo(p[0] + 120, p[1] - 120); c.lineTo(p[0] + 330, p[1] - 120); c.stroke();
  text('IMAGINED SUIT', p[0] + 130, p[1] - 130, font(700, 30), CY, { stroke: 'rgba(2,4,12,0.9)', lw: 8 }); c.restore();
}
function title(t) {
  const a = seg(t, 0.5, 1.0) * (1 - seg(t, VO.s1 + 6, VO.s1 + 7)); if (a <= 0) return; c.save(); c.globalAlpha = a; rr(60, 190, 960, 240, 22, PL, EDGE, 3); text('Falling into', 100, 318, font(800, 84), TX); text('Neptune', 100, 410, font(800, 110), GOLD); c.restore();
}
const PY0 = 470;
function pbox(a, h, col, title_) { c.save(); c.globalAlpha = a; rr(50, PY0, 860, h, 20, PL, col, 3); text(title_, 80, PY0 + 48, font(500, 24, MONO), DIM, { ls: 2 }); }
const win = (t, a, b) => seg(t, a, a + 0.5) * (1 - seg(t, b - 0.4, b));
function hbar(x, y, w, h, col, label, val, vcol = TX) { c.fillStyle = col; c.beginPath(); c.roundRect(x, y, Math.max(6, w), h, 8); c.fill(); if (label) text(label, x + 12, y + h - 10, font(800, h * 0.58), '#08101c'); if (val) text(val, x + w + 14, y + h - 8, font(800, h * 0.7), vcol); }
function sizeP(t) {
  const a = win(t, VO.s1 + 6.6, BE('s1') + 0.3); if (a <= 0) return; const k = eo(seg(t, VO.s1 + 6.9, VO.s1 + 9)); pbox(a, 300, GOLD, 'NEPTUNE VS EARTH · WIDTH');
  hbar(80, PY0 + 80, 700 * 0.257 * k, 46, '#59c8ff', 'EARTH', '12,742 km'); hbar(80, PY0 + 140, 700 * k, 46, '#7fb2ff', 'NEPTUNE', fmt(49528 * k) + ' km');
  text('About 4× wider · 30× farther from the Sun', 80, PY0 + 232, font(800, 32), TX); text('arrival 23.5 km/s · density 1.64 g/cm³', 80, PY0 + 276, font(600, 26), CY); c.restore();
}
function ringsP(t) {
  const a = win(t, VO.s2 + 0.6, BE('s2') + 0.3); if (a <= 0) return; pbox(a, 300, '#9fb6c8', 'NEPTUNE’S RINGS');
  const n = Math.min(5, Math.floor(seg(t, T_RING, T_RING + 1.5) * 5.99)), m = Math.min(4, Math.floor(seg(t, W('s2', 9), W('s2', 9) + 1.2) * 4.99));
  text(String(n), 80, PY0 + 140, font(800, 90), TX); text('main rings', 170, PY0 + 140, font(700, 36), DIM); text('+ ' + m, 470, PY0 + 140, font(800, 90), '#bfe0ff'); text('bright arcs', 600, PY0 + 140, font(700, 36), DIM);
  const k = seg(t, W('s2', 12), W('s2', 12) + 0.7); text('Webb, 2022: clearest view in 30+ years', 80, PY0 + 215, font(800, 32), GOLD, { alpha: k }); text('Galle · Leverrier · Lassell · Arago · Adams', 80, PY0 + 262, font(600, 24), DIM, { alpha: k }); c.restore();
}
function moonP(t) {
  const a = win(t, VO.s2b + 0.4, BE('s2b') + 0.2); if (a <= 0) return; pbox(a, 320, '#e8b8b8', 'MOONS OF NEPTUNE');
  text('16', 80, PY0 + 135, font(800, 100), TX); text('known moons · named for sea gods', 210, PY0 + 135, font(700, 30), DIM);
  const k1 = seg(t, T_TRI, T_TRI + 0.7); text('TRITON · orbits backwards', 80, PY0 + 195, font(800, 32), '#ffb8b8', { alpha: k1 }); const k2 = seg(t, W('s2b', 17), W('s2b', 17) + 0.7); text('−235 °C · a captured Kuiper Belt object?', 80, PY0 + 238, font(700, 26), '#bfe8ff', { alpha: k2 }); const k3 = seg(t, T_GEY, T_GEY + 0.7); text('geysers more than 8 km high', 80, PY0 + 285, font(700, 28), GOLD, { alpha: k3 }); c.restore();
}
function tiltP(t) {
  const a = win(t, VO.s3 + 0.4, BE('s3') + 0.2); if (a <= 0) return; pbox(a, 300, GOLD, '1846 · FOUND BY MATHS');
  const k1 = seg(t, W('s3', 10), W('s3', 10) + 0.7), k2 = seg(t, W('s3', 19), W('s3', 19) + 0.7);
  text('Le Verrier', 80, PY0 + 115, font(800, 46), TX, { alpha: k1 }); text('predicted where it must be', 80, PY0 + 160, font(600, 28), DIM, { alpha: k1 });
  c.save(); c.globalAlpha *= k2; c.strokeStyle = '#7fb2ff'; c.lineWidth = 5; c.beginPath(); c.moveTo(80, PY0 + 195); c.lineTo(520 * k2, PY0 + 195); c.stroke(); c.restore();
  text('Galle', 80, PY0 + 245, font(800, 46), GOLD, { alpha: k2 }); text('found it on his first night', 260, PY0 + 245, font(700, 30), CY, { alpha: k2 }); c.restore();
}
function herP(t) {
  const a = win(t, VO.s3b + 0.4, BE('s3b') + 0.2); if (a <= 0) return; pbox(a, 300, '#9cc7ff', 'STORMS COME AND GO');
  const k = eo(seg(t, W('s3b', 8), W('s3b', 8) + 2)); c.save(); c.translate(150, PY0 + 190); c.fillStyle = '#2a4fd0'; c.beginPath(); c.arc(0, 0, 38, 0, 7); c.fill(); c.fillStyle = '#071a66'; c.beginPath(); c.ellipse(8, 6, 60 * k, 30 * k, 0, 0, 7); c.fill(); c.restore();
  text('Great Dark Spot (1989)', 260, PY0 + 150, font(800, 34), TX); const k1 = seg(t, W('s3b', 11), W('s3b', 11) + 0.6); text('big enough to hold Earth · now gone', 260, PY0 + 192, font(700, 26), CY, { alpha: k1 });
  const k2 = seg(t, W('s3b', 22), W('s3b', 22) + 0.7); text('Clouds follow the Sun’s cycle', 260, PY0 + 245, font(800, 30), GOLD, { alpha: k2 }); text('Hubble: 29 years of data', 260, PY0 + 280, font(600, 24), DIM, { alpha: k2 }); c.restore();
}
function dayP(t) {
  const a = win(t, VO.s4 + 0.3, BE('s4') + 0.2); if (a <= 0) return; const k = eo(seg(t, VO.s4 + 0.6, VO.s4 + 2.5)), k2 = eo(seg(t, W('s4', 9), W('s4', 9) + 2.2)); pbox(a, 320, GOLD, 'A DAY AND A YEAR ON NEPTUNE');
  text('DAY', 80, PY0 + 90, font(500, 22, MONO), DIM, { ls: 1 }); hbar(80, PY0 + 100, 560 * (16.11 / 24) * k, 36, '#7fb2ff', 'NEPTUNE', '16 h'); hbar(80, PY0 + 142, 560 * k, 30, '#59c8ff', 'EARTH', '24 h');
  text('YEAR', 80, PY0 + 215, font(500, 22, MONO), DIM, { ls: 1 }); hbar(80, PY0 + 225, 560 * k2, 30, '#7fb2ff', 'NEPTUNE', k2 > 0.5 ? '≈ 165 Earth years' : ''); hbar(80, PY0 + 262, 560 / 165 * k2, 26, '#59c8ff', 'EARTH', k2 > 0.5 ? '1 year' : '');
  const k3 = seg(t, W('s4', 22), W('s4', 22) + 0.7); text('first full orbit since discovery: 2011', 80, PY0 + 312, font(700, 26), '#bfe8ff', { alpha: k3 }); c.restore();
}
function airP(t) {
  const a = win(t, VO.s5 + 0.5, BE('s5')); if (a <= 0) return; const k = eo(seg(t, VO.s5 + 1, VO.s5 + 3.5)); pbox(a, 290, GOLD, 'NEPTUNE’S AIR');
  let x = 80; [['H₂ 80%', 80, '#7fb2ff'], ['He 19%', 19, '#59c8ff'], ['', 1.5, '#7dffb0']].forEach(([lb, v, col]) => { const w = 780 * v / 100 * k; c.fillStyle = col; c.fillRect(x, PY0 + 80, w, 56); if (lb && w > 120) text(lb, x + 12, PY0 + 118, font(800, 28), '#08101c'); x += w; });
  text('+ methane 1.5% · absorbs red light → deep blue', 80, PY0 + 175, font(600, 26), DIM); const v = 2000 * eo(seg(t, W('s5', 24), W('s5', 24) + 2.2)); text('winds > ' + fmt(v) + ' km/h', 80, PY0 + 245, font(800, 56), TX); c.restore();
}
function coldP(t) {
  const a = win(t, VO.s6 + 0.5, BE('s6')); if (a <= 0) return; pbox(a, 300, '#9cc7ff', 'COLD & A TILTED MAGNETIC FIELD');
  text('−201 °C at the 1-bar level', 80, PY0 + 105, font(800, 42), TX);
  const k2 = seg(t, T_AUR, T_AUR + 0.7); c.save(); c.globalAlpha *= k2; c.translate(170, PY0 + 215); c.fillStyle = '#7fb2ff'; c.beginPath(); c.arc(0, 0, 36, 0, 7); c.fill(); c.strokeStyle = '#ffffff'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, -62); c.lineTo(0, 62); c.stroke(); c.strokeStyle = '#ff9fe0'; c.lineWidth = 4; c.save(); c.translate(18, 0); c.rotate(47 * Math.PI / 180); c.beginPath(); c.moveTo(0, -66); c.lineTo(0, 66); c.stroke(); c.restore(); c.restore();
  text('field tilted 47°, offset ≈ ½ radius', 300, PY0 + 205, font(700, 28), '#ff9fe0', { alpha: k2 }); const k3 = seg(t, W('s6', 30), W('s6', 30) + 0.7); text('Webb: auroras at mid-latitudes', 300, PY0 + 250, font(700, 28), GR, { alpha: k3 }); text('far from the poles', 300, PY0 + 284, font(600, 24), DIM, { alpha: k3 }); c.restore();
}
function stateP(t) {
  const a = win(t, VO.s7 + 0.4, BE('s7')); if (a <= 0) return; pbox(a, 300, '#8fc4ff', 'HOT ICY FLUID');
  const rows = [['WATER', '#4aa8ff', VO.s7 + 4], ['METHANE', '#7dffb0', VO.s7 + 5], ['AMMONIA', '#d6a2ff', VO.s7 + 6]]; rows.forEach(([n, col, t0], i) => { const kk = seg(t, t0, t0 + 0.6); c.fillStyle = col; c.beginPath(); c.roundRect(80, PY0 + 75 + i * 46, Math.max(4, 560 * kk), 36, 8); c.fill(); text(n, 92, PY0 + 103 + i * 46, font(800, 26), '#08101c', { alpha: kk }); });
  const k = seg(t, W('s7', 15), W('s7', 15) + 0.8); text('over 80% of the planet’s mass', 80, PY0 + 245, font(800, 34), GOLD, { alpha: k }); const k2 = seg(t, W('s7', 23), W('s7', 23) + 0.8); text('densest of the giant planets', 80, PY0 + 285, font(700, 28), CY, { alpha: k2 }); c.restore();
}
function voyP(t) {
  const a = win(t, T_VOY - 0.2, BE('s9')); if (a <= 0) return; pbox(a, 380, '#e8d9b8', 'VOYAGER 2 · FLYBY 25 AUG 1989');
  const k = eo(seg(t, T_VOY, T_VOY + 7)); c.save(); c.translate(240, PY0 + 230); c.fillStyle = '#4a7bff'; c.beginPath(); c.arc(0, 0, 60, 0, 7); c.fill(); const px = -300 + 600 * k, py = -85 - 18 * Math.sin(k * 3.14); c.strokeStyle = 'rgba(255,255,255,0.35)'; c.setLineDash([8, 8]); c.beginPath(); c.moveTo(-300, -85); c.quadraticCurveTo(0, -120, 300, -85); c.stroke(); c.setLineDash([]); c.fillStyle = '#ffffff'; c.fillRect(px - 8, py - 5, 16, 10); c.fillRect(px - 20, py - 1, 12, 2); c.fillRect(px + 8, py - 1, 12, 2); c.restore();
  text('≈ 4,800 km above the cloud tops · the only visit ever', 80, PY0 + 335, font(700, 26), TX); const k3 = seg(t, W('s9', 27), W('s9', 27) + 0.8); text('found 6 new moons + 4 new rings', 80, PY0 + 368, font(700, 26), '#ffd6a0', { alpha: k3 }); c.restore();
}
function coreP(t) {
  const a = win(t, VO.s10 + 0.4, BE('s10')); if (a <= 0) return; pbox(a, 300, '#ffc2f0', 'DEEP INSIDE · IDEAS & ESTIMATES');
  const k1 = seg(t, T_DIA, T_DIA + 0.6); text('💎 Diamond rain: a hypothesis', 80, PY0 + 100, font(800, 34), '#bfefff', { alpha: k1 }); text('methane splits under pressure · lab-made diamonds', 80, PY0 + 136, font(600, 24), DIM, { alpha: k1 });
  const k3 = seg(t, T_CORE - 0.3, T_CORE + 0.6); text('Small rocky core', 80, PY0 + 200, font(800, 38), OR, { alpha: k3 }); const k4 = seg(t, W('s10', 22), W('s10', 22) + 0.6); text('about the mass of Earth', 80, PY0 + 245, font(700, 30), '#ffd2a8', { alpha: k4 }); const k5 = seg(t, W('s10', 27), W('s10', 27) + 0.6); text('thousands of degrees · a model', 80, PY0 + 283, font(700, 26), '#ffd2a8', { alpha: k5 }); c.restore();
}
function missP(t) {
  const a = win(t, VO.s11 + 0.4, VO.s12 - 0.1); if (a <= 0) return; pbox(a, 300, CY, 'NEPTUNE’S INNER HEAT');
  const k = eo(seg(t, W('s11', 4), W('s11', 4) + 2)); hbar(80, PY0 + 85, 280 * k, 40, '#59c8ff', 'FROM SUN', '1×'); hbar(80, PY0 + 140, 600 * k, 40, '#ff9f6a', 'GIVEN OFF', k > 0.9 ? '> 2×' : '');
  const k2 = seg(t, W('s11', 25), W('s11', 25) + 0.7); text('Only visitor: Voyager 2', 80, PY0 + 235, font(800, 36), TX, { alpha: k2 }); text('most of what we know is decades old', 80, PY0 + 275, font(700, 28), GOLD, { alpha: k2 }); c.restore();
}
function pullback(t) {
  const a = seg(t, CUT0 + 0.5, CUT0 + 1.2); if (a <= 0) return; c.save(); c.globalAlpha = a;
  const labs = [['Rocky core', 'small · ≈ Earth’s mass · model', 0.0, CUT0 + 0.9], ['Deep icy fluid', 'diamond rain: a hypothesis', 0.6, CUT0 + 1.8], ['Hot icy fluid', 'water, methane, ammonia', 0.84, CUT0 + 2.7], ['Hydrogen–helium air', '', 0.97, CUT0 + 3.6]];
  const OFF = [0, -45, -5, 20]; labs.forEach(([n, v, f, tt0], li) => { const p = proj3(V3(0, -9000 - CUTR * f, 1)); p[1] += OFF[li]; popIn(seg(t, tt0 - 0.2, tt0 + 0.3), p[0] + 40, p[1], () => { c.strokeStyle = '#ffffff'; c.lineWidth = 2; c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(p[0] + 60, p[1]); c.stroke(); text(n, p[0] + 70, p[1] + 4, font(700, 36), '#ffffff', { stroke: 'rgba(2,4,12,0.9)', lw: 9 }); text(v, p[0] + 70, p[1] + 40, font(600, 26), '#cdf6ff', { stroke: 'rgba(2,4,12,0.9)', lw: 7 }); }); });
  text('NOT TO SCALE · LAYER BOUNDARIES SCHEMATIC · INTERIOR IS A MODEL', 540, 1700, font(500, 24), DIM, { align: 'center' }); c.restore();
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
function flash(t) { let k = 0; for (const ct of CROSS) { const d = t - ct; if (d > 0 && d < 0.5) k = Math.max(k, (1 - d / 0.5) * 0.25); } const di = t - T_CORE; if (di > 0 && di < 0.4) k = Math.max(k, 0.5 * (1 - di / 0.4)); const f = Math.abs(t - CUT0); if (f < 0.35) k = Math.max(k, 1 - f / 0.35); if (k > 0) { c.save(); c.globalAlpha = k; c.fillStyle = f < 0.35 ? '#000' : '#ffffff'; c.fillRect(0, 0, PX, PY); c.restore(); } }
const glC = document.getElementById('gl');
function frameAt(T) {
  drawPaper(); c.clearRect(0, 0, PX, PY); const on3 = T < VO.c1 - 0.2; glC.style.opacity = on3 ? 1 : 0;
  if (on3) { setScene(T); camAt(T); renderer.render(scene, mainCam);
    c.save(); c.globalCompositeOperation = 'lighter'; c.filter = 'blur(18px)'; c.globalAlpha = 0.40; c.drawImage(glC, 0, 0); c.filter = 'blur(5px)'; c.globalAlpha = 0.20; c.drawImage(glC, 0, 0); c.restore();
    topBar(T); title(T); sizeP(T); ringsP(T); moonP(T); tiltP(T); herP(T); dayP(T); airP(T); coldP(T); stateP(T); voyP(T); coreP(T); missP(T); hud(T); gauge(T); shieldLabel(T); pullback(T); flash(T); }
  ctaCard(T); if (T < VO.c1 - 0.1) captions(T);
}
function buildEV() {
  const ev = [{ t: 0.3, type: 'whoosh', d: 0.6, pan: 0 }, { t: VO.s1 + 6, type: 'dive', d: T_RING - VO.s1 - 8, pan: 0 }, { t: T_RING - 1.2, type: 'ringpass', pan: 0 }, { t: T_MOON - 1, type: 'train', d: 8, pan: -0.6, pan1: 0.6 }, { t: T_GEY, type: 'sizzle', d: 4, pan: 0.3 },
    { t: VO.s3 + 0.8, type: 'zone', pan: 0 }, { t: VO.s3b, type: 'orbit', d: 6, pan: 0 }, { t: VO.s5, type: 'wind', d: DU.s5 + 3, pan: 0 }, { t: VO.s6 + 0.4, type: 'cold', d: 3, pan: 0 }, { t: T_AUR, type: 'aurora', d: 8, pan: 0 }, { t: T_ICE, type: 'gurgle', d: 8, pan: 0 }, { t: VO.s10 - 3, type: 'hum', d: 8, pan: 0 },
    { t: VO.s8 + 0.7, type: 'latch', pan: 0 }, { t: VO.s8 + 1.1, type: 'seat', pan: 0, v: 0.8 }, { t: T_VOY, type: 'telemetry', d: 8, pan: 0 }, { t: T_DIA, type: 'ringpass', pan: 0 }, { t: T_CORE - 0.3, type: 'boom', pan: 0 }, { t: T_CORE, type: 'rumble', d: 8, pan: 0 },
    { t: VO.s11 + 0.8, type: 'ripple', d: 6, pan: 0 }, { t: CUT0 - 0.2, type: 'whoosh', d: 1.2, pan: 0 }];
  for (const id of ['s2', 's5', 's7', 's9', 's10']) ev.push({ t: VO[id], type: 'tick', pan: 0.2 });
  return ev.filter(e => e.t >= FROM && e.t < TO).sort((a, b) => a.t - b.t).map(e => ({ ...e, t: +(e.t - FROM).toFixed(4) }));
}
window.DUR = +(TO - FROM).toFixed(4); window.TEXTS = () => []; window.render = (t) => frameAt(FROM + t);
await Promise.all([[800, 20, 'Plex Sans'], [600, 20, 'Plex Sans'], [700, 20, 'Plex Sans'], [500, 20, 'Plex Sans'], [500, 20, 'Plex Mono']].map(([w, s, f]) => document.fonts.load(`${w} ${s}px "${f}"`, 'ABC abc 0123 ≈ °C ₂ ✓')));
await document.fonts.ready; window.EV = buildEV(); window.render(0); window.READY = true;
