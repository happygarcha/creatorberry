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
function topBar(t) { c.save(); c.beginPath(); c.arc(96, 112, 36, 0, Math.PI * 2); c.clip(); c.drawImage(LOGO, 60, 76, 72, 72); c.restore(); c.beginPath(); c.arc(96, 112, 38, 0, Math.PI * 2); c.lineWidth = 3; c.strokeStyle = '#59c8ff'; c.stroke(); text('ZAPZAPPER', 150, 124, font(700, 32, SANS), '#eaf6ff', { ls: 3 }); text('MERCURY · ONE-WAY TRIP', 1010, 122, font(500, 24, MONO), '#8fb4cc', { align: 'right', ls: 1 }); }


// ---------- layer table (schematic depth; numbers only where measured or modelled, and said so) ----------
const PL = 'rgba(4,8,20,0.80)', EDGE = 'rgba(89,200,255,0.85)', TX = '#eaf6ff', DIM = '#8fb4cc', CY = '#59c8ff', OR = '#ffa05c';
const LINFO = [
  { y0: 1e9, y1: 0, n: 'Mercury', rows: [], note: '' },
  { y0: 0, y1: -150, n: 'Crust', rows: [['AVG. DEPTH', '≈ 35 km'], ['SURFACE', 'Cratered and cracked']], note: 'Cooling shrinks the planet: cliffs and cracks' },
  { y0: -150, y1: -600, n: 'Mantle', rows: [['STATE', 'Solid rock']], note: 'Silicate rock between crust and core' },
  { y0: -600, y1: -2000, n: 'Outer core', rows: [['STATE', 'Liquid metal'], ['CORE WIDTH', '≈ 4,000 km']], note: 'Its motion helps make the magnetic field' },
  { y0: -2000, y1: -3101, n: 'Inner core', rows: [['STATE', 'Solid iron'], ['WIDTH', '≈ 2,000 km']], note: 'The whole planet is 4,880 km across' }];
const layerAt = y => LINFO.find(L => y <= L.y0 && y > L.y1) || LINFO[LINFO.length - 1];
const fadeCut = t => 1 - seg(t, CUT0 - 0.3, CUT0 + 0.2);
function hud(t) {
  const a = seg(t, VO.m7 - 0.2, VO.m7 + 0.4) * fadeCut(t); if (a <= 0) return; const L = layerAt(figY(t)); c.save(); c.globalAlpha = a;
  rr(50, 180, 760, 250, 20, PL, EDGE, 3); text(L.n, 80, 252, font(800, 52), TX);
  L.rows.forEach(([k, v], i) => { text(k, 80, 316 + i * 50, font(500, 24, MONO), DIM, { ls: 1 }); text(v, 300, 318 + i * 50, font(700, 34), i ? TX : CY); });
  if (L.note) text(L.note, 80, 412, font(600, 26), DIM); c.restore();
}
function gauge(t) {
  const a = seg(t, VO.m7 - 0.2, VO.m7 + 0.4) * fadeCut(t); if (a <= 0) return; c.save(); c.globalAlpha = a;
  const X = 990, Y0 = 620, Y1 = 1250, f = y => Y0 + (Y1 - Y0) * (0 - y) / 3100;
  BOUND.forEach((b, i) => { const y1 = i + 1 < BOUND.length ? BOUND[i + 1] : -3100, col = colorAt(b - 6).map(v => Math.round(v * 255)); c.fillStyle = `rgba(${col[0]},${col[1]},${col[2]},0.55)`; c.fillRect(X - 12, f(b), 24, f(y1) - f(b)); c.strokeStyle = 'rgba(255,255,255,0.35)'; c.lineWidth = 1.5; c.strokeRect(X - 12, f(b), 24, f(y1) - f(b)); });
  const y = clamp(figY(t), -3100, 0); c.fillStyle = '#ffffff'; c.shadowColor = '#59c8ff'; c.shadowBlur = 16; c.beginPath(); c.arc(X, f(y), 12, 0, Math.PI * 2); c.fill(); c.shadowBlur = 0;
  text('SCHEMATIC SCALE', X + 14, Y1 + 40, font(500, 22), DIM, { align: 'right' }); c.restore();
}
function shieldLabel(t) {
  const a = seg(t, VO.m6 + 1.5, VO.m6 + 2.5) * fadeCut(t); if (a <= 0) return; const p = proj3(V3(0, figY(t), -12)); c.save(); c.globalAlpha = a;
  c.strokeStyle = CY; c.lineWidth = 2; c.beginPath(); c.moveTo(p[0] + 70, p[1] - 70); c.lineTo(p[0] + 120, p[1] - 120); c.lineTo(p[0] + 330, p[1] - 120); c.stroke();
  text('IMAGINED SUIT', p[0] + 130, p[1] - 130, font(700, 30), CY, { stroke: 'rgba(2,4,12,0.9)', lw: 8 }); c.restore();
}
function title(t) {
  const a = seg(t, 0.5, 1.0) * (1 - seg(t, VO.m1 + 6, VO.m1 + 7)); if (a <= 0) return; c.save(); c.globalAlpha = a; rr(60, 190, 960, 240, 22, PL, EDGE, 3); text('Falling into', 100, 318, font(800, 84), TX); text('Mercury', 100, 410, font(800, 110), OR); c.restore();
}
function panel(a, y0, s, col = OR) { c.save(); c.globalAlpha = a; rr(50, y0, 980, 100, 18, PL, col, 3); text(s, 80, y0 + 66, font(700, 38), TX); c.restore(); }
function noteBar(t) {
  const items = [[VO.m3 + 0.8, T_NIGHT0, 'No air: the sky stays black, even at noon', 190], [VO.m7b - 0.2, VO.m8, 'Deepest hole ever drilled on Earth ≈ 12 km', 450], [VO.m9, VO.m10, 'Core ≈ 4,000 km wide · planet 4,880 km across', 450], [VO.m10, VO.m11, "Magnetic field ≈ 1% of Earth's", 450]];
  for (const [a, b, s, y0] of items) { const k = seg(t, a, a + 0.4) * (1 - seg(t, b - 0.3, b)); if (k > 0) panel(k, y0, s); }
}
function speedo(t) {
  const a = seg(t, VO.m2 + 1.5, VO.m2 + 2.2) * (1 - seg(t, VO.m3 + 0.2, VO.m3 + 0.9)); if (a <= 0) return; const v = 4.3 * eo(seg(t, VO.m2 + 1, VO.m3 - 0.4));
  c.save(); c.globalAlpha = a; rr(50, 190, 620, 250, 20, PL, OR, 3); text('SPEED', 80, 245, font(500, 26, MONO), DIM, { ls: 2 }); text(v.toFixed(1), 80, 360, font(800, 130), TX); text('km/s', 330, 360, font(700, 52), OR); text('≈ 15,500 km/h', 80, 415, font(600, 30), DIM); c.restore();
}
function thermo(t) {
  const a = seg(t, VO.m3 + 0.3, VO.m3 + 1.0) * (1 - seg(t, VO.m5 - 0.6, VO.m5 - 0.1)); if (a <= 0) return; const sd = Math.sin(Math.PI * 2 * SUNU(t)), day = smoothstep(-0.12, 0.12, sd), T = -180 + 610 * day;
  c.save(); c.globalAlpha = a; const X = 870, Y0 = 560, Y1 = 1260, f = T0 => Y1 - (Y1 - Y0) * (T0 + 180) / 610;
  rr(X - 18, Y0 - 12, 36, Y1 - Y0 + 24, 18, 'rgba(4,8,20,0.8)', EDGE, 3); const g = c.createLinearGradient(0, Y0, 0, Y1); g.addColorStop(0, '#ff6a2a'); g.addColorStop(0.5, '#ffd080'); g.addColorStop(1, '#4fa8ff'); c.fillStyle = g; c.beginPath(); c.roundRect(X - 10, f(T), 20, Y1 - f(T) + 6, 10); c.fill();
  c.beginPath(); c.arc(X, Y1 + 20, 30, 0, 7); c.fillStyle = T > 125 ? '#ff6a2a' : '#4fa8ff'; c.fill();
  for (const [v, s] of [[430, 'DAY ≈ 430 °C'], [-180, 'NIGHT ≈ −180 °C']]) { c.strokeStyle = 'rgba(255,255,255,0.6)'; c.lineWidth = 2; c.beginPath(); c.moveTo(X - 28, f(v)); c.lineTo(X - 50, f(v)); c.stroke(); text(s, X - 60, f(v) + 9, font(700, 30), v > 0 ? OR : CY, { align: 'right', stroke: 'rgba(2,4,12,0.9)', lw: 7 }); }
  text(Math.round(T) + ' °C', X + 52, f(T) + 12, font(800, 40), TX, { stroke: 'rgba(2,4,12,0.9)', lw: 8 }); c.restore();
}
function daydial(t) {
  const a = seg(t, VO.m4, VO.m4 + 0.5) * (1 - seg(t, VO.m4b - 0.4, VO.m4b)); const b = seg(t, VO.m4b, VO.m4b + 0.5) * (1 - seg(t, VO.m5 - 0.7, VO.m5 - 0.2)); if (a > 0) {
    const k = clamp((SUNU(t) - 0.75)), ang = Math.PI * 2 * k - Math.PI / 2; c.save(); c.globalAlpha = a; rr(50, 190, 980, 250, 20, PL, OR, 3);
    c.strokeStyle = DIM; c.lineWidth = 3; c.beginPath(); c.arc(190, 315, 80, 0, 7); c.stroke(); c.fillStyle = '#ffd36a'; c.shadowColor = '#ffb040'; c.shadowBlur = 18; c.beginPath(); c.arc(190 + 80 * Math.cos(ang), 315 + 80 * Math.sin(ang), 17, 0, 7); c.fill(); c.shadowBlur = 0; c.fillStyle = '#7d8aa0'; c.beginPath(); c.arc(190, 315, 18, 0, 7); c.fill();
    text('ONE DAY (SUNRISE TO SUNRISE)', 330, 262, font(500, 24, MONO), DIM, { ls: 1 }); text('DAY ' + Math.round(176 * k), 330, 340, font(800, 76), TX); text('of 176 Earth days = 2 Mercury years', 330, 396, font(600, 30), OR); c.restore(); }
  if (b > 0) { const ang = Math.PI * 2 * 1.2 * seg(t, VO.m4b, VO.m4b + 6) * 0.9 - Math.PI / 2 + 0, days = Math.round(88 * clamp(seg(t, VO.m4b, VO.m4b + 5.2))); c.save(); c.globalAlpha = b; rr(50, 190, 980, 250, 20, PL, OR, 3);
    c.strokeStyle = DIM; c.lineWidth = 3; c.beginPath(); c.ellipse(190, 315, 100, 70, 0, 0, 7); c.stroke(); c.fillStyle = '#ffd36a'; c.shadowColor = '#ffb040'; c.shadowBlur = 20; c.beginPath(); c.arc(190, 315, 20, 0, 7); c.fill(); c.shadowBlur = 0;
    const th = Math.PI * 2 * clamp(seg(t, VO.m4b, VO.m4b + 5.2)) - Math.PI / 2; c.fillStyle = '#c9c2b8'; c.beginPath(); c.arc(190 + 100 * Math.cos(th), 315 + 70 * Math.sin(th), 11, 0, 7); c.fill();
    text('ONE YEAR (ONE ORBIT)', 330, 262, font(500, 24, MONO), DIM, { ls: 1 }); text(days + ' days', 330, 340, font(800, 76), TX); text('the fastest year of any planet', 330, 396, font(600, 30), OR); c.restore(); }
}
function iceLabel(t) {
  const a = seg(t, VO.m5 + 3, VO.m5 + 3.8) * (1 - seg(t, VO.m6 - 0.4, VO.m6 + 0.2)); if (a <= 0) return; const p = proj3(V3(0, -22, -95)); c.save(); c.globalAlpha = a;
  c.strokeStyle = '#9fe6ff'; c.lineWidth = 2; c.beginPath(); c.moveTo(p[0] + 20, p[1] - 10); c.lineTo(p[0] + 110, p[1] - 110); c.lineTo(p[0] + 330, p[1] - 110); c.stroke();
  text('WATER ICE', p[0] + 120, p[1] - 122, font(800, 38), '#bfefff', { stroke: 'rgba(2,4,12,0.9)', lw: 9 }); text('permanently shadowed crater', p[0] + 120, p[1] - 80, font(600, 26), TX, { stroke: 'rgba(2,4,12,0.9)', lw: 7 }); c.restore();
}
function flare(t) {
  let k = 0, P = null; if (t < VO.m2 + 6) { k = (1 - seg(t, VO.m2 + 3, VO.m2 + 6)) * seg(t, 0, 1); P = V3(-1700, 1700, -900); } else if (GRND(t) && SUNPOS && !(t >= VO.m7 - 0.5)) { k = SUNK; P = SUNPOS; } if (k <= 0.01 || !P) return;
  const p = proj3(P); if (p[2] > 1) return; c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(p[0], p[1], 0, p[0], p[1], 300); g.addColorStop(0, `rgba(255,240,200,${0.55 * k})`); g.addColorStop(1, 'rgba(255,200,120,0)'); c.fillStyle = g; c.fillRect(p[0] - 300, p[1] - 300, 600, 600);
  const h = c.createLinearGradient(p[0] - 560, 0, p[0] + 560, 0); h.addColorStop(0, 'rgba(255,220,160,0)'); h.addColorStop(0.5, `rgba(255,240,210,${0.75 * k})`); h.addColorStop(1, 'rgba(255,220,160,0)'); c.fillStyle = h; c.fillRect(p[0] - 560, p[1] - 3, 1120, 6); c.fillRect(p[0] - 300, p[1] - 1, 600, 2); c.restore();
}
function pullback(t) {
  const a = seg(t, CUT0 + 0.5, CUT0 + 1.2); if (a <= 0) return; c.save(); c.globalAlpha = a;
  const labs = [['Solid inner core', '≈ 2,000 km wide', 0.2, W('m12', 12)], ['Liquid outer core', 'the core is ≈ 4,000 km wide', 0.62, W('m12', 14)], ['Mantle + crust', 'a thin shell of rock', 0.93, W('m12', 18)]];
  labs.forEach(([n, v, f, tt0]) => { const p = proj3(V3(0, -9000 - CUTR * f, 1)); popIn(seg(t, tt0 - 0.2, tt0 + 0.3), p[0] + 40, p[1], () => { c.strokeStyle = '#ffffff'; c.lineWidth = 2; c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(p[0] + 60, p[1]); c.stroke(); text(n, p[0] + 70, p[1] + 4, font(700, 36), '#ffffff', { stroke: 'rgba(2,4,12,0.9)', lw: 9 }); text(v, p[0] + 70, p[1] + 40, font(600, 26), '#ffe9a0', { stroke: 'rgba(2,4,12,0.9)', lw: 7 }); }); });
  text('PROPORTIONS APPROXIMATE · THE CORE IS MOST OF THE PLANET', 540, 1700, font(500, 24), DIM, { align: 'center' }); c.restore();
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
function flash(t) { let k = 0; for (const ct of CROSS) { const d = t - ct; if (d > 0 && d < 0.5) k = Math.max(k, (1 - d / 0.5) * 0.28); } const di = t - VO.m3; if (di > 0 && di < 0.7) k = Math.max(k, 1 - di / 0.7); const f = Math.abs(t - CUT0); if (f < 0.35) k = Math.max(k, 1 - f / 0.35); if (k > 0) { c.save(); c.globalAlpha = k; c.fillStyle = f < 0.35 ? '#000' : '#ffffff'; c.fillRect(0, 0, PX, PY); c.restore(); } }
const glC = document.getElementById('gl');
function frameAt(T) {
  drawPaper(); c.clearRect(0, 0, PX, PY); const on3 = T < VO.c1 - 0.2; glC.style.opacity = on3 ? 1 : 0;
  if (on3) { setScene(T); camAt(T); renderer.render(scene, mainCam);
    c.save(); c.globalCompositeOperation = 'lighter'; c.filter = 'blur(18px)'; c.globalAlpha = 0.40; c.drawImage(glC, 0, 0); c.filter = 'blur(5px)'; c.globalAlpha = 0.20; c.drawImage(glC, 0, 0); c.restore();
    flare(T); topBar(T); title(T); speedo(T); thermo(T); daydial(T); noteBar(T); iceLabel(T); hud(T); gauge(T); shieldLabel(T); pullback(T); flash(T); }
  ctaCard(T); if (T < VO.c1 - 0.1) captions(T);
}
function buildEV() {
  const ev = [{ t: 0.3, type: 'whoosh', d: 0.6, pan: 0 }, { t: VO.m2 + 0.5, type: 'pull', d: VO.m3 - VO.m2 - 0.5, pan: 0 }, { t: VO.m3, type: 'impact', pan: 0 }, { t: VO.m3 + 1.0, type: 'sizzle', d: T_NIGHT0 - VO.m3 - 1, pan: 0 }, { t: T_NIGHT0 + 0.8, type: 'cold', d: 3, pan: 0 },
    { t: VO.m4, type: 'clock', d: VO.m4b - VO.m4 - 0.3, pan: 0 }, { t: VO.m4b, type: 'orbit', d: 5.2, pan: 0 }, { t: VO.m5, type: 'ice', d: VO.m6 - VO.m5, pan: 0 }, { t: VO.m6 + 1.2, type: 'latch', pan: 0 }, { t: VO.m6 + 1.6, type: 'seat', pan: 0, v: 0.8 },
    { t: VO.m7 - 0.2, type: 'crack', pan: 0 }, { t: VO.m7 + 0.4, type: 'drill', d: VO.m8 - VO.m7 - 0.4, pan: 0 }, { t: VO.m8, type: 'rumble', d: VO.m9 - VO.m8, pan: 0 }, { t: VO.m9 - 0.2, type: 'boom', pan: 0 }, { t: VO.m9 + 0.5, type: 'gurgle', d: VO.m11 - VO.m9 - 0.5, pan: 0 }, { t: VO.m10, type: 'hum', d: VO.m11 - VO.m10, pan: 0 },
    { t: VO.m11 - 0.2, type: 'boom', pan: 0 }, { t: VO.m11, type: 'heart', d: VO.m12 - VO.m11, pan: 0 }, { t: CUT0 - 0.2, type: 'whoosh', d: 1.2, pan: 0 }];
  for (const id of ['m7', 'm8', 'm9', 'm11']) ev.push({ t: VO[id], type: 'tick', pan: 0.2 });
  return ev.filter(e => e.t >= FROM && e.t < TO).sort((a, b) => a.t - b.t).map(e => ({ ...e, t: +(e.t - FROM).toFixed(4) }));
}
window.DUR = +(TO - FROM).toFixed(4); window.TEXTS = () => []; window.render = (t) => frameAt(FROM + t);
await Promise.all([[800, 20, 'Plex Sans'], [600, 20, 'Plex Sans'], [700, 20, 'Plex Sans'], [500, 20, 'Plex Sans'], [500, 20, 'Plex Mono']].map(([w, s, f]) => document.fonts.load(`${w} ${s}px "${f}"`, 'ABC abc 0123 ≈ °C ✓')));
await document.fonts.ready; window.EV = buildEV(); window.render(0); window.READY = true;
