// Jensen Huang scandal explained · 2D case-file film (Hindi). Paper, ink, one accent (#0a84ff = reported / confirmed), red = unproven or denied.
// Page contract: window.render(t), window.DUR, window.EV, window.TEXTS, window.READY.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { clamp, lerp, seg, eio, eo, ei, ss, back, mulberry } from '/core/lib.js';
THREE.ColorManagement.enabled = false;
const V3 = (x, y, z) => new THREE.Vector3(x, y, z); const L_ = Math.log; const ACC_GL = 0x0a84ff;
const SS = +(Q_ => Q_.get('ss') || 1)(new URLSearchParams(location.search)), JIT = +(Q_ => Q_.get('jit') || 4)(new URLSearchParams(location.search));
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
const SEC = { s1: [0, VO.n1 - 0.3], s2: [VO.n1 - 0.1, VO.a2 - 0.3], s3: [VO.a2 - 0.1, VO.c1 - 0.3], s4: [VO.c1 - 0.1, VO.r1 - 0.3], s5: [VO.r1 - 0.1, VO.p1 - 0.3], s6: [VO.p1 - 0.1, VO.m2 - 0.3],
  s7: [VO.m2 - 0.1, VO.w1 - 0.3], s8: [VO.w1 - 0.1, VO.u1 - 0.3], s9: [VO.u1 - 0.1, VO.z1 - 0.3], s10: [VO.z1 - 0.1, VO.e1 - 0.4] };
const K = { hatch: [VO.e1 - 0.4, VO.e1 + 0.2], irisC: [VO.e1 + 0.2, VO.e1 + 1.0], logo: [VO.e1 + 0.3, VO.e1 + 1.0] };
const T_LIKE = VO.e1 + 0.1, T_SHARE = VO.e1 + 1.0, T_SUB = VO.e1 + 1.95;
