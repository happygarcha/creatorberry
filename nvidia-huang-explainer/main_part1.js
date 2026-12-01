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
