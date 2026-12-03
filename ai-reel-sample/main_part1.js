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
