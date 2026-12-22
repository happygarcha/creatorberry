/* Parchhai, Part 1 (9:16). Uses the drawing tools in ../return-to-sender/rig.js */
let TL, ENV;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ease = x => x * x * (3 - 2 * x), ramp = (t, a, b) => ease(clamp((t - a) / (b - a)));
const L = n => TL.lines[n];
const blink = (t, o = 0) => { const p = (t + o) % 3.9; return p < .14 ? Math.abs(p - .07) / .07 : 1; };
const talk = (t, ...ns) => { for (const n of ns) { const l = L(n); if (t >= l.t0 && t < l.t1) return ENV[n][Math.floor((t - l.t0) * FPS)] || 0; } return 0; };
function cam(cx, cy, vh, shake = 0) { const s = cv.height / vh; Z = s; c.setTransform(s, 0, 0, s, cv.width / 2 - cx * s + shake, cv.height / 2 - cy * s); }
const flat = () => { c.setTransform(1, 0, 0, 1, 0, 0); Z = 1; };

/* ---------- people in village dress ---------- */
Object.assign(CAST, {
  meera:  { skin: '#bd8a64', sh: '#98664a', hair: '#1d120e', hairStyle: 'pony', top: '#8e2f3d', skirt: '#27576b', drape: '#c9862f', lip: '#9a4c48', iris: '#4a2a18', fem: true },
  maa:    { skin: '#ac7a58', sh: '#885c43', hair: '#1a100d', hairStyle: 'bob', top: '#3f5a46', skirt: '#6b2f44', drape: '#7a2e2a', lip: '#85443f', iris: '#3b2214', fem: true, veil: true, tired: true },
  mukhiya:{ skin: '#9c6c4c', sh: '#77503a', hair: '#cfcac0', hairStyle: 'bald', top: '#d8d0bd', skirt: '#cfc6b0', drape: '#8a3b22', lip: '#6e3b34', iris: '#2a170d', man: true, turban: '#b9532a', moustache: true, tired: true },
  villager:{ skin: '#a3714f', sh: '#7f5439', hair: '#140e0c', hairStyle: 'short', top: '#7b715c', skirt: '#b5ab93', drape: '#4f4a58', lip: '#6e3b34', iris: '#2a170d', man: true },
  woman:  { skin: '#b07d5b', sh: '#8a5e43', hair: '#160f0d', hairStyle: 'bob', top: '#5a4668', skirt: '#40566a', drape: '#8d5a2b', lip: '#8a4a44', iris: '#2a170d', fem: true, veil: true },
});
function figureBody(who, k, p) {
  const br = p.breath || 0, vol = (a, b, col) => lin(a, 0, b, 0, [[tone(col, .10), 0], [col, .45], [tone(col, -.3), 1]]);
  for (const d of [-1, 1]) { tube([[d * 26, -200], [d * 29, -110], [d * 32, -28]], [40, 30, 20]); paint(vol(d * 29 - 22, d * 29 + 22, k.man ? k.skirt : k.skin), 1);
    blob([[d * 22, -30], [d * 46, -28], [d * 62, -6], [d * 56, 3], [d * 24, 2]], k.man ? '#4a2c1c' : k.skin, 1); if (!k.man) { line([[d * 20, -44], [d * 34, -40], [d * 44, -45]], '#d9d6cf', 4); line([[d * 24, -4], [d * 60, -2]], '#4a2c1c', 5); } }
  const hy = -640 - br;
  if (k.veil) blob([[-52, hy - 62], [0, hy - 86], [52, hy - 62], [78, hy + 10], [112, -430], [70, -380], [0, -420], [-70, -380], [-112, -430], [-78, hy + 10]], vol(-112, 112, tone(k.drape, -.12)), 1, .8);
  tube([[0, -543], [0, -576], [0, -598]], [44, 36, 38]); paint(lin(-22, 0, 22, 0, [[k.skin], [k.sh]]), 1);
  const sw = k.man ? 86 : 72;
  if (!k.man) { /* long flared skirt */
    const sk = [[-52, -392], [52, -392], [84, -270], [126, -66], [62, -48], [0, -56], [-62, -48], [-126, -66], [-84, -270]];
    blob(sk, vol(-126, 126, k.skirt), 1, .5); for (const x of [-72, -34, 4, 40, 76]) line([[x * .4, -380], [x * .8, -230], [x * 1.3, -66]], tone(k.skirt, -.3), 2.4);
    line([[-120, -80], [-60, -66], [0, -74], [62, -66], [122, -80]], '#d9a441', 8); line([[-116, -96], [-60, -82], [0, -90], [62, -82], [118, -96]], '#d9a441', 2.5);
    blob([[-22, -562], [-58, -550], [-sw, -522], [-52, -450], [-48, -392], [48, -392], [52, -450], [sw, -522], [58, -550], [22, -562], [0, -544]], vol(-sw, sw, k.top), 1, .7);
    rect(-52, -398, 104, 14, '#d9a441', .8, 4);
  } else { /* long kurta and dhoti */
    for (const d of [-1, 1]) { tube([[d * 30, -340], [d * 36, -250], [d * 30, -170]], [70, 62, 34]); paint(vol(d * 32 - 36, d * 32 + 36, k.skirt), 1); line([[d * 20, -300], [d * 40, -230], [d * 26, -178]], tone(k.skirt, -.25), 2); }
    blob([[-24, -562], [-62, -550], [-sw, -522], [-70, -440], [-78, -300], [-84, -258], [0, -246], [84, -258], [78, -300], [70, -440], [sw, -522], [62, -550], [24, -562], [0, -542]], vol(-sw, sw, k.top), 1, .6);
    line([[0, -542], [0, -440]], tone(k.top, -.3), 3); for (const y of [-520, -494, -468]) ell(0, y, 4, 4, '#5a3a24', .4);
  }
  /* drape across the chest */
  blob([[-sw + 6, -540], [-30, -548], [46, -420], [62, -330], [30, -322], [-8, -420], [-sw + 2, -500]], vol(-sw, sw, k.drape), 1, .6); line([[-sw + 12, -530], [-6, -438], [38, -334]], '#d9a441', 3);
  const arm = (d, a, hand) => {
    const sh = [d * (sw - 17), -515 - br], el = a[0], wr = a[1], col = k.man ? k.top : k.skin;
    for (const [q, w, cc] of [[[sh, mid(sh, el), el], [k.man ? 44 : 34, 30, 26], col], [[el, mid(el, wr), wr], [28, 23, 18], col]]) { tube(q, w); paint(vol(Math.min(sh[0], el[0], wr[0]) - 26, Math.max(sh[0], el[0], wr[0]) + 26, cc), 1); }
    if (!k.man) { tube([sh, mid(sh, el, .35), mid(sh, el, .7)], [40, 37, 33]); paint(vol(sh[0] - 30, sh[0] + 30, k.top), 1); for (const u of [.82, .88, .94]) { const q = mid(el, wr, u), g = Math.atan2(wr[1] - el[1], wr[0] - el[0]); line([[q[0] - Math.sin(g) * 11, q[1] + Math.cos(g) * 11], [q[0] + Math.sin(g) * 11, q[1] - Math.cos(g) * 11]], '#d9a441', 3.4); } }
    hand2(wr[0], wr[1], Math.atan2(wr[1] - el[1], wr[0] - el[0]) - Math.PI / 2, d, hand || 'relax', k);
  };
  arm(-1, p.armL || [[-98, -420], [-96, -318]], p.handL); arm(1, p.armR || [[98, -420], [96, -318]], p.handR);
  at(p.headX || 0, hy + (p.headY || 0), .98, p.tilt || 0, () => {
    head(k, p);
    const dx = (p.turn || 0) * 17;
    if (k.fem) { ell(dx, -30, 4.5, 4.5, '#b3202a', 0); for (const s of [-1, 1]) { ell(s * 47 - dx * .45, 24, 5, 8, '#e0ae45', .7); } line([[dx - 2, 20], [dx - 9, 23]], '#e0ae45', 3); }
    if (k.turban) { blob([[-54, -30], [-58, -66], [-28, -92], [14, -98], [48, -80], [58, -46], [54, -28], [20, -44], [-20, -44]], lin(-58, -90, 58, -30, [[tone(k.turban, .15)], [tone(k.turban, -.3)]]), 1); for (const q of [[[-52, -54], [-8, -86], [44, -76]], [[-54, -38], [2, -68], [54, -56]]]) line(q, tone(k.turban, -.35), 3); }
    if (k.moustache) blob([[dx, 31], [dx + 16, 34], [dx + 36, 48], [dx + 14, 42], [dx, 39], [dx - 14, 42], [dx - 36, 48], [dx - 16, 34]], '#d5d1c8', .8);
    if (k.veil) for (const d of [-1, 1]) line([[d * 8, -78], [d * 48, -56], [d * 64, 6], [d * 70, 70]], '#d9a441', 4);
    if (p.tears) for (const s of [-1, 1]) { const u = (p.t * .7 + (s > 0 ? .4 : 0)) % 1; line([[s * 22 + dx, 2], [s * 25 + dx, 4 + u * 36]], 'rgba(200,230,255,.55)', 2.5); ell(s * 25 + dx, 6 + u * 36, 3, 4.5, 'rgba(220,240,255,.85)', 0); }
  });
}
const who = (w, x, y, s, t, p = {}) => figure(w, x, y, s, Object.assign({ breath: Math.sin(t * 2.1 + x) * 2, open: blink(t, x * .01), t }, p));

/* ---------- the shadow ---------- */
function shadow(w, x, y, s, p, o = {}) {
  const { len = .8, skew = .5, a = .72, eyes = 0, blurPx = 3 } = o, dest = c, m = dest.getTransform(), [S, sx] = layer(3);
  sx.setTransform(m); sx.translate(x, y); sx.transform(1, 0, skew, 1, 0, 0); sx.scale(s, -s * len); c = sx; const z = Z; figureBody(w, CAST[w], p);
  c = dest; Z = z; c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.filter = `brightness(0) blur(${blurPx}px)`; c.globalAlpha = a; c.drawImage(S, 0, 0); c.restore();
  if (eyes > 0) { c.save(); c.translate(x, y); c.transform(1, 0, skew, 1, 0, 0); c.scale(s, -s * len); for (const d of [-1, 1]) { const ex = (p.headX || 0) + d * 19, ey = -645 + (p.headY || 0); glow(ex, ey, 34, `rgba(255,235,190,${.8 * eyes})`); ell(ex, ey, 9, 4 * eyes, `rgba(255,246,220,${eyes})`, 0); } c.restore(); }
}

/* ---------- places ---------- */
function diya(x, y, s, t, on = 1) {
  at(x, y, s, 0, () => { blob([[-34, -6], [0, 2], [34, -6], [22, 12], [-22, 12]], '#8a4a26', 1);
    if (on > 0) { const f = Math.sin(t * 13 + x) * 3 + Math.sin(t * 7.3 + x) * 2; blob([[0, -46 - f * 1.4], [9 + f * .4, -20], [0, -6], [-9, -20]], '#ffb43a', 0); ell(0, -16, 4, 9, '#fff2b8', 0); glow(0, -20, 150 * on, `rgba(255,150,50,${.34 * on})`); } });
}
function sky() { rect(-600, -900, 3100, 1750, lin(0, -700, 0, 800, [['#04050d'], ['#0d1530'], ['#232744']]), 0); for (let i = 0; i < 170; i++) ell(rnd(i, 1) * 1900, -600 + rnd(i, 2) * 1000, 1 + rnd(i, 3) * 2, 1 + rnd(i, 3) * 2, `rgba(220,230,255,${.25 + rnd(i, 4) * .6})`, 0); }
function hut(x, y, w, h) {
  rect(x, y, w, h, lin(x, y, x, y + h, [['#4a3426'], ['#2a1d18']]), 1); poly([[x - 50, y + 16], [x + w * .5, y - 150], [x + w + 50, y + 16]], lin(0, y - 150, 0, y + 16, [['#3d3020'], ['#211a14']]), 1);
  for (let i = 0; i < 16; i++) line([[x + w * .5, y - 140], [x - 40 + i * (w + 80) / 15, y + 14]], 'rgba(150,120,70,.25)', 3);
  rect(x + w * .38, y + h - 170, w * .24, 170, '#0b0706', 1); rect(x + 34, y + 60, 56, 56, '#120c09', .8); line([[x + 62, y + 60], [x + 62, y + 116]], '#3a2a1c', 5);
}
function village(t) {
  sky();
  poly([[880, 560], [930, 330], [948, 250], [960, 200], [972, 250], [990, 330], [1040, 560]], '#0b0e1c', 0); line([[960, 200], [960, 140]], '#0b0e1c', 8); poly([[960, 140], [1016, 156], [960, 176]], '#4a1a1e', 0);
  blob([[-400, 600], [300, 500], [700, 560], [1200, 490], [1700, 560], [2300, 520], [2300, 800], [-400, 800]], '#0a0e18', 0);
  soft(2 * Z, () => { hut(470, 520, 300, 300); hut(1180, 540, 320, 280); });
  rect(-600, 820, 3100, 900, lin(0, 820, 0, 1400, [['#3b2b22'], ['#5a4030'], ['#1c1412']]), 0);
  for (let i = 0; i < 220; i++) ell(rnd(i, 5) * 1900, 835 + rnd(i, 6) * 520, 2 + rnd(i, 7) * 6, 1.5 + rnd(i, 7) * 2, 'rgba(15,10,8,.4)', 0);
}
function room(t, lamp = 1) {
  rect(-600, -600, 3100, 1500, lin(0, 0, 0, 900, [['#110c0b'], ['#33241d']]), 0); rect(-600, 900, 3100, 900, '#1d1411', 0);
  for (let i = 0; i < 60; i++) blob([[rnd(i, 8) * 1900, rnd(i, 9) * 880], [rnd(i, 8) * 1900 + 70, rnd(i, 9) * 880 + 8], [rnd(i, 8) * 1900 + 30, rnd(i, 9) * 880 + 44]], 'rgba(0,0,0,.13)', 0);
  rect(1090, 180, 170, 210, '#0d1530', 1.4); for (const x of [1132, 1175, 1218]) line([[x, 180], [x, 390]], '#1d130e', 12); poly([[1090, 390], [1260, 390], [1120, 900], [880, 900]], 'rgba(110,140,210,.07)', 0);
  if (lamp) { rect(690, 560, 130, 16, '#3a281a', 1); diya(755, 548, .8, t, lamp); }
}

/* ---------- shots ---------- */
const NIGHT = () => Object.assign(LIGHT, { rim: '#8fa8e0', side: -1, rimA: .55, shade: .5, cast: 0, warm: .06 });
const LAMP = side => Object.assign(LIGHT, { rim: '#ffab55', side, rimA: .7, shade: .52, cast: 0, warm: .22 });
const ring = (t, n, lit) => { for (let i = 0; i < n; i++) { const g = i / n * 6.283 + .25; diya(960 + Math.cos(g) * 215, 985 + Math.sin(g) * 80, .62, t, lit(i)); } };
function crowd(t, look) { [['villager', 700, -1], ['woman', 800, 1], ['villager', 1130, 1], ['woman', 1235, -1]].forEach(([w, x], i) => who(w, x + (i % 2 ? 6 : -6), 905 - (i === 1 || i === 2 ? 40 : 0), .72, t, { turn: look * Math.sign(960 - x) * .8, look: [look * Math.sign(960 - x) * 5, 2], mood: 'flat', worry: .2 })); }
const S = [
  { a: () => 0, draw(t, u) { cam(960, 640 - 60 * u, 1500 - 200 * u); village(t); LAMP(1); LIGHT.cast = 0;
      [['villager', 775], ['woman', 915], ['mukhiya', 1055], ['woman', 1180]].forEach(([w, x], i) => who(w, x, 985 - (i % 2) * 30, .7, t)); for (const x of [700, 850, 990, 1125, 1240]) diya(x, 1060, .7, t); } },
  { a: () => L(2).t0 - .2, draw(t, u) { cam(960, 930, 900 - 130 * u); village(t);
      ell(960, 1060, 190, 56, '#140c09', 1.4); shadow('meera', 960, 985, .27, {}, { len: 1, skew: 0, a: .95 - .5 * ramp(u, .55, 1), blurPx: 2 });
      blob([[760, 1075], [800, 1030], [850, 1048], [858, 1086]], '#4a3124', 1); blob([[1080, 1085], [1100, 1040], [1160, 1052], [1180, 1084]], '#4a3124', 1);
      for (let i = 0; i < 26; i++) { const p = (t * .9 + rnd(i, 30)) % 1; ell(820 + rnd(i, 31) * 90 + p * 110, 1020 + p * 45 - Math.sin(p * 3.14) * 50, 5, 4, '#6a4734', 0); }
      at(850 + Math.sin(t * 4) * 16, 1000 + Math.sin(t * 4) * 12, 1, .55, () => { line([[-190, -170], [0, 0]], '#6b4526', 20); blob([[-16, -6], [26, -26], [66, 34], [30, 62]], '#8a8f98', 1); });
      diya(1170, 1010, 1, t); diya(750, 990, .8, t); } },
  { a: () => L(3).t0 - .3, draw(t, u) { cam(990, 800, 1180 - 140 * u); village(t); shadow('meera', 940, 960, .8, {}, { len: .42, skew: 1.15, a: .75 }); LAMP(-1); who('meera', 940, 960, .8, t, { turn: .1, mood: 'sad', worry: .5, look: [0, 1] }); diya(770, 975, 1, t); } },
  { a: () => L(4).t0 - .25, draw(t, u) { cam(950, 470, 820 - 80 * u); soft(5, () => room(t)); LAMP(-1);
      who('meera', 1040, 1030, 1.05, t, { turn: -.6, look: [-5, 0], worry: .6, mood: 'tense' });
      who('maa', 865, 1030, 1.08, t, { turn: .7, look: [5, 1], worry: .9, brow: 2, mouth: talk(t, 4), armR: [[120, -440], [112, -540]], handR: 'open' }); } },
  { a: () => L(5).t0 - .25, draw(t, u) { cam(960, 500, 1000 - 260 * u); room(t, 0); NIGHT(); who('meera', 960, 1010, 1.0, t, { mood: 'sad', worry: .7, look: [Math.sin(t * .8) * 4, 0] }); c.save(); flat(); c.fillStyle = 'rgba(2,3,10,.5)'; c.fillRect(0, 0, cv.width, cv.height); c.restore(); } },
  { a: () => L(6).t0 - .3, draw(t, u) { const half = t < L(6).t0 + (L(6).t1 - L(6).t0) * .45;
      if (half) { cam(960, 470, 900 - 100 * u * 2); village(t); LAMP(1); who('mukhiya', 960, 1010, 1.0, t, { turn: 0, brow: -3, mood: 'tense', armR: [[130, -440], [150, -560]], handR: 'open' }); diya(760, 790, 1.1, t); diya(1160, 790, 1.1, t); }
      else { const k = t - (L(6).t0 + (L(6).t1 - L(6).t0) * .45); cam(960, 830, 1150); village(t); LAMP(1); who('meera', 960, 985, .72, t, { brow: 6, worry: .9, mouth: .25, look: [Math.sin(t * 5) * 5, 3] }); ring(t, 11, i => clamp((k - i * .17) * 4)); } } },
  { a: () => L(7).t0 - .2, draw(t, u) { cam(960, 900, 1250 + 200 * ramp(u, 0, 1)); village(t); shadow('meera', 960, 975, .72, {}, { len: .1 + .52 * ramp(t, L(7).t0, L(7).t0 + 1.6), skew: -.35, a: .82 });
      NIGHT(); crowd(t, ramp(t, L(7).t0 + .8, L(7).t0 + 1.6)); LAMP(1); ring(t, 11, () => 1); who('meera', 960, 975, .72, t, { worry: 1, look: [0, 5], nod: .7 }); } },
  { a: () => L(8).t0 - .2, draw(t, u) { const sh = Math.sin(t * 47) * 4; cam(970, 1010, 900 - 90 * u); village(t); shadow('meera', 960, 975, .72, {}, { len: .62, skew: -.35, a: .9 }); ring(t, 11, () => 1); LAMP(1); who('meera', 960 + sh, 975, .72, t, { worry: 1, brow: 5, mouth: .2, look: [0, 5], nod: .8 }); } },
  { a: () => L(9).t0 - .2, draw(t, u) { const k = ramp(t, L(9).t0 + .2, L(9).t0 + 2.0); cam(800, 1230, 820 - 120 * u); village(t); ring(t, 11, () => 1 - .35 * k);
      shadow('meera', 960, 975, .72, { headY: -16 * k, tilt: .32 * k, headX: -10 * k }, { len: .62, skew: -.35, a: .95, eyes: ramp(t, L(9).t0 + 1.7, L(9).t0 + 2.1), blurPx: 2 }); LAMP(1); who('meera', 960, 975, .72, t, { worry: 1, brow: 6, look: [-4, 5], nod: .8, open: 1.15 }); } },
  { a: () => L(10).t0 - .2, draw(t, u) { cam(975, 455, 700 - 90 * u); soft(6, () => village(t)); LAMP(-1);
      who('meera', 1035, 1030, 1.05, t, { turn: 0, look: [-5, 0], brow: 6, worry: 1, open: 1.2 });
      who('maa', 900, 1040, 1.07, t, { turn: .85, tilt: .12, look: [5, 0], worry: 1, mood: 'sad', tears: true, mouth: talk(t, 10, 11) }); } },
  { a: () => L(12).t0 - .25, draw(t, u) { const k = ramp(t, L(12).t0 + .2, L(12).t1 + .3), sh = t > L(12).t1 ? Math.sin(t * 70) * 9 : 0; cam(960, 620 - 190 * ramp(t, L(12).t1 - .3, L(12).t1 + 1.2), 1250 - 560 * ramp(t, L(12).t1 - .3, L(12).t1 + 1.4), sh); village(t);
      /* the shadow stands up behind her */
      const prev = c, m = prev.getTransform(), [B, b] = layer(3); b.setTransform(m); b.translate(960, 1000 + (1 - k) * 420); b.scale(1.18, 1.18); c = b; const z = Z; figureBody('meera', CAST.meera, { tilt: .24, armL: [[-150, -480], [-205, -590]], armR: [[150, -480], [205, -590]], handL: 'open', handR: 'open' }); c = prev; Z = z;
      c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.filter = 'brightness(0) blur(3px)'; c.drawImage(B, 0, 0); c.restore();
      const hx = 960, hy = 1000 + (1 - k) * 420 - 640 * 1.18; for (const d of [-1, 1]) { glow(hx + d * 24, hy, 46, `rgba(255,225,170,${k})`); ell(hx + d * 24, hy, 12, 6 * k, '#fff4d8', 0); }
      const g = ramp(t, L(12).t1 - .2, L(12).t1 + .5); if (g > 0) { blob([[hx - 40, hy + 34], [hx, hy + 44], [hx + 40, hy + 34], [hx + 24, hy + 44 + 26 * g], [hx - 24, hy + 44 + 26 * g]], '#ff3b30', 0); for (let i = -3; i <= 3; i++) poly([[hx + i * 9 - 4, hy + 40], [hx + i * 9 + 4, hy + 40], [hx + i * 9, hy + 52]], '#fff4d8', 0); }
      ring(t, 11, i => i < 11 - Math.floor(k * 9) ? 1 : 0); LAMP(1); who('meera', 960, 1000, .74, t, { brow: 6, worry: 1, open: 1.2, mouth: .3, look: [0, 0] }); } },
];

/* ---------- captions and titles ---------- */
const CAPFONT = '"Noto Sans Devanagari"';
function chunks(s) { const out = []; for (const w of s.split(' ')) { const last = out[out.length - 1]; if (last !== undefined && (last + ' ' + w).length <= 34 && !/[।?.]$/.test(last)) out[out.length - 1] = last + ' ' + w; else out.push(w); } return out; }
function caption(t) {
  for (const n in TL.lines) { const l = L(n); if (t < l.t0 || t >= l.t1 + .25) continue; const parts = chunks(l.text), total = parts.join('').length; let acc = 0; for (const p of parts) { acc += p.length; if ((t - l.t0) / (l.t1 - l.t0) <= acc / total) return p; } return parts[parts.length - 1]; }
  return '';
}
function big(s, y, size, col, font = CAPFONT) { c.font = `bold ${size}px ${font}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = size * .22; c.strokeStyle = '#04040a'; c.strokeText(s, cv.width / 2, y); c.fillStyle = col; c.fillText(s, cv.width / 2, y); }
function overlays(t, n) {
  flat(); const W_ = cv.width, H_ = cv.height;
  c.fillStyle = rad(W_ / 2, H_ / 2, W_ * .45, H_ * .66, 'rgba(2,2,10,0)', 'rgba(2,2,10,.78)'); c.fillRect(0, 0, W_, H_);
  const cap = caption(t); if (cap) { const w = cap.split(' '); let a = cap, b = ''; if (cap.length > 20) { const m = Math.ceil(w.length / 2); a = w.slice(0, m).join(' '); b = w.slice(m).join(' '); } big(a, H_ * .76, 70, '#fff'); if (b) big(b, H_ * .76 + 100, 70, '#ffd45a'); }
  if (t < 3.6) { c.globalAlpha = 1 - ramp(t, 3.0, 3.6); big('परछाईं', H_ * .12, 150, '#ff4a3d', '"Noto Serif Devanagari"'); big('भाग 1', H_ * .12 + 130, 54, '#fff'); big('काल्पनिक कहानी · AI आवाज़', H_ * .955, 34, '#d8d8e0'); c.globalAlpha = 1; }
  const e = TL.dur - 3.0; if (t > e) { c.fillStyle = `rgba(0,0,0,${ramp(t, e, e + .25)})`; c.fillRect(0, 0, W_, H_); c.globalAlpha = ramp(t, e + .6, e + 1.1); big('वो किसकी परछाईं थी?', H_ * .42, 76, '#ff4a3d'); big('भाग 2 के लिए फ़ॉलो करें', H_ * .52, 60, '#fff'); c.globalAlpha = 1; }
  c.save(); c.globalCompositeOperation = 'overlay'; c.globalAlpha = .08; c.translate(-((n * 197) % 512), -((n * 89) % 512)); c.fillStyle = c.createPattern(GRAIN, 'repeat'); c.fillRect(0, 0, W_ + 512, H_ + 512); c.restore();
}
const GRAIN = (() => { const g = document.createElement('canvas'); g.width = g.height = 512; const x = g.getContext('2d'), d = x.createImageData(512, 512); let s = 7; for (let i = 0; i < d.data.length; i += 4) { s = (s * 16807) % 2147483647; d.data[i] = d.data[i + 1] = d.data[i + 2] = 96 + s % 64; d.data[i + 3] = 255; } x.putImageData(d, 0, 0); return g; })();
window.setup = (tl, env) => { TL = tl; ENV = env; cv.width = 1080; cv.height = 1920; return Promise.all([document.fonts.load('bold 60px "Noto Sans Devanagari"', 'क'), document.fonts.load('bold 60px "Noto Serif Devanagari"', 'क')]).then(() => 0); };
window.render = n => {
  const t = n / FPS; let i = 0; while (i + 1 < S.length && t >= S[i + 1].a()) i++;
  const a = S[i].a(), b = i + 1 < S.length ? S[i + 1].a() : TL.dur;
  LIGHT = Object.assign({}, LIGHT0); flat(); c.fillStyle = '#000'; c.fillRect(0, 0, cv.width, cv.height); S[i].draw(t, (t - a) / (b - a)); overlays(t, n);
  return cv.toDataURL('image/jpeg', .92).slice(23);
};
