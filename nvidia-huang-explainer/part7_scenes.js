// ---------- text scaling for the diagram layer (subtitles stay unscaled) ----------
let SCALE_ON = false; const FSC = 1.16;
const scaleFont = f => SCALE_ON ? f.replace(/(\d+(?:\.\d+)?)px/, (m, n) => (+n <= 46 ? (+n * FSC).toFixed(1) : n) + 'px') : f;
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
const DAYS = [[0, '29 अक्टूबर', 'रिपोर्ट', 'n1', 1], [14, '12 नवंबर', 'इस्तीफ़ा', 'r1', 1], [22, '20 नवंबर', 'बाज़ार गिरा', 'm2', 1], [25, '23 नवंबर', 'वापसी', 'w2', -1], [26, '24 नवंबर', 'कोई सबूत नहीं', 'u1', 1], [33, '1 दिसंबर', 'कांग्रेस', 'u3', 1]];
const TLX = d => 170 + d / 33 * 1580, TLY = 830;
function timelineBand(c, t) {
  const p = seg(t, VO.h4 - 1.2, VO.h4 + 1.2) * (1 - seg(t, K.hatch[0] - 0.3, K.hatch[0])); if (p <= 0) return;
  c.save(); c.fillStyle = 'rgba(246,245,240,0.96)'; c.fillRect(0, TLY - 62, PX, 150); c.restore();
  c.save(); c.globalAlpha = 1; c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.moveTo(TLX(0) - 20, TLY); c.lineTo(lerp(TLX(0) - 20, TLX(33) + 20, eo(p)), TLY); c.stroke();
  DAYS.forEach(([d, date, lab, vid, side], i) => {
    const t0 = VO[vid] + 0.3, active = t >= t0, pp = seg(t, VO.h4 + 0.3 + i * 0.25, VO.h4 + 0.8 + i * 0.25); if (pp <= 0) return;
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
  const t0 = 0.9, P_ = 70; c.save(); c.globalAlpha = .93; c.fillStyle = PAPER; c.fillRect(70, 190, 760, 430); c.fillStyle = INK; c.fillRect(70, 190, 5, 430); c.restore();
  wipeText(c, 'एनवीडिया के सीईओ', 110, 300, seg(t, t0, t0 + 0.9), `700 80px ${SANS}`, INK, -1);
  wipeText(c, 'जेन्सन हुआंग', 110, 430, seg(t, t0 + 0.5, t0 + 1.4), `700 100px ${SANS}`, ACC, -1);
  wipeText(c, 'जासूसी का आरोप · इस्तीफ़ा · वापसी', 112, 510, seg(t, VO.h3, VO.h3 + 1.0), `500 30px ${MONO}`, GRAPH, 1);
  wipeText(c, '29 अक्टूबर से 1 दिसंबर 2026 का घटनाक्रम', 112, 570, seg(t, VO.h4, VO.h4 + 1.0), `400 30px ${SANS}`, GRAPH, 0);
  const cam = camAt3('A', t, [0, 0]); setChip(t); root.updateMatrixWorld(true);
  tag(c, t, [5.6, 15.5], proj3(chipDie.localToWorld(V3(0, 6, 0))), { dx: 190, dy: -190, name: 'सिलिकॉन डाई', spec: 'असली चिप यहीं है' });
  tag(c, t, [6.4, 16.5], proj3(chipHbm.localToWorld(V3(62, 8, 28))), { dx: 210, dy: 110, name: 'मेमोरी स्टैक', spec: 'HBM' });
  tag(c, t, [4.2, 8.5], proj3(chipLid.localToWorld(V3(40, 10, 40))), { dx: 190, dy: -120, name: 'हीट स्प्रेडर' });
}
function s2(c, t) {
  const a = SEC.s2[0] + 0.3; heading(c, t, a, 'पहला दावा', 'THE NEW YORK TIMES · 29 अक्टूबर 2026');
  rbox(c, 130, 260, 1000, 400, { p: seg(t, a + 0.3, a + 0.9), lw: 3 });
  body(c, t, VO.n3 + 0.4, ['जेन्सन हुआंग एक जासूसी साज़िश', 'के निशाने पर थे, जिसमें चीन की', 'सरकार शामिल थी।'], 170, 340, 44, INK, 1.4);
  wipeText(c, 'स्रोत: अनाम लोग', 170, 620, seg(t, VO.n3 + 2.6, VO.n3 + 3.8), `500 20px ${MONO}`, GRAPH, 0); { const rp = seg(t, VO.n3 + 3.0, VO.n3 + 4.2); if (rp > 0) { c.save(); c.fillStyle = INK; for (const [bx, bw] of [[420, 150], [588, 96], [702, 190], [910, 120]]) c.fillRect(bx, 600, bw * eo(rp), 22); c.restore(); } }
  const p = seg(t, VO.n3 + 4.0, VO.n3 + 4.9); icoPerson(c, 1370, 470, 1.35, p); C(c, 'जेन्सन हुआंग', 1370, 600, p, `600 28px ${SANS}`, INK); const tg = seg(t, VO.n3 + 5.0, VO.n3 + 6.0); if (tg > 0) { c.save(); c.globalAlpha = tg * .9; c.strokeStyle = RED; c.lineWidth = 3; c.setLineDash([9, 7]); for (const r of [120, 80]) { c.beginPath(); c.arc(1370, 470, r * (0.7 + 0.3 * tg), 0, Math.PI * 2); c.stroke(); } c.setLineDash([]); c.beginPath(); c.moveTo(1230, 470); c.lineTo(1510, 470); c.moveTo(1370, 330); c.lineTo(1370, 610); c.stroke(); c.restore(); }
  icoBuilding(c, 1370, 190, 0.8, seg(t, VO.n4, VO.n4 + 0.8), { stroke: RED }); C(c, 'चीन की सरकार', 1370, 268, seg(t, VO.n4 + 0.2, VO.n4 + 1.0), `600 28px ${SANS}`, RED);
  arrow(c, [[1370, 290], [1370, 340]], seg(t, VO.n4 + 0.6, VO.n4 + 1.6), { col: RED, dash: [10, 8] });
  stamp(c, t, VO.n4 + 2.2, 1370, 600, 'अभी दावा', RED, 44, -5);
}
function s3(c, t) {
  const a = SEC.s3[0] + 0.3; heading(c, t, a, 'एलिस हुआंग कौन?', 'ALICE HUANG · MEGASPEED · जेन्सन हुआंग');
  const J = [420, 480], A = [960, 480], M = [1480, 330], S = [1480, 640];
  circle(c, ...J, 88, seg(t, a + 0.4, a + 1.0), { fill: '#eef4ff' }); icoPerson(c, J[0], J[1] + 6, 0.95, seg(t, a + 0.6, a + 1.2)); C(c, 'जेन्सन हुआंग', J[0], J[1] + 130, seg(t, a + 0.6, a + 1.2), `600 28px ${SANS}`, INK);
  circle(c, ...A, 88, seg(t, a + 0.8, a + 1.4), { fill: '#f4f0e6' }); icoPerson(c, A[0], A[1] + 6, 0.95, seg(t, a + 1.0, a + 1.6), { tie: null }); C(c, 'एलिस हुआंग', A[0], A[1] + 130, seg(t, a + 1.0, a + 1.6), `600 28px ${SANS}`, INK);
  icoRack(c, M[0] - 110, M[1] + 6, 0.72, seg(t, a + 2.0, a + 2.8), { t }); C(c, 'मेगास्पीड', M[0] + 50, M[1] - 2, seg(t, a + 2.3, a + 3.0), `700 32px ${SANS}`, INK); C(c, 'सिंगापुर की कंपनी', M[0] + 50, M[1] + 36, seg(t, a + 2.5, a + 3.2), `400 22px ${SANS}`, GRAPH);
  arrow(c, [[A[0] + 92, A[1] - 30], [M[0] - 200, M[1] + 20]], seg(t, a + 3.0, a + 4.0), { head: false }); wipeText(c, 'पूर्व अधिकारी', 1120, 330, seg(t, a + 3.6, a + 4.4), `500 22px ${SANS}`, GRAPH);
  // no relation (text at 41.19)
  const b = VO.a3; wipeText(c, 'कोई रिश्तेदारी नहीं · सिर्फ़ उपनाम एक जैसा', 440, 700, seg(t, b, b + 1.2), `500 24px ${SANS}`, GRAPH);
  // admitted affair (46.4)
  const d = VO.a4 + 2.4; arrow(c, [[J[0] + 92, J[1]], [A[0] - 92, A[1]]], seg(t, d, d + 0.9), { col: ACC, head: false, lw: 4.5 }); C(c, 'विवाहेतर संबंध', 690, 446, seg(t, d + 0.5, d + 1.3), `700 26px ${SANS}`, ACC); C(c, 'उन्होंने ख़ुद माना', 690, 520, seg(t, d + 1.0, d + 1.8), `500 22px ${SANS}`, ACC);
  // suspected recruitment (53.44)
  const e = VO.a5; icoShield(c, S[0] - 130, S[1], 0.72, seg(t, e, e + 0.7)); C(c, 'चीन की', S[0] + 40, S[1] - 14, seg(t, e + 0.2, e + 1.0), `700 28px ${SANS}`, RED); C(c, 'ख़ुफ़िया एजेंसी', S[0] + 40, S[1] + 24, seg(t, e + 0.3, e + 1.1), `700 28px ${SANS}`, RED);
  arrow(c, [[A[0] + 70, A[1] + 56], [S[0] - 200, S[1] - 10]], seg(t, e + 0.8, e + 1.8), { col: RED, dash: [10, 8] }); wipeText(c, 'शक: भर्ती किया', 1090, 640, seg(t, e + 1.4, e + 2.2), `600 24px ${SANS}`, RED);
  stamp(c, t, VO.a6, 1280, 760, 'साबित नहीं', RED, 40, -4);
}
function s4(c, t) {
  const a = SEC.s4[0] + 0.3; heading(c, t, a, 'चिप्स का सवाल', 'NVIDIA · MEGASPEED · चीन');
  const cam = camAt3('B', t, [0, 0]); setGlobe(t); root.updateMatrixWorld(true);
  const sites = [['us', 'एनवीडिया · अमेरिका', a + 0.2, VO.c2 + 1.5, ACC], ['sg', 'मेगास्पीड · सिंगापुर', VO.c2 + 0.2, VO.c2 + 6.5, INK], ['cn', 'चीन', VO.c2 + 2.4, VO.c4 + 4, RED]];
  for (const [k, name, t0, t1, col] of sites) { const pos = globeG.localToWorld(LL(...SITES[k], GR + 24)), nrm = globeG.localToWorld(LL(...SITES[k], GR)).normalize(), vis = nrm.dot(cam.position.clone().sub(pos).normalize()); const al = clamp((vis - 0.05) * 6);
    if (al > 0.01) { c.save(); c.globalAlpha = al; tag(c, t, [t0, t1 + 6], proj3(pos), { dx: 40, dy: -80, name, accent: col === ACC }); c.restore(); } }
  wipeText(c, 'आरोप: चिप्स चीन तक पहुँचाने में मदद', 130, 330, seg(t, VO.c2 + 3.0, VO.c2 + 4.0), `600 32px ${SANS}`, RED);
  wipeText(c, 'अमेरिका की निर्यात पाबंदी', 130, 390, seg(t, VO.c2 + 5.2, VO.c2 + 6.2), `600 32px ${SANS}`, RED);
  const d = VO.c4 + 0.3; rbox(c, 130, 650, 1000, 80, { p: seg(t, d, d + 0.8), lw: 2.4, stroke: GRAPH }); wipeText(c, 'मेगास्पीड: "ये दावे सबूतों पर आधारित नहीं हैं"', 160, 702, seg(t, d + 0.4, d + 1.4), `600 28px ${SANS}`, INK);
}
function s5(c, t) {
  const a = SEC.s5[0] + 0.3; heading(c, t, a, '12 नवंबर: इस्तीफ़ा', 'NVIDIA बोर्ड की घोषणा');
  const L = [420, 470], R = [1260, 470];
  rbox(c, L[0] - 230, L[1] - 95, 460, 190, { p: seg(t, a + 0.5, a + 1.2) }); C(c, 'सीईओ · प्रेसिडेंट · बोर्ड सदस्य', L[0], L[1] - 40, seg(t, a + 0.9, a + 1.8), `500 22px ${SANS}`, GRAPH); C(c, 'जेन्सन हुआंग', L[0], L[1] + 22, seg(t, a + 1.1, a + 2.0), `700 44px ${SANS}`, INK);
  const sp = seg(t, VO.r2 + 4.6, VO.r2 + 5.4); if (sp > 0) { c.save(); c.strokeStyle = RED; c.lineWidth = 8; c.lineCap = 'round'; c.beginPath(); c.moveTo(L[0] - 210, L[1] + 70); c.lineTo(lerp(L[0] - 210, L[0] + 210, eo(sp)), lerp(L[1] + 70, L[1] - 70, eo(sp))); c.stroke(); c.restore(); }
  stamp(c, t, VO.r2 + 5.2, L[0], 690, 'इस्तीफ़ा', RED, 56, -4);
  const k = VO.r3; arrow(c, [[L[0] + 240, L[1]], [R[0] - 244, R[1]]], seg(t, k, k + 1.0), { col: ACC, lw: 4 });
  rbox(c, R[0] - 240, R[1] - 95, 480, 190, { p: seg(t, k + 0.8, k + 1.5), stroke: ACC, lw: 3.4 }); C(c, 'अंतरिम सीईओ', R[0], R[1] - 34, seg(t, k + 1.2, k + 2.0), `500 24px ${SANS}`, ACC); C(c, 'कोलेट क्रेस', R[0], R[1] + 28, seg(t, k + 1.4, k + 2.2), `700 44px ${SANS}`, INK);
}
function s6(c, t) {
  const a = SEC.s6[0] + 0.3; heading(c, t, a, 'क्या साबित हुआ?', 'इसी दिन और उसके बाद की प्रतिक्रियाएँ');
  const cards = [[VO.p2, 'अमेरिकी न्याय विभाग', 'अटॉर्नी जनरल: नतीजे पर नहीं पहुँचे कि एलिस हुआंग जासूस थीं'], [VO.p3, 'सिंगापुर', 'जासूसी की जाँच नहीं की'], [VO.p3 + 3.4, 'चीन', 'आरोप बेबुनियाद']];
  cards.forEach(([t0, who, what], i) => { const x = 130 + i * 580, w = 540; rbox(c, x, 280, w, 330, { p: seg(t, t0, t0 + 0.7) }); wipeText(c, who, x + 28, 344, seg(t, t0 + 0.3, t0 + 1.0), `700 36px ${SANS}`, INK, 0);
    const words = what.split(' '); let line = '', ln = [], f = `400 30px ${SANS}`; words.forEach(w2 => { if (textW(line + ' ' + w2, f, 0) > w - 56 && line) { ln.push(line); line = w2; } else line = (line + ' ' + w2).trim(); }); ln.push(line);
    ln.forEach((l, j) => wipeText(c, l, x + 28, 410 + j * 46, seg(t, t0 + 0.6 + j * 0.2, t0 + 1.4 + j * 0.2), f, GRAPH, 0)); });
  stamp(c, t, VO.p5 + 1.2, 960, 720, 'अब तक आरोप तय नहीं', RED, 54, -3);
}
function s7(c, t) {
  const a = SEC.s7[0] + 0.3; heading(c, t, a, 'बाज़ार पर असर', 'NVIDIA का बाज़ार मूल्य · योजनाबद्ध 3D ग्राफ़');
  const cam = camAt3('C', t, [0, 0]); setCandles(t); root.updateMatrixWorld(true);
  const first = CND[0], last = CND[CND.length - 1];
  tag(c, t, [VO.m2 + 0.4, VO.m2 + 12], proj3(candG.localToWorld(V3(first.g.position.x, first.top + 4, 0))), { dx: 40, dy: -110, name: 'शिखर · 6 अक्टूबर' });
  tag(c, t, [VO.m2 + 5.8, VO.m2 + 12], proj3(candG.localToWorld(V3(last.g.position.x, last.top + 4, 0))), { dx: -60, dy: 150, name: '20 नवंबर', accent: false });
  C(c, '≈ 2.7 ट्रिलियन $', 1560, 330, seg(t, VO.m2 + 6.6, VO.m2 + 7.6), `700 56px ${SANS}`, RED); C(c, 'की गिरावट', 1560, 396, seg(t, VO.m2 + 6.9, VO.m2 + 7.9), `500 34px ${SANS}`, GRAPH);
  wipeText(c, 'गिनाई गई वजहें: ये विवाद · चिप कंपनियों की बिकवाली', 130, 260, seg(t, VO.m3, VO.m3 + 1.2), `600 30px ${SANS}`, GRAPH);
}
function s8(c, t) {
  const a = SEC.s8[0] + 0.3; heading(c, t, a, '23 नवंबर: वापसी', 'बोर्ड ने सभी पद बहाल किए');
  const p = seg(t, VO.w1 + 0.4, VO.w1 + 1.6); C(c, 'इस्तीफ़ा · 12 नवंबर', 420, 360, p, `600 30px ${SANS}`, INK); C(c, 'बहाली · 23 नवंबर', 1500, 360, p, `600 30px ${SANS}`, ACC);
  circle(c, 420, 450, 16, p, { fill: INK }); circle(c, 1500, 450, 16, p, { fill: ACC, stroke: ACC });
  const dp = seg(t, VO.w2 + 0.3, VO.w2 + 1.8); if (dp > 0) dimLine(c, [420, 450], [1500, 450], 0, '11 दिन', dp, 1, 0);
  const b = VO.w3; rbox(c, 200, 570, 700, 200, { p: seg(t, b, b + 0.8) }); C(c, '1.78 लाख+', 550, 665, seg(t, b + 0.4, b + 1.2), `700 64px ${SANS}`, ACC); C(c, 'वापसी की माँग वाले खुले पत्र पर दस्तख़त', 550, 722, seg(t, b + 0.8, b + 1.6), `400 24px ${SANS}`, GRAPH);
  const d = VO.w4; rbox(c, 1020, 570, 700, 200, { p: seg(t, d, d + 0.8), stroke: RED }); C(c, 'दोनों दलों के सांसद', 1370, 665, seg(t, d + 0.4, d + 1.2), `700 42px ${SANS}`, RED); C(c, 'बहाली के फ़ैसले की आलोचना', 1370, 722, seg(t, d + 0.8, d + 1.6), `400 24px ${SANS}`, GRAPH);
}
function s9(c, t) {
  const a = SEC.s9[0] + 0.3; heading(c, t, a, 'ताज़ा स्थिति', 'अमेरिकी कांग्रेस और ख़ुफ़िया एजेंसियाँ');
  rbox(c, 150, 270, 1200, 300, { p: seg(t, a + 0.3, a + 1.0), lw: 3 }); wipeText(c, '24 नवंबर · कांग्रेस के स्टाफ़ को ब्रीफ़िंग', 190, 330, seg(t, a + 0.6, a + 1.6), `500 22px ${MONO}`, GRAPH, 0.5);
  body(c, t, VO.u2 + 0.3, ['इस बात का कोई सबूत नहीं कि चीनी एजेंसी ने', 'एलिस हुआंग को संबंध शुरू करने या', 'जेन्सन हुआंग की जासूसी करने को कहा था'], 190, 400, 38, INK, 1.2);
  const b = VO.u3; rbox(c, 150, 620, 1200, 160, { p: seg(t, b, b + 0.8), stroke: ACC, lw: 3.6 }); wipeText(c, 'अब · अमेरिकी कांग्रेस', 190, 680, seg(t, b + 0.4, b + 1.2), `500 22px ${MONO}`, ACC, 0.5); wipeText(c, 'जेन्सन हुआंग सवालों का सामना कर रहे हैं', 190, 740, seg(t, b + 0.7, b + 1.7), `700 40px ${SANS}`, INK);
  const sp = seg(t, VO.u2 + 7.5, VO.u2 + 8.5); if (sp > 0) circle(c, 1620, 420, 130, sp, { stroke: RED, dash: [10, 8] }), C(c, 'सबूत', 1620, 410, sp, `700 40px ${SANS}`, RED), C(c, 'नहीं मिला', 1620, 460, sp, `700 40px ${SANS}`, RED);
}
function s10(c, t) {
  const a = SEC.s10[0] + 0.3; heading(c, t, a, 'निचोड़', 'क्या माना गया, क्या अब तक साबित नहीं'); camAt3('E', t, [0, 0]);
  const L = [96, 250, 500, 440], R = [1324, 250, 500, 440];
  rbox(c, L[0], L[1], L[2], L[3], { p: seg(t, VO.z1, VO.z1 + 0.7), stroke: ACC, lw: 3.6 }); wipeText(c, 'ख़ुद स्वीकार किया', L[0] + 40, L[1] + 70, seg(t, VO.z2 - 0.4, VO.z2 + 0.5), `700 34px ${SANS}`, ACC); body(c, t, VO.z2 + 0.3, ['निजी (विवाहेतर) संबंध', 'कर्मचारियों को लिखकर माना'], L[0] + 40, L[1] + 150, 32, INK, 0.5);
  rbox(c, R[0], R[1], R[2], R[3], { p: seg(t, VO.z3 - 0.3, VO.z3 + 0.4), stroke: RED, dash: [10, 8], lw: 3.6 }); wipeText(c, 'अभी साबित नहीं', R[0] + 40, R[1] + 70, seg(t, VO.z3, VO.z3 + 0.9), `700 36px ${SANS}`, RED); body(c, t, VO.z3 + 0.7, ['जासूसी का दावा', 'चीनी एजेंसी का निर्देश'], R[0] + 40, R[1] + 150, 32, INK, 0.5);
  wipeText(c, 'जाँच जारी है · हर नए दावे को परखकर मानिए', 130, 765, seg(t, VO.z4, VO.z4 + 1.0), `600 36px ${SANS}`, INK);
}
// ---------- subtitles, end card, frame ----------
