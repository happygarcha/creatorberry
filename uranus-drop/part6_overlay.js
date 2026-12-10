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
function topBar(t) { c.save(); c.beginPath(); c.arc(96, 112, 36, 0, Math.PI * 2); c.clip(); c.drawImage(LOGO, 60, 76, 72, 72); c.restore(); c.beginPath(); c.arc(96, 112, 38, 0, Math.PI * 2); c.lineWidth = 3; c.strokeStyle = '#59c8ff'; c.stroke(); text('ZAPZAPPER', 150, 124, font(700, 32, SANS), '#eaf6ff', { ls: 3 }); text('SATURN · ONE-WAY TRIP', 1010, 122, font(500, 24, MONO), '#8fb4cc', { align: 'right', ls: 1 }); }


// ---------- layer table ----------
const PL = 'rgba(4,8,20,0.80)', EDGE = 'rgba(89,200,255,0.85)', TX = '#eaf6ff', DIM = '#8fb4cc', CY = '#59c8ff', OR = '#ffa05c', GR = '#7dffb0', GOLD = '#ffd36a';
const KMT = [[0, 0], [-250, 300], [-3400, 58232]];
function interp(tb, y) { if (y >= 0) return 0; for (let i = 0; i < tb.length - 1; i++) { const [y0, v0] = tb[i], [y1, v1] = tb[i + 1]; if (y <= y0 && y >= y1) return v0 + (v1 - v0) * (y0 - y) / (y0 - y1); } return tb[tb.length - 1][1]; }
const fmt = v => Math.round(v).toLocaleString('en-US');
const depKm = y => interp(KMT, y);
const LINFO = [
  { y0: 1e9, y1: 0, n: 'Space', rows: [], note: '' },
  { y0: 0, y1: -250, n: 'Cloud layers', rows: [['AIR', '96% hydrogen · 3% helium'], ['WINDS', 'over 1,400 km/h']], note: 'Clouds of ammonia ice · −139 °C at 1 bar' },
  { y0: -250, y1: -650, n: 'Dense gas', rows: [['DEPTH', y => '≈ ' + fmt(depKm(y)) + ' km'], ['STATE', 'Hydrogen gas, thicker and thicker']], note: 'Pressure rising fast' },
  { y0: -650, y1: -1050, n: 'Liquid hydrogen', rows: [['DEPTH', y => '≈ ' + fmt(depKm(y)) + ' km'], ['STATE', 'Squeezed into a liquid ocean']], note: 'No surface anywhere' },
  { y0: -1050, y1: -1450, n: 'Metallic hydrogen', rows: [['DEPTH', y => '≈ ' + fmt(depKm(y)) + ' km'], ['STATE', 'Liquid metal']], note: 'Depth drawn at a schematic scale' },
  { y0: -1450, y1: -3401, n: 'Fuzzy core', rows: [['DEPTH', y => '≈ ' + fmt(depKm(y)) + ' km'], ['STATE', 'Slushy ice, rock and hydrogen']], note: 'Edge ≈ 60% of the radius · model estimate', est: true }];
const layerAt = y => LINFO.find(L => y <= L.y0 && y > L.y1) || LINFO[LINFO.length - 1];
const fadeCut = t => 1 - seg(t, CUT0 - 0.3, CUT0 + 0.2);
function hud(t) {
  const a = seg(t, VO.s5, VO.s5 + 0.5) * fadeCut(t); if (a <= 0) return; const y = figY(t), L = layerAt(y); c.save(); c.globalAlpha = a;
  rr(50, 180, 860, 250, 20, PL, EDGE, 3); text(L.n, 80, 252, font(800, 52), TX);
  L.rows.forEach(([k, v], i) => { const val = typeof v === 'function' ? v(y) : v; text(k, 80, 316 + i * 50, font(500, 24, MONO), DIM, { ls: 1 }); text(val, 300, 318 + i * 50, font(700, 34), L.est ? OR : i ? TX : CY); });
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
  const a = seg(t, 0.5, 1.0) * (1 - seg(t, VO.s1 + 6, VO.s1 + 7)); if (a <= 0) return; c.save(); c.globalAlpha = a; rr(60, 190, 960, 240, 22, PL, EDGE, 3); text('Falling into', 100, 318, font(800, 84), TX); text('Saturn', 100, 410, font(800, 110), GOLD); c.restore();
}
const PY0 = 470;
function pbox(a, h, col, title_) { c.save(); c.globalAlpha = a; rr(50, PY0, 860, h, 20, PL, col, 3); text(title_, 80, PY0 + 48, font(500, 24, MONO), DIM, { ls: 2 }); }
const win = (t, a, b) => seg(t, a, a + 0.5) * (1 - seg(t, b - 0.4, b));
function hbar(x, y, w, h, col, label, val, vcol = TX) { c.fillStyle = col; c.beginPath(); c.roundRect(x, y, Math.max(6, w), h, 8); c.fill(); if (label) text(label, x + 12, y + h - 10, font(800, h * 0.58), '#08101c'); if (val) text(val, x + w + 14, y + h - 8, font(800, h * 0.7), vcol); }
function floatP(t) {
  const a = win(t, VO.s1 + 6.6, BE('s1') + 0.3); if (a <= 0) return; const k = eo(seg(t, VO.s1 + 6.9, VO.s1 + 9)); pbox(a, 300, GOLD, 'SATURN VS WATER · DENSITY');
  hbar(80, PY0 + 80, 700, 46, '#59c8ff', 'WATER', '1.00 g/cm³'); hbar(80, PY0 + 140, 700 * 0.687 * k, 46, '#ffd36a', 'SATURN', (0.687 * k).toFixed(2) + ' g/cm³');
  text('Lighter than water: it would float', 80, PY0 + 232, font(800, 34), TX); text('9.5× wider than Earth · arrival 35.5 km/s', 80, PY0 + 276, font(600, 26), CY); c.restore();
}
function ringsP(t) {
  const a = win(t, VO.s2 + 0.6, BE('s2') + 0.3); if (a <= 0) return; const k = eo(seg(t, VO.s2 + 1, VO.s2 + 4)); pbox(a, 300, '#e8d9b8', 'SATURN’S RINGS');
  text('≈ ' + fmt(282000 * k) + ' km wide', 80, PY0 + 115, font(800, 58), TX);
  const k2 = seg(t, W('s2', 19), W('s2', 19) + 0.8); c.fillStyle = 'rgba(255,255,255,0.9)'; c.fillRect(80, PY0 + 150, 780, Math.max(2, 7 * (1 - k2) + 2)); text('only ≈ 10 m thick', 80, PY0 + 215, font(800, 44), GOLD, { alpha: k2 });
  const k3 = seg(t, W('s2', 33), W('s2', 33) + 0.8); text('Maybe just 10–100 million years old', 80, PY0 + 270, font(700, 30), CY, { alpha: k3 }); c.restore();
}
function divP(t) {
  const a = win(t, VO.s2b + 0.4, BE('s2b') + 0.2); if (a <= 0) return; const k = eo(seg(t, VO.s2b + 0.8, VO.s2b + 3)); pbox(a, 280, '#e8d9b8', 'CASSINI DIVISION & TILT');
  text('gap ≈ ' + fmt(4700 * k) + ' km', 80, PY0 + 115, font(800, 54), TX); text('wide', 560, PY0 + 115, font(600, 30), DIM);
  const kk = seg(t, W('s2b', 13), W('s2b', 13) + 0.8); const tilt = 26.73 * kk; c.save(); c.globalAlpha *= kk; c.translate(180, PY0 + 215); c.rotate(-tilt * Math.PI / 180); c.fillStyle = '#ffd36a'; c.beginPath(); c.ellipse(0, 0, 40, 40, 0, 0, 7); c.fill(); c.strokeStyle = '#e8d9b8'; c.lineWidth = 5; c.beginPath(); c.ellipse(0, 0, 90, 20, 0, 0, 7); c.stroke(); c.restore();
  text('tilt ≈ 27°', 300, PY0 + 225, font(800, 44), GOLD, { alpha: kk }); c.restore();
}
function moonP(t) {
  const a = win(t, VO.s3 + 0.5, BE('s3') + 0.2); if (a <= 0) return; pbox(a, 290, '#e8c27a', 'MOONS OF SATURN');
  text('274', 80, PY0 + 130, font(800, 100), TX); text('known moons', 300, PY0 + 130, font(700, 36), DIM);
  const k1 = seg(t, T_TIT, T_TIT + 0.6), k2 = seg(t, T_ENC, T_ENC + 0.6); text('TITAN · thick air, methane lakes', 80, PY0 + 205, font(700, 32), '#ffb347', { alpha: k1 }); text('ENCELADUS · geysers from a hidden ocean', 80, PY0 + 255, font(700, 32), '#bfe8ff', { alpha: k2 }); c.restore();
}
function encP(t) {
  const a = win(t, VO.s3b + 0.4, BE('s3b') + 0.2); if (a <= 0) return; const k = eo(seg(t, VO.s3b + 0.8, VO.s3b + 3.5)); pbox(a, 290, '#bfe8ff', 'ENCELADUS · HIDDEN OCEAN');
  c.fillStyle = '#e8f6ff'; c.fillRect(80, PY0 + 80, 780, 56 * k); text('ice shell 30–40 km', 92, PY0 + 118, font(800, 28), '#08101c', { alpha: k }); c.fillStyle = '#1f7aff'; c.fillRect(80, PY0 + 136, 780, 70 * k); text('ocean ≈ 10 km deep', 92, PY0 + 182, font(800, 30), '#ffffff', { alpha: k });
  const k2 = seg(t, T_DRG, T_DRG + 0.6); text('Dragonfly → Titan · launch 2028', 80, PY0 + 255, font(800, 34), GOLD, { alpha: k2 }); c.restore();
}
function dayP(t) {
  const a = win(t, VO.s4 + 0.3, BE('s4') + 0.2); if (a <= 0) return; const k = eo(seg(t, VO.s4 + 0.6, VO.s4 + 2.5)), k2 = eo(seg(t, W('s4', 12), W('s4', 12) + 2.2)); pbox(a, 300, GOLD, 'A DAY AND A YEAR ON SATURN');
  text('DAY', 80, PY0 + 90, font(500, 22, MONO), DIM, { ls: 1 }); hbar(80, PY0 + 100, 560 * (10.67 / 24) * k, 36, '#ffd36a', 'SATURN', '10 h 40 min'); hbar(80, PY0 + 142, 560 * k, 30, '#59c8ff', 'EARTH', '24 h');
  text('YEAR', 80, PY0 + 215, font(500, 22, MONO), DIM, { ls: 1 }); hbar(80, PY0 + 225, 560 * k2, 30, '#ffd36a', 'SATURN', k2 > 0.5 ? '≈ 29 Earth years' : ''); hbar(80, PY0 + 262, 560 / 29.4 * k2, 26, '#59c8ff', 'EARTH', k2 > 0.5 ? '1 year' : ''); c.restore();
}
function airP(t) {
  const a = win(t, VO.s5 + 0.5, BE('s5')); if (a <= 0) return; const k = eo(seg(t, VO.s5 + 1, VO.s5 + 3.5)); pbox(a, 290, GOLD, 'SATURN’S AIR');
  let x = 80; [['H₂ 96.3%', 96.3, '#ffd36a'], ['', 3.25, '#59c8ff'], ['', 0.45, '#ffffff']].forEach(([lb, v, col]) => { const w = 780 * v / 100 * k; c.fillStyle = col; c.fillRect(x, PY0 + 80, w, 56); if (lb && w > 120) text(lb, x + 14, PY0 + 118, font(800, 32), '#08101c'); x += w; });
  text('+ helium 3.25% · ammonia ice clouds', 80, PY0 + 175, font(600, 27), DIM); const v = 1440 * eo(seg(t, W('s5', 13), W('s5', 13) + 2.5)); text('wind ≈ ' + fmt(v) + '+ km/h', 80, PY0 + 245, font(800, 56), TX); c.restore();
}
function hexP(t) {
  const a = win(t, VO.s6 + 0.5, BE('s6')); if (a <= 0) return; const k = eo(seg(t, VO.s6 + 1, VO.s6 + 3.5)); pbox(a, 290, GOLD, 'THE HEXAGON · NORTH POLE');
  c.save(); c.translate(190, PY0 + 175); c.rotate(t * 0.3); c.strokeStyle = '#ffd36a'; c.lineWidth = 6; c.beginPath(); for (let i = 0; i < 6; i++) { const an = i / 6 * 6.2832, R = 90 * k; i ? c.lineTo(Math.cos(an) * R, Math.sin(an) * R) : c.moveTo(Math.cos(an) * R, Math.sin(an) * R); } c.closePath(); c.stroke(); c.restore();
  c.strokeStyle = '#59c8ff'; c.lineWidth = 4; c.beginPath(); c.arc(190 + 130, PY0 + 175 + 56, 38 * k, 0, 7); c.stroke(); text('Earth', 190 + 180, PY0 + 245, font(600, 22), '#59c8ff');
  text('≈ 30,000 km across', 400, PY0 + 135, font(800, 40), TX); text('twice as wide as Earth', 400, PY0 + 178, font(700, 30), GOLD); text('first seen by Voyager, 1980', 400, PY0 + 220, font(600, 26), DIM); const k4 = seg(t, W('s6', 24), W('s6', 24) + 0.8); text('eye ≈ 50× a hurricane', 400, PY0 + 262, font(700, 30), CY, { alpha: k4 }); c.restore();
}
function stateP(t) {
  const a = win(t, VO.s7 + 0.4, BE('s7')); if (a <= 0) return; pbox(a, 280, '#9cc7ff', 'WHAT PRESSURE DOES TO HYDROGEN');
  text('−139 °C at the 1-bar level', 80, PY0 + 108, font(800, 38), TX);
  const rows = [['GAS', '#ffd36a', VO.s7 + 0.6], ['LIQUID', '#8fc4ff', T_LQ - 0.2], ['LIQUID METAL', '#d6a2ff', T_MET - 0.2]]; rows.forEach(([n, col, t0], i) => { const kk = seg(t, t0, t0 + 0.6), w = 780 * (i + 1) / 3 * kk; c.fillStyle = col; c.beginPath(); c.roundRect(80, PY0 + 135 + i * 46, Math.max(4, w), 36, 8); c.fill(); text(n, 92, PY0 + 163 + i * 46, font(800, 26), '#08101c', { alpha: kk }); }); c.restore();
}
function cassP(t) {
  const a = win(t, T_CASS - 0.2, BE('s9')); if (a <= 0) return; pbox(a, 300, '#e8d9b8', 'CASSINI · 2004 → 2017');
  text('13 years in orbit', 80, PY0 + 100, font(800, 42), TX); const k1 = seg(t, W('s9', 13), W('s9', 13) + 0.6); text('flew through ring particles raining into Saturn', 80, PY0 + 150, font(700, 28), CY, { alpha: k1 });
  const k2 = seg(t, W('s9', 20), W('s9', 20) + 0.6); text('nearly two dozen dives between planet and rings', 80, PY0 + 200, font(700, 28), GOLD, { alpha: k2 }); const k3 = seg(t, T_BURN - 0.5, T_BURN + 0.3); text('Sept 15, 2017 · burned up on purpose', 80, PY0 + 262, font(800, 32), '#ff8a5c', { alpha: k3 }); c.restore();
}
function coreP(t) {
  const a = win(t, VO.s10 + 0.4, BE('s10')); if (a <= 0) return; const k = eo(seg(t, VO.s10 + 0.8, VO.s10 + 3.5)); pbox(a, 300, '#ffc2f0', 'A FUZZY CORE · MODEL ESTIMATE');
  const g = c.createLinearGradient(80, 0, 860, 0); g.addColorStop(0, 'rgba(255,255,255,0.95)'); g.addColorStop(0.6, 'rgba(255,194,240,0.7)'); g.addColorStop(1, 'rgba(255,194,240,0.0)'); c.fillStyle = g; c.fillRect(80, PY0 + 80, 780 * 0.62 * k * 1.0 + 140 * k, 44); text('centre', 90, PY0 + 112, font(800, 26), '#08101c'); text('≈ 60% of the radius', 80 + 780 * 0.6, PY0 + 112, font(800, 24), '#ffffff', { align: 'center' });
  const k2 = seg(t, W('s10', 9), W('s10', 9) + 0.6); text('NOT a hard ball: a slushy mix', 80, PY0 + 185, font(800, 34), TX, { alpha: k2 }); const k3 = seg(t, W('s10', 31), W('s10', 31) + 0.6); text('≈ 17 Earth masses of ice and rock', 80, PY0 + 240, font(800, 34), '#ffc2f0', { alpha: k3 }); text('Estimate from ring seismology', 80, PY0 + 280, font(600, 24), DIM, { alpha: k3 }); c.restore();
}
function seisP(t) {
  const a = win(t, VO.s11 + 0.4, VO.s12 - 0.1); if (a <= 0) return; pbox(a, 300, CY, 'RING SEISMOLOGY');
  c.save(); c.translate(250, PY0 + 175); c.strokeStyle = 'rgba(232,217,184,0.9)'; c.lineWidth = 3; for (let i = 0; i < 5; i++) { const r = 40 + i * 22 + 5 * Math.sin(t * 6 - i * 1.2), amp = 5 + i; c.beginPath(); c.ellipse(0, 0, r * 1.6, r * 0.45 + amp * Math.sin(t * 7 - i), 0, 0, 7); c.stroke(); } c.fillStyle = '#ffd36a'; c.beginPath(); c.arc(0, 0, 26, 0, 7); c.fill(); c.restore();
  text('Waves inside Saturn', 480, PY0 + 140, font(800, 36), TX); text('make the rings ripple', 480, PY0 + 185, font(800, 36), GOLD); text('Cassini measured the ripples', 480, PY0 + 240, font(600, 28), CY); c.restore();
}
function pullback(t) {
  const a = seg(t, CUT0 + 0.5, CUT0 + 1.2); if (a <= 0) return; c.save(); c.globalAlpha = a;
  const labs = [['Fuzzy core', 'slushy · out to ≈ 60% of radius', 0.0, CUT0 + 0.9], ['Metallic hydrogen', 'liquid metal', 0.66, CUT0 + 1.8], ['Liquid hydrogen', 'no surface anywhere', 0.8, CUT0 + 2.7], ['Hydrogen gas', 'thick gas and clouds', 0.97, CUT0 + 3.6]];
  const OFF = [0, -30, 10, 50]; labs.forEach(([n, v, f, tt0], li) => { const p = proj3(V3(0, -9000 - CUTR * f, 1)); p[1] += OFF[li]; popIn(seg(t, tt0 - 0.2, tt0 + 0.3), p[0] + 40, p[1], () => { c.strokeStyle = '#ffffff'; c.lineWidth = 2; c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(p[0] + 60, p[1]); c.stroke(); text(n, p[0] + 70, p[1] + 4, font(700, 36), '#ffffff', { stroke: 'rgba(2,4,12,0.9)', lw: 9 }); text(v, p[0] + 70, p[1] + 40, font(600, 26), '#ffe9a0', { stroke: 'rgba(2,4,12,0.9)', lw: 7 }); }); });
  text('NOT TO SCALE · LAYER BOUNDARIES SCHEMATIC · CORE IS A MODEL', 540, 1700, font(500, 24), DIM, { align: 'center' }); c.restore();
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
function flash(t) { let k = 0; for (const ct of CROSS) { const d = t - ct; if (d > 0 && d < 0.5) k = Math.max(k, (1 - d / 0.5) * 0.25); } const di = t - T_BURN; if (di > 0 && di < 0.4) k = Math.max(k, 0.5 * (1 - di / 0.4)); const f = Math.abs(t - CUT0); if (f < 0.35) k = Math.max(k, 1 - f / 0.35); if (k > 0) { c.save(); c.globalAlpha = k; c.fillStyle = f < 0.35 ? '#000' : '#ffffff'; c.fillRect(0, 0, PX, PY); c.restore(); } }
const glC = document.getElementById('gl');
function frameAt(T) {
  drawPaper(); c.clearRect(0, 0, PX, PY); const on3 = T < VO.c1 - 0.2; glC.style.opacity = on3 ? 1 : 0;
  if (on3) { setScene(T); camAt(T); renderer.render(scene, mainCam);
    c.save(); c.globalCompositeOperation = 'lighter'; c.filter = 'blur(18px)'; c.globalAlpha = 0.40; c.drawImage(glC, 0, 0); c.filter = 'blur(5px)'; c.globalAlpha = 0.20; c.drawImage(glC, 0, 0); c.restore();
    topBar(T); title(T); floatP(T); ringsP(T); divP(T); moonP(T); encP(T); dayP(T); airP(T); hexP(T); stateP(T); cassP(T); coreP(T); seisP(T); hud(T); gauge(T); shieldLabel(T); pullback(T); flash(T); }
  ctaCard(T); if (T < VO.c1 - 0.1) captions(T);
}
function buildEV() {
  const ev = [{ t: 0.3, type: 'whoosh', d: 0.6, pan: 0 }, { t: VO.s1 + 6, type: 'dive', d: T_RING - VO.s1 - 8, pan: 0 }, { t: T_RING - 1.2, type: 'ringpass', pan: 0 }, { t: T_TIT - 1.5, type: 'train', d: 7, pan: -0.6, pan1: 0.6 }, { t: T_ENC - 1.5, type: 'train', d: 7, pan: 0.6, pan1: -0.6 }, { t: T_ENC, type: 'sizzle', d: 4, pan: 0 },
    { t: VO.s2b + 3.5, type: 'zone', pan: 0 }, { t: T_DRG, type: 'zone', pan: 0 }, { t: VO.s5, type: 'wind', d: DU.s5 + 3, pan: 0 }, { t: VO.s6 + 0.5, type: 'orbit', d: 8, pan: 0 }, { t: VO.s7 + 0.4, type: 'cold', d: 3, pan: 0 }, { t: T_LQ, type: 'gurgle', d: 6, pan: 0 }, { t: T_MET, type: 'hum', d: 8, pan: 0 },
    { t: VO.s8 + 0.7, type: 'latch', pan: 0 }, { t: VO.s8 + 1.1, type: 'seat', pan: 0, v: 0.8 }, { t: T_CASS - 0.3, type: 'pull', d: T_BURN - T_CASS, pan: 0 }, { t: T_BURN - 1.0, type: 'sizzle', d: 2.5, pan: 0 }, { t: T_BURN, type: 'boom', pan: 0 }, { t: VO.s10, type: 'rumble', d: DU.s10, pan: 0 }, { t: VO.s10 - 0.2, type: 'boom', pan: 0 },
    { t: VO.s11 + 0.8, type: 'ripple', d: DU.s11 - 1.5, pan: 0 }, { t: CUT0 - 0.2, type: 'whoosh', d: 1.2, pan: 0 }];
  for (const id of ['s2', 's5', 's7', 's9', 's10']) ev.push({ t: VO[id], type: 'tick', pan: 0.2 });
  return ev.filter(e => e.t >= FROM && e.t < TO).sort((a, b) => a.t - b.t).map(e => ({ ...e, t: +(e.t - FROM).toFixed(4) }));
}
window.DUR = +(TO - FROM).toFixed(4); window.TEXTS = () => []; window.render = (t) => frameAt(FROM + t);
await Promise.all([[800, 20, 'Plex Sans'], [600, 20, 'Plex Sans'], [700, 20, 'Plex Sans'], [500, 20, 'Plex Sans'], [500, 20, 'Plex Mono']].map(([w, s, f]) => document.fonts.load(`${w} ${s}px "${f}"`, 'ABC abc 0123 ≈ °C ₂ ✓')));
await document.fonts.ready; window.EV = buildEV(); window.render(0); window.READY = true;
