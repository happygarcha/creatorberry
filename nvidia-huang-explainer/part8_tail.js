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
  renderer.setRenderTarget(null); renderer.setClearColor(0xffffff, 0); renderer.clear();
  const glEl = document.getElementById('gl'); const k3 = Q.get('thumb') ? null : which3D(T); glEl.style.opacity = k3 ? clamp(Math.min(seg(T, W3[k3][0] - 0.05, W3[k3][0] + 0.3), 1 - seg(T, W3[k3][1] - 0.35, W3[k3][1]))) : 0;
  if (k3) { renderView('main', { x: 0, y: 0, w: PX, h: PY }, (dt, j) => { const tt = clamp(T + dt, 0, FILM); setScene3D(k3, tt); return { cam: camAt3(k3, tt, j), clip: [] }; }, { guides: false }); setScene3D(k3, T); camAt3(k3, T, [0, 0]); }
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
  const ev = [];   // sound effects are deliberately sparse and soft: paper ticks, thuds on stamps, air whooshes between sections
  Object.values(SEC).forEach(s => ev.push({ t: s[0] - 0.25, type: 'whoosh', d: 0.6, pan: 0 }));
  [VO.n3 + 4.0, VO.n4 + 0.2, VO.a2 + 0.8, VO.a2 + 3.0, VO.a3, VO.a4 + 2.4, VO.a5, VO.c1 + 0.3, VO.c2 + 0.1, VO.c2 + 2.4, VO.c2 + 5.2, VO.c4 + 0.3, VO.r2 + 4.6, VO.r3, VO.p2, VO.p3, VO.p3 + 3.4, VO.m2 + 6.0, VO.w2 + 0.3, VO.w3, VO.w4, VO.u2 + 0.4, VO.u3, VO.z1, VO.z2 + 0.3, VO.z3 + 0.2, VO.z4].forEach((t, i) => ev.push({ t, type: 'tick', pan: -0.3 + (i % 5) * 0.15 }));
  [VO.n4 + 2.2, VO.a6, VO.r2 + 5.2, VO.p5 + 1.2].forEach(t => ev.push({ t, type: 'seat', pan: 0, v: 0.9 }));
  ev.push({ t: VO.m2 + 0.6, type: 'trace', d: 5.6, pan: 0.2 });
  ev.push({ t: K.hatch[0], type: 'whoosh', d: 0.8, pan: 0 }); ev.push({ t: K.irisC[0], type: 'iris', d: K.irisC[1] - K.irisC[0], pan: -0.2 });
  return ev.filter(e => e.t >= FROM && e.t < TO).sort((a, b) => a.t - b.t).map(e => ({ ...e, t: +(e.t - FROM).toFixed(4) }));
}
window.DUR = +(TO - FROM).toFixed(4);
window.TEXTS = () => [];
window.render = (t) => frameAt(FROM + t);
const fontsToLoad = [`600 20px "Plex Sans"`, `400 20px "Plex Sans"`, `400 20px "Plex Mono"`, `500 20px "Plex Mono"`, `400 20px "Noto Deva"`, `600 20px "Noto Deva"`, `700 20px "Noto Deva"`, `500 20px "Noto Deva"`];
await Promise.all(fontsToLoad.map(f => document.fonts.load(f, 'ABC abc 0123 नदी मेट्रो')));
await document.fonts.ready;
window.EV = buildEV(); window.render(0); window.READY = true;
