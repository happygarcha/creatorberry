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
function topBar(t) { c.save(); c.beginPath(); c.arc(96, 112, 36, 0, Math.PI * 2); c.clip(); c.drawImage(LOGO, 60, 76, 72, 72); c.restore(); c.beginPath(); c.arc(96, 112, 38, 0, Math.PI * 2); c.lineWidth = 3; c.strokeStyle = '#59c8ff'; c.stroke(); text('ZAPZAPPER', 150, 124, font(700, 32, SANS), '#eaf6ff', { ls: 3 }); text('VENUS · ONE-WAY TRIP', 1010, 122, font(500, 24, MONO), '#8fb4cc', { align: 'right', ls: 1 }); }


// ---------- layer table ----------
const PL = 'rgba(4,8,20,0.80)', EDGE = 'rgba(89,200,255,0.85)', TX = '#eaf6ff', DIM = '#8fb4cc', CY = '#59c8ff', OR = '#ffa05c';
const frac = y => clamp((-240 - y) / (-SURF - 240));
const tempY = y => 50 + 414 * frac(y), presY = y => Math.pow(92, frac(y));
const LINFO = [
  { y0: 1e9, y1: 0, n: 'Venus', rows: [], note: '' },
  { y0: 0, y1: -180, n: 'Cloud decks', rows: [['WINDS', 'up to 360 km/h'], ['CLOUDS', 'Sulfuric acid']], note: 'Thick, fast-moving cloud layers' },
  { y0: -180, y1: -240, n: 'Earth-like zone', rows: [['TEMP', '≈ 30 to 70 °C'], ['PRESSURE', "≈ Earth's surface"]], note: 'About 50 km up' },
  { y0: -240, y1: -800, n: 'Hot lower air', rows: [['TEMP', y => '≈ ' + Math.round(tempY(y)) + ' °C'], ['PRESSURE', y => '≈ ' + presY(y).toFixed(presY(y) < 10 ? 1 : 0) + ' bar']], note: 'Hotter and thicker with every kilometre' },
  { y0: -800, y1: -845, n: 'Surface', rows: [['TEMP', '≈ 464 °C'], ['PRESSURE', '≈ 92 bar']], note: 'Hot enough to melt lead' },
  { y0: -845, y1: -1000, n: 'Crust', rows: [['STATE', 'Solid volcanic rock']], note: 'Some volcanoes may still be active' },
  { y0: -1000, y1: -1500, n: 'Mantle', rows: [['STATE', 'Hot, slowly churning rock']], note: '' },
  { y0: -1500, y1: -3401, n: 'Core', rows: [['SIZE', 'Unknown · models only'], ['RADIUS', '≈ 3,000 to 4,000 km (est.)']], note: 'No seismometer has ever worked on Venus', est: true }];
const layerAt = y => LINFO.find(L => y <= L.y0 && y > L.y1) || LINFO[LINFO.length - 1];
const fadeCut = t => 1 - seg(t, CUT0 - 0.3, CUT0 + 0.2);
const hudHide = t => 1 - seg(t, VO.v4b - 0.3, VO.v4b) * (1 - seg(t, VO.v7 - 0.4, VO.v7 - 0.1));
function hud(t) {
  const a = seg(t, VO.v3, VO.v3 + 0.5) * fadeCut(t) * hudHide(t); if (a <= 0) return; const y = figY(t), L = layerAt(y); c.save(); c.globalAlpha = a;
  rr(50, 180, 860, 250, 20, PL, EDGE, 3); text(L.n, 80, 252, font(800, 52), TX);
  L.rows.forEach(([k, v], i) => { const val = typeof v === 'function' ? v(y) : v; text(k, 80, 316 + i * 50, font(500, 24, MONO), DIM, { ls: 1 }); text(val, 300, 318 + i * 50, font(700, 34), L.est ? OR : i ? TX : CY); });
  if (L.note) text(L.note, 80, 412, font(600, 26), DIM); c.restore();
}
function gauge(t) {
  const a = seg(t, VO.v3, VO.v3 + 0.5) * fadeCut(t) * (1 - seg(t, VO.v4 + 1, VO.v4 + 2) * (t < VO.v7 - 0.5 ? 1 : 0)); if (a <= 0) return; c.save(); c.globalAlpha = a;
  const X = 990, Y0 = 620, Y1 = 1250, f = y => Y0 + (Y1 - Y0) * (0 - y) / 3400;
  BOUND.forEach((b, i) => { const y1 = i + 1 < BOUND.length ? BOUND[i + 1] : -3400, col = colorAt(b - 6).map(v => Math.round(v * 255)); c.fillStyle = `rgba(${col[0]},${col[1]},${col[2]},0.55)`; c.fillRect(X - 12, f(b), 24, f(y1) - f(b)); c.strokeStyle = 'rgba(255,255,255,0.35)'; c.lineWidth = 1.5; c.strokeRect(X - 12, f(b), 24, f(y1) - f(b)); });
  const y = clamp(figY(t), -3400, 0); c.fillStyle = '#ffffff'; c.shadowColor = '#59c8ff'; c.shadowBlur = 16; c.beginPath(); c.arc(X, f(y), 12, 0, Math.PI * 2); c.fill(); c.shadowBlur = 0;
  text('SCHEMATIC SCALE', X + 14, Y1 + 40, font(500, 22), DIM, { align: 'right' }); c.restore();
}
function gaugeLate(t) { if (t >= VO.v7 - 0.5) return; }
function shieldLabel(t) {
  const a = seg(t, VO.v7 + 1.5, VO.v7 + 2.5) * fadeCut(t); if (a <= 0) return; const p = proj3(V3(0, figY(t), -12)); c.save(); c.globalAlpha = a;
  c.strokeStyle = CY; c.lineWidth = 2; c.beginPath(); c.moveTo(p[0] + 70, p[1] - 70); c.lineTo(p[0] + 120, p[1] - 120); c.lineTo(p[0] + 330, p[1] - 120); c.stroke();
  text('IMAGINED SUIT', p[0] + 130, p[1] - 130, font(700, 30), CY, { stroke: 'rgba(2,4,12,0.9)', lw: 8 }); c.restore();
}
function title(t) {
  const a = seg(t, 0.5, 1.0) * (1 - seg(t, VO.v1 + 6, VO.v1 + 7)); if (a <= 0) return; c.save(); c.globalAlpha = a; rr(60, 190, 960, 240, 22, PL, EDGE, 3); text('Falling into', 100, 318, font(800, 84), TX); text('Venus', 100, 410, font(800, 110), OR); c.restore();
}
function panel(a, y0, s, col = OR) { c.save(); c.globalAlpha = a; rr(50, y0, 980, 100, 18, PL, col, 3); text(s, 80, y0 + 66, font(700, 38), TX); c.restore(); }
function noteBar(t) {
  const items = [[T50 + 0.2, VO.v4 - 0.2, 'A pocket of Earth-like conditions', 450], [VO.v10, VO.v11, 'No seismometer has ever worked on Venus', 450]];
  for (const [a, b, s, y0] of items) { const k = seg(t, a, a + 0.4) * (1 - seg(t, b - 0.3, b)); if (k > 0) panel(k, y0, s); }
}
function windo(t) {
  const a = seg(t, VO.v2 + 1.5, VO.v2 + 2.2) * (1 - seg(t, VO.v3 + 0.2, VO.v3 + 0.9)); if (a <= 0) return; const v = 360 * eo(seg(t, VO.v2 + 2, VO.v3 - 1));
  c.save(); c.globalAlpha = a; rr(50, 190, 700, 250, 20, PL, OR, 3); text('CLOUD-TOP WIND', 80, 245, font(500, 26, MONO), DIM, { ls: 2 }); text(Math.round(v) + '', 80, 360, font(800, 130), TX); text('km/h', 390, 360, font(700, 52), OR); text('up to this fast', 80, 415, font(600, 30), DIM); c.restore();
}
function thermo(t) {
  const a = seg(t, T50 - 0.2, T50 + 0.5) * (1 - seg(t, VO.v5 - 0.6, VO.v5 - 0.1)); if (a <= 0) return; const y = figY(t), T = clamp(y > -240 ? 50 : tempY(y), 0, 464);
  c.save(); c.globalAlpha = a; const X = 800, Y0 = 560, Y1 = 1260, f = T0 => Y1 - (Y1 - Y0) * T0 / 500;
  rr(X - 18, Y0 - 12, 36, Y1 - Y0 + 24, 18, 'rgba(4,8,20,0.8)', EDGE, 3); const g = c.createLinearGradient(0, Y0, 0, Y1); g.addColorStop(0, '#ff3a1a'); g.addColorStop(0.5, '#ffb347'); g.addColorStop(1, '#8be0a0'); c.fillStyle = g; c.beginPath(); c.roundRect(X - 10, f(T), 20, Y1 - f(T) + 6, 10); c.fill();
  c.beginPath(); c.arc(X, Y1 + 20, 30, 0, 7); c.fillStyle = T > 200 ? '#ff3a1a' : '#8be0a0'; c.fill();
  for (const [v, s, col] of [[464, 'SURFACE ≈ 464 °C', OR], [327, 'LEAD MELTS ≈ 327 °C', '#ffd36a'], [50, 'EARTH-LIKE ≈ 30–70 °C', '#8be0a0']]) { c.strokeStyle = 'rgba(255,255,255,0.6)'; c.lineWidth = 2; c.beginPath(); c.moveTo(X - 28, f(v)); c.lineTo(X - 50, f(v)); c.stroke(); text(s, X - 60, f(v) + 9, font(700, 28), col, { align: 'right', stroke: 'rgba(2,4,12,0.9)', lw: 7 }); }
  text(Math.round(T) + ' °C', X + 52, f(T) + 12, font(800, 40), TX, { stroke: 'rgba(2,4,12,0.9)', lw: 8 });
  if (t > VO.v4) { const P = y > -240 ? 1 : presY(y); text('≈ ' + (P < 10 ? P.toFixed(1) : Math.round(P)) + ' bar', X + 52, f(T) + 56, font(700, 34), CY, { stroke: 'rgba(2,4,12,0.9)', lw: 8 }); } c.restore();
}
function bars(t) {
  const a = seg(t, VO.v4b, VO.v4b + 0.5) * (1 - seg(t, VO.v5 - 0.5, VO.v5 - 0.1)); if (a <= 0) return; const k = eo(seg(t, VO.v4b + 0.5, VO.v4b + 3));
  c.save(); c.globalAlpha = a; rr(50, 190, 980, 300, 20, PL, OR, 3);
  [['MERCURY · average', 167, '#c9c2b8'], ['VENUS · surface', 464, '#ff6a2a']].forEach(([n, v, col], i) => { const y0 = 250 + i * 110; text(n, 80, y0, font(500, 24, MONO), DIM, { ls: 1 }); c.fillStyle = col; c.beginPath(); c.roundRect(80, y0 + 14, 700 * v / 500 * k, 40, 10); c.fill(); text('≈ ' + Math.round(v * k) + ' °C', 90 + 700 * v / 500 * k, y0 + 46, font(800, 38), TX); });
  text('thick carbon dioxide air traps heat', 80, 478, font(600, 28), OR); c.restore();
}
function telemetry(t) {
  const a = seg(t, VO.v5, VO.v5 + 0.5) * (1 - seg(t, VO.v5b - 0.3, VO.v5b)); if (a <= 0) return; const k = clamp((t - VO.v5) / (DU.v5 - 0.6)), min = Math.round(120 * k), lost = k >= 1;
  c.save(); c.globalAlpha = a; rr(50, 190, 980, 290, 20, PL, lost ? '#ff4a4a' : OR, 3); text('VENERA LANDER · SIGNAL', 80, 245, font(500, 24, MONO), DIM, { ls: 1 }); text('T + ' + Math.floor(min / 60) + ':' + String(min % 60).padStart(2, '0') + ' h', 80, 330, font(800, 76), TX);
  c.strokeStyle = lost ? '#ff4a4a' : '#7dffb0'; c.lineWidth = 4; c.beginPath(); for (let x = 0; x <= 520; x += 4) { const amp = lost ? 0 : 38 * (1 - k * 0.8), noise = (hh(x, Math.floor(t * 20)) - 0.5) * 70 * k * k; const yy = 400 + (lost ? 0 : amp * Math.sin(x * 0.09 - t * 14) + noise); x ? c.lineTo(440 + x, yy) : c.moveTo(440 + x, yy); } c.stroke();
  if (lost) text('SIGNAL LOST', 80, 430, font(800, 40), '#ff6a6a'); else text('transmitting…', 80, 430, font(600, 28), OR); c.restore();
}
function photo(t) {
  const a = seg(t, VO.v5b, VO.v5b + 0.6) * (1 - seg(t, VO.v6 - 0.2, VO.v6 + 0.3)); if (a <= 0) return; const sl = back(clamp((t - VO.v5b) / 0.7), 1.6);
  c.save(); c.globalAlpha = a; c.translate(540, 760); c.rotate(-0.05 * sl); c.scale(0.85 + 0.15 * sl, 0.85 + 0.15 * sl); rr(-380, -300, 760, 640, 14, '#f3ead8'); const g = c.createLinearGradient(0, -280, 0, 260); g.addColorStop(0, '#c4631c'); g.addColorStop(0.45, '#e39a4a'); g.addColorStop(0.46, '#7a3b12'); g.addColorStop(1, '#3d1b08'); c.fillStyle = g; c.fillRect(-350, -280, 700, 540);
  c.fillStyle = '#2a1206'; for (let i = 0; i < 16; i++) { const x = -330 + hh(i, 1) * 640, y = 10 + hh(i, 2) * 230, w = 20 + hh(i, 3) * 70; c.beginPath(); c.moveTo(x, y); c.lineTo(x + w * 0.4, y - w * 0.5); c.lineTo(x + w, y - w * 0.1); c.lineTo(x + w * 0.8, y + w * 0.3); c.closePath(); c.fill(); }
  c.fillStyle = '#d8d0c0'; c.beginPath(); c.roundRect(-350, 220, 120, 28, 6); c.fill();
  text('VENERA 13 · 1982', 0, 305, font(800, 38), '#3a2a18', { align: 'center' }); c.restore();
  const b = seg(t, VO.v5b + 0.6, VO.v5b + 1.2) * (1 - seg(t, VO.v6 - 0.4, VO.v6 - 0.1)); if (b > 0) { c.save(); c.globalAlpha = b; text('FIRST COLOUR PHOTOS OF VENUS’S SURFACE', 540, 1130, font(700, 32), '#ffe0b0', { align: 'center', stroke: 'rgba(2,4,12,0.9)', lw: 8 }); c.restore(); }
}
function spin(t) {
  const a = seg(t, VO.v6, VO.v6 + 0.5) * (1 - seg(t, VO.v7 - 0.5, VO.v7 - 0.1)); if (a <= 0) return; const k = eo(seg(t, VO.v6 + 1.5, VO.v6 + 5));
  c.save(); c.globalAlpha = a; rr(50, 190, 980, 400, 20, PL, OR, 3); c.strokeStyle = DIM; c.lineWidth = 3; c.beginPath(); c.arc(190, 300, 70, 0, 7); c.stroke(); c.fillStyle = '#e39a4a'; c.beginPath(); c.arc(190, 300, 54, 0, 7); c.fill();
  const ang = (t - VO.v6) * 1.6 - Math.PI / 2; c.strokeStyle = '#ffffff'; c.lineWidth = 6; c.beginPath(); c.arc(190, 300, 90, ang, ang + 1.8); c.stroke(); const ex = 190 + 90 * Math.cos(ang + 1.8), ey = 300 + 90 * Math.sin(ang + 1.8); c.fillStyle = '#ffffff'; c.beginPath(); c.arc(ex, ey, 10, 0, 7); c.fill();
  text('SPINS BACKWARDS', 330, 290, font(800, 44), TX); text('the Sun rises in the west', 330, 340, font(600, 32), OR);
  [['ONE DAY', 243, '#ffb347'], ['ONE YEAR', 225, '#59c8ff']].forEach(([n, v, col], i) => { const y0 = 430 + i * 80; text(n, 80, y0 + 40, font(500, 24, MONO), DIM, { ls: 1 }); c.fillStyle = col; c.beginPath(); c.roundRect(260, y0 - 30, 560 * v / 243 * k, 40, 10); c.fill(); text('≈ ' + Math.round(v * k) + ' Earth days', 270 + 560 * v / 243 * k, y0 + 2, font(700, 30), TX); }); c.restore();
}
function pullback(t) {
  const a = seg(t, CUT0 + 0.5, CUT0 + 1.2); if (a <= 0) return; c.save(); c.globalAlpha = a;
  const labs = [['Core: unknown', 'models only · ≈ 3,000–4,000 km', 0.3, CUT0 + 0.9], ['Mantle', 'hot, slowly churning rock', 0.8, CUT0 + 2.2], ['Crust', 'volcanic rock', 1.0, CUT0 + 3.4]];
  labs.forEach(([n, v, f, tt0]) => { const p = proj3(V3(0, -9000 - CUTR * f, 1)); popIn(seg(t, tt0 - 0.2, tt0 + 0.3), p[0] + 40, p[1], () => { c.strokeStyle = '#ffffff'; c.lineWidth = 2; c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(p[0] + 60, p[1]); c.stroke(); text(n, p[0] + 70, p[1] + 4, font(700, 36), '#ffffff', { stroke: 'rgba(2,4,12,0.9)', lw: 9 }); text(v, p[0] + 70, p[1] + 40, font(600, 26), '#ffe9a0', { stroke: 'rgba(2,4,12,0.9)', lw: 7 }); }); });
  const pc = proj3(V3(0, -9000 + 120, 1)); text('?', pc[0], pc[1] + 90, font(800, 300), 'rgba(255,255,255,' + (0.55 + 0.35 * Math.sin(t * 3)) + ')', { align: 'center', stroke: 'rgba(2,4,12,0.6)', lw: 12 });
  text('CORE SIZE IS A MODEL ESTIMATE · NOT MEASURED', 540, 1700, font(500, 24), DIM, { align: 'center' }); c.restore();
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
    topBar(T); title(T); windo(T); thermo(T); bars(T); telemetry(T); photo(T); spin(T); noteBar(T); hud(T); gauge(T); shieldLabel(T); pullback(T); flash(T); }
  ctaCard(T); if (T < VO.c1 - 0.1) captions(T);
}
function buildEV() {
  const ev = [{ t: 0.3, type: 'whoosh', d: 0.6, pan: 0 }, { t: VO.v2 + 0.8, type: 'wind', d: VO.v3 - VO.v2 + 4, pan: 0 }, { t: VO.v3 - 0.3, type: 'acid', d: VO.v4 - VO.v3 + 1, pan: 0 }, { t: T50, type: 'zone', pan: 0 }, { t: VO.v4, type: 'groan', d: T_SURF - VO.v4, pan: 0 }, { t: T_SURF - 3.5, type: 'sizzle', d: 3.5, pan: 0 }, { t: T_SURF, type: 'touch', pan: 0 },
    { t: VO.v4b, type: 'blanket', d: 5, pan: 0 }, { t: VO.v5, type: 'telemetry', d: DU.v5, pan: 0 }, { t: VO.v5b, type: 'photo', pan: 0 }, { t: VO.v6 + 0.3, type: 'spin', d: 4, pan: 0 }, { t: VO.v7 + 1.2, type: 'latch', pan: 0 }, { t: VO.v7 + 1.6, type: 'seat', pan: 0, v: 0.8 },
    { t: VO.v7 - 0.2, type: 'crack', pan: 0 }, { t: VO.v8, type: 'magma', d: VO.v9 - VO.v8, pan: 0 }, { t: VO.v9, type: 'rumble', d: VO.v10 - VO.v9, pan: 0 }, { t: VO.v10 - 0.2, type: 'boom', pan: 0 }, { t: VO.v10 + 1.0, type: 'sonar', d: VO.v11 - VO.v10 - 1.5, pan: 0 }, { t: CUT0 - 0.2, type: 'whoosh', d: 1.2, pan: 0 }];
  for (const id of ['v3', 'v4', 'v7', 'v8', 'v10']) ev.push({ t: VO[id], type: 'tick', pan: 0.2 });
  return ev.filter(e => e.t >= FROM && e.t < TO).sort((a, b) => a.t - b.t).map(e => ({ ...e, t: +(e.t - FROM).toFixed(4) }));
}
window.DUR = +(TO - FROM).toFixed(4); window.TEXTS = () => []; window.render = (t) => frameAt(FROM + t);
await Promise.all([[800, 20, 'Plex Sans'], [600, 20, 'Plex Sans'], [700, 20, 'Plex Sans'], [500, 20, 'Plex Sans'], [500, 20, 'Plex Mono']].map(([w, s, f]) => document.fonts.load(`${w} ${s}px "${f}"`, 'ABC abc 0123 ≈ °C ₂ ✓')));
await document.fonts.ready; window.EV = buildEV(); window.render(0); window.READY = true;
