// ---------- 2D layer: paper, captions, HUD, explainer, fact-check ----------
const font = (w, px, fam = HIN) => `${w} ${px}px ${fam}`;
function tw(txt, f, ls = 0) { c.save(); c.font = f; if (ls) c.letterSpacing = ls + 'px'; const w = c.measureText(txt).width; c.restore(); return w; }
function text(txt, x, y, f, fill, { align = 'left', stroke = null, lw = 8, ls = 0, alpha = 1 } = {}) { c.save(); c.font = f; c.textAlign = align; c.textBaseline = 'alphabetic'; if (ls) c.letterSpacing = ls + 'px'; c.globalAlpha *= alpha; if (stroke) { c.lineJoin = 'round'; c.lineWidth = lw; c.strokeStyle = stroke; c.strokeText(txt, x, y); } c.fillStyle = fill; c.fillText(txt, x, y); c.restore(); }
function rr(x, y, w, h, r, fill, stroke = null, lw = 2) { c.beginPath(); c.roundRect(x, y, w, h, r); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.lineWidth = lw; c.strokeStyle = stroke; c.stroke(); } }
function popIn(p, cx, cy, fn) { if (p <= 0) return; const s = back(clamp(p), 1.8); c.save(); c.translate(cx, cy); c.scale(s, s); c.translate(-cx, -cy); c.globalAlpha *= clamp(p * 3); fn(); c.restore(); }
function drawPaper() { bgc.fillStyle = PAPER; bgc.fillRect(0, 0, PX, PY); bgc.strokeStyle = 'rgba(20,20,20,0.04)'; bgc.lineWidth = 1; for (let x = 0; x <= PX; x += 40) { bgc.beginPath(); bgc.moveTo(x + .5, 0); bgc.lineTo(x + .5, PY); bgc.stroke(); } for (let y = 0; y <= PY; y += 40) { bgc.beginPath(); bgc.moveTo(0, y + .5); bgc.lineTo(PX, y + .5); bgc.stroke(); } }
const CHUNKS = {};
for (const id of Object.keys(WORDS)) { const ws = WORDS[id], out = []; let cur = []; for (const w of ws) { cur.push(w); const len = cur.map(x => x[0]).join(' ').length; if (len >= 15 || /[,।?!:]$/.test(w[0])) { out.push(cur); cur = []; } } if (cur.length) out.push(cur); CHUNKS[id] = out.map((ch, i) => ({ words: ch, t0: ch[0][1], t1: i + 1 < out.length ? out[i + 1][0][1] : ch[ch.length - 1][2] + 0.45 })); }
function captions(t) {
  let ch = null; for (const id of Object.keys(CHUNKS)) for (const k of CHUNKS[id]) if (t >= k.t0 - 0.02 && t < k.t1) ch = k; if (!ch) return;
  const size = 80, f = font(800, size), sp = tw(' ', f), ws = ch.words.map(w => ({ w, wd: tw(w[0], f) })), total = ws.reduce((a, b) => a + b.wd, 0) + sp * (ws.length - 1);
  const lines = total > 900 ? [ws.slice(0, Math.ceil(ws.length / 2)), ws.slice(Math.ceil(ws.length / 2))] : [ws], pop = back(clamp((t - ch.t0) / 0.18), 2);
  c.save(); c.translate(PX / 2, 1500); c.scale(0.92 + 0.08 * pop, 0.92 + 0.08 * pop); c.translate(-PX / 2, -1500);
  lines.forEach((ln, li) => { const lw = ln.reduce((a, b) => a + b.wd, 0) + sp * (ln.length - 1); let x = PX / 2 - lw / 2; const y = 1500 + li * 100;
    for (const { w, wd } of ln) { const cur = t >= w[1] && t < w[2] + 0.02; if (cur) rr(x - 8, y - size * 0.82, wd + 16, size * 1.06, 12, YE); text(w[0], x + wd / 2, y, f, INK, { align: 'center', stroke: cur ? null : 'rgba(246,245,240,0.95)', lw: 12 }); x += wd + sp; } });
  c.restore();
}
function topBar(t) { c.save(); c.beginPath(); c.arc(96, 112, 36, 0, Math.PI * 2); c.clip(); c.drawImage(LOGO, 60, 76, 72, 72); c.restore(); c.beginPath(); c.arc(96, 112, 38, 0, Math.PI * 2); c.lineWidth = 3; c.strokeStyle = INK; c.stroke(); text('ZAPZAPPER', 150, 124, font(700, 32, SANS), INK, { ls: 3 }); text('OLYMPIC 411 · 9 AUG 1978', 1010, 122, font(500, 24, MONO), GRAPH, { align: 'right', ls: 1 }); }
const SPEED = track([[75.4, [262]], [80, [258]], [84, [254]], [92, [254]], [98, [262]], [100.7, [268]], [105, [285]]]);
function hud(t) {
  const a = seg(t, VO.e1 - 0.5, VO.e1 + 0.3) * (1 - seg(t, VO.f1 - 0.4, VO.f1)); if (a <= 0) return; const s = planeState(t), alt = Math.round(s[1] * 3.281);
  c.save(); c.globalAlpha = a; rr(60, 190, 300, 150, 18, 'rgba(246,245,240,0.92)', INK, 3); text('ALT', 84, 232, font(500, 24, MONO), GRAPH, { ls: 2 }); text(alt + ' ft', 84, 300, font(800, 60, SANS), INK); text(Math.round(s[1]) + ' m', 330, 320, font(500, 26, MONO), GRAPH, { align: 'right' });
  if (t >= VO.m3) { const v = SPEED(Math.min(t, 105))[0], mph = Math.round(v / 1.609); rr(690, 190, 330, 150, 18, 'rgba(246,245,240,0.92)', mph <= 160 ? RED : INK, 3); text('SPEED', 714, 232, font(500, 24, MONO), GRAPH, { ls: 2 }); text(mph + ' mph', 996, 232, font(600, 26, MONO), GRAPH, { align: 'right' }); text(Math.round(v) + ' km/h', 714, 304, font(800, 50, SANS), mph <= 160 ? RED : INK); }
  c.restore();
}
function weightBar(t) {
  const a = seg(t, VO.p1, VO.p1 + 0.5) * (1 - seg(t, VO.p2 + 2.5, VO.p2 + 3.0)); if (a <= 0) return; c.save(); c.globalAlpha = a; const x0 = 90, x1 = 990, y = 560;
  text('टेकऑफ़ वज़न', 90, 470, font(700, 44), INK); rr(x0, y, x1 - x0, 46, 23, null, INK, 3); const fill = (x1 - x0) * 0.992 * eo(seg(t, VO.p1 + 0.6, VO.p1 + 2.6)); rr(x0 + 3, y + 3, Math.max(0, fill - 6), 40, 20, ACC);
  text('350 टन', x0, y + 110, font(800, 56), ACC); text('सीमा 353 टन', x1, y + 110, font(700, 40), RED, { align: 'right' }); c.restore();
}
function waterCard(t) {
  const a0 = VO.e2 - 0.1, a1 = VO.m1 - 0.4, a = seg(t, a0, a0 + 0.4) * (1 - seg(t, a1, a1 + 0.4)); if (a <= 0) return; c.save(); c.globalAlpha = a;
  rr(70, 190, 940, 520, 26, 'rgba(246,245,240,0.95)', INK, 3); text('WATER INJECTION', 110, 262, font(700, 40, MONO), INK, { ls: 2 });
  const off = t >= VO.e2 + 5.2; for (const [i, lab, x] of [[3, 'ENG 3', 240], [2, 'ENG 2', 540], [4, 'ENG 4', 800]]) { const on = !(off && i !== 3 ? true : false); }
  const flowLost = t >= VO.e1;                   // the WATER FLOW light of engine 3 goes out because the engine is dead
  const lights = [['ENG 1', 150, false], ['ENG 2', 370, false], ['ENG 3', 590, true], ['ENG 4', 810, false]];
  lights.forEach(([lab, x, dead]) => { const lit = dead ? !flowLost : !off; rr(x - 80, 310, 160, 90, 16, lit ? 'rgba(10,132,255,0.16)' : '#e4e2da', lit ? ACC : GRAPH, 3); text('WATER', x, 350, font(700, 26, SANS), lit ? ACC : FAINT, { align: 'center' }); text('FLOW', x, 384, font(700, 26, SANS), lit ? ACC : FAINT, { align: 'center' }); text(lab, x, 436, font(500, 24, MONO), GRAPH, { align: 'center' }); });
  const tg = off ? 1 : 0; rr(110, 500, 190, 80, 40, off ? '#d7d4cb' : ACC, INK, 3); c.beginPath(); c.arc(off ? 150 : 260, 540, 30, 0, Math.PI * 2); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 3; c.strokeStyle = INK; c.stroke(); text(off ? 'पंप बंद' : 'पंप चालू', 330, 556, font(800, 50), off ? RED : ACC);
  const n = seg(t, VO.e2 + 1.0, VO.e2 + 2.6); if (n > 0) text('इंजन 3 की लाइट बुझी, इंजीनियर ने समझा: पानी ख़त्म', 110, 636, font(600, 32), INK, { alpha: n });
  c.restore();
}
function miniMap(t) {
  const a = seg(t, VO.m4, VO.m4 + 0.5) * (1 - seg(t, VO.f1 - 0.4, VO.f1)); if (a <= 0) return; c.save(); c.globalAlpha = a; const X = 640, Y = 380, w = 380, h = 380, sx = x => X + 10 + (x / 7000) * (w - 20), sz = z => Y + 10 + ((z + 2600) / 4400) * (h - 20);
  rr(X, Y, w, h, 18, 'rgba(246,245,240,0.95)', INK, 3); c.save(); c.beginPath(); c.roundRect(X, Y, w, h, 18); c.clip();
  c.fillStyle = 'rgba(10,132,255,0.16)'; c.beginPath(); c.moveTo(sx(4300), sz(300)); c.lineTo(sx(7000), sz(300)); c.lineTo(sx(7000), sz(1800)); c.lineTo(sx(4300), sz(1800)); c.fill();
  c.strokeStyle = GRAPH; c.lineWidth = 2; c.fillStyle = 'rgba(20,20,20,0.10)'; c.beginPath(); c.ellipse(sx(6400), sz(-1900), (1800 / 7000) * (w - 20), (1800 / 4400) * (h - 20), 0, 0, Math.PI * 2); c.fill(); c.stroke();
  text('एगालियो 469 m', sx(6400) - 30, sz(-1900) + 8, font(700, 22), INK, { align: 'center' });
  c.strokeStyle = '#c9c6bb'; c.lineWidth = 5; c.beginPath(); c.moveTo(sx(-1800), sz(0)); c.lineTo(sx(2400), sz(0)); c.stroke();
  const pts = []; for (let tt = 37.5; tt <= Math.min(t, VO.f1 - 0.1); tt += 0.8) { const p = planeState(tt); pts.push([sx(p[0]), sz(p[2])]); } c.strokeStyle = RED; c.lineWidth = 4; c.setLineDash([8, 6]); c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.stroke(); c.setLineDash([]);
  const s = planeState(Math.min(t, VO.f1 - 0.1)); c.fillStyle = INK; c.beginPath(); c.arc(sx(s[0]), sz(s[2]), 9, 0, Math.PI * 2); c.fill(); c.restore();
  text('उड़ान का रास्ता', X + 16, Y + h + 34, font(600, 26), GRAPH); c.restore();
}
function gaugeRing(t) {
  const a = seg(t, VO.m6, VO.m6 + 0.4) * (1 - seg(t, VO.f1 - 0.3, VO.f1)); if (a <= 0) return; c.save(); c.globalAlpha = a; const u = clamp((t - VO.m6) / (VO.f1 - VO.m6 - 0.4)); c.lineWidth = 16; c.strokeStyle = 'rgba(20,20,20,0.12)'; c.beginPath(); c.arc(540, 520, 150, 0, Math.PI * 2); c.stroke(); c.strokeStyle = RED; c.lineCap = 'round'; c.beginPath(); c.arc(540, 520, 150, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * u); c.stroke();
  text('93', 540, 556, font(800, 120, SANS), RED, { align: 'center' }); text('सेकंड', 540, 660, font(700, 40), INK, { align: 'center' }); c.restore();
}
function verified(t) {
  const a = seg(t, VO.f1, VO.f1 + 0.4) * (1 - seg(t, VO.f2 - 0.3, VO.f2)); if (a <= 0) return; c.save(); c.globalAlpha = a; rr(60, 180, 960, 620, 24, 'rgba(246,245,240,0.94)', INK, 3); text('सत्यापित ✓', 100, 252, font(800, 54), GRN);
  ['9 अगस्त 1978 · फ़्लाइट 411', '418 लोग, कोई मौत नहीं', 'इंजन 3 बंद, 9 सेकंड बाद पंप बंद', 'पहाड़ी: 209 ft · न्यूनतम 158 mph', 'बोइंग के सिमुलेशन: हर बार क्रैश*'].forEach((s, i) => { const p = seg(t, VO.f1 + 0.5 + i * 0.55, VO.f1 + 0.9 + i * 0.55); popIn(p, 100, 330 + i * 92, () => { text('✓', 100, 340 + i * 92, font(800, 44, SANS), GRN); text(s, 160, 340 + i * 92, font(600, 38), INK); }); });
  text('* रिपोर्टेड, विकिपीडिया के हवाले से', 100, 780, font(500, 26, MONO), GRAPH); c.restore();
}
function checkCard(t, id, q, verdict, mark, col, note, y) {
  const a0 = VO[id] + 0.2, a = seg(t, a0, a0 + 0.4); if (a <= 0) return; const out = 1 - seg(t, (id === 'f4' ? VO.c1 - 0.6 : nextStart(id) - 0.3), (id === 'f4' ? VO.c1 - 0.3 : nextStart(id))); c.save(); c.globalAlpha = a * out;
  rr(60, y, 960, 270, 26, 'rgba(246,245,240,0.95)', INK, 3); text(q, 96, y + 70, font(700, 40), INK); const p = seg(t, a0 + 0.6, a0 + 1.0); popIn(p, 130, y + 175, () => { c.beginPath(); c.arc(130, y + 175, 52, 0, Math.PI * 2); c.fillStyle = col; c.fill(); text(mark, 130, y + 196, font(800, 66, SANS), '#fff', { align: 'center' }); });
  text(verdict, 210, y + 160, font(800, 52), col); text(note, 210, y + 222, font(500, 30), INK); c.restore();
}
const nextStart = id => ({ f2: VO.f3, f3: VO.f4 })[id];
function factCards(t) {
  checkCard(t, 'f2', 'क्या यह "ग़ैरक़ानूनी" चाल थी?', 'नहीं', '✕', RED, 'मैन्युअल की प्रक्रिया के ख़िलाफ़, क़ानून के नहीं', 200);
  checkCard(t, 'f3', 'क्या सिर्फ़ नियम तोड़ने से बचा?', 'साबित नहीं', '?', '#d98a00', 'बोइंग: वजह पंप बंद; थ्रस्ट बढ़ते ही सामान्य चढ़ाई', 200);
  checkCard(t, 'f4', 'उसी शाम NY की उड़ान?', 'पुष्ट नहीं', '?', '#d98a00', 'लोकप्रिय स्रोतों में है, आधिकारिक नहीं', 200);
  checkCard(t, 'f4', 'विमान पहाड़ से टकराया?', 'ग़लत', '✕', RED, 'विमान सुरक्षित एथेंस लौटा', 500);
}
function hookText(t) {
  const a = (1 - seg(t, VO.h2 - 0.5, VO.h2)); if (a <= 0) return; c.save(); c.globalAlpha = a; const p = seg(t, 0.4, 0.9);
  popIn(p, 540, 320, () => { c.save(); c.globalAlpha *= 0.95; rr(60, 190, 960, 250, 22, 'rgba(246,245,240,0.92)', INK, 3); c.restore(); text('747', 90, 330, font(800, 150, SANS), INK, { ls: -4 }); text('इंजन फ़ेल. छतों के ऊपर.', 350, 300, font(800, 52), RED); text('418 जानें.', 350, 370, font(800, 60), INK); });
  c.restore();
}
function ctaCard(t) {
  const a = seg(t, VO.c1 - 0.3, VO.c1 + 0.3); if (a <= 0) return; c.save(); c.globalAlpha = a; c.fillStyle = PAPER; c.fillRect(0, 0, PX, PY); const u = t - VO.c1, R = 190 * (1 + 0.03 * Math.sin(u * 5));
  c.save(); c.beginPath(); c.arc(540, 760, R, 0, Math.PI * 2); c.clip(); c.drawImage(LOGO, 540 - R, 760 - R, 2 * R, 2 * R); c.restore(); c.beginPath(); c.arc(540, 760, R + 8, 0, Math.PI * 2); c.lineWidth = 4; c.strokeStyle = INK; c.stroke();
  text('ZAPZAPPER', 540, 1100, font(800, 100, SANS), INK, { align: 'center', ls: 5 }); const s = 1 + 0.04 * Math.sin(u * 6); c.save(); c.translate(540, 1240); c.scale(s, s); rr(-210, -56, 420, 112, 56, INK); text('FOLLOW', 0, 24, font(800, 58, SANS), PAPER, { align: 'center', ls: 3 }); c.restore(); c.restore();
}
const engClip = new THREE.Plane(V3(0, 0, -1), 0);
function frameAt(T) {
  drawPaper(); renderer.setRenderTarget(null); renderer.setClearColor(0xffffff, 0); renderer.clear(); c.clearRect(0, 0, PX, PY);
  const on3 = which3D(T); document.getElementById('gl').style.opacity = on3 ? clamp(seg(T, 0, 0.3)) * (1 - seg(T, VO.c1 - 0.4, VO.c1 - 0.1)) : 0;
  if (on3 && !Q.get('no3d')) { renderView('main', { x: 0, y: 0, w: PX, h: PY }, (dt, j) => { const tt = clamp(T + dt, 0, FILM); setPlane(tt); return { cam: camAt(tt, j), clip: engG.visible ? [engClip] : [] }; }, { guides: false }); setPlane(T); camAt(T); }
  if (T < VO.c1 - 0.2) { topBar(T); hookText(T); weightBar(T); hud(T); waterCard(T); miniMap(T); gaugeRing(T); verified(T); factCards(T); }
  ctaCard(T); if (T < VO.c1 - 0.1) captions(T);
}
function buildEV() {
  const ev = [{ t: 0.3, type: 'whoosh', d: 0.6, pan: 0 }, { t: VO.h2 - 0.1, type: 'iris', d: 0.6, pan: 0 }, { t: VO.e1, type: 'boom', pan: 0 }, { t: VO.e2 + 5.2, type: 'seat', pan: 0, v: 0.9 }, { t: VO.m1 + 0.4, type: 'seat', pan: 0, v: 0.8 }, { t: VO.f1 - 0.1, type: 'whoosh', d: 0.6, pan: 0 }, { t: 120.4, type: 'seat', pan: 0, v: 0.9 }];
  for (const id of ['f2', 'f3', 'f4']) ev.push({ t: VO[id] + 0.8, type: 'seat', pan: 0, v: 0.8 }); [VO.p1 + 0.6, VO.m3, VO.m6].forEach(t => ev.push({ t, type: 'tick', pan: 0.2 }));
  return ev.filter(e => e.t >= FROM && e.t < TO).sort((a, b) => a.t - b.t).map(e => ({ ...e, t: +(e.t - FROM).toFixed(4) }));
}
window.DUR = +(TO - FROM).toFixed(4); window.TEXTS = () => []; window.render = (t) => frameAt(FROM + t);
await Promise.all([[800, 20, 'Noto Deva'], [600, 20, 'Noto Deva'], [700, 20, 'Noto Deva'], [500, 20, 'Noto Deva'], [700, 20, 'Plex Sans'], [500, 20, 'Plex Mono']].map(([w, s, f]) => document.fonts.load(`${w} ${s}px "${f}"`, 'ABC abc 0123 नदी ✓✕')));
await document.fonts.ready; window.EV = buildEV(); window.render(0); window.READY = true;
