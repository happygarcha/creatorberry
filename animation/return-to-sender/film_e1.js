/* Episode 1 shots. window.setup(timeline, env, vertical) then window.render(frame). */
let TL, ENV, V = false;
const L = n => TL.lines[n];
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ease = x => x * x * (3 - 2 * x);
const ramp = (t, a, b) => ease(clamp((t - a) / (b - a)));
const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
const blink = (t, off = 0) => { const p = (t + off) % 3.7; return p < .14 ? Math.abs(p - .07) / .07 : 1; };
const mouthOf = (t, sp) => { for (const n in TL.lines) { const l = TL.lines[n]; if (l.sp === sp && t >= l.t0 && t < l.t1) return ENV[n][Math.floor((t - l.t0) * FPS)] || 0; } return 0; };
function camera(cx, cy, vh, shake = 0) { const s = cv.height / vh; Z = s; c.setTransform(s, 0, 0, s, cv.width / 2 - cx * s + shake, cv.height / 2 - cy * s); }
const screenSpace = () => { c.setTransform(1, 0, 0, 1, 0, 0); Z = 1; };
const leah = (x, y, s, t, p) => figure('leah', x, y, s, Object.assign({ breath: Math.sin(t * 2.2) * 2, open: blink(t), mood: 'flat', t, headX: Math.sin(t * .7) * 1.5 }, p, { mouth: mouthOf(t, 'LD') }));
const phonePose = { armR: [[112, -418], [72, -478]], handR: 'hold', phone: 'R', phoneLit: true };
const L18C = [L18[0] + LOCK.w / 2, L18[1] + LOCK.h / 2];

function missingPoster() { rect(708, 268, 104, 150, '#e9e4d6', 1); text('MISSING', 760, 284, 19, '#8e2f2a'); at(760, 350, .5, 0, () => head(CAST.daniel, { mood: 'flat' })); text('DANIEL MORRIS', 760, 398, 11, '#22242a'); }
function lobbyP(t, o) { lobby(t, o); missingPoster(); }

/* view from in front of locker 18: metal back, metal sides */
function inside(t, lx, ly, dent = 0) {
  rect(-800, -600, 3600, 2400, '#8b95a3', 0); for (let x = -800; x < 2800; x += 620) line([[x, -600], [x, 1800]], INK, LW(2));
  rect(330, 90, 1260, 900, '#333a46', 2);
  const B = [[560, 260], [1360, 260], [1360, 800], [560, 800]];
  poly([[330, 90], [1590, 90], [1360, 260], [560, 260]], '#272d38', 1); poly([[330, 990], [1590, 990], [1360, 800], [560, 800]], '#454d5b', 1);
  poly([[330, 90], [560, 260], [560, 800], [330, 990]], '#3a424f', 1); poly([[1590, 90], [1360, 260], [1360, 800], [1590, 990]], '#3a424f', 1);
  poly(B, lin(560, 260, 1360, 800, [['#66707f'], ['#353c48']]), 1); for (let i = 0; i < 60; i++) { const x = 580 + rnd(i, 21) * 740, y = 280 + rnd(i, 22) * 500; line([[x, y], [x + 20 + rnd(i, 23) * 70, y + (rnd(i, 24) - .5) * 14]], 'rgba(200,215,235,.14)', 1.4); } for (const [x, y] of [[590, 290], [1330, 290], [590, 770], [1330, 770]]) ell(x, y, 7, 7, '#2b313b', .7);
  if (dent > 0) for (let i = 0; i < 4; i++) line([[700 + i * 40, 420 + i * 55], [700 + i * 40 + 520 * dent, 455 + i * 50]], '#c9d2de', 3);
  if (lx !== null) { c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(lx, ly, 20, lx, ly, 430); g.addColorStop(0, 'rgba(255,226,170,.42)'); g.addColorStop(1, 'rgba(255,226,170,0)'); c.fillStyle = g; c.fillRect(-800, -600, 3600, 2400); c.restore(); }
}
/* the delivery screen, filling the frame */
function screenUI(t, body) {
  rect(-800, -600, 3600, 2400, '#4a525e', 0); rect(540, 70, 840, 940, '#181c23', 2, 44); rect(580, 112, 760, 836, '#0f3343', 1, 18);
  for (let y = 120; y < 940; y += 12) line([[584, y], [1336, y]], 'rgba(160,230,245,.05)', 3);
  text('PARCEL LOCKERS', 960, 165, 30, '#6fb9cb'); line([[640, 205], [1280, 205]], '#2e6a7c', 3); body();
}
const typed = (s, t, t0, d = .9) => s.slice(0, Math.ceil(s.length * clamp((t - t0) / d)));
function photoBehind() {
  rect(680, 250, 560, 420, '#27313f', 1.4); rect(760, 280, 400, 390, '#101827', 1); line([[960, 280], [960, 670]], '#3b4553', 12);
  rain(3.1, 764, 284, 1156, 666, 90, 40, 'rgba(160,190,230,.4)');
  clip(() => path([[682, 252], [1238, 252], [1238, 668], [682, 668]]), () => at(905, 960, .78, 0, () => {
    blob([[-95, -545], [95, -545], [120, -260], [130, 0], [-130, 0], [-120, -260]], '#232c4a', 1.4);
    line([[0, -500], [0, -40]], '#19203a', 6); ell(0, -628, 54, 66, '#2a1a14', 1.4); blob([[-16, -640], [20, -636], [26, -550], [6, -500], [-12, -560]], '#38231b', 1.2); ell(2, -628, 16, 12, '#6c3a3a', .8); }));
  for (let y = 254; y < 668; y += 7) line([[682, y], [1238, y]], 'rgba(0,0,0,.16)', 2);
  text('CAM 01   02:14:37', 700, 648, 22, '#d7e4ea', 'left');
}
function coatOnHook(t) {
  rect(-800, -600, 3600, 2400, lin(0, -200, 0, 1100, [['#2e333a'], ['#6a665c'], ['#3d3a36']]), 0); rect(-800, 930, 3600, 800, '#34312e', 1); glow(760, 80, 760, 'rgba(255,205,130,.34)'); rect(775, 225, 460, 700, 'rgba(0,0,0,.22)', 0, 90); rect(700, 120, 520, 60, '#6d5441', 1, 8);
  for (const x of [760, 960, 1160]) { ell(x, 165, 14, 14, '#aab4bf', 1); }
  const sw = Math.sin(t * .9) * .008;
  at(960, 170, 1, sw, () => { line([[0, 0], [0, 40]], INK, 8);
    blob([[-60, 40], [60, 40], [190, 110], [215, 420], [170, 440], [140, 240], [150, 720], [-150, 720], [-140, 240], [-170, 440], [-215, 420], [-190, 110]], lin(-215, 0, 215, 0, [['#3a4874'], ['#27335a'], ['#141b33']]), 1.4, .45);
    for (const d of [-1, 1]) { line([[d * 140, 240], [d * 112, 190], [d * 118, 130]], '#141b33', 4); line([[d * 70, 330], [d * 50, 520], [d * 80, 700]], '#1a223e', 4); line([[d * 192, 300], [d * 168, 320], [d * 150, 300]], '#141b33', 3); }
    line([[0, 120], [0, 715]], INK, 4); for (const d of [-1, 1]) { poly([[d * 10, 45], [d * 70, 55], [d * 40, 170], [d * 8, 120]], '#19203a', 1); rect(d > 0 ? 50 : -120, 440, 70, 90, '#19203a', 1, 6); } rect(-118, 210, 76, 34, '#b9bec9', 1, 3); text('D. MORRIS', -80, 228, 13, '#1c2027'); });
  rect(1420, 260, 260, 76, '#232830', 1, 6); text('STAFF ONLY', 1550, 298, 30, '#c3ccd6');
}

/* ---------- shot list ---------- */
const S = [
  { a: () => 0, draw(t, u) { camera(...mix(V ? [1130, 420, 1150] : [960, 455, 1080], V ? [1300, 520, 900] : [1180, 540, 820], ramp(u, 0, 1))); lobbyP(t); leah(1020, 885, 1.0, t, { turn: .8, look: [4, 1], worry: .3 }); } },
  { a: () => L(2).t0 - .35, draw(t, u) { camera(L18C[0] - 20, L18C[1] + 10, mix([V ? 640 : 420], [V ? 520 : 330], ramp(u, 0, 1))[0]); lobbyP(t); } },
  { a: () => L(3).t0 - .2, draw(t, u) { camera(...mix(V ? [1360, 560, 1000] : [1150, 540, 1000], V ? [1330, 545, 900] : [1210, 545, 930], u)); lobbyP(t); } },
  { a: () => L(3).t0 + (L(3).t1 - L(3).t0) * .42, draw(t, u) { camera(...mix(V ? [760, 470, 760] : [850, 420, 560], V ? [760, 440, 620] : [800, 390, 470], u)); lobbyP(t); } },
  { a: () => L(3).t0 + (L(3).t1 - L(3).t0) * .73, draw(t, u) { camera(...mix(V ? [960, 540, 1180] : [1100, 540, 1080], V ? [960, 500, 1000] : [1080, 500, 940], u)); coatOnHook(t); } },
  { a: () => L(4).t0 - .15, draw(t, u) { camera(1020, 885 - 560, V ? 620 : 470); soft(5, () => lobbyP(t)); leah(1020, 885, 1.0, t, { look: [0, 4], nod: .6, mood: 'sad', worry: .4, armL: [[-110, -400], [-52, -462]], handL: 'hold' }); } },
  { a: () => L(5).t0 - .15, draw(t, u) { camera(...mix(V ? [830, 520, 920] : [930, 500, 760], V ? [810, 500, 860] : [900, 480, 700], u)); lobbyP(t); leah(925, 885, 1.0, t, { turn: -.9, look: [-5, -1], mood: 'sad' }); } },
  { a: () => L(6).t0 - .2, draw(t, u) { camera(...(V ? [1060, 520, 820] : [1140, 500, 700])); soft(3, () => lobbyP(t)); Object.assign(LIGHT, { rim: '#c4dcec', rimA: .65 }); leah(1125, 900, 1.0, t, Object.assign({}, phonePose, { turn: .9, tilt: .08, look: [5, 2], mood: 'tense' })); } },
  { a: () => L(6).t0 + 2.2, draw(t, u) { const lx = 960 + Math.sin(u * 7.5) * 330, ly = 540 + Math.sin(u * 4.1 + 1) * 190; camera(960, 540, mix([V ? 1500 : 1080], [V ? 1350 : 930], u)[0]); inside(t, lx, ly); } },
  { a: () => L(7).t0 - .5, draw(t, u) { const k = leahHeadCam(); camera(...k); soft(7, () => lobbyP(t)); leah(1100, 900, 1.0, t, { turn: .7, look: [4, 1], worry: .8, brow: 2 }); } },
  { a: () => L(8).t0 - .1, draw(t, u) { camera(...(V ? [1090, 420, 660] : [1100, 400, 500])); const on = ramp(t, L(8).t0 + .45, L(8).t0 + .7); soft(4, () => lobbyP(t, { screen: t > L(8).t0 + .45 })); if (on > .5) Object.assign(LIGHT, { rim: '#86c9de', side: -1, rimA: .65 }); leah(1140, 905, 1.0, t, { turn: -.8, look: [-5, 2], worry: .6 * on, brow: 5 * on, open: 1 + .15 * on }); } },
  { a: () => L(9).t0 - .15, draw(t, u) { camera(960, 540, V ? 1700 : 1080); screenUI(t, () => {
      const a = typed('DELIVERY FOR', t, L(9).t0, .7), b = typed('LEAH MORRIS.', t, L(9).t0 + .7, .8);
      text(a, 960, 400, 72, '#d8f6ff'); text(b, 960, 500, 72, '#d8f6ff');
      if (t > L(10).t0 - .05) { rect(660, 680, 600, 130, '#1d6178', 1, 20); text('SIGN TO RECEIVE.', 960, 746, 48, '#ffffff'); } }); } },
  { a: () => L(11).t0 - .15, draw(t, u) { camera(960, mix([540], [470], u)[0], mix([V ? 1600 : 1080], [V ? 1250 : 760], ramp(u, 0, 1))[0]); screenUI(t, () => { photoBehind(); rect(660, 740, 600, 110, '#1d6178', 1, 20); text('SIGN TO RECEIVE.', 960, 797, 44, '#ffffff'); }); } },
  { a: () => L(13).t0 - .2, draw(t, u) { const turn = -.8 * ramp(t, L(13).t0, L(13).t0 + .6) + .1; if (t < L(13).t0 + 1.9) { camera(...(V ? [1080, 480, 900] : [1080, 470, 760])); lobbyP(t, { screen: true }); leah(1090, 900, 1.0, t, { turn, look: [turn * 6, 0], worry: .6, brow: 4 }); } else { const k = ramp(t, L(13).t0 + 1.9, L(13).t1 + .9); camera(...mix(V ? [480, 540, 1100] : [760, 540, 1040], V ? [340, 500, 800] : [420, 500, 720], k)); lobbyP(t, { screen: true }); } } },
  { a: () => L(14).t0 - .3, draw(t, u) { camera(...(V ? [1130, 440, 720] : [1160, 400, 560])); soft(5, () => lobbyP(t, { screen: true })); Object.assign(LIGHT, { rim: '#8cc3da' }); const door = t > L(16).t0 + 1.0; leah(1075, 900, 1.0, t, { turn: door ? -.9 : .85, look: [door ? -5 : 5, 0], worry: .9, mood: 'tense' }); } },
  { a: () => L(17).t0 - .25, draw(t, u) { const k = leahHeadCam(); k[2] *= .86; camera(...k); soft(8, () => lobbyP(t)); leah(1100, 900, 1.0, t, { turn: .8, look: [5, 0], worry: 1, brow: 3, mood: 'tense' }); } },
  { a: () => L(18).t0 - .1, draw(t, u) { const sc = clamp((t - L(18).t0 - .5) / 2), hit = t > L(18).t0 + .5 && t < L(18).t0 + 2.6; camera(960, 540, mix([V ? 1400 : 1000], [V ? 1100 : 760], ramp(u, 0, 1))[0], hit ? Math.sin(t * 90) * 4 : 0); inside(t, 760, 640, sc); } },
];
function leahHeadCam() { return V ? [1105, 345, 640] : [1140, 340, 470]; }

/* ---------- colour grade and film grain ---------- */
const GRAIN = (() => { const g = document.createElement('canvas'); g.width = g.height = 512; const x = g.getContext('2d'), d = x.createImageData(512, 512); let s = 7; for (let i = 0; i < d.data.length; i += 4) { s = (s * 16807) % 2147483647; const v = 96 + s % 64; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } x.putImageData(d, 0, 0); return g; })();
function grade(n) {
  screenSpace(); c.save();
  c.globalCompositeOperation = 'soft-light'; c.fillStyle = lin(0, 0, 0, cv.height, [['rgba(40,90,140,.55)'], ['rgba(40,90,140,.12)'], ['rgba(190,120,70,.30)']]); c.fillRect(0, 0, cv.width, cv.height);
  c.globalCompositeOperation = 'overlay'; c.globalAlpha = .11; c.translate(-((n * 197) % 512), -((n * 89) % 512)); c.fillStyle = c.createPattern(GRAIN, 'repeat'); c.fillRect(0, 0, cv.width + 512, cv.height + 512);
  c.restore();
}
/* ---------- overlays ---------- */
function wrap(s, max) { const out = ['']; for (const w of s.split(' ')) { if ((out[out.length - 1] + ' ' + w).trim().length > max) out.push(''); out[out.length - 1] = (out[out.length - 1] + ' ' + w).trim(); } return out; }
function captionAt(t) {
  for (const n in TL.lines) { const l = TL.lines[n]; if (l.sp === 'S' || t < l.t0 || t >= l.t1 + .2) continue;
    const parts = []; for (const s of l.text.match(/[^.?!,]+[.?!,]*\s*/g)) { if (parts.length && (parts[parts.length - 1] + s).length < 46) parts[parts.length - 1] += s; else parts.push(s); }
    let acc = 0; const total = parts.join('').length;
    for (const p of parts) { acc += p.length; if ((t - l.t0) / (l.t1 - l.t0) <= acc / total) return p.trim(); }
    return parts[parts.length - 1].trim(); }
  return '';
}
function overlays(t) {
  screenSpace(); const W_ = cv.width, H_ = cv.height;
  const g = c.createRadialGradient(W_ / 2, H_ / 2, Math.min(W_, H_) * .42, W_ / 2, H_ / 2, Math.max(W_, H_) * .72);
  g.addColorStop(0, 'rgba(3,5,14,0)'); g.addColorStop(1, 'rgba(3,5,14,.62)'); c.fillStyle = g; c.fillRect(0, 0, W_, H_);
  const cap = captionAt(t);
  if (V && cap) { const lines = wrap(cap, 26); lines.forEach((s, i) => { c.font = 'bold 54px "DejaVu Sans"'; c.textAlign = 'center'; c.textBaseline = 'middle'; const y = H_ * .76 + i * 72; c.lineJoin = 'round'; c.lineWidth = 12; c.strokeStyle = '#05060a'; c.strokeText(s, W_ / 2, y); c.fillStyle = '#fff'; c.fillText(s, W_ / 2, y); }); }
  const a = ramp(t, .2, 1) * (1 - ramp(t, 4.2, 5));
  if (a > 0) { c.globalAlpha = a; const y = V ? H_ * .13 : H_ * .12, fs = V ? 52 : 56;
    c.fillStyle = 'rgba(6,8,16,.72)'; c.fillRect(0, y - fs * 1.9, W_, fs * 3.6);
    text('PART 1', W_ / 2, y - fs, fs * .55, '#c9a45c', 'center', 'DejaVu Sans');
    (V ? ['THE VOICE IN', 'LOCKER EIGHTEEN'] : ['THE VOICE IN LOCKER EIGHTEEN']).forEach((s, i) => text(s, W_ / 2, y + i * fs * 1.05, fs, '#f1ede4', 'center', 'DejaVu Serif'));
    text('An original fictional story · AI-generated voices', W_ / 2, H_ - 46, V ? 30 : 28, '#d5d9e0', 'center', 'DejaVu Sans', 'normal'); c.globalAlpha = 1; }
  const f = 1 - ramp(t, 0, .7); if (f > 0) { c.fillStyle = `rgba(0,0,0,${f})`; c.fillRect(0, 0, W_, H_); }
}
window.setup = (tl, env, vertical) => { TL = tl; ENV = env; V = vertical; cv.width = V ? 1080 : 1920; cv.height = V ? 1920 : 1080; };
window.render = n => {
  const t = n / FPS; let i = 0; while (i + 1 < S.length && t >= S[i + 1].a()) i++;
  const a = S[i].a(), b = i + 1 < S.length ? S[i + 1].a() : TL.dur;
  LIGHT = Object.assign({}, LIGHT0); screenSpace(); c.fillStyle = '#000'; c.fillRect(0, 0, cv.width, cv.height);
  S[i].draw(t, (t - a) / (b - a)); grade(n); overlays(t);
  return cv.toDataURL('image/jpeg', .93).slice(23);
};
