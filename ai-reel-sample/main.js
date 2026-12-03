// AI-creator reel sample (Hindi, 9:16). Dark UI, neon gradient, word-by-word captions, one animated mock-up per step. Page contract: window.render(t), DUR, EV, READY.
import { clamp, lerp, seg, eio, eo, ei, ss, back, mulberry } from '/core/lib.js';
const Q = new URLSearchParams(location.search);
const TLJ = await (await fetch('timeline.json')).json();
const FILM = TLJ.end, VO = TLJ.vo, DU = TLJ.dur, WORDS = TLJ.words;
const FROM = +(Q.get('from') ?? 0), TO = +(Q.get('to') ?? FILM);
const PX = 1080, PY = 1920;
const BG = '#090912', INK = '#ffffff', DIM = '#8d8ca8', CY = '#4de8ff', VI = '#8b6bff', PK = '#ff5fa2', YE = '#ffe14d', GR = '#46e6a0', RD = '#ff5470';
const SANS = '"Plex Sans", "Noto Deva", sans-serif', MONO = '"Plex Mono", "Noto Deva", monospace', HIN = '"Noto Deva", "Plex Sans", sans-serif';
const LOGO = new Image(); LOGO.src = 'logo.png'; await LOGO.decode();
const bgc = document.getElementById('bg').getContext('2d'), c = document.getElementById('ov').getContext('2d');
const SEC = { hook: [0.3, VO.a1 - 0.1], s1: [VO.a1 - 0.1, VO.a2 - 0.1], s2: [VO.a2 - 0.1, VO.a3 - 0.1], s3: [VO.a3 - 0.1, VO.a4 - 0.1], s4: [VO.a4 - 0.1, VO.a5 - 0.1], s5: [VO.a5 - 0.1, VO.r1 - 0.1], res: [VO.r1 - 0.1, VO.c1 - 0.1], cta: [VO.c1 - 0.1, FILM] };
const W = (id, i) => WORDS[id][Math.min(i, WORDS[id].length - 1)][1];
// ---------- text ----------
const font = (w, px, fam = HIN) => `${w} ${px}px ${fam}`;
function tw(txt, f, ls = 0) { c.save(); c.font = f; if (ls) c.letterSpacing = ls + 'px'; const w = c.measureText(txt).width; c.restore(); return w; }
function text(txt, x, y, f, fill, { align = 'left', stroke = null, lw = 8, ls = 0, alpha = 1, shadow = null } = {}) {
  c.save(); c.font = f; c.textAlign = align; c.textBaseline = 'alphabetic'; if (ls) c.letterSpacing = ls + 'px'; c.globalAlpha *= alpha;
  if (shadow) { c.shadowColor = shadow; c.shadowBlur = 24; }
  if (stroke) { c.lineJoin = 'round'; c.lineWidth = lw; c.strokeStyle = stroke; c.strokeText(txt, x, y); }
  c.fillStyle = fill; c.fillText(txt, x, y); c.restore();
}
function gradFill(x0, x1, cols) { const g = c.createLinearGradient(x0, 0, x1, 0); cols.forEach((col, i) => g.addColorStop(i / (cols.length - 1), col)); return g; }
function popIn(p, cx, cy, fn) { if (p <= 0) return; const s = back(clamp(p), 1.9); c.save(); c.translate(cx, cy); c.scale(s, s); c.translate(-cx, -cy); c.globalAlpha *= clamp(p * 3); fn(); c.restore(); }
function rr(x, y, w, h, r, fill, stroke = null, lw = 2) { c.beginPath(); c.roundRect(x, y, w, h, r); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.lineWidth = lw; c.strokeStyle = stroke; c.stroke(); } }
function glass(x, y, w, h, p = 1, title = '') {
  if (p <= 0) return; popIn(p, x + w / 2, y + h / 2, () => { rr(x, y, w, h, 34, 'rgba(255,255,255,0.06)', 'rgba(255,255,255,0.16)', 2); for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(x + 44 + i * 30, y + 44, 9, 0, Math.PI * 2); c.fillStyle = [RD, YE, GR][i]; c.fill(); }
    if (title) text(title, x + w - 40, y + 54, font(500, 28, MONO), DIM, { align: 'right' }); });
}
// ---------- background ----------
function drawBg(t) {
  bgc.fillStyle = BG; bgc.fillRect(0, 0, PX, PY);
  for (const [bx, by, r, col, sp] of [[200, 400, 620, 'rgba(139,107,255,0.30)', 0.21], [900, 1100, 700, 'rgba(77,232,255,0.20)', 0.17], [300, 1600, 600, 'rgba(255,95,162,0.18)', 0.13]]) {
    const x = bx + Math.sin(t * sp * 2) * 120, y = by + Math.cos(t * sp * 2.3) * 140, g = bgc.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col); g.addColorStop(1, 'rgba(9,9,18,0)'); bgc.fillStyle = g; bgc.fillRect(0, 0, PX, PY); }
  bgc.strokeStyle = 'rgba(255,255,255,0.045)'; bgc.lineWidth = 1; for (let x = 0; x <= PX; x += 60) { bgc.beginPath(); bgc.moveTo(x + .5, 0); bgc.lineTo(x + .5, PY); bgc.stroke(); } for (let y = (t * 12) % 60; y <= PY; y += 60) { bgc.beginPath(); bgc.moveTo(0, y + .5); bgc.lineTo(PX, y + .5); bgc.stroke(); }
}
// ---------- top bar + captions ----------
function topBar(t, step) {
  c.save(); c.beginPath(); c.arc(100, 118, 38, 0, Math.PI * 2); c.clip(); c.drawImage(LOGO, 62, 80, 76, 76); c.restore(); c.beginPath(); c.arc(100, 118, 40, 0, Math.PI * 2); c.lineWidth = 3; c.strokeStyle = 'rgba(255,255,255,.5)'; c.stroke();
  text('ZAPZAPPER', 156, 130, font(700, 34, SANS), INK, { ls: 3 });
  for (let i = 0; i < 5; i++) { const x = 760 + i * 52, on = i < step; c.beginPath(); c.arc(x, 118, on ? 15 : 11, 0, Math.PI * 2); if (on) { c.fillStyle = gradFill(x - 15, x + 15, [CY, VI]); c.fill(); } else { c.lineWidth = 3; c.strokeStyle = 'rgba(255,255,255,.35)'; c.stroke(); } }
}
const CHUNKS = {};
for (const id of Object.keys(WORDS)) { const ws = WORDS[id], out = []; let cur = []; for (const w of ws) { cur.push(w); const len = cur.map(x => x[0]).join(' ').length; if (len >= 13 || /[,।?!:]$/.test(w[0])) { out.push(cur); cur = []; } } if (cur.length) out.push(cur);
  CHUNKS[id] = out.map((ch, i) => ({ words: ch, t0: ch[0][1], t1: i + 1 < out.length ? out[i + 1][0][1] : ch[ch.length - 1][2] + 0.45 })); }
function captions(t) {
  let ch = null; for (const id of Object.keys(CHUNKS)) for (const k of CHUNKS[id]) if (t >= k.t0 - 0.02 && t < k.t1) ch = k; if (!ch) return;
  const size = 96, f = font(800, size), sp = tw(' ', f), ws = ch.words.map(w => ({ w, wd: tw(w[0], f) })); const total = ws.reduce((a, b) => a + b.wd, 0) + sp * (ws.length - 1);
  const lines = total > 900 ? [ws.slice(0, Math.ceil(ws.length / 2)), ws.slice(Math.ceil(ws.length / 2))] : [ws]; const pop = back(clamp((t - ch.t0) / 0.18), 2);
  c.save(); c.translate(PX / 2, 1480); c.scale(0.9 + 0.1 * pop, 0.9 + 0.1 * pop); c.translate(-PX / 2, -1480);
  lines.forEach((ln, li) => { const lw = ln.reduce((a, b) => a + b.wd, 0) + sp * (ln.length - 1); let x = PX / 2 - lw / 2, y = 1480 + li * 118;
    for (const { w, wd } of ln) { const cur = t >= w[1] && t < w[2] + 0.02, done = t >= w[2]; const col = cur ? YE : (done ? INK : '#b9b8d6'); const s = cur ? 1.08 : 1;
      c.save(); c.translate(x + wd / 2, y); c.scale(s, s); text(w[0], 0, 0, f, col, { align: 'center', stroke: 'rgba(0,0,0,0.78)', lw: 14, shadow: cur ? 'rgba(255,225,77,0.6)' : null }); c.restore(); x += wd + sp; } });
  c.restore();
}
// ---------- step header ----------
function stepHeader(t, t0, n, title, sub) {
  const p = seg(t, t0, t0 + 0.5); popIn(p, 195, 278, () => { rr(80, 240, 230, 76, 38, gradFill(80, 310, [CY, VI])); text('STEP ' + n, 195, 293, font(800, 38, SANS), '#071018', { align: 'center', ls: 2 }); });
  const q = eo(seg(t, t0 + 0.1, t0 + 0.6)); c.save(); c.globalAlpha *= q; c.translate((1 - q) * -70, 0); text(title, 80, 470, font(800, 150), gradFill(80, 760, [INK, CY]), { stroke: null }); text(sub, 84, 536, font(500, 34), DIM); c.restore();
}
// ---------- 1: script (chat / terminal) ----------
function m1(t) {
  const t0 = VO.a1, u = t - t0; glass(80, 590, 920, 660, seg(t, t0, t0 + 0.45), 'claude code');
  const cmd = '> हिंदी में 60 सेकंड की स्क्रिप्ट लिखो', n = Math.floor(cmd.length * clamp((u - 0.5) / 2.6));
  text(cmd.slice(0, n) + (Math.floor(t * 3) % 2 && u < 3.6 ? '▌' : ''), 120, 712, font(500, 36, MONO), CY);
  [['✓  पहली लाइन: हुक', 3.4], ['✓  दस छोटे वाक्य', 4.0], ['✓  आख़िर में फ़ॉलो करें', 4.6]].forEach(([s, tt], i) => popIn(seg(u, tt, tt + 0.3), 420, 820 + i * 100, () => text(s, 120, 830 + i * 100, font(700, 46), GR)));
  const ph = seg(t, VO.a1t, VO.a1t + 0.5); if (ph > 0) { c.save(); c.globalAlpha = ph; rr(104, 773, 830, 76, 18, 'rgba(255,225,77,0.12)', YE, 3); c.restore(); popIn(ph, 760, 1160, () => text('↑ यही है स्क्रॉल-स्टॉपर', 120, 1180, font(800, 44), YE)); }
}
// ---------- 2: voice (waveform) ----------
function m2(t) {
  const t0 = VO.a2, u = t - t0; glass(80, 590, 920, 660, seg(t, t0, t0 + 0.45), 'voice');
  popIn(seg(u, 0.2, 0.6), 170, 722, () => { c.beginPath(); c.arc(170, 722, 52, 0, Math.PI * 2); c.fillStyle = gradFill(118, 222, [VI, PK]); c.fill(); rr(158, 694, 24, 46, 12, '#fff'); c.lineWidth = 5; c.strokeStyle = '#fff'; c.beginPath(); c.arc(170, 724, 28, 0.15, Math.PI - 0.15); c.stroke(); c.beginPath(); c.moveTo(170, 752); c.lineTo(170, 764); c.stroke(); });
  text('hi-IN-MadhurNeural', 250, 716, font(600, 34, MONO), INK); text('हिंदी · गति +26%', 250, 764, font(500, 30), DIM);
  const typed = 'नमस्ते दोस्तों, आज एक नई ट्रिक…'; text(typed.slice(0, Math.floor(typed.length * clamp((u - 0.6) / 1.6))), 130, 860, font(500, 34), CY);
  const env = seg(u, 1.0, 1.4) * (1 - seg(u, DU.a2 - 0.1, DU.a2 + 0.4)); for (let i = 0; i < 44; i++) { const h = 14 + (Math.abs(Math.sin(i * 0.7 + t * 9)) * 0.6 + Math.abs(Math.sin(i * 1.9 - t * 6.3)) * 0.4) * 190 * env; rr(130 + i * 18, 1030 - h / 2, 11, h, 5.5, gradFill(130, 920, [CY, VI, PK])); }
  rr(130, 1180, 820, 10, 5, 'rgba(255,255,255,0.16)'); rr(130, 1180, 820 * clamp((u - 1.0) / (DU.a2 - 1.0)), 10, 5, CY); text('0:0' + Math.min(9, Math.floor(Math.max(0, u - 1))), 130, 1228, font(500, 26, MONO), DIM); text('एक कमांड', 950, 1228, font(700, 30), YE, { align: 'right' });
}
// ---------- 3: visuals (wireframe cube, bars, cut strip) ----------
function m3(t) {
  const t0 = VO.a3, u = t - t0; glass(80, 590, 920, 660, seg(t, t0, t0 + 0.45), '2D · 3D');
  rr(120, 680, 840, 360, 24, 'rgba(0,0,0,0.38)', 'rgba(255,255,255,0.12)');
  const ps = seg(u, 0.4, 0.9); if (ps > 0) { c.save(); c.globalAlpha = ps; const cx = 360, cy = 860, r = 96, a = t * 1.1, b = 0.55, V = []; for (const sx of [-1, 1]) for (const sy of [-1, 1]) for (const sz of [-1, 1]) { let x = sx * r, y = sy * r, z = sz * r; const x1 = x * Math.cos(a) + z * Math.sin(a), z1 = -x * Math.sin(a) + z * Math.cos(a), y1 = y * Math.cos(b) - z1 * Math.sin(b), z2 = y * Math.sin(b) + z1 * Math.cos(b); V.push([cx + x1 * (1 + z2 / 700), cy + y1 * (1 + z2 / 700)]); }
    c.lineWidth = 5; c.strokeStyle = CY; c.shadowColor = CY; c.shadowBlur = 16; c.lineJoin = 'round'; for (let i = 0; i < 8; i++) for (const bit of [1, 2, 4]) { const j = i ^ bit; if (j > i) { c.beginPath(); c.moveTo(...V[i]); c.lineTo(...V[j]); c.stroke(); } } c.restore(); }
  for (let i = 0; i < 5; i++) { const p = seg(u, 1.0 + i * 0.25, 1.6 + i * 0.25), h = [90, 150, 120, 220, 180][i] * eo(p); rr(620 + i * 64, 1000 - h, 44, h, 10, gradFill(620, 920, [VI, PK])); }
  popIn(seg(u, 1.6, 2.0), 250, 1120, () => { rr(130, 1086, 180, 70, 35, 'rgba(77,232,255,0.16)', CY, 3); text('2D', 220, 1136, font(800, 40, SANS), CY, { align: 'center' }); }); popIn(seg(u, 2.4, 2.8), 460, 1120, () => { rr(380, 1086, 180, 70, 35, 'rgba(139,107,255,0.2)', VI, 3); text('3D', 470, 1136, font(800, 40, SANS), '#b9a6ff', { align: 'center' }); });
  const ph = seg(t, VO.a3t, VO.a3t + 0.4); if (ph > 0) for (let i = 0; i < 8; i++) { const tt = VO.a3t + 0.2 + i * 0.28, p = seg(t, tt, tt + 0.25); popIn(p, 150 + i * 100, 1200, () => rr(120 + i * 100, 1176, 84, 50, 14, [CY, VI, PK, YE, GR, CY, VI, PK][i])); }
}
// ---------- 4: music (voice vs music lanes, ducking) ----------
function m4(t) {
  const t0 = VO.a4, u = t - t0; glass(80, 590, 920, 660, seg(t, t0, t0 + 0.45), 'mix');
  text('आवाज़', 120, 730, font(700, 34), CY); text('म्यूज़िक', 120, 930, font(700, 34), '#b9a6ff');
  const blocks = [[0.4, 1.4], [1.7, 2.7], [3.0, 4.2], [4.4, 5.6]]; blocks.forEach(([a, b], i) => { const p = seg(u, a - 0.2, a + 0.2); if (p > 0) rr(130 + a * 130, 760, (b - a) * 130, 70, 16, 'rgba(77,232,255,0.55)', CY, 2); });
  const px = 130 + 130 * (u - 0.2), inVoice = blocks.some(([a, b]) => u >= a && u <= b);
  for (let x = 130; x < 950; x += 7) { const uu = (x - 130) / 130 + 0.2, v = blocks.some(([a, b]) => uu >= a - 0.05 && uu <= b + 0.05), h = (v ? 14 : 62) * (0.55 + 0.45 * Math.abs(Math.sin(x * 0.05 + t * 7))) * seg(u, 0.5, 1.0); rr(x, 990 - h, 4, h * 2, 2, v ? 'rgba(139,107,255,0.55)' : VI); }
  c.save(); c.globalAlpha = seg(u, 0.4, 0.8); c.strokeStyle = YE; c.lineWidth = 4; c.beginPath(); c.moveTo(px, 700); c.lineTo(px, 1080); c.stroke(); c.restore();
  popIn(seg(u, 3.0, 3.4), 800, 1130, () => text('↓ आवाज़ पर म्यूज़िक नीचे', 130, 1146, font(700, 36), YE));
  for (let i = 0; i < 20; i++) { const h = 10 + (Math.abs(Math.sin(i * 0.9 + t * 8)) * 70) * (inVoice ? 0.4 : 1) * seg(u, 0.6, 1.0); rr(130 + i * 41, 1235 - h, 28, h, 6, gradFill(130, 920, [VI, PK])); }
}
// ---------- 5: render (progress + files) ----------
function m5(t) {
  const t0 = VO.a5, u = t - t0, pr = clamp((u - 0.4) / (DU.a5 - 1.2)); glass(80, 590, 920, 660, seg(t, t0, t0 + 0.45), 'render');
  rr(130, 700, 820, 36, 18, 'rgba(255,255,255,0.12)'); rr(130, 700, 820 * pr, 36, 18, gradFill(130, 950, [CY, VI, PK])); text(Math.round(pr * 100) + '%', 950, 800, font(700, 44, SANS), INK, { align: 'right' });
  [['video.mp4', 0.25], ['thumbnail.jpg', 0.5], ['title.txt', 0.75], ['tags.txt', 1.0]].forEach(([n, th], i) => { const x = 130 + (i % 2) * 420, y = 880 + Math.floor(i / 2) * 150, p = seg(pr, th - 0.04, th + 0.05); popIn(p, x + 200, y + 50, () => { rr(x, y, 400, 100, 24, 'rgba(70,230,160,0.12)', GR, 3); text('✓', x + 44, y + 66, font(800, 54, SANS), GR, { align: 'center' }); text(n, x + 90, y + 64, font(600, 34, MONO), INK); }); });
}
// ---------- hook, result, call to action ----------
function noSign(cx, cy, r, p) { if (p <= 0) return; c.save(); c.globalAlpha *= clamp(p * 2); c.lineWidth = 11; c.strokeStyle = RD; c.beginPath(); c.arc(cx, cy, r, 0, Math.PI * 2); c.stroke(); c.beginPath(); c.moveTo(cx - r * .7, cy + r * .7); c.lineTo(cx - r * .7 + 2 * r * .7 * eo(p), cy + r * .7 - 2 * r * .7 * eo(p)); c.stroke(); c.restore(); }
function hook(t) {
  const a = SEC.hook[0]; popIn(seg(t, W('h1', 0), W('h1', 0) + 0.4), 540, 520, () => text('1 मिनट', 540, 620, font(800, 270), gradFill(150, 930, [CY, VI, PK]), { align: 'center', shadow: 'rgba(139,107,255,0.6)' }));
  for (const [i, lab, y] of [[3, 'बिना कैमरा', 860], [5, 'बिना एडिटर', 1040]]) { const p = seg(t, W('h1', i), W('h1', i) + 0.35); popIn(p, 540, y, () => text(lab, 540, y, font(800, 120), INK, { align: 'center', stroke: 'rgba(0,0,0,.6)', lw: 12 })); noSign(540 + tw(lab, font(800, 120)) / 2 + 70, y - 40, 54, seg(t, W('h1', i) + 0.15, W('h1', i) + 0.7)); }
  const q = seg(t, VO.h2, VO.h2 + 0.4); popIn(q, 540, 1230, () => { rr(250, 1160, 580, 120, 60, gradFill(250, 830, [CY, VI]));
    text('5 स्टेप', 540, 1242, font(800, 80), '#071018', { align: 'center' }); });
}
function result(t) {
  const t0 = VO.r1; for (let i = 0; i < 5; i++) { const x = 130 + i * 205, p = seg(t, t0 + 0.2 + i * 0.22, t0 + 0.6 + i * 0.22); if (i) { c.save(); c.globalAlpha = clamp(p * 2); c.strokeStyle = 'rgba(255,255,255,.3)'; c.lineWidth = 4; c.beginPath(); c.moveTo(x - 140, 700); c.lineTo(x - 66, 700); c.stroke(); c.restore(); }
    popIn(p, x, 700, () => { c.beginPath(); c.arc(x, 700, 62, 0, Math.PI * 2); c.fillStyle = gradFill(x - 62, x + 62, [CY, VI]); c.fill(); text(String(i + 1), x, 724, font(800, 70, SANS), '#071018', { align: 'center' }); }); }
  const q = seg(t, t0 + 1.4, t0 + 2.0); popIn(q, 540, 1000, () => { text('यही वीडियो', 540, 960, font(800, 150), gradFill(120, 960, [YE, PK]), { align: 'center' }); text('ऐसे ही बना है', 540, 1100, font(800, 100), INK, { align: 'center' }); });
  const w = seg(t, t0 + 2.6, t0 + 3.0); popIn(w, 540, 1260, () => { rr(250, 1200, 580, 96, 48, 'rgba(70,230,160,0.14)', GR, 3); c.beginPath(); c.arc(300 + 0, 1248, 11 + 3 * Math.sin(t * 8), 0, Math.PI * 2); c.fillStyle = GR; c.fill(); text('AI + कोड = वीडियो', 560, 1262, font(700, 44), GR, { align: 'center' }); });
}
function cta(t) {
  const t0 = VO.c1, u = t - t0, p = seg(t, t0, t0 + 0.5); for (let k = 0; k < 3; k++) { const ph = ((u * 0.7 + k / 3) % 1); c.save(); c.globalAlpha = (1 - ph) * 0.5 * p; c.strokeStyle = CY; c.lineWidth = 4; c.beginPath(); c.arc(540, 680, 180 + ph * 240, 0, Math.PI * 2); c.stroke(); c.restore(); }
  popIn(p, 540, 680, () => { const R = 170 * (1 + 0.03 * Math.sin(u * 5)); c.save(); c.beginPath(); c.arc(540, 680, R, 0, Math.PI * 2); c.clip(); c.drawImage(LOGO, 540 - R, 680 - R, 2 * R, 2 * R); c.restore(); c.beginPath(); c.arc(540, 680, 172, 0, Math.PI * 2); c.lineWidth = 6; c.strokeStyle = 'rgba(255,255,255,.7)'; c.stroke(); });
  popIn(seg(t, t0 + 0.4, t0 + 0.9), 540, 990, () => text('ZAPZAPPER', 540, 1010, font(800, 112, SANS), gradFill(150, 930, [CY, VI, PK]), { align: 'center', ls: 6 }));
  popIn(seg(t, t0 + 0.9, t0 + 1.3), 540, 1130, () => { const s = 1 + 0.04 * Math.sin(u * 6); c.save(); c.translate(540, 1130); c.scale(s, s); rr(-210, -56, 420, 112, 56, gradFill(-210, 210, [PK, VI])); text('FOLLOW', 0, 24, font(800, 62, SANS), '#fff', { align: 'center', ls: 3 }); c.restore(); });
  text('और AI ट्रिक्स के लिए', 540, 1290, font(600, 44), DIM, { align: 'center', alpha: seg(t, t0 + 1.4, t0 + 1.9) });
}
// ---------- frame ----------
const secA = (t, [a, b]) => (t < a || t > b + 0.05) ? 0 : Math.min(1, (t - a) / 0.22 + 0.001) * (1 - seg(t, b - 0.2, b));
function frameAt(T) {
  drawBg(T); c.clearRect(0, 0, PX, PY);
  const steps = [['s1', 1, 'स्क्रिप्ट', 'AI से कहानी, हुक पहले', m1], ['s2', 2, 'आवाज़', 'टेक्स्ट से हिंदी नैरेशन', m2], ['s3', 3, 'विज़ुअल', 'कोड से एनिमेशन', m3], ['s4', 4, 'म्यूज़िक', 'आवाज़ के नीचे दबा हुआ', m4], ['s5', 5, 'रेंडर', 'सब एक साथ तैयार', m5]];
  let stepN = 0; for (const [k, n] of steps.map(s => [s[0], s[1]])) if (T >= SEC[k][0]) stepN = n; if (T >= SEC.res[0]) stepN = 5;
  if (T < SEC.cta[0]) topBar(T, T < SEC.s1[0] ? 0 : stepN);
  for (const [k, n, title, sub, fn] of steps) { const al = secA(T, SEC[k]); if (al > 0) { c.save(); c.globalAlpha = al; stepHeader(T, SEC[k][0], n, title, sub); fn(T); c.restore(); } }
  { const al = secA(T, SEC.hook); if (al > 0) { c.save(); c.globalAlpha = al; hook(T); c.restore(); } }
  { const al = secA(T, SEC.res); if (al > 0) { c.save(); c.globalAlpha = al; result(T); c.restore(); } }
  { const al = secA(T, SEC.cta); if (al > 0) { c.save(); c.globalAlpha = al; cta(T); c.restore(); } }
  captions(T);
}
function buildEV() {
  const ev = []; Object.values(SEC).forEach(s => ev.push({ t: s[0] - 0.05, type: 'whoosh', d: 0.5, pan: 0 }));
  [W('h1', 0), W('h1', 3), W('h1', 5), VO.h2, VO.a1 + 0.5, VO.a1 + 3.4, VO.a1 + 4.0, VO.a1 + 4.6, VO.a1t, VO.a2 + 0.2, VO.a2 + 1.0, VO.a3 + 0.4, VO.a3 + 1.6, VO.a3 + 2.4, VO.a3t + 0.2, VO.a4 + 0.4, VO.a4 + 3.0, VO.a5 + 1.5, VO.a5 + 2.5, VO.a5 + 3.5, VO.a5 + 4.4, VO.r1 + 0.2, VO.r1 + 1.4, VO.r1 + 2.6, VO.c1 + 0.4, VO.c1 + 0.9].forEach((t, i) => ev.push({ t, type: 'tick', pan: -0.3 + (i % 5) * 0.15 }));
  [W('h1', 0), VO.r1 + 1.4, VO.c1 + 0.9].forEach(t => ev.push({ t, type: 'seat', pan: 0, v: 0.9 }));
  return ev.filter(e => e.t >= FROM && e.t < TO).sort((a, b) => a.t - b.t).map(e => ({ ...e, t: +(e.t - FROM).toFixed(4) }));
}
window.DUR = +(TO - FROM).toFixed(4); window.TEXTS = () => []; window.render = (t) => frameAt(FROM + t);
await Promise.all([[800, 20, 'Noto Deva'], [600, 20, 'Noto Deva'], [500, 20, 'Noto Deva'], [700, 20, 'Plex Sans'], [500, 20, 'Plex Mono']].map(([w, s, f]) => document.fonts.load(`${w} ${s}px "${f}"`, 'ABC abc 0123 नदी मेट्रो')));
await document.fonts.ready; window.EV = buildEV(); window.render(0); window.READY = true;
