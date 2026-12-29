// Low-poly 3D sets (Three.js). Each set is rendered once per camera angle and used as a backdrop.
import * as THREE from 'three';

const W = 1920, H = 1080;
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setSize(W, H);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const rnd = i => { const s = Math.sin(i * 91.7 + 13.1) * 43758.5453; return s - Math.floor(s); };
let S;
const mat = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .8, ...o });
function mesh(geo, c, x, y, z, o) { const m = new THREE.Mesh(geo, mat(c, o)); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; S.add(m); return m; }
const box = (w, h, d, c, x, y, z, o) => mesh(new THREE.BoxGeometry(w, h, d), c, x, y, z, o);
const cyl = (r, h, c, x, y, z, r2 = r) => mesh(new THREE.CylinderGeometry(r2, r, h, 20), c, x, y, z);
const ball = (r, c, x, y, z) => mesh(new THREE.SphereGeometry(r, 20, 16), c, x, y, z);
const cone = (r, h, c, x, y, z) => mesh(new THREE.ConeGeometry(r, h, 16), c, x, y, z);

function room(wall, floor, wain) {
  const f = box(16, .2, 14, floor, 0, -.1, 1);
  f.castShadow = false;
  for (let i = -8; i <= 8; i++) box(.02, .005, 14, new THREE.Color(floor).multiplyScalar(.82), i * .9, .003, 1);
  box(16, 6, .2, wall, 0, 3, -3.2);
  box(.2, 6, 10, wall, -6, 3, 1); box(.2, 6, 10, wall, 6, 3, 1);
  if (wain) { box(16, 1.1, .08, wain, 0, .55, -3.08); box(16, .08, .14, 0xffffff, 0, 1.12, -3.05); }
  box(16, .16, .14, 0xffffff, 0, .08, -3.03);
}
function windowAt(x, y, night) {
  box(1.9, 1.7, .08, 0xffffff, x, y, -3.06);
  box(1.7, 1.5, .1, night ? 0x1c2450 : 0x9fd8ff, x, y, -3.04, { emissive: night ? 0x0a1030 : 0x6fb0e0, emissiveIntensity: .6 });
  box(.07, 1.5, .12, 0xffffff, x, y, -3.0); box(1.7, .07, .12, 0xffffff, x, y, -3.0);
  if (!night) { ball(.28, 0x6fbf59, x - .5, y - .65, -3.0); ball(.34, 0x58a84a, x + .35, y - .75, -3.0); }
  box(.4, 1.95, .14, 0xff7b6b, x - 1.1, y, -2.95); box(.4, 1.95, .14, 0xff7b6b, x + 1.1, y, -2.95);
}
function plant(x, z, s = 1) { cyl(.18 * s, .35 * s, 0xc96f43, x, .18 * s, z, .24 * s); for (let i = 0; i < 9; i++) ball((.14 + rnd(i) * .1) * s, i % 2 ? 0x3f9d52 : 0x5cbb5f, x + (rnd(i + 3) - .5) * .4 * s, (.55 + rnd(i + 9) * .45) * s, z + (rnd(i + 5) - .5) * .3 * s); }
function shelf(x, y, z, w, cols, seed = 1) { box(w, .06, .35, 0x9b6b43, x, y, z); let px = x - w / 2 + .12, i = seed; while (px < x + w / 2 - .12) { const h = .18 + rnd(i) * .22, bw = .09 + rnd(i + 1) * .12; box(bw, h, .22, cols[i % cols.length], px, y + h / 2 + .03, z); px += bw + .03; i++; } }
function frame(x, y, c, w = .8, h = .6) { box(w, h, .06, 0x6b4a30, x, y, -3.06); box(w - .12, h - .12, .08, c, x, y, -3.04); }
const BOOKS = [0xe5533d, 0x3d7de5, 0xf2b632, 0x3cae6b, 0x8d5bd1, 0xffffff];

function house(x, z, c, i) { const h = 2.4 + rnd(i) * 1.4; box(2.4, h, 2, c, x, h / 2, z); const roof = cone(1.95, 1.1, i % 2 ? 0xc65b3d : 0x8c4a3a, x, h + .55, z); roof.rotation.y = Math.PI / 4;
  for (let r = 0; r < Math.floor(h / 1.1); r++) for (const dx of [-.6, .6]) { box(.55, .65, .05, 0xffffff, x + dx, .9 + r * 1.05, z + 1.01); box(.45, .55, .06, 0x8cc9f2, x + dx, .9 + r * 1.05, z + 1.02); }
  box(.5, .9, .08, 0x7a4a2c, x, .45, z + 1.02); }
function tree(x, z, s = 1) { cyl(.12 * s, 1.1 * s, 0x8a5a36, x, .55 * s, z); ball(.65 * s, 0x4caf50, x, 1.55 * s, z); ball(.45 * s, 0x66c35a, x + .4 * s, 1.3 * s, z + .2); ball(.45 * s, 0x3d9b47, x - .4 * s, 1.35 * s, z + .1); }
function ground(c) { const g = box(60, .2, 60, c, 0, -.1, -8); g.castShadow = false; }

const SETS = {
  kitchen() { room(0xffe0a8, 0xd9a06a, 0x8fd0c4);
    box(5.4, .95, .8, 0x3fa7a0, -2.2, .48, -2.7); box(5.6, .1, .9, 0xf4efe6, -2.2, 1.0, -2.68);
    for (let i = 0; i < 5; i++) { box(.95, .72, .04, 0x4fbdb4, -4.3 + i * 1.05, .46, -2.28); box(.24, .05, .06, 0xfff0c0, -4.3 + i * 1.05, .68, -2.25); }
    box(3, .9, .45, 0x4fbdb4, -3.3, 2.85, -2.9); for (let i = 0; i < 3; i++) box(.05, .9, .05, 0x2c807a, -4.3 + i, 2.85, -2.66);
    box(1.1, 2.4, .85, 0x9fe0ee, 3.4, 1.2, -2.6); box(1.1, .03, .03, 0x6aaebc, 3.4, 1.6, -2.15); box(.07, .5, .09, 0xffffff, 2.98, 1.95, -2.15); box(.07, .6, .09, 0xffffff, 2.98, 1.1, -2.15);
    ball(.07, 0xe5533d, 3.5, 2.0, -2.15); ball(.07, 0xf2b632, 3.7, 1.85, -2.15);
    windowAt(.4, 2.2); ball(.24, 0xe5533d, -1.4, 1.27, -2.6); cyl(.2, .3, 0xf4efe6, -.6, 1.2, -2.6); shelf(2, 2.6, -2.9, 1.2, BOOKS, 3); plant(5, -2.2, 1.3); },
  bedroom() { room(0xbfe0ff, 0xc99b6d, 0xfff2d8); windowAt(1.2, 2.3, false);
    box(2.2, .45, 1.2, 0xffffff, -3, .55, -2.4); box(2.3, .3, 1.3, 0xb87b4b, -3, .2, -2.4); box(.15, 1.3, 1.3, 0xb87b4b, -4.15, .65, -2.4); box(1.4, .2, 1.22, 0xff8fa3, -2.6, .82, -2.4); box(.5, .22, .8, 0xfff7e0, -3.75, .86, -2.4);
    box(1.1, 1.1, .6, 0xfff2d8, 3.6, .55, -2.8); cyl(.05, .4, 0x8a5a36, 3.6, 1.3, -2.8); cone(.32, .36, 0xffcf5c, 3.6, 1.65, -2.8);
    ball(.25, 0xc98a5b, 2.2, .25, -2); ball(.17, 0xc98a5b, 2.2, .62, -2); ball(.07, 0xc98a5b, 2.07, .77, -2); ball(.07, 0xc98a5b, 2.33, .77, -2);
    shelf(-.9, 2.7, -2.9, 1.5, BOOKS, 5); frame(-2.9, 2.3, 0xffd76a); frame(3.4, 2.5, 0x8fd0c4);
    for (let i = 0; i < 3; i++) box(.3, .3, .3, BOOKS[i], .9 + i * .34, .15 + (i === 1 ? .0 : 0), -2.2); },
  livingroom() { room(0xf7c7a0, 0xb98256, 0); windowAt(-2.6, 2.3);
    box(3.6, .5, 1.1, 0x4a7fd6, .6, .45, -2.4); box(3.6, 1.1, .35, 0x4a7fd6, .6, .95, -2.85); box(.4, .9, 1.1, 0x3a6bbd, -1.3, .6, -2.4); box(.4, .9, 1.1, 0x3a6bbd, 2.5, .6, -2.4);
    box(.7, .55, .2, 0xffd15c, -.4, .95, -2.6); box(.7, .55, .2, 0xff7b6b, 1.6, .95, -2.6);
    frame(.6, 2.5, 0x6fc3df, 1.6, 1); shelf(3.8, 1.3, -2.9, 1.6, BOOKS, 2); shelf(3.8, 2.1, -2.9, 1.6, BOOKS, 9); plant(-4.6, -2.1, 1.6); plant(5, -1.6, 1.1);
    cyl(1.8, .02, 0xe86f5a, .3, .01, -.6); cyl(1.4, .025, 0xffd9a0, .3, .013, -.6); },
  laundry() { room(0xcdeee4, 0x9aa7b5, 0x7fbfb0);
    for (const x of [-3.2, -1.9]) { box(1.15, 1.25, .9, 0xffffff, x, .63, -2.6); const r = mesh(new THREE.TorusGeometry(.34, .07, 12, 32), 0x8a99aa, x, .6, -2.12); mesh(new THREE.CircleGeometry(.3, 32), 0x6fb6e8, x, .6, -2.13); box(.9, .12, .04, 0x8a99aa, x, 1.14, -2.13); }
    shelf(-2.5, 2.3, -2.9, 2.8, [0x3d7de5, 0xf2b632, 0xffffff, 0xe5533d], 4); shelf(2.4, 2.6, -2.9, 2.6, [0xffffff, 0x3cae6b, 0x8d5bd1], 8);
    cyl(.5, .8, 0xc9975f, 3, .4, -2.3, .65); for (let i = 0; i < 12; i++) ball(.16, i % 2 ? 0x9aa0aa : 0x80848c, 3 + (rnd(i) - .5) * .8, .85 + rnd(i + 2) * .2, -2.3 + (rnd(i + 4) - .5) * .5);
    windowAt(.4, 2.3); },
  hallway() { room(0x9fb4d8, 0x8a6a4e, 0x7b8fba);
    for (const x of [-3.8, -.2, 3.4]) { box(1.4, 2.7, .1, 0xffffff, x, 1.35, -3.06); box(1.2, 2.55, .14, 0xb5793f, x, 1.28, -3.04); ball(.07, 0xf2c94c, x + .42, 1.25, -2.95); }
    frame(-2, 2.2, 0xf2b632); frame(1.6, 2.3, 0x6fc3df); plant(1.6, -2.6, .9); box(.15, .22, .04, 0xffffff, -2, 1.35, -3.06); box(.15, .22, .04, 0xffffff, 1.6, 1.35, -3.06); },
  market() { ground(0xe7e9ee); box(20, 6, .2, 0xf6f4ef, 0, 3, -4.6); box(20, .7, .1, 0x2f8f5b, 0, 4.1, -4.45);
    for (const x of [-4.4, -1.5, 1.5, 4.4]) { box(2.5, 2.6, .7, 0xc9ced6, x, 1.3, -3.9); for (let r = 0; r < 4; r++) { box(2.55, .06, .85, 0xffffff, x, .25 + r * .65, -3.75); let px = x - 1.1, i = r * 7 + Math.round(x * 3) + 40; while (px < x + 1.1) { const h = .28 + rnd(i) * .2; const c = BOOKS[(r + Math.round(x + 9)) % 5]; (i % 3 ? box(.22, h, .25, c, px, .28 + r * .65 + h / 2, -3.45) : cyl(.11, h, c, px, .28 + r * .65 + h / 2, -3.45)); px += .28; i++; } } }
    box(1.2, .45, .06, 0xe5533d, -3, 3.3, -3.4); box(1.2, .45, .06, 0xf2b632, 2.8, 3.3, -3.4);
    for (let i = -8; i < 9; i++) box(.02, .004, 9, 0xcfd3da, i, .002, -1); },
  street() { ground(0xb7bcc6); box(60, .03, 3.2, 0x6c7280, 0, .01, -2.6); for (let i = -10; i < 11; i++) box(.8, .02, .12, 0xffffff, i * 1.6, .04, -2.6);
    const cols = [0xffc4b0, 0xfff0b0, 0xbfe3c4, 0xc8d8ff, 0xf3c9ee, 0xffd9a0]; for (let i = -4; i <= 4; i++) house(i * 2.7, -7.5 - rnd(i + 9), cols[(i + 4) % 6], i + 4);
    tree(-4.6, -4.6, 1.2); tree(4.8, -4.8, 1.4); tree(1.6, -5.2, .9); box(60, .5, .2, 0x8bc34a, 0, .1, -4.6);
    cyl(.05, 2.6, 0x4a5466, -2.6, 1.3, -4.3); ball(.18, 0xfff3b0, -2.6, 2.7, -4.3);
    for (let i = 0; i < 6; i++) { const x = -9 + i * 3.6 + rnd(i) * 2, y = 6 + rnd(i + 3) * 1.6; for (let j = 0; j < 3; j++) ball(.5 - j * .1, 0xffffff, x + j * .5, y, -14); } },
  garden() { ground(0x86c95a); house(-3.6, -5.6, 0xfff0b0, 2); house(4.4, -7, 0xffc4b0, 5);
    for (let i = -14; i < 15; i++) { box(.14, .8, .08, 0xffffff, i * .45, .4, -3.6); } box(13, .08, .06, 0xffffff, 0, .55, -3.58);
    tree(1.4, -5.4, 1.5); tree(-6, -4.4, 1.1); for (let i = 0; i < 40; i++) { const x = (rnd(i) - .5) * 11, z = -3.3 + rnd(i + 50) * 1.2; cyl(.015, .25, 0x3d8b3d, x, .12, z); ball(.08, BOOKS[i % 5], x, .28, z); }
    for (let i = 0; i < 4; i++) { const m = cone(3 + rnd(i), 4.5, 0x8fa8c8, -12 + i * 8, 1.5, -22); cone(1.1, 1.5, 0xffffff, m.position.x, 3.1, -21.9); } },
  class() { room(0xfbeec9, 0xc69261, 0x9ccf8a);
    box(4.6, 1.9, .1, 0x9b6b43, 0, 2.2, -3.06); box(4.35, 1.65, .12, 0x2f6b4f, 0, 2.2, -3.04);
    for (let i = 0; i < 9; i++) box(.2 + rnd(i) * .5, .035, .02, 0xeef5ee, -1.5 + (i % 3) * 1.4, 2.65 - Math.floor(i / 3) * .4, -2.96);
    for (const x of [-4.2, -2.6, 2.6, 4.2]) { box(1.1, .08, .6, 0xd9a86c, x, .8, -1.9); for (const dx of [-.45, .45]) box(.07, .8, .07, 0x6c7280, x + dx, .4, -1.9); box(.3, .05, .22, BOOKS[Math.round(x + 9) % 5], x, .87, -1.9); }
    shelf(-4.5, 2.4, -2.9, 1.5, BOOKS, 6); windowAt(4.2, 2.3); },
  pizza() { room(0xd9573f, 0x7d5236, 0xf3e0bb); windowAt(-3.6, 2.3, true);
    box(3.2, 1.05, .8, 0xb5793f, 2.6, .53, -2.6); box(3.4, .1, .9, 0xf4efe6, 2.6, 1.1, -2.58);
    const oven = mesh(new THREE.SphereGeometry(.85, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2), 0xc96f43, .3, 1.1, -3.1); box(.6, .42, .1, 0xff9a2e, .3, 1.3, -2.25, { emissive: 0xff6a00 }); box(1.9, 1.1, .5, 0x8a5a36, .3, .55, -2.9);
    for (const x of [-2.4, -4.4]) { cyl(.6, .06, 0xffffff, x, .8, -1.8); cyl(.62, .02, 0xe5533d, x, .775, -1.8); cyl(.06, .8, 0x333333, x, .4, -1.8); cyl(.3, .05, 0xf2b632, x, .86, -1.8); }
    for (let i = -5; i <= 5; i++) ball(.07, 0xffe9a0, i * .7, 3.35 + Math.sin(i * 1.7) * .08, -2.9); shelf(3, 2.3, -2.9, 2.2, [0x3cae6b, 0xf2b632, 0xffffff], 7); },
  stage() { const f = box(18, .2, 12, 0x6b4a8f, 0, -.1, 0); box(18, 8, .2, 0x2b1b45, 0, 4, -4.2);
    for (let i = 0; i < 16; i++) { const x = -7.5 + i; if (Math.abs(x) > 3) cyl(.45, 7, i % 2 ? 0xc22f4c : 0xa9243f, x, 3.5, -3.8); }
    box(4.8, 2.5, .15, 0xf2c94c, 0, 2.5, -4.0); box(4.5, 2.2, .18, 0x23367a, 0, 2.5, -3.98, { emissive: 0x152466 });
    for (let i = 0; i < 5; i++) ball(.14, 0xf2c94c, -1.2 + i * .6, 3.05, -3.82);
    for (const x of [-3.6, 3.6]) { cyl(.4, 1.1, 0x8d5bd1, x, .55, -2.4); cyl(.48, .1, 0xf2c94c, x, 1.12, -2.4); }
    for (let i = -7; i <= 7; i++) ball(.09, 0xffe9a0, i * .55, .08, -2.6); },
  mansion() { room(0x3d2a55, 0x2a2233, 0x52386f); windowAt(2.8, 2.5, true);
    for (const x of [-4.2, -3, -1.8]) { box(.9, .08, .35, 0xf2c94c, x, 2.4, -2.9); cyl(.12, .3, 0xf2c94c, x, 2.62, -2.9); ball(.16, 0xf2c94c, x, 2.88, -2.9); box(.9, .08, .35, 0xf2c94c, x, 1.4, -2.9); cyl(.16, .42, 0xf2c94c, x, 1.68, -2.9, .2); }
    box(2.4, 1, .9, 0x7a1f3d, .6, .5, -2.4); box(2.4, 1.3, .3, 0x8e2448, .6, 1.3, -2.8); box(1.3, .85, .08, 0x55c8ff, 4.4, 1.6, -2.9, { emissive: 0x2a7fb0 }); plant(5.2, -2.3, 1.4); },
  secret() { room(0x6e4f45, 0x4a3628, 0x5a3f38);
    for (let i = 0; i < 26; i++) { const x = -4.6 + rnd(i) * 9.2, y = 1.5 + rnd(i + 30) * 1.9; box(.42, .5, .03, i % 3 ? 0xfff6da : 0xffd76a, x, y, -3.07).rotation.z = (rnd(i + 7) - .5) * .4; box(.3, .28, .04, BOOKS[i % 5], x, y + .06, -3.05); }
    for (let i = 0; i < 12; i++) box(1.8, .012, .012, 0xe5533d, -3.5 + rnd(i) * 7, 1.6 + rnd(i + 2) * 1.6, -3.0).rotation.z = (rnd(i + 3) - .5) * 1.3;
    box(2.8, .1, .9, 0x9b6b43, -3, .95, -2.5); for (const x of [-4.2, -1.8]) box(.1, .95, .8, 0x6b4a30, x, .48, -2.5);
    cyl(.04, .6, 0x333333, -3.8, 1.3, -2.6); cone(.28, .3, 0x3cae6b, -3.8, 1.7, -2.6); ball(.09, 0xfff3b0, -3.8, 1.55, -2.6);
    shelf(3.4, 1.2, -2.9, 2.4, [0xff8fa3], 1); shelf(3.4, 2.0, -2.9, 2.4, [0xff8fa3], 1); },
};

const cache = {};
export function backdrop(name, angle) {
  const key = name + angle;
  if (cache[key]) return cache[key];
  S = new THREE.Scene();
  const night = ['secret', 'mansion', 'stage'].includes(name);
  S.background = new THREE.Color(night ? 0x1b1430 : 0x9fd6ff);
  SETS[name]();
  S.add(new THREE.HemisphereLight(0xffffff, 0x7a6a8a, night ? .9 : 1.55));
  const sun = new THREE.DirectionalLight(name === 'secret' ? 0xffd9a0 : 0xfff1d8, night ? 1.3 : 1.7);
  sun.position.set(3.5, 7, 5); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10 }); sun.shadow.bias = -.0005; sun.shadow.radius = 6;
  S.add(sun);
  if (name === 'stage') for (const x of [-3, 3]) { const l = new THREE.PointLight(0xffc860, 14, 9); l.position.set(x, 3, -1); S.add(l); }
  const cam = new THREE.PerspectiveCamera(38, W / H, .1, 100);
  const [px, tx, z] = [[0, 0, 5.2], [-1.6, -.5, 4.4], [1.6, .5, 4.4]][angle];
  cam.position.set(px, 1.75, z); cam.lookAt(tx, 1.35, -2);
  renderer.render(S, cam);
  const out = document.createElement('canvas'); out.width = W; out.height = H;
  const g = out.getContext('2d'); g.filter = 'blur(1.6px) saturate(1.12)'; g.drawImage(renderer.domElement, -4, -4, W + 8, H + 8);
  S.traverse(o => { o.geometry?.dispose(); o.material?.dispose(); });
  return cache[key] = out;
}
