// ---------- vector icons (line art in the film's paper/ink style), drawn in local coordinates around (0, 0) ----------
const inkS = (c, lw = 3.2, col = INK) => { c.lineWidth = lw; c.strokeStyle = col; c.lineJoin = 'round'; c.lineCap = 'round'; };
function icon(c, x, y, s, p, fn) { if (p <= 0) return; const k = back(clamp(p), 1.8) * s; c.save(); c.translate(x, y); c.scale(k, k); fn(); c.restore(); }
const fillStroke = (c, fill) => { if (fill) { c.fillStyle = fill; c.fill(); } c.stroke(); };
function icoPerson(c, x, y, s, p, { col = INK, fill = '#ffffff', tie = ACC } = {}) {
  icon(c, x, y, s, p, () => { inkS(c, 3.6, col); c.beginPath(); c.arc(0, -36, 26, 0, Math.PI * 2); fillStroke(c, fill);
    c.beginPath(); c.moveTo(-54, 58); c.quadraticCurveTo(-54, 2, 0, 2); c.quadraticCurveTo(54, 2, 54, 58); c.closePath(); fillStroke(c, fill);
    c.beginPath(); c.moveTo(-16, 4); c.lineTo(0, 30); c.lineTo(16, 4); c.stroke(); if (tie) { c.fillStyle = tie; c.beginPath(); c.moveTo(-6, 14); c.lineTo(6, 14); c.lineTo(9, 50); c.lineTo(0, 58); c.lineTo(-9, 50); c.closePath(); c.fill(); } });
}
function icoChip(c, x, y, s, p, { col = INK, fill = '#ffffff', glow = ACC, t = 0 } = {}) {
  icon(c, x, y, s, p, () => { inkS(c, 3.4, col); for (let i = 0; i < 5; i++) { const o = -40 + i * 20; c.beginPath(); c.moveTo(o, -56); c.lineTo(o, -76); c.moveTo(o, 56); c.lineTo(o, 76); c.moveTo(-56, o); c.lineTo(-76, o); c.moveTo(56, o); c.lineTo(76, o); c.stroke(); }
    c.beginPath(); c.roundRect(-56, -56, 112, 112, 12); fillStroke(c, fill); c.beginPath(); c.roundRect(-30, -30, 60, 60, 6); c.fillStyle = glow; c.globalAlpha = .18 + .12 * Math.sin(t * 3); c.fill(); c.globalAlpha = 1; c.stroke();
    c.beginPath(); c.moveTo(-12, -12); c.lineTo(12, -12); c.lineTo(12, 12); c.lineTo(-12, 12); c.closePath(); c.stroke(); });
}
function icoRack(c, x, y, s, p, { col = INK, fill = '#ffffff', t = 0 } = {}) {
  icon(c, x, y, s, p, () => { inkS(c, 3.4, col); c.beginPath(); c.roundRect(-48, -66, 96, 132, 10); fillStroke(c, fill);
    for (let i = 0; i < 4; i++) { c.beginPath(); c.roundRect(-38, -54 + i * 31, 76, 22, 4); fillStroke(c, '#eeeae0'); c.beginPath(); c.arc(24, -43 + i * 31, 4, 0, Math.PI * 2); c.fillStyle = (Math.floor(t * 2 + i) % 2) ? ACC : '#bbb'; c.fill(); c.beginPath(); c.moveTo(-28, -43 + i * 31); c.lineTo(4, -43 + i * 31); c.stroke(); } });
}
function icoBuilding(c, x, y, s, p, { col = INK, fill = '#ffffff', stroke = null } = {}) {
  icon(c, x, y, s, p, () => { inkS(c, 3.4, stroke || col); c.beginPath(); c.moveTo(-76, -22); c.lineTo(0, -74); c.lineTo(76, -22); c.closePath(); fillStroke(c, fill);
    c.beginPath(); c.rect(-70, -22, 140, 12); fillStroke(c, fill); for (let i = 0; i < 4; i++) { c.beginPath(); c.rect(-56 + i * 38, -10, 14, 56); fillStroke(c, fill); }
    c.beginPath(); c.rect(-78, 46, 156, 14); fillStroke(c, fill); c.beginPath(); c.arc(0, -42, 8, 0, Math.PI * 2); c.stroke(); });
}
function icoDome(c, x, y, s, p, { col = INK, fill = '#ffffff' } = {}) {
  icon(c, x, y, s, p, () => { inkS(c, 3.4, col); c.beginPath(); c.rect(-90, 30, 180, 22); fillStroke(c, fill); c.beginPath(); c.rect(-74, 4, 148, 26); fillStroke(c, fill);
    for (let i = 0; i < 7; i++) { c.beginPath(); c.moveTo(-66 + i * 22, 6); c.lineTo(-66 + i * 22, 28); c.stroke(); }
    c.beginPath(); c.rect(-34, -20, 68, 24); fillStroke(c, fill); c.beginPath(); c.arc(0, -20, 40, Math.PI, 0); c.closePath(); fillStroke(c, fill);
    for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(-24 + i * 24, -20); c.quadraticCurveTo(-24 + i * 14, -46, 0, -60); c.stroke(); }
    c.beginPath(); c.moveTo(0, -60); c.lineTo(0, -88); c.stroke(); c.beginPath(); c.moveTo(0, -88); c.lineTo(20, -82); c.lineTo(0, -76); c.fillStyle = RED; c.fill(); });
}
function icoNews(c, x, y, w, h, p, { redact = true, t = 0 } = {}) {
  if (p <= 0) return; const k = back(clamp(p), 1.5); c.save(); c.translate(x + w / 2, y + h / 2); c.scale(k, k); c.translate(-w / 2, -h / 2); inkS(c, 3.2);
  c.beginPath(); c.roundRect(0, 0, w, h, 8); fillStroke(c, '#ffffff'); c.fillStyle = INK; c.fillRect(18, 18, w - 36, 34); c.fillStyle = '#d9d6cc';
  c.fillRect(18, 70, w * .55, 14); c.fillRect(18, 94, w * .42, 14); c.fillStyle = '#e4e1d8'; c.fillRect(w * .62, 70, w * .3, 70); c.fillStyle = '#cfcbc0'; for (let i = 0; i < 7; i++) c.fillRect(18, 130 + i * 22, w - 36, 9);
  if (redact) { c.fillStyle = INK; for (const [a, b, ww] of [[18, 124, w * .5], [18 + w * .22, 168, w * .55], [18, 212, w * .4], [18 + w * .3, 256, w * .5]]) c.fillRect(a, b, ww * Math.min(1, seg(t, 0, 1)), 15); }
  c.restore();
}
function icoWall(c, x, y, w, h, p, { col = RED } = {}) {
  if (p <= 0) return; c.save(); c.globalAlpha = clamp(p); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.fillStyle = '#efdcd8'; c.fillRect(x, y, w, h); inkS(c, 2.4, col);
  const bh = 28; for (let r = 0; r * bh < h; r++) { c.beginPath(); c.moveTo(x, y + r * bh); c.lineTo(x + w, y + r * bh); c.stroke(); for (let k = (r % 2 ? 0 : 1); k * 36 < w + 36; k++) { c.beginPath(); c.moveTo(x + k * 36 - (r % 2 ? 18 : 0), y + r * bh); c.lineTo(x + k * 36 - (r % 2 ? 18 : 0), y + (r + 1) * bh); c.stroke(); } }
  c.restore(); c.save(); c.globalAlpha = clamp(p); inkS(c, 4, col); c.strokeRect(x, y, w, h); c.restore();
}
function icoScales(c, x, y, s, p, tilt = 0, { left = ACC, right = RED } = {}) {
  icon(c, x, y, s, p, () => { inkS(c, 4); c.beginPath(); c.moveTo(0, -80); c.lineTo(0, 62); c.moveTo(-36, 64); c.lineTo(36, 64); c.stroke(); c.beginPath(); c.arc(0, -84, 8, 0, Math.PI * 2); c.fillStyle = INK; c.fill();
    c.save(); c.translate(0, -76); c.rotate(tilt); c.beginPath(); c.moveTo(-96, 0); c.lineTo(96, 0); c.stroke();
    for (const [sx, col] of [[-96, left], [96, right]]) { c.save(); c.translate(sx, 0); c.rotate(-tilt); inkS(c, 2.6); c.beginPath(); c.moveTo(0, 0); c.lineTo(-34, 70); c.moveTo(0, 0); c.lineTo(34, 70); c.stroke(); inkS(c, 4, col); c.beginPath(); c.moveTo(-42, 70); c.quadraticCurveTo(0, 104, 42, 70); c.closePath(); fillStroke(c, col + '33'); c.restore(); }
    c.restore(); });
}
function icoShield(c, x, y, s, p, { col = RED, mark = '?' } = {}) {
  icon(c, x, y, s, p, () => { inkS(c, 4, col); c.setLineDash([10, 7]); c.beginPath(); c.moveTo(0, -66); c.quadraticCurveTo(46, -52, 56, -50); c.lineTo(56, 6); c.quadraticCurveTo(52, 46, 0, 70); c.quadraticCurveTo(-52, 46, -56, 6); c.lineTo(-56, -50); c.quadraticCurveTo(-46, -52, 0, -66); c.closePath(); fillStroke(c, '#fbeceb'); c.setLineDash([]);
    c.font = `700 70px ${SANS}`; c.fillStyle = col; c.textAlign = 'center'; c.fillText(mark, 0, 24); });
}
function icoMag(c, x, y, s, p, { col = INK } = {}) { icon(c, x, y, s, p, () => { inkS(c, 6, col); c.beginPath(); c.arc(-10, -10, 42, 0, Math.PI * 2); fillStroke(c, 'rgba(255,255,255,.55)'); c.beginPath(); c.moveTo(22, 22); c.lineTo(62, 62); c.stroke(); inkS(c, 3, ACC); c.beginPath(); c.arc(-10, -10, 28, 3.6, 5.2); c.stroke(); }); }
function icoPetition(c, x, y, s, p, t = 0) {
  icon(c, x, y, s, p, () => { for (let k = 2; k >= 0; k--) { c.save(); c.translate(k * 8, -k * 6); c.rotate(-0.05 * k); inkS(c, 3); c.beginPath(); c.roundRect(-62, -82, 124, 164, 6); fillStroke(c, '#ffffff'); c.restore(); }
    inkS(c, 2.6, GRAPH); for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(-44, -52 + i * 18); c.lineTo(44, -52 + i * 18); c.stroke(); }
    inkS(c, 3.2, ACC); c.beginPath(); const u = clamp(t); c.moveTo(-44, 52); for (let i = 0; i <= 28 * u; i++) c.lineTo(-44 + i * 3.1, 52 + Math.sin(i * .9) * 8 * (1 - i / 40)); c.stroke(); });
}
function icoSkyline(c, x, y, s, p, { col = INK, fill = '#ffffff' } = {}) {
  icon(c, x, y, s, p, () => { inkS(c, 3.2, col); const bs = [[-74, 70, 30], [-42, 100, 28], [-12, 58, 26], [16, 120, 26], [44, 82, 30]]; bs.forEach(([bx, bh, bw], i) => { c.beginPath(); c.rect(bx, 54 - bh, bw, bh); fillStroke(c, fill); for (let k = 0; k < 4; k++) { c.beginPath(); c.moveTo(bx + 6, 54 - bh + 14 + k * 20); c.lineTo(bx + bw - 6, 54 - bh + 14 + k * 20); c.stroke(); } });
    c.beginPath(); c.moveTo(-84, 54); c.lineTo(84, 54); c.stroke(); });
}
function candles(c, x0, x1, yT, yB, p, seed = 5) {
  const r = mulberry(seed), N = 30; let prev = yT + 20; c.save();
  for (let i = 0; i < N; i++) { const u = i / (N - 1); if (u > p) break; const base = yT + 20 + (yB - yT - 120) * (u < 0.15 ? ss(u / 0.15) * 0.04 : 0.04 + 0.96 * ss((u - 0.15) / 0.85)); const o = base + (r() - .35) * 26, cl = base + (r() - .55) * 26 + 6, hi = Math.min(o, cl) - r() * 16, lo = Math.max(o, cl) + r() * 16, X = lerp(x0, x1, u), down = cl > o;
    inkS(c, 2.4, down ? RED : ACC); c.beginPath(); c.moveTo(X, hi); c.lineTo(X, lo); c.stroke(); c.fillStyle = down ? RED : ACC; c.globalAlpha = .85; c.fillRect(X - 9, Math.min(o, cl), 18, Math.max(6, Math.abs(cl - o))); c.globalAlpha = 1; }
  c.restore();
}
function packets(c, t, pts, t0, t1, col = ACC, n = 3) {
  if (t < t0 || t > t1) return; for (let k = 0; k < n; k++) { const u = (((t - t0) * 0.35 + k / n) % 1), L = pts.length - 1, f = u * L, i = Math.min(L - 1, Math.floor(f)), q = f - i; const x = lerp(pts[i][0], pts[i + 1][0], q), y = lerp(pts[i][1], pts[i + 1][1], q);
    c.save(); c.translate(x, y); inkS(c, 2.4, col); c.fillStyle = '#fff'; c.beginPath(); c.roundRect(-11, -11, 22, 22, 4); fillStroke(c, '#ffffff'); c.fillStyle = col; c.globalAlpha = .5; c.fillRect(-5, -5, 10, 10); c.restore(); }
}
