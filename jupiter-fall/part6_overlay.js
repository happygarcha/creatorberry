// ---------- 2D layer: paper, captions, HUD, explainer, fact-check ----------
const font = (w, px, fam = HIN) => `${w} ${px}px ${fam}`;
function tw(txt, f, ls = 0) { c.save(); c.font = f; if (ls) c.letterSpacing = ls + 'px'; const w = c.measureText(txt).width; c.restore(); return w; }
function text(txt, x, y, f, fill, { align = 'left', stroke = null, lw = 8, ls = 0, alpha = 1 } = {}) { c.save(); c.font = f; c.textAlign = align; c.textBaseline = 'alphabetic'; if (ls) c.letterSpacing = ls + 'px'; c.globalAlpha *= alpha; if (stroke) { c.lineJoin = 'round'; c.lineWidth = lw; c.strokeStyle = stroke; c.strokeText(txt, x, y); } c.fillStyle = fill; c.fillText(txt, x, y); c.restore(); }
function rr(x, y, w, h, r, fill, stroke = null, lw = 2) { c.beginPath(); c.roundRect(x, y, w, h, r); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.lineWidth = lw; c.strokeStyle = stroke; c.stroke(); } }
function popIn(p, cx, cy, fn) { if (p <= 0) return; const s = back(clamp(p), 1.8); c.save(); c.translate(cx, cy); c.scale(s, s); c.translate(-cx, -cy); c.globalAlpha *= clamp(p * 3); fn(); c.restore(); }
function drawPaper() { bgc.fillStyle = '#02030a'; bgc.fillRect(0, 0, PX, PY); return; bgc.fillStyle = PAPER; bgc.fillRect(0, 0, PX, PY); bgc.strokeStyle = 'rgba(20,20,20,0.04)'; bgc.lineWidth = 1; for (let x = 0; x <= PX; x += 40) { bgc.beginPath(); bgc.moveTo(x + .5, 0); bgc.lineTo(x + .5, PY); bgc.stroke(); } for (let y = 0; y <= PY; y += 40) { bgc.beginPath(); bgc.moveTo(0, y + .5); bgc.lineTo(PX, y + .5); bgc.stroke(); } }
const CHUNKS = {};
for (const id of Object.keys(WORDS)) { const ws = WORDS[id], out = []; let cur = []; for (const w of ws) { cur.push(w); const len = cur.map(x => x[0]).join(' ').length; if (len >= 15 || /[,।?!:]$/.test(w[0])) { out.push(cur); cur = []; } } if (cur.length) out.push(cur); CHUNKS[id] = out.map((ch, i) => ({ words: ch, t0: ch[0][1], t1: i + 1 < out.length ? out[i + 1][0][1] : ch[ch.length - 1][2] + 0.45 })); }
function captions(t) {
  let ch = null; for (const id of Object.keys(CHUNKS)) for (const k of CHUNKS[id]) if (t >= k.t0 - 0.02 && t < k.t1) ch = k; if (!ch) return;
  const size = 80, f = font(800, size), sp = tw(' ', f), ws = ch.words.map(w => ({ w, wd: tw(w[0], f) })), total = ws.reduce((a, b) => a + b.wd, 0) + sp * (ws.length - 1);
  const lines = total > 900 ? [ws.slice(0, Math.ceil(ws.length / 2)), ws.slice(Math.ceil(ws.length / 2))] : [ws], pop = back(clamp((t - ch.t0) / 0.18), 2);
  c.save(); c.translate(PX / 2, 1500); c.scale(0.92 + 0.08 * pop, 0.92 + 0.08 * pop); c.translate(-PX / 2, -1500);
  lines.forEach((ln, li) => { const lw = ln.reduce((a, b) => a + b.wd, 0) + sp * (ln.length - 1); let x = PX / 2 - lw / 2; const y = 1500 + li * 100;
    for (const { w, wd } of ln) { const cur = t >= w[1] && t < w[2] + 0.02; if (cur) rr(x - 8, y - size * 0.82, wd + 16, size * 1.06, 12, YE); text(w[0], x + wd / 2, y, f, cur ? '#0a0f1a' : '#ffffff', { align: 'center', stroke: cur ? null : 'rgba(2,4,12,0.92)', lw: 14 }); x += wd + sp; } });
  c.restore();
}
function topBar(t) { c.save(); c.beginPath(); c.arc(96, 112, 36, 0, Math.PI * 2); c.clip(); c.drawImage(LOGO, 60, 76, 72, 72); c.restore(); c.beginPath(); c.arc(96, 112, 38, 0, Math.PI * 2); c.lineWidth = 3; c.strokeStyle = '#59c8ff'; c.stroke(); text('ZAPZAPPER', 150, 124, font(700, 32, SANS), '#eaf6ff', { ls: 3 }); text('JUPITER · वन-वे ट्रिप', 1010, 122, font(500, 24, MONO), '#8fb4cc', { align: 'right', ls: 1 }); }


// ---------- layer table (schematic depth; numbers only where measured or modelled, and said so) ----------
const PL = 'rgba(4,8,20,0.80)', EDGE = 'rgba(89,200,255,0.85)', TX = '#eaf6ff', DIM = '#8fb4cc', CY = '#59c8ff', OR = '#ffa05c';
const LINFO = [
  { y0: 1e9, y1: 0, n: 'स्पेस → एटमॉस्फियर', p: '', t: '', note: '' },
  { y0: 0, y1: -80, n: 'अपर हेज़ लेयर', p: '0.1 बार', t: '−161 °C', note: '' },
  { y0: -80, y1: -200, n: 'अमोनिया आइस क्लाउड्स', p: '1 बार (क्लाउड टॉप)', t: '−108 °C', note: 'विंड 539 km/h तक' },
  { y0: -200, y1: -320, n: 'अमोनियम हाइड्रोसल्फ़ाइड क्लाउड्स', p: '', t: '', note: '' },
  { y0: -320, y1: -440, n: 'वॉटर क्लाउड्स', p: '', t: '', note: 'तीनों लेयर ≈ 71 km' },
  { y0: -440, y1: -900, n: 'डीप एटमॉस्फियर', p: '≈ 22 बार (गैलीलियो)', t: '≈ 150 °C', note: 'यहीं गैलीलियो का सिग्नल बंद' },
  { y0: -900, y1: -1500, n: 'डेंस लिक्विड हाइड्रोजन', p: '', t: '', note: 'कोई साफ़ सरफेस नहीं' },
  { y0: -1500, y1: -2300, n: 'लिक्विड मेटैलिक हाइड्रोजन', p: '', t: '', note: 'बिजली की करंट → मैग्नेटिक फ़ील्ड' },
  { y0: -2300, y1: -3001, n: 'धुंधला कोर', p: '≈ 4 से 4.5 करोड़ बार (एस्टिमेट)', t: '≈ 20 से 30 हज़ार K (एस्टिमेट)', note: 'सॉलिड नहीं, घुला हुआ' }];
const layerAt = y => LINFO.find(L => y <= L.y0 && y > L.y1) || LINFO[LINFO.length - 1];
function hud(t) {
  const a = seg(t, VO.j6 - 0.2, VO.j6 + 0.4) * (1 - seg(t, VO.j16 - 0.3, VO.j16 + 0.2)); if (a <= 0 || t < VO.j6) return; const L = layerAt(figY(t)); c.save(); c.globalAlpha = a;
  rr(50, 180, 700, 250, 20, PL, EDGE, 3); text(L.n, 80, 252, font(800, 48), TX);
  if (L.p) text('प्रेशर', 80, 316, font(500, 26, MONO), DIM, { ls: 1 }), text(L.p, 190, 318, font(700, 34), CY);
  if (L.t) text('टेम्परेचर', 80, 366, font(500, 26, MONO), DIM, { ls: 1 }), text(L.t, 190, 368, font(700, 34), L.t.includes('एस्टिमेट') ? OR : TX);
  if (L.note) text(L.note, 80, 412, font(600, 28), DIM); c.restore();
}
function gauge(t) {
  const a = seg(t, VO.j6 - 0.2, VO.j6 + 0.4) * (1 - seg(t, VO.j16 - 0.3, VO.j16 + 0.2)); if (a <= 0) return; c.save(); c.globalAlpha = a;
  const X = 990, Y0 = 250, Y1 = 1250, f = y => Y0 + (Y1 - Y0) * (0 - y) / 3000;
  BOUND.forEach((b, i) => { const y1 = i + 1 < BOUND.length ? BOUND[i + 1] : -3000, col = colorAt(b - 6).map(v => Math.round(v * 255)); c.fillStyle = `rgba(${col[0]},${col[1]},${col[2]},0.55)`; c.fillRect(X - 12, f(b), 24, f(y1) - f(b)); c.strokeStyle = 'rgba(255,255,255,0.35)'; c.lineWidth = 1.5; c.strokeRect(X - 12, f(b), 24, f(y1) - f(b)); });
  const y = clamp(figY(t), -3000, 0); c.fillStyle = '#ffffff'; c.shadowColor = '#59c8ff'; c.shadowBlur = 16; c.beginPath(); c.arc(X, f(y), 12, 0, Math.PI * 2); c.fill(); c.shadowBlur = 0;
  text('स्केल: सिर्फ़ स्कीमैटिक', X + 14, Y1 + 40, font(500, 22), DIM, { align: 'right' }); c.restore();
}
function shieldLabel(t) {
  const a = seg(t, VO.j6 + 1.5, VO.j6 + 2.5) * (1 - seg(t, VO.j16 - 0.3, VO.j16 + 0.2)); if (a <= 0) return; const p = proj3(V3(0, figY(t), -12)); c.save(); c.globalAlpha = a;
  c.strokeStyle = CY; c.lineWidth = 2; c.beginPath(); c.moveTo(p[0] + 70, p[1] - 70); c.lineTo(p[0] + 120, p[1] - 120); c.lineTo(p[0] + 330, p[1] - 120); c.stroke();
  text('इमैजिन्ड शील्ड', p[0] + 130, p[1] - 130, font(700, 30), CY, { stroke: 'rgba(2,4,12,0.9)', lw: 8 }); c.restore();
}
function title(t) {
  const a = seg(t, 0.5, 1.0) * (1 - seg(t, VO.j2 - 0.4, VO.j2)); if (a <= 0) return; c.save(); c.globalAlpha = a; rr(60, 190, 960, 240, 22, PL, EDGE, 3); text('जुपिटर में', 100, 330, font(800, 110), TX); text('गिरे तो?', 100, 410, font(800, 80), OR); c.restore();
}
function noteBar(t) {
  const items = [[VO.j3, VO.j4, 'रेडिएशन: यूरोपा पर भी कुछ घंटों में जानलेवा (ESA)'], [VO.j4, VO.j5, 'स्पीड ≈ 59.5 km/s (एस्केप वेलोसिटी)'], [VO.j5, VO.j6 + 1, 'गैलीलियो: 228 g · ≈ 16,000 °C शॉक वेव']];
  for (const [a, b, s] of items) { const k = seg(t, a, a + 0.4) * (1 - seg(t, b - 0.3, b)); if (k > 0) { c.save(); c.globalAlpha = k; rr(50, 190, 980, 100, 18, PL, OR, 3); text(s, 80, 256, font(700, 40), TX); c.restore(); } }
}
function pullback(t) {
  const a = seg(t, VO.j16 + 0.8, VO.j16 + 1.6); if (a <= 0) return; c.save(); c.globalAlpha = a;
  const labs = [['हेज़ + क्लाउड्स', 0.975], ['डीप एटमॉस्फियर', 0.875], ['लिक्विड हाइड्रोजन', 0.71], ['मेटैलिक हाइड्रोजन', 0.44], ['धुंधला कोर', 0.13]];
  labs.forEach(([n, f], i) => { const p = proj3(V3(0, -9000 + CUTR * f, 1)); popIn(seg(t, VO.j16 + 1.2 + i * 0.4, VO.j16 + 1.7 + i * 0.4), p[0] + 40, p[1], () => { c.strokeStyle = '#ffffff'; c.lineWidth = 2; c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(p[0] + 60, p[1]); c.stroke(); text(n, p[0] + 70, p[1] + 11, font(700, 34), '#ffffff', { stroke: 'rgba(2,4,12,0.9)', lw: 9 }); }); });
  text('स्कीमैटिक स्केल · असली थिकनेस अलग', 540, 1340, font(500, 26), DIM, { align: 'center' }); c.restore();
}
function heart(x, y, s) { c.beginPath(); c.moveTo(x, y + s * 0.9); c.bezierCurveTo(x - s * 1.6, y - s * 0.2, x - s * 0.8, y - s * 1.3, x, y - s * 0.4); c.bezierCurveTo(x + s * 0.8, y - s * 1.3, x + s * 1.6, y - s * 0.2, x, y + s * 0.9); c.closePath(); }
function bell(x, y, s, rot) { c.save(); c.translate(x, y - s); c.rotate(rot); c.translate(0, s); c.beginPath(); c.moveTo(-s, s * 0.7); c.bezierCurveTo(-s, s * 0.7, -s * 0.8, 0, -s * 0.8, -s * 0.4); c.bezierCurveTo(-s * 0.8, -s * 1.1, s * 0.8, -s * 1.1, s * 0.8, -s * 0.4); c.bezierCurveTo(s * 0.8, 0, s, s * 0.7, s, s * 0.7); c.closePath(); c.fill(); c.beginPath(); c.arc(0, s * 0.95, s * 0.25, 0, Math.PI * 2); c.fill(); c.restore(); }
function ctaBtn(p, cx, cy, w, fill, label, icon) { popIn(p, cx, cy, () => { rr(cx - w / 2, cy - 54, w, 108, 54, fill); c.fillStyle = '#ffffff'; icon(cx - w / 2 + 62, cy); text(label, cx + 30, cy + 20, font(800, 56, SANS), '#ffffff', { align: 'center', ls: 3 }); }); }
function ctaCard(t) {
  const a = seg(t, VO.c1 - 0.3, VO.c1 + 0.3); if (a <= 0) return; c.save(); c.globalAlpha = a; c.fillStyle = '#02030a'; c.fillRect(0, 0, PX, PY); const u = t - VO.c1, R = 150 * (1 + 0.03 * Math.sin(u * 5));
  c.save(); c.shadowColor = '#59c8ff'; c.shadowBlur = 40; c.beginPath(); c.arc(540, 500, R, 0, Math.PI * 2); c.clip(); c.drawImage(LOGO, 540 - R, 500 - R, 2 * R, 2 * R); c.restore(); c.beginPath(); c.arc(540, 500, R + 8, 0, Math.PI * 2); c.lineWidth = 4; c.strokeStyle = CY; c.stroke();
  text('ZAPZAPPER', 540, 770, font(800, 86, SANS), TX, { align: 'center', ls: 5 });
  const tL = W('c1', 5) - 0.05, tS = W('c1', 6) - 0.05, tB = W('c1', 8) - 0.05, pulse = k => 1 + 0.035 * Math.sin((t - k) * 7);
  ctaBtn(seg(t, tL, tL + 0.35), 540, 930, 560, '#e0245e', 'LIKE', (x, y) => { const s = 24 * pulse(tL); heart(x, y, s); c.fill(); });
  ctaBtn(seg(t, tS, tS + 0.35), 540, 1070, 560, '#1f7aff', 'SHARE', (x, y) => { c.lineWidth = 9; c.strokeStyle = '#ffffff'; c.lineCap = 'round'; c.lineJoin = 'round'; const k = 6 * Math.sin((t - tS) * 8); c.beginPath(); c.moveTo(x - 22 + k, y); c.lineTo(x + 22 + k, y); c.moveTo(x + 4 + k, y - 18); c.lineTo(x + 24 + k, y); c.lineTo(x + 4 + k, y + 18); c.stroke(); });
  ctaBtn(seg(t, tB, tB + 0.35), 540, 1210, 700, '#e02020', 'SUBSCRIBE', (x, y) => bell(x, y, 22, Math.sin((t - tB) * 12) * 0.35 * Math.exp(-(t - tB) * 0.6)));
  c.restore();
}
function flash(t) { let k = 0; for (const ct of CROSS) { const d = t - ct; if (d > 0 && d < 0.5) k = Math.max(k, (1 - d / 0.5) * 0.28); } const f = Math.abs(t - (VO.j16 + 0.35)); if (f < 0.35) k = Math.max(k, 1 - f / 0.35); if (k > 0) { c.save(); c.globalAlpha = k; c.fillStyle = f < 0.35 ? '#000' : '#ffffff'; c.fillRect(0, 0, PX, PY); c.restore(); } }
const glC = document.getElementById('gl');
function frameAt(T) {
  drawPaper(); c.clearRect(0, 0, PX, PY); const on3 = T < VO.c1 - 0.2; glC.style.opacity = on3 ? 1 : 0;
  if (on3) { setScene(T); camAt(T); renderer.render(scene, mainCam);
    c.save(); c.globalCompositeOperation = 'lighter'; c.filter = 'blur(18px)'; c.globalAlpha = 0.45; c.drawImage(glC, 0, 0); c.filter = 'blur(5px)'; c.globalAlpha = 0.22; c.drawImage(glC, 0, 0); c.restore();
    topBar(T); title(T); noteBar(T); hud(T); gauge(T); shieldLabel(T); pullback(T); flash(T); }
  ctaCard(T); if (T < VO.c1 - 0.1) captions(T);
}
function buildEV() {
  const ev = [{ t: 0.3, type: 'whoosh', d: 0.6, pan: 0 }, { t: VO.j5 + 2, type: 'boom', pan: 0 }, { t: VO.j6 + 1.6, type: 'seat', pan: 0, v: 0.8 }, { t: VO.j9 + 8, type: 'seat', pan: 0, v: 0.9 }, { t: VO.j12, type: 'whoosh', d: 0.8, pan: 0 }, { t: VO.j14, type: 'seat', pan: 0, v: 0.8 }, { t: VO.j16 + 0.2, type: 'whoosh', d: 1.2, pan: 0 }];
  for (const id of ['j7', 'j8', 'j9', 'j10', 'j11', 'j12', 'j14']) ev.push({ t: VO[id], type: 'tick', pan: 0.2 });
  return ev.filter(e => e.t >= FROM && e.t < TO).sort((a, b) => a.t - b.t).map(e => ({ ...e, t: +(e.t - FROM).toFixed(4) }));
}
window.DUR = +(TO - FROM).toFixed(4); window.TEXTS = () => []; window.render = (t) => frameAt(FROM + t);
await Promise.all([[800, 20, 'Noto Deva'], [600, 20, 'Noto Deva'], [700, 20, 'Noto Deva'], [500, 20, 'Noto Deva'], [700, 20, 'Plex Sans'], [500, 20, 'Plex Mono']].map(([w, s, f]) => document.fonts.load(`${w} ${s}px "${f}"`, 'ABC abc 0123 नदी ✓✕')));
await document.fonts.ready; window.EV = buildEV(); window.render(0); window.READY = true;
