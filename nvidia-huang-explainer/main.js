// Jensen Huang scandal explained · 2D case-file film (Hindi). Paper, ink, one accent (#0a84ff = reported / confirmed), red = unproven or denied.
// Page contract: window.render(t), window.DUR, window.EV, window.TEXTS, window.READY.
import { clamp, lerp, seg, eio, eo, ei, ss, back, mulberry } from '/core/lib.js';
const Q = new URLSearchParams(location.search);
const TLJ = await (await fetch('timeline.json')).json();
const FILM = TLJ.end, VO = TLJ.vo, DUR_ = TLJ.dur;
const FROM = +(Q.get('from') ?? 0), TO = +(Q.get('to') ?? FILM);
const SUBS = Q.get('subs') !== '0';
const PX = 1920, PY = 1080;
const PAPER = '#f6f5f0', INK = '#141414', GRAPH = '#5a5955', FAINT = '#8a8984', ACC = '#0a84ff', RED = '#c43c32';
const SANS = '"Plex Sans", "Noto Deva", sans-serif', MONO = '"Plex Mono", "Noto Deva", monospace';
const LOGO = new Image(); LOGO.src = 'logo.png'; await LOGO.decode();
const vs = id => VO[id], ve = id => VO[id] + DUR_[id];
// section windows (whole-film seconds)
const SEC = { s1: [0, VO.v2 - 0.3], s2: [VO.v2 - 0.1, VO.v3 - 0.3], s3: [VO.v3 - 0.1, VO.v4 - 0.3], s4: [VO.v4 - 0.1, VO.v5 - 0.3], s5: [VO.v5 - 0.1, VO.v6 - 0.3], s6: [VO.v6 - 0.1, VO.v7 - 0.3],
  s7: [VO.v7 - 0.1, VO.v8 - 0.3], s8: [VO.v8 - 0.1, VO.v9 - 0.3], s9: [VO.v9 - 0.1, VO.v10 - 0.3], s10: [VO.v10 - 0.1, VO.v11 - 0.4] };
const K = { hatch: [VO.v11 - 0.4, VO.v11 + 0.2], irisC: [VO.v11 + 0.2, VO.v11 + 1.0], logo: [VO.v11 + 0.3, VO.v11 + 1.0] };
const T_LIKE = VO.v11 + 0.1, T_SHARE = VO.v11 + 1.0, T_SUB = VO.v11 + 1.95;
// ---------- 2D: paper, labels, subtitles ----------
const bg = document.getElementById('bg').getContext('2d');
const ov = document.getElementById('ov').getContext('2d');
function proj(v, cam = mainCam) { const p = v.clone().project(cam); return [(p.x + 1) / 2 * PX, (1 - p.y) / 2 * PY, p.z]; }
function drawPaper() {
  bg.fillStyle = PAPER; bg.fillRect(0, 0, PX, PY);
  bg.strokeStyle = 'rgba(20,20,20,0.04)'; bg.lineWidth = 1;
  for (let x = 0; x <= PX; x += 40) { bg.beginPath(); bg.moveTo(x + .5, 0); bg.lineTo(x + .5, PY); bg.stroke(); }
  for (let y = 0; y <= PY; y += 40) { bg.beginPath(); bg.moveTo(0, y + .5); bg.lineTo(PX, y + .5); bg.stroke(); }
  bg.strokeStyle = 'rgba(20,20,20,0.15)';
  for (let x = 40; x < PX; x += 200) for (let y = 40; y < PY; y += 200) { bg.beginPath(); bg.moveTo(x - 5, y + .5); bg.lineTo(x + 6, y + .5); bg.moveTo(x + .5, y - 5); bg.lineTo(x + .5, y + 6); bg.stroke(); }
}
// entry: traced left to right; exit: wiped left to right (out = 0..1)
let CAPTURE = null;                 // window.TEXTS: records the text on screen in this frame (a whole text is reported from its first frame and no longer once its exit starts)
function wipeText(c, text, x, y, p, font, color, spacing = 0, out = 0) {
  if (p <= 0 || out >= 1) return 0;
  if (CAPTURE && out <= 0) { const px = +(/(\d+(?:\.\d+)?)px/.exec(font) || [0, 20])[1]; const w = textW(text, font, spacing); CAPTURE.push({ id: text, text, x0: Math.round(x), y0: Math.round(y - px), x1: Math.round(x + w), y1: Math.round(y + px * 0.3) }); }
  c.save(); c.font = font; c.fillStyle = color; c.textBaseline = 'alphabetic';
  if (spacing) c.letterSpacing = spacing + 'px';
  const w = c.measureText(text).width;
  const x0 = x - 4 + (w + 8) * eio(out), x1 = x - 4 + (w + 8) * eo(p);
  c.beginPath(); c.rect(x0, y - 200, Math.max(0, x1 - x0), 260); c.clip();
  c.fillText(text, x, y); c.restore(); return w;
}
function textW(text, font, spacing = 0) { ov.save(); ov.font = font; if (spacing) ov.letterSpacing = spacing + 'px'; const w = ov.measureText(text).width; ov.restore(); return w; }
function badge(c, x, y, label, p, accent = false, r = 15) {
  if (p <= 0) return;
  const s = back(p, 2.2);
  c.save(); c.translate(x, y); c.scale(s, s); c.beginPath(); c.arc(0, 0, r, 0, Math.PI * 2);
  if (accent) { c.fillStyle = ACC; c.fill(); c.fillStyle = '#fff'; } else { c.fillStyle = PAPER; c.fill(); c.lineWidth = 1.8; c.strokeStyle = INK; c.stroke(); c.fillStyle = INK; }
  c.font = `600 ${r * 1.08}px ${SANS}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(label, 0, 1); c.restore();
}
function dot(c, x, y, col = INK, r = 3.2) { c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fillStyle = col; c.fill(); }
function polyGrow(c, pts, p) {
  if (p <= 0) return null;
  const L = []; let tot = 0; for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); L.push(l); tot += l; }
  let rem = tot * clamp(p); c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); let end = pts[0];
  for (let i = 1; i < pts.length && rem > 0; i++) { const u = Math.min(1, rem / L[i - 1]); end = [lerp(pts[i - 1][0], pts[i][0], u), lerp(pts[i - 1][1], pts[i][1], u)]; c.lineTo(end[0], end[1]); rem -= L[i - 1]; }
  c.stroke(); return end;
}
// labels that follow a part: label placed beside the anchor at (dx, dy), a horizontal run + a leader to the anchor; shown within t0..t1, traced on entry, wiped on exit
function tag(c, t, [t0, t1], anchor, { dx, dy, name, spec, accent = false, bars = null }) {
  const u = t - t0; if (u <= 0 || t >= t1 + 0.45) return;
  const out = seg(t, t1, t1 + 0.4);
  const col = accent ? ACC : INK;
  const nameFont = `600 26px ${SANS}`;
  const nw = textW(name, nameFont, 1.4);
  const left = dx < 0;                      // when the label is left of the anchor, right-align the text to the bend
  const lx = anchor[0] + dx, ly = anchor[1] + dy;
  const tx = left ? lx - nw : lx + 12;
  c.save(); c.globalAlpha = 1 - out * 0.15;
  c.strokeStyle = col; c.lineWidth = 1.3;
  const knee = [left ? lx + 8 : lx, ly - 7];
  polyGrow(c, [anchor, knee, [left ? tx - 10 : tx + nw + 10, ly - 7]].slice(0, 2), seg(u, 0, 0.35) * (1 - out));
  if (seg(u, 0.05, 0.2) > 0 && out < 1) dot(c, anchor[0], anchor[1], col, 3.4 * back(seg(u, 0.02, 0.18), 2));
  wipeText(c, name, tx, ly, seg(u, 0.18, 0.5), nameFont, col, 1.4, out);
  if (spec) wipeText(c, spec, tx, ly + 25, seg(u, 0.3, 0.7), `400 19px ${MONO}`, GRAPH, 0, out);
  if (bars) drawBars(c, tx, ly + (spec ? 40 : 18), bars, seg(u, 0.25, 0.6) * (1 - out));
  c.restore();
}
// signal bars: n = current bar count (may be fractional; bars go hollow one by one as they drop)
function drawBars(c, x, y, n, p) {
  if (p <= 0) return;
  c.save(); c.globalAlpha *= p;
  c.font = `500 12px ${MONO}`; c.fillStyle = FAINT; c.letterSpacing = '2px'; c.fillText('SIGNAL', x, y + 22);
  for (let i = 0; i < 5; i++) {
    const h = 6 + i * 4, bx = x + 74 + i * 11, by = y + 24 - h;
    const f = clamp(n - i);
    c.strokeStyle = INK; c.lineWidth = 1.2; c.strokeRect(bx + .5, by + .5, 7, h);
    if (f > 0) { c.fillStyle = INK; c.fillRect(bx + .5, by + .5 + h * (1 - f), 7, h * f); }
  }
  c.restore();
}
// radiation arcs: outward from the antenna segment, k = strength 0..1
function arcs(c, p, away, t, k) {
  if (k <= 0.01) return;
  const ang = Math.atan2(away[1], away[0]);
  c.save(); c.strokeStyle = ACC;
  for (let i = 0; i < 3; i++) {
    const ph = ((t * 0.8 + i / 3) % 1);
    const r = 26 + ph * 90 * (0.35 + 0.65 * k);
    c.globalAlpha = k * (1 - ph) * 0.9; c.lineWidth = 2.2 * (1 - ph) + 0.6;
    c.beginPath(); c.arc(p[0], p[1], r, ang - 0.8, ang + 0.8); c.stroke();
  }
  c.restore();
}
// dimension line (two screen-space endpoints, offset off along the normal)
function dimLine(c, a, b, off, text, p = 1, al = 1, ticks = 0) {
  if (p <= 0 || al <= 0) return;
  c.save(); c.globalAlpha = al;
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy), nx = -dy / L * off, ny = dx / L * off;
  const A = [a[0] + nx, a[1] + ny], Bp = [b[0] + nx, b[1] + ny];
  const q1 = seg(p, 0, 0.3), q2 = seg(p, 0.15, 0.8), q3 = seg(p, 0.6, 1);
  c.strokeStyle = INK; c.fillStyle = INK; c.lineWidth = 1;
  if (off) { c.beginPath(); c.moveTo(a[0] + nx * 0.15, a[1] + ny * 0.15); c.lineTo(lerp(a[0] + nx * .15, A[0] + nx * .12, q1), lerp(a[1] + ny * .15, A[1] + ny * .12, q1));
    c.moveTo(b[0] + nx * 0.15, b[1] + ny * 0.15); c.lineTo(lerp(b[0] + nx * .15, Bp[0] + nx * .12, q1), lerp(b[1] + ny * .15, Bp[1] + ny * .12, q1)); c.stroke(); }
  const M0 = [(A[0] + Bp[0]) / 2, (A[1] + Bp[1]) / 2];
  c.lineWidth = 1.25; c.beginPath(); c.moveTo(lerp(M0[0], A[0], ss(q2)), lerp(M0[1], A[1], ss(q2))); c.lineTo(lerp(M0[0], Bp[0], ss(q2)), lerp(M0[1], Bp[1], ss(q2))); c.stroke();
  const ux = dx / L, uy = dy / L;
  if (ticks && q2 > 0) { c.lineWidth = 1; for (let i = 0; i <= ticks; i++) { const f = i / ticks; if (Math.abs(f - 0.5) > ss(q2) / 2 + 1e-6) continue; const P0 = [lerp(A[0], Bp[0], f), lerp(A[1], Bp[1], f)], hl = i % 5 === 0 ? 7 : 4; c.beginPath(); c.moveTo(P0[0] - uy * hl, P0[1] + ux * hl); c.lineTo(P0[0] + uy * hl, P0[1] - ux * hl); c.stroke(); } }
  if (q2 >= 1) for (const [P0, s] of [[A, 1], [Bp, -1]]) { c.beginPath(); c.moveTo(P0[0], P0[1]); c.lineTo(P0[0] + s * ux * 11 + uy * 3.5, P0[1] + s * uy * 11 - ux * 3.5); c.lineTo(P0[0] + s * ux * 11 - uy * 3.5, P0[1] + s * uy * 11 + ux * 3.5); c.closePath(); c.fill(); }
  if (q3 > 0 && text) {
    let ang = Math.atan2(dy, dx); if (ang > Math.PI / 2) ang -= Math.PI; if (ang < -Math.PI / 2) ang += Math.PI;
    c.translate(M0[0], M0[1]); c.rotate(ang);
    c.font = `500 24px ${MONO}`; const tw = c.measureText(text).width; c.fillStyle = PAPER; c.fillRect(-tw / 2 - 8, -12, tw + 16, 24);
    c.globalAlpha = al * ss(q3); c.fillStyle = INK; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, 0, 1);
  }
  c.restore();
}
// hatch pattern (the same as the plastic breaks), used for the "through the break" transition
function hatchFill(c, clipFn) {
  c.save(); c.beginPath(); clipFn(c); c.clip('evenodd');
  c.fillStyle = '#e0e0dc'; c.fillRect(0, 0, PX, PY);
  c.strokeStyle = '#8f8f8b'; c.lineWidth = 1.1;
  c.beginPath(); for (let k = -PY; k < PX + PY; k += 5) { c.moveTo(k, 0); c.lineTo(k - PY, PY); } c.stroke();
  c.restore();
}
// ---------- text scaling for the diagram layer (subtitles stay unscaled) ----------
let SCALE_ON = false; const FS = 1.16;
const scaleFont = f => SCALE_ON ? f.replace(/(\d+(?:\.\d+)?)px/, (m, n) => (+n <= 46 ? (+n * FS).toFixed(1) : n) + 'px') : f;
{ const w0 = wipeText, t0 = textW; wipeText = (c, text, x, y, p, font, color, spacing = 0, out = 0) => w0(c, text, x, y, p, scaleFont(font), color, spacing, out); textW = (text, font, spacing = 0) => t0(text, scaleFont(font), spacing); }
// ---------- drawing helpers ----------
const C = (c, txt, cx, y, p, font, col, spacing = 0, out = 0) => { const w = textW(txt, font, spacing); return wipeText(c, txt, cx - w / 2, y, p, font, col, spacing, out); };
function rbox(c, x, y, w, h, { fill = PAPER, stroke = INK, lw = 2.6, dash = null, r = 14, p = 1 } = {}) {
  if (p <= 0) return; const s = back(clamp(p), 1.6);
  c.save(); c.translate(x + w / 2, y + h / 2); c.scale(s, s); c.translate(-w / 2, -h / 2); c.beginPath(); c.roundRect(0, 0, w, h, r);
  c.fillStyle = fill; c.fill(); c.lineWidth = lw; c.strokeStyle = stroke; if (dash) c.setLineDash(dash); c.stroke(); c.restore();
}
function arrow(c, pts, p, { col = INK, lw = 3.2, dash = null, head = true } = {}) {
  if (p <= 0) return; c.save(); c.strokeStyle = col; c.fillStyle = col; c.lineWidth = lw; c.lineCap = 'round'; c.lineJoin = 'round'; if (dash) c.setLineDash(dash);
  const end = polyGrow(c, pts, p);
  if (head && p >= 0.98 && end) { const a = pts[pts.length - 2], b = pts[pts.length - 1], ang = Math.atan2(b[1] - a[1], b[0] - a[0]); c.setLineDash([]); c.beginPath(); c.moveTo(b[0], b[1]); c.lineTo(b[0] - 16 * Math.cos(ang - 0.4), b[1] - 16 * Math.sin(ang - 0.4)); c.lineTo(b[0] - 16 * Math.cos(ang + 0.4), b[1] - 16 * Math.sin(ang + 0.4)); c.closePath(); c.fill(); }
  c.restore();
}
function circle(c, x, y, r, p, { fill = PAPER, stroke = INK, lw = 3, dash = null } = {}) { if (p <= 0) return; const s = back(clamp(p), 1.8); c.save(); c.translate(x, y); c.scale(s, s); c.beginPath(); c.arc(0, 0, r, 0, Math.PI * 2); c.fillStyle = fill; c.fill(); c.lineWidth = lw; c.strokeStyle = stroke; if (dash) c.setLineDash(dash); c.stroke(); c.restore(); }
function stamp(c, t, t0, x, y, txt, col, size = 54, rot = -6) {
  const p = seg(t, t0, t0 + 0.28); if (p <= 0) return; const s = 1 + (1 - ss(p)) * 1.2; const f = `700 ${size}px ${SANS}`, w = textW(txt, f, 1) + 50;
  c.save(); c.globalAlpha = clamp(p * 2); c.translate(x, y); c.rotate(rot * Math.PI / 180); c.scale(s, s); c.strokeStyle = col; c.lineWidth = 6; c.strokeRect(-w / 2, -size * 0.85, w, size * 1.4);
  c.font = f; c.letterSpacing = '1px'; c.fillStyle = col; c.textAlign = 'center'; c.fillText(txt, 0, size * 0.12); c.restore();
}
const heading = (c, t, t0, txt, sub) => { wipeText(c, txt, 96, 150, seg(t, t0, t0 + 0.7), `700 66px ${SANS}`, INK, -0.5); if (sub) wipeText(c, sub, 98, 196, seg(t, t0 + 0.3, t0 + 0.9), `500 20px ${MONO}`, GRAPH, 1.5); };
const body = (c, t, t0, lines, x, y, size = 34, col = INK, gap = 0.18, lh = 1.5) => lines.forEach((ln, i) => wipeText(c, ln, x, y + i * size * lh, seg(t, t0 + i * gap, t0 + i * gap + 0.7), `400 ${size}px ${SANS}`, col, 0));
// ---------- persistent timeline band ----------
const DAYS = [[0, '29 अक्टूबर', 'रिपोर्ट', 'v2', 1], [14, '12 नवंबर', 'इस्तीफ़ा', 'v5', 1], [22, '20 नवंबर', 'बाज़ार गिरा', 'v7', 1], [25, '23 नवंबर', 'वापसी', 'v8', -1], [26, '24 नवंबर', 'कोई सबूत नहीं', 'v9', 1], [33, '1 दिसंबर', 'कांग्रेस', 'v9b', 1]];
const TLX = d => 170 + d / 33 * 1580, TLY = 830;
function timelineBand(c, t) {
  const p = seg(t, 12.4, 15.0) * (1 - seg(t, K.hatch[0] - 0.3, K.hatch[0])); if (p <= 0) return;
  c.save(); c.globalAlpha = 1; c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.moveTo(TLX(0) - 20, TLY); c.lineTo(lerp(TLX(0) - 20, TLX(33) + 20, eo(p)), TLY); c.stroke();
  DAYS.forEach(([d, date, lab, vid, side], i) => {
    const t0 = vid === 'v9b' ? vs('v9') + 18.0 : vs(vid) + 0.3, active = t >= t0, pp = seg(t, 13.5 + i * 0.25, 14.0 + i * 0.25); if (pp <= 0) return;
    const x = TLX(d); c.save(); c.translate(x, TLY); const s = back(pp, 2) * (active ? 1.0 : 0.7); c.scale(s, s); c.beginPath(); c.arc(0, 0, 11, 0, Math.PI * 2);
    c.fillStyle = active ? ACC : PAPER; c.fill(); c.lineWidth = 3; c.strokeStyle = active ? ACC : INK; c.stroke(); c.restore();
    const a = active ? 1 : 0.55; c.globalAlpha = a;
    const dF = `500 20px ${MONO}`, dw = textW(date, dF, 0.5), f = `600 22px ${SANS}`, lw = textW(lab, f, 0);
    const below = d === 26; const dy = below ? TLY + 44 : TLY - 26, dx = d === 25 ? x - dw + 14 : (below ? x - 14 : x - dw / 2);
    wipeText(c, date, dx, dy, pp, dF, active ? ACC : GRAPH, 0.5);
    const ly = below ? TLY + 80 : TLY + 44, lx = side < 0 ? x - lw + 14 : (below ? x - 14 : x - lw / 2);
    wipeText(c, lab, lx, ly, pp, f, active ? INK : GRAPH, 0); c.globalAlpha = 1;
  });
  c.restore();
}
const fade = (c, t, sec, fn) => { const [a, b] = sec; if (t < a - 0.05 || t > b + 0.05) return; const al = Math.min(1, seg(t, a, a + 0.25) + 0.001) * (1 - seg(t, b - 0.35, b)); c.save(); c.globalAlpha = clamp(al); fn(); c.restore(); };
// ---------- sections ----------
function s1(c, t) {
  const t0 = 0.9; C(c, 'एनवीडिया के सीईओ', 960, 360, seg(t, t0, t0 + 0.9), `700 120px ${SANS}`, INK, -1);
  C(c, 'जेन्सन हुआंग', 960, 520, seg(t, t0 + 0.5, t0 + 1.4), `700 150px ${SANS}`, ACC, -1);
  const f = `500 30px ${MONO}`; C(c, 'जासूसी का आरोप · इस्तीफ़ा · वापसी', 960, 640, seg(t, 6.0, 7.0), f, GRAPH, 1.5);
  C(c, '29 अक्टूबर से 1 दिसंबर 2026 तक का पूरा घटनाक्रम', 960, 706, seg(t, 8.0, 9.0), `400 30px ${SANS}`, GRAPH, 0);
}
function s2(c, t) {
  const a = SEC.s2[0] + 0.3; heading(c, t, a, 'पहला दावा', 'THE NEW YORK TIMES · 29 अक्टूबर 2026');
  rbox(c, 130, 260, 1000, 400, { p: seg(t, a + 0.3, a + 0.9), lw: 3 });
  body(c, t, a + 1.2, ['जेन्सन हुआंग एक जासूसी साज़िश', 'के निशाने पर थे, जिसमें चीन की', 'सरकार शामिल थी।'], 170, 340, 44, INK, 0.5);
  wipeText(c, 'स्रोत: अमेरिकी ख़ुफ़िया जानकारी से वाक़िफ़ अनाम लोग', 170, 620, seg(t, a + 6.0, a + 7.2), `500 20px ${MONO}`, GRAPH, 0);
  const p = seg(t, a + 11.5, a + 12.4); circle(c, 1370, 440, 78, p, { stroke: INK }); C(c, 'जेन्सन', 1370, 436, p, `600 28px ${SANS}`, INK); C(c, 'हुआंग', 1370, 472, p, `600 28px ${SANS}`, INK);
  rbox(c, 1250, 200, 240, 76, { p: seg(t, a + 12.2, a + 13), stroke: RED, dash: [8, 6] }); C(c, 'चीन की सरकार', 1370, 248, seg(t, a + 12.4, a + 13.2), `600 28px ${SANS}`, RED);
  arrow(c, [[1370, 280], [1370, 356]], seg(t, a + 12.8, a + 13.8), { col: RED, dash: [10, 8] });
  stamp(c, t, a + 13.4, 1370, 600, 'अभी दावा', RED, 44, -5);
}
function s3(c, t) {
  const a = SEC.s3[0] + 0.3; heading(c, t, a, 'एलिस हुआंग कौन?', 'ALICE HUANG · MEGASPEED · जेन्सन हुआंग');
  const J = [420, 480], A = [960, 480], M = [1480, 330], S = [1480, 640];
  circle(c, ...J, 88, seg(t, a + 0.4, a + 1.0)); C(c, 'जेन्सन', J[0], J[1] - 6, seg(t, a + 0.6, a + 1.2), `600 30px ${SANS}`, INK); C(c, 'हुआंग', J[0], J[1] + 30, seg(t, a + 0.6, a + 1.2), `600 30px ${SANS}`, INK);
  circle(c, ...A, 88, seg(t, a + 0.8, a + 1.4)); C(c, 'एलिस', A[0], A[1] - 6, seg(t, a + 1.0, a + 1.6), `600 30px ${SANS}`, INK); C(c, 'हुआंग', A[0], A[1] + 30, seg(t, a + 1.0, a + 1.6), `600 30px ${SANS}`, INK);
  rbox(c, M[0] - 150, M[1] - 48, 300, 96, { p: seg(t, a + 2.0, a + 2.8) }); C(c, 'मेगास्पीड', M[0], M[1] - 4, seg(t, a + 2.3, a + 3.0), `700 32px ${SANS}`, INK); C(c, 'सिंगापुर की कंपनी', M[0], M[1] + 30, seg(t, a + 2.5, a + 3.2), `400 22px ${SANS}`, GRAPH);
  arrow(c, [[A[0] + 92, A[1] - 30], [M[0] - 154, M[1] + 20]], seg(t, a + 3.0, a + 4.0), { head: false }); wipeText(c, 'पूर्व अधिकारी', 1120, 330, seg(t, a + 3.6, a + 4.4), `500 22px ${SANS}`, GRAPH);
  // no relation (text at 41.19)
  const b = 41.19 - 0.2; wipeText(c, 'कोई रिश्तेदारी नहीं · सिर्फ़ उपनाम एक जैसा', 440, 650, seg(t, b, b + 1.2), `500 24px ${SANS}`, GRAPH);
  // admitted affair (46.4)
  const d = 46.4; arrow(c, [[J[0] + 92, J[1]], [A[0] - 92, A[1]]], seg(t, d, d + 0.9), { col: ACC, head: false, lw: 4.5 }); C(c, 'विवाहेतर संबंध', 690, 446, seg(t, d + 0.5, d + 1.3), `700 26px ${SANS}`, ACC); C(c, 'उन्होंने ख़ुद माना', 690, 520, seg(t, d + 1.0, d + 1.8), `500 22px ${SANS}`, ACC);
  // suspected recruitment (53.44)
  const e = 53.44; rbox(c, S[0] - 170, S[1] - 48, 340, 96, { p: seg(t, e, e + 0.7), stroke: RED, dash: [8, 6] }); C(c, 'चीन की ख़ुफ़िया एजेंसी', S[0], S[1] + 8, seg(t, e + 0.2, e + 1.0), `700 26px ${SANS}`, RED);
  arrow(c, [[A[0] + 70, A[1] + 56], [S[0] - 176, S[1] - 10]], seg(t, e + 0.8, e + 1.8), { col: RED, dash: [10, 8] }); wipeText(c, 'शक: भर्ती किया', 1090, 640, seg(t, e + 1.4, e + 2.2), `600 24px ${SANS}`, RED);
  stamp(c, t, e + 3.4, 1280, 760, 'साबित नहीं', RED, 40, -4);
}
function s4(c, t) {
  const a = SEC.s4[0] + 0.3; heading(c, t, a, 'चिप्स का सवाल', 'NVIDIA · MEGASPEED · चीन');
  const N = [300, 470], M = [800, 470], X = [1560, 470];
  rbox(c, N[0] - 150, N[1] - 60, 300, 120, { p: seg(t, a + 0.5, a + 1.2) }); C(c, 'एनवीडिया', N[0], N[1] - 4, seg(t, a + 0.8, a + 1.5), `700 34px ${SANS}`, INK); C(c, 'एआई चिप्स', N[0], N[1] + 34, seg(t, a + 1.0, a + 1.7), `400 24px ${SANS}`, GRAPH);
  rbox(c, M[0] - 160, M[1] - 60, 320, 120, { p: seg(t, a + 1.8, a + 2.5) }); C(c, 'मेगास्पीड', M[0], M[1] - 4, seg(t, a + 2.1, a + 2.8), `700 34px ${SANS}`, INK); C(c, 'सिंगापुर', M[0], M[1] + 34, seg(t, a + 2.3, a + 3.0), `400 24px ${SANS}`, GRAPH);
  rbox(c, X[0] - 150, X[1] - 60, 300, 120, { p: seg(t, a + 4.0, a + 4.7), stroke: RED, dash: [8, 6] }); C(c, 'चीन', X[0], X[1] + 10, seg(t, a + 4.3, a + 5.0), `700 38px ${SANS}`, RED);
  arrow(c, [[N[0] + 154, N[1]], [M[0] - 164, M[1]]], seg(t, a + 2.4, a + 3.4), { col: INK });
  arrow(c, [[M[0] + 164, M[1]], [X[0] - 154, X[1]]], seg(t, a + 5.0, a + 6.4), { col: RED, dash: [12, 9], lw: 4 });
  wipeText(c, 'आरोप:', 1010, 410, seg(t, a + 5.8, a + 6.8), `600 24px ${SANS}`, RED); wipeText(c, 'पहुँचाने में मदद', 1010, 446, seg(t, a + 6.0, a + 7.0), `600 24px ${SANS}`, RED);
  // the barrier
  const bp = seg(t, a + 7.2, a + 8.2); if (bp > 0) { c.save(); c.globalAlpha = bp; c.beginPath(); c.rect(1210, 330, 36, 280); c.clip(); c.fillStyle = '#e8d7d4'; c.fillRect(1210, 330, 36, 280); c.strokeStyle = RED; c.lineWidth = 3; c.strokeRect(1210, 330, 36, 280); c.beginPath(); for (let k = -300; k < 300; k += 14) { c.moveTo(1210, 330 + k + 300); c.lineTo(1246, 330 + k + 264); } c.stroke(); c.restore(); }
  C(c, 'अमेरिका की निर्यात पाबंदी', 1228, 300, seg(t, a + 7.6, a + 8.6), `700 24px ${SANS}`, RED);
  const d = 75.36; rbox(c, 260, 650, 1400, 80, { p: seg(t, d, d + 0.8), lw: 2.4, stroke: GRAPH });
  C(c, 'मेगास्पीड: "ये दावे सबूतों पर आधारित नहीं हैं"', 960, 702, seg(t, d + 0.4, d + 1.4), `600 30px ${SANS}`, INK);
  wipeText(c, 'अमेरिका और सिंगापुर में मेगास्पीड की जाँच हो चुकी है', 260, 770, seg(t, a + 12, a + 13.2), `400 22px ${SANS}`, GRAPH);
}
function s5(c, t) {
  const a = SEC.s5[0] + 0.3; heading(c, t, a, '12 नवंबर: इस्तीफ़ा', 'NVIDIA बोर्ड की घोषणा');
  const L = [420, 470], R = [1260, 470];
  rbox(c, L[0] - 230, L[1] - 95, 460, 190, { p: seg(t, a + 0.5, a + 1.2) }); C(c, 'सीईओ · प्रेसिडेंट · बोर्ड सदस्य', L[0], L[1] - 40, seg(t, a + 0.9, a + 1.8), `500 22px ${SANS}`, GRAPH); C(c, 'जेन्सन हुआंग', L[0], L[1] + 22, seg(t, a + 1.1, a + 2.0), `700 44px ${SANS}`, INK);
  const sp = seg(t, a + 3.6, a + 4.4); if (sp > 0) { c.save(); c.strokeStyle = RED; c.lineWidth = 8; c.lineCap = 'round'; c.beginPath(); c.moveTo(L[0] - 210, L[1] + 70); c.lineTo(lerp(L[0] - 210, L[0] + 210, eo(sp)), lerp(L[1] + 70, L[1] - 70, eo(sp))); c.stroke(); c.restore(); }
  stamp(c, t, a + 4.2, L[0], 690, 'इस्तीफ़ा', RED, 56, -4);
  const k = 91.91; arrow(c, [[L[0] + 240, L[1]], [R[0] - 244, R[1]]], seg(t, k, k + 1.0), { col: ACC, lw: 4 });
  rbox(c, R[0] - 240, R[1] - 95, 480, 190, { p: seg(t, k + 0.8, k + 1.5), stroke: ACC, lw: 3.4 }); C(c, 'अंतरिम सीईओ', R[0], R[1] - 34, seg(t, k + 1.2, k + 2.0), `500 24px ${SANS}`, ACC); C(c, 'कोलेट क्रेस', R[0], R[1] + 28, seg(t, k + 1.4, k + 2.2), `700 44px ${SANS}`, INK);
}
function s6(c, t) {
  const a = SEC.s6[0] + 0.3; heading(c, t, a, 'क्या साबित हुआ?', 'इसी दिन और उसके बाद की प्रतिक्रियाएँ');
  const cards = [[98.28, 'अमेरिकी न्याय विभाग', 'अटॉर्नी जनरल: नतीजे पर नहीं पहुँचे कि एलिस हुआंग जासूस थीं'], [107.96, 'सिंगापुर', 'जासूसी की जाँच नहीं की'], [112.89, 'चीन', 'आरोप बेबुनियाद']];
  cards.forEach(([t0, who, what], i) => { const x = 130 + i * 580, w = 540; rbox(c, x, 280, w, 330, { p: seg(t, t0, t0 + 0.7) }); wipeText(c, who, x + 28, 344, seg(t, t0 + 0.3, t0 + 1.0), `700 36px ${SANS}`, INK, 0);
    const words = what.split(' '); let line = '', ln = [], f = `400 30px ${SANS}`; words.forEach(w2 => { if (textW(line + ' ' + w2, f, 0) > w - 56 && line) { ln.push(line); line = w2; } else line = (line + ' ' + w2).trim(); }); ln.push(line);
    ln.forEach((l, j) => wipeText(c, l, x + 28, 410 + j * 46, seg(t, t0 + 0.6 + j * 0.2, t0 + 1.4 + j * 0.2), f, GRAPH, 0)); });
  stamp(c, t, 116.59, 960, 720, 'अब तक आरोप तय नहीं', RED, 54, -3);
}
function s7(c, t) {
  const a = SEC.s7[0] + 0.3; heading(c, t, a, 'बाज़ार पर असर', 'NVIDIA का बाज़ार मूल्य · योजनाबद्ध ग्राफ़');
  const x0 = 230, x1 = 1330, yT = 270, yB = 700; c.save(); c.strokeStyle = GRAPH; c.lineWidth = 2; c.beginPath(); c.moveTo(x0, yT - 20); c.lineTo(x0, yB); c.lineTo(x1 + 40, yB); c.stroke(); c.restore();
  const pts = []; for (let i = 0; i <= 60; i++) { const u = i / 60; pts.push([lerp(x0 + 20, x1, u), yT + 20 + (yB - yT - 160) * (u < 0.18 ? ss(u / 0.18) * 0.04 : 0.04 + 0.96 * ss((u - 0.18) / 0.82)) + Math.sin(u * 40) * 4 * u]); }
  c.save(); c.strokeStyle = ACC; c.lineWidth = 5; c.lineJoin = 'round'; polyGrow(c, pts, eio(seg(t, a + 1.5, a + 9.5))); c.restore();
  wipeText(c, 'शिखर · 6 अक्टूबर', x0 + 10, yT - 24, seg(t, a + 1.0, a + 2.0), `600 24px ${SANS}`, INK); dot(c, pts[0][0], pts[0][1], INK, 6);
  const pe = seg(t, a + 9.0, a + 9.8); if (pe > 0) { dot(c, pts[60][0], pts[60][1], RED, 8 * back(pe, 2)); wipeText(c, '20 नवंबर', pts[60][0] - 40, pts[60][1] + 40, pe, `600 24px ${SANS}`, INK); }
  const bp = seg(t, a + 9.8, a + 11.0); if (bp > 0) { c.save(); c.globalAlpha = bp; c.strokeStyle = RED; c.fillStyle = RED; c.lineWidth = 3; c.setLineDash([8, 6]); c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); c.lineTo(1420, pts[0][1]); c.moveTo(pts[60][0], pts[60][1]); c.lineTo(1420, pts[60][1]); c.stroke(); c.setLineDash([]);
    c.beginPath(); c.moveTo(1400, pts[0][1]); c.lineTo(1400, pts[60][1]); c.stroke(); c.restore(); }
  C(c, '≈ 2.7 ट्रिलियन $', 1640, (pts[0][1] + pts[60][1]) / 2 - 10, seg(t, a + 10.0, a + 11.0), `700 40px ${SANS}`, RED); C(c, 'की गिरावट', 1640, (pts[0][1] + pts[60][1]) / 2 + 40, seg(t, a + 10.3, a + 11.3), `500 28px ${SANS}`, GRAPH);
}
function s8(c, t) {
  const a = SEC.s8[0] + 0.3; heading(c, t, a, '23 नवंबर: वापसी', 'बोर्ड ने सभी पद बहाल किए');
  const p = seg(t, a + 0.4, a + 1.6); C(c, 'इस्तीफ़ा · 12 नवंबर', 420, 360, p, `600 30px ${SANS}`, INK); C(c, 'बहाली · 23 नवंबर', 1500, 360, p, `600 30px ${SANS}`, ACC);
  circle(c, 420, 450, 16, p, { fill: INK }); circle(c, 1500, 450, 16, p, { fill: ACC, stroke: ACC });
  const dp = seg(t, a + 1.2, a + 2.6); if (dp > 0) dimLine(c, [420, 450], [1500, 450], 0, '11 दिन', dp, 1, 0);
  const b = 140.33; rbox(c, 200, 570, 700, 200, { p: seg(t, b, b + 0.8) }); C(c, '1.78 लाख+', 550, 665, seg(t, b + 0.4, b + 1.2), `700 64px ${SANS}`, ACC); C(c, 'वापसी की माँग वाले खुले पत्र पर दस्तख़त', 550, 722, seg(t, b + 0.8, b + 1.6), `400 24px ${SANS}`, GRAPH);
  const d = 147.0; rbox(c, 1020, 570, 700, 200, { p: seg(t, d, d + 0.8), stroke: RED }); C(c, 'दोनों दलों के सांसद', 1370, 665, seg(t, d + 0.4, d + 1.2), `700 42px ${SANS}`, RED); C(c, 'बहाली के फ़ैसले की आलोचना', 1370, 722, seg(t, d + 0.8, d + 1.6), `400 24px ${SANS}`, GRAPH);
}
function s9(c, t) {
  const a = SEC.s9[0] + 0.3; heading(c, t, a, 'ताज़ा स्थिति', 'अमेरिकी कांग्रेस और ख़ुफ़िया एजेंसियाँ');
  rbox(c, 150, 270, 1200, 300, { p: seg(t, a + 0.3, a + 1.0), lw: 3 }); wipeText(c, '24 नवंबर · कांग्रेस के स्टाफ़ को ब्रीफ़िंग', 190, 330, seg(t, a + 0.6, a + 1.6), `500 22px ${MONO}`, GRAPH, 0.5);
  body(c, t, a + 1.8, ['इस बात का कोई सबूत नहीं कि चीनी एजेंसी ने', 'एलिस हुआंग को संबंध शुरू करने या', 'जेन्सन हुआंग की जासूसी करने को कहा था'], 190, 400, 38, INK, 1.2);
  const b = 169.84; rbox(c, 150, 620, 1200, 160, { p: seg(t, b, b + 0.8), stroke: ACC, lw: 3.6 }); wipeText(c, 'अब · अमेरिकी कांग्रेस', 190, 680, seg(t, b + 0.4, b + 1.2), `500 22px ${MONO}`, ACC, 0.5); wipeText(c, 'जेन्सन हुआंग सवालों का सामना कर रहे हैं', 190, 740, seg(t, b + 0.7, b + 1.7), `700 40px ${SANS}`, INK);
  const sp = seg(t, a + 14, a + 15); if (sp > 0) circle(c, 1620, 420, 130, sp, { stroke: RED, dash: [10, 8] }), C(c, 'सबूत', 1620, 410, sp, `700 40px ${SANS}`, RED), C(c, 'नहीं मिला', 1620, 460, sp, `700 40px ${SANS}`, RED);
}
function s10(c, t) {
  const a = SEC.s10[0] + 0.3; heading(c, t, a, 'निचोड़', 'क्या माना गया, क्या अब तक साबित नहीं');
  const L = [130, 270, 760, 400], R = [1030, 270, 760, 400];
  rbox(c, L[0], L[1], L[2], L[3], { p: seg(t, a + 0.3, a + 1.0), stroke: ACC, lw: 3.6 }); wipeText(c, 'ख़ुद स्वीकार किया', L[0] + 40, L[1] + 70, seg(t, a + 0.7, a + 1.6), `700 36px ${SANS}`, ACC); body(c, t, a + 1.6, ['निजी (विवाहेतर) संबंध', 'कर्मचारियों को लिखकर माना'], L[0] + 40, L[1] + 150, 32, INK, 0.5);
  rbox(c, R[0], R[1], R[2], R[3], { p: seg(t, a + 3.0, a + 3.7), stroke: RED, dash: [10, 8], lw: 3.6 }); wipeText(c, 'अभी साबित नहीं', R[0] + 40, R[1] + 70, seg(t, a + 3.4, a + 4.3), `700 36px ${SANS}`, RED); body(c, t, 185.49 - 0.5, ['जासूसी का दावा', 'चीनी एजेंसी का निर्देश'], R[0] + 40, R[1] + 150, 32, INK, 0.5);
  wipeText(c, 'जाँच जारी है · हर नए दावे को परखकर मानिए', 130, 790, seg(t, 185.49, 186.5), `600 36px ${SANS}`, INK);
}
// ---------- subtitles, end card, frame ----------
// ---------- Subtitles: bottom-left plate, Hindi (the film's language), up to two lines ----------
function wrap(text, font, maxW) {
  const words = text.split(' '), lines = []; let cur = '';
  for (const w of words) { const t = cur ? cur + ' ' + w : w; if (cur && textW(t, font, 0.3) > maxW) { lines.push(cur); cur = w; } else cur = t; }
  lines.push(cur); return lines;
}
function subtitles(c, t) {
  if (!SUBS) return;
  const s = TLJ.subs.find(s => t >= s.t0 && t < s.t1); if (!s) return;
  const a = Math.min(1, (t - s.t0) / 0.12, (s.t1 - t) / 0.12);
  const f = `400 31px ${SANS}`, lines = wrap(s.hi, f, 1640);
  const w = Math.max(...lines.map(l => textW(l, f, 0))), h = 24 + lines.length * 46;
  const y0 = 1040 - h;
  c.save(); c.globalAlpha = clamp(a);
  c.fillStyle = 'rgba(246,245,240,0.9)'; c.fillRect(48, y0, w + 44, h);
  c.fillStyle = INK; c.fillRect(48, y0, 3, h);
  c.font = f; c.fillStyle = INK;
  lines.forEach((l, i) => c.fillText(l, 72, y0 + 16 + 30 + i * 46));
  c.restore();
}
const P = (x, y, z) => proj(V3(x, y, z));
const wp = (L, p) => V3(...p).applyMatrix4(L.g.matrixWorld);
const PL = (L, p) => proj(wp(L, p));
// ---------- Closing frame: logo + LIKE / SHARE / SUBSCRIBE (line-art icons, ink only) ----------
const P_LIKE = ['M8 46 H30 V94 H8 Z', 'M34 94 V48 L50 12 Q62 6 64 20 L58 40 H90 Q102 42 99 54 L92 84 Q90 94 78 94 Z'];
const P_BELL = 'M0 -26 C-20 -26 -27 -6 -27 12 L-34 26 H34 L27 12 C27 -6 20 -26 0 -26 Z';
function drawCard(c, T) {
  const cx = 520, cy = 470, lp = seg(T, K.logo[0], K.logo[1]), R = 215 * back(lp, 1.7);
  if (lp > 0) { c.save(); c.beginPath(); c.arc(cx, cy, Math.max(1, R * 0.985), 0, Math.PI * 2); c.clip(); c.drawImage(LOGO, cx - R, cy - R, 2 * R, 2 * R); c.restore();
    c.save(); c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.arc(cx, cy, R + 8, 0, Math.PI * 2); c.stroke(); c.restore(); }
  { const f = `700 66px ${SANS}`, w = textW('ZAPZAPPER', f, 4); wipeText(c, 'ZAPZAPPER', cx - w / 2, cy + 215 + 92, seg(T, K.logo[1], K.logo[1] + 0.7), f, INK, 4, 0); }
  const rows = [['लाइक', 340, T_LIKE], ['शेयर', 500, T_SHARE], ['सब्सक्राइब', 660, T_SUB]], ix = 1010, tx = 1100;
  rows.forEach(([word, y, t0], k) => {
    const p = seg(T, t0 - 0.05, t0 + 0.4); if (p <= 0) return;
    c.save(); c.strokeStyle = INK; c.lineWidth = 3.2; c.fillStyle = PAPER; const s = back(seg(T, t0 - 0.1, t0 + 0.3), 2);
    c.translate(ix, y - 40); c.scale(1.5 * s, 1.5 * s); c.translate(-52, -52);
    if (k === 0) { const press = Math.sin(Math.PI * seg(T, t0 + 0.05, t0 + 0.45)); c.translate(0, press * 8); P_LIKE.forEach(d => { const q = new Path2D(d); c.fill(q); c.stroke(q); }); }
    if (k === 1) { c.beginPath(); c.moveTo(82, 22); c.lineTo(26, 52); c.lineTo(82, 82); c.stroke(); [[82, 22], [26, 52], [82, 82]].forEach(([x, y2]) => { c.beginPath(); c.arc(x, y2, 15, 0, Math.PI * 2); c.fill(); c.stroke(); }); }
    c.restore();
    wipeText(c, word, tx, y, p, `600 ${word === 'सब्सक्राइब' ? 84 : 100}px ${SANS}`, INK, -1, 0);
    if (k === 2) {   // a pill outline under SUBSCRIBE, pressed once, and the bell rings
      const q = seg(T, t0 + 0.1, t0 + 0.6); if (q > 0) { c.save(); c.strokeStyle = INK; c.lineWidth = 3; const w = textW('सब्सक्राइब', `600 84px ${SANS}`, -1) + 60, h = 130; c.beginPath(); c.roundRect(tx - 30, y - 98, w * eo(q), h, 65); c.stroke(); c.restore(); }
      const bp = seg(T, t0 + 0.2, t0 + 0.55); if (bp > 0) { const bx = tx + textW('सब्सक्राइब', `600 84px ${SANS}`, -1) + 120, by = y - 36, ring = Math.sin((T - t0 - 0.3) * 26) * 0.5 * Math.exp(-(T - t0 - 0.3) * 1.6) * (T > t0 + 0.3 ? 1 : 0);
        c.save(); c.translate(bx, by - 28); c.rotate(ring); c.scale(1.8 * back(bp, 2), 1.8 * back(bp, 2)); c.strokeStyle = INK; c.lineWidth = 2.4; c.fillStyle = PAPER; const bl = new Path2D(P_BELL); c.fill(bl); c.stroke(bl); c.beginPath(); c.arc(0, 34, 7, 0, Math.PI * 2); c.fill(); c.stroke(); c.restore(); }
    }
  });
}

function thumbOverlay(c) {
  SCALE_ON = false;
  c.save(); c.fillStyle = INK; c.fillRect(90, 110, 12, 560); c.restore();
  wipeText(c, 'एनवीडिया के सीईओ', 130, 230, 1, `700 120px ${SANS}`, INK, -1);
  wipeText(c, 'जेन्सन हुआंग', 130, 400, 1, `700 190px ${SANS}`, ACC, -2);
  wipeText(c, 'सच क्या है?', 130, 590, 1, `700 150px ${SANS}`, INK, -1);
  stamp(c, 99, 0, 1380, 800, 'अभी साबित नहीं', RED, 84, -4);
  circle(c, 1500, 330, 150, 1, { stroke: RED, dash: [16, 12], lw: 7 }); C(c, 'जासूसी', 1500, 320, 1, `700 70px ${SANS}`, RED); C(c, 'का दावा?', 1500, 410, 1, `700 70px ${SANS}`, RED);
  const R = 74, cx = 170, cy = 930; c.save(); c.beginPath(); c.arc(cx, cy, R * 0.985, 0, Math.PI * 2); c.clip(); c.drawImage(LOGO, cx - R, cy - R, 2 * R, 2 * R); c.restore();
  c.save(); c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.arc(cx, cy, R + 6, 0, Math.PI * 2); c.stroke(); c.restore();
  c.save(); c.font = `700 46px ${SANS}`; c.letterSpacing = '3px'; c.fillStyle = INK; c.fillText('ZAPZAPPER', 280, 948); c.restore();
}
function frameAt(T) {
  drawPaper(); ov.clearRect(0, 0, PX, PY);
  if (Q.get('thumb')) { thumbOverlay(ov); return; }
  if (T < K.hatch[1]) {
    SCALE_ON = true;
    timelineBand(ov, T);
    fade(ov, T, SEC.s1, () => s1(ov, T)); fade(ov, T, SEC.s2, () => s2(ov, T)); fade(ov, T, SEC.s3, () => s3(ov, T)); fade(ov, T, SEC.s4, () => s4(ov, T)); fade(ov, T, SEC.s5, () => s5(ov, T));
    fade(ov, T, SEC.s6, () => s6(ov, T)); fade(ov, T, SEC.s7, () => s7(ov, T)); fade(ov, T, SEC.s8, () => s8(ov, T)); fade(ov, T, SEC.s9, () => s9(ov, T)); fade(ov, T, SEC.s10, () => s10(ov, T));
    SCALE_ON = false;
  } else drawCard(ov, T);
  if (T > K.hatch[0] && T < K.irisC[0]) { ov.save(); ov.globalAlpha = ss(seg(T, K.hatch[0], K.hatch[1])); hatchFill(ov, c => c.rect(0, 0, PX, PY)); ov.restore(); }
  if (T >= K.irisC[0] && T < K.irisC[1]) {
    const o = [520, 470], r = 1700 * ei(seg(T, K.irisC[0], K.irisC[1])) + 2;
    hatchFill(ov, c => { c.rect(0, 0, PX, PY); c.moveTo(o[0] + r, o[1]); c.arc(o[0], o[1], r, 0, Math.PI * 2); });
    ov.save(); ov.strokeStyle = INK; ov.lineWidth = 2; ov.beginPath(); ov.arc(o[0], o[1], r, 0, Math.PI * 2); ov.stroke(); ov.restore();
  }
  subtitles(ov, T);
}
function buildEV() {
  const ev = [];
  [[0.9, 'type'], [SEC.s2[0] + 0.3, 'type'], [SEC.s3[0] + 0.3, 'type'], [SEC.s4[0] + 0.3, 'type'], [SEC.s5[0] + 0.3, 'type'], [SEC.s6[0] + 0.3, 'type'], [SEC.s7[0] + 0.3, 'type'], [SEC.s8[0] + 0.3, 'type'], [SEC.s9[0] + 0.3, 'type'], [SEC.s10[0] + 0.3, 'type']].forEach(([t, ty]) => ev.push({ t, type: ty, d: 0.8, pan: -0.6 }));
  Object.values(SEC).forEach(s => ev.push({ t: s[0] - 0.25, type: 'whoosh', d: 0.6, pan: 0 }));
  [29, 33.6, 34.2, 35.5, 46.4, 53.4, 62.8, 64.0, 65.5, 67.2, 69, 83.5, 92, 98.4, 108, 113, 140.5, 147, 155, 170, 177, 181, 186].forEach((t, i) => ev.push({ t, type: 'tick', pan: -0.4 + (i % 5) * 0.2 }));
  [[116.6, 'stamp'], [66, 'stamp'], [88, 'stamp']].forEach(([t]) => ev.push({ t, type: 'seat', pan: 0, v: 0.9 }));
  ev.push({ t: 123, type: 'trace', d: 8, pan: 0.2 }); ev.push({ t: 130.7, type: 'drain', d: 1.4, pan: 0 });
  ev.push({ t: K.hatch[0], type: 'whoosh', d: 0.8, pan: 0 }); ev.push({ t: K.irisC[0], type: 'iris', d: K.irisC[1] - K.irisC[0], pan: -0.2 }); ev.push({ t: K.logo[0] + 0.1, type: 'glass', pan: -0.3 });
  [T_LIKE, T_SHARE, T_SUB].forEach(t => ev.push({ t, type: 'tick', pan: 0.2 })); ev.push({ t: T_SUB + 0.3, type: 'glass', pan: 0.4 });
  return ev.filter(e => e.t >= FROM && e.t < TO).sort((a, b) => a.t - b.t).map(e => ({ ...e, t: +(e.t - FROM).toFixed(4) }));
}
window.DUR = +(TO - FROM).toFixed(4);
window.TEXTS = () => [];
window.render = (t) => frameAt(FROM + t);
const fontsToLoad = [`600 20px "Plex Sans"`, `400 20px "Plex Sans"`, `400 20px "Plex Mono"`, `500 20px "Plex Mono"`, `400 20px "Noto Deva"`, `600 20px "Noto Deva"`, `700 20px "Noto Deva"`, `500 20px "Noto Deva"`];
await Promise.all(fontsToLoad.map(f => document.fonts.load(f, 'ABC abc 0123 नदी मेट्रो')));
await document.fonts.ready;
window.EV = buildEV(); window.render(0); window.READY = true;
