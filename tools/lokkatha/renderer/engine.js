/* Lokkatha horror renderer: flat-vector Indian village folk-horror scenes, 1080x1920.
 * window.loadProject(story, timeline) then window.renderAt(seconds).
 * Everything is drawn in code (SVG) - no images, no copied characters. */
(function () {
  "use strict";
  const W = 1080, H = 1920;
  let STORY = null, TL = null, CHARS = {};

  // ---------- small utilities ----------
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, p) => a + (b - a) * p;
  const ease = (p) => p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
  function hash(n) { n = Math.sin(n * 127.1 + 311.7) * 43758.5453; return n - Math.floor(n); }
  function noise1(x) { const i = Math.floor(x), f = x - i; const u = f * f * (3 - 2 * f); return lerp(hash(i), hash(i + 1), u); }
  function hex2rgb(h) { h = h.replace("#", ""); if (h.length === 3) h = h.split("").map(c => c + c).join(""); const n = parseInt(h, 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
  function rgb2hex(r, g, b) { return "#" + [r, g, b].map(v => clamp(Math.round(v), 0, 255).toString(16).padStart(2, "0")).join(""); }
  function shade(h, amt) { const [r, g, b] = hex2rgb(h); if (amt >= 0) return rgb2hex(r + (255 - r) * amt, g + (255 - g) * amt, b + (255 - b) * amt); return rgb2hex(r * (1 + amt), g * (1 + amt), b * (1 + amt)); }
  function mix(a, b, p) { const A = hex2rgb(a), B = hex2rgb(b); return rgb2hex(lerp(A[0], B[0], p), lerp(A[1], B[1], p), lerp(A[2], B[2], p)); }
  let UID = 0; const uid = (p) => p + (++UID);
  const esc = (s) => String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

  // ---------- time of day palettes ----------
  const TOD = {
    day:   { sky1: "#9fb6c8", sky2: "#e9d9b5", wall: "#d9a548", wallDark: "#b07a2c", floor: "#a8754a", night: 0 },
    dusk:  { sky1: "#3b2a4f", sky2: "#d8875a", wall: "#b7814a", wallDark: "#7d5331", floor: "#6f4a33", night: 0.25 },
    night: { sky1: "#0b1027", sky2: "#25305a", wall: "#3a2c3c", wallDark: "#241a27", floor: "#2a1f26", night: 0.55 },
    dark:  { sky1: "#05060d", sky2: "#141624", wall: "#241b22", wallDark: "#150f15", floor: "#181116", night: 0.75 },
  };

  // ======================================================================
  //  CHARACTERS
  // ======================================================================
  const DEFAULTS = {
    woman:    { skin: "#c98f66", saree: "#b0202e", border: "#e2b23a", blouse: "#e0a531", veil: true, hair: "#17110f", bindi: true, sindoor: true, nosering: true, earrings: true, necklace: "#f3efe4" },
    girl:     { skin: "#d39b72", saree: "#2f7d6d", border: "#f0c24b", blouse: "#f2d36b", veil: false, hair: "#17110f", bindi: true, braid: true, earrings: true },
    oldwoman: { skin: "#b98563", saree: "#e9e4da", border: "#9b1f2a", blouse: "#8e2430", veil: true, hair: "#cfcac2", bindi: true, glasses: false, wrinkles: true, earrings: true },
    man:      { skin: "#b97f57", turban: "#e0a02a", kurta: "#efe9dc", hair: "#1a1310", mustache: true },
    oldman:   { skin: "#a87553", turban: "#f1ede4", kurta: "#e6e0d2", hair: "#d8d4cc", mustache: true, beard: true, wrinkles: true },
    boy:      { skin: "#c48b62", kurta: "#5d7fa6", hair: "#17110f" },
    baby:     { skin: "#e4b08c", cloth: "#f1ead8", border: "#c23a3a" },
  };
  // Face traits: every character gets its own face. Explicit values win; the rest come from faceSeed.
  const TRAITS = {
    face: ["oval", "round", "long", "heart", "square"],
    eyes: ["almond", "round", "narrow", "big"],
    nose: ["straight", "small", "long", "broad"],
    lips: ["medium", "thin", "full"],
    brows: ["medium", "thin", "thick", "arched"],
    mole: ["none", "none", "cheek", "chin", "lip"],
    bindiStyle: ["dot", "big", "tilak", "moon"],
    nath: ["ring", "big", "stud", "none"],
    earringStyle: ["jhumka", "hoop", "stud"],
    hairStyle: ["open", "braid", "bun"],
  };
  const FACE = { oval: [1, 1, 0, 1], round: [1.06, 0.95, 18, 0.97], long: [0.94, 1.06, -6, 1.03], heart: [1.03, 1.0, -22, 1.05], square: [1.05, 0.97, 28, 0.96] };
  const EYES = { almond: [1, 1], round: [0.9, 1.3], narrow: [1.1, 0.72], big: [1.15, 1.15] };
  const LIPS = { medium: [1, 1], thin: [0.9, 0.75], full: [1.08, 1.3] };
  const BROWS = { medium: [9, 0], thin: [6, 0], thick: [13, -2], arched: [8, 9] };
  function traits(c) {
    const seed = c.faceSeed;
    const pick = (k, i) => c[k] != null ? c[k] : (seed == null ? TRAITS[k][0] : TRAITS[k][Math.floor(hash(seed * 13.7 + i * 7.3) * TRAITS[k].length)]);
    const T = {}; Object.keys(TRAITS).forEach((k, i) => T[k] = pick(k, i));
    if (seed != null && c.godna == null) T.godna = hash(seed * 3.3) < 0.3; else T.godna = !!c.godna;
    T.eyeGap = c.eyeGap != null ? c.eyeGap : (seed == null ? 50 : 46 + Math.round(hash(seed * 5.1) * 10));
    if (c.mole == null && seed == null) T.mole = "none";
    return T;
  }
  function charDef(id) {
    const c = CHARS[id] || { type: "woman" };
    return Object.assign({}, DEFAULTS[c.type] || DEFAULTS.woman, c);
  }

  // Eye: returns svg for one eye at (cx,cy). side = -1 left, +1 right.
  function eye(cx, cy, side, o, ids) {
    const w = 36 * (o.size || 1), open = o.open * (o.shapeOpen || 1);
    const look = o.look || 0;
    if (open <= 0.06) {
      // closed lid
      return `<path d="M ${cx - w} ${cy + 2} Q ${cx} ${cy + 14} ${cx + w} ${cy + 2}" stroke="#1a0f0c" stroke-width="7" fill="none" stroke-linecap="round"/>` +
        `<path d="M ${cx - w - 6 * (side < 0 ? 1 : 0)} ${cy} l ${-10 * (side < 0 ? 1 : -1) * 0} 0" />`;
    }
    const top = cy - 18 * open, bot = cy + 14 * open;
    const shape = `M ${cx - w} ${cy} C ${cx - w * 0.55} ${top} ${cx + w * 0.55} ${top} ${cx + w} ${cy - 2} C ${cx + w * 0.5} ${bot} ${cx - w * 0.5} ${bot} ${cx - w} ${cy} Z`;
    const cid = ids();
    const irisR = o.irisR || 15;
    const ix = cx + look * 10, iy = cy - 1;
    let s = `<clipPath id="${cid}"><path d="${shape}"/></clipPath>`;
    s += `<path d="${shape}" fill="${o.white}"/>`;
    s += `<g clip-path="url(#${cid})">`;
    if (o.hollow) {
      s += `<circle cx="${ix}" cy="${iy}" r="${irisR + 6}" fill="#0b0808"/>`;
    } else {
      s += `<circle cx="${ix}" cy="${iy}" r="${irisR}" fill="${o.iris}"/>`;
      s += `<circle cx="${ix}" cy="${iy}" r="${irisR}" fill="none" stroke="#000" stroke-opacity=".35" stroke-width="3"/>`;
      s += `<path d="M ${ix - irisR} ${iy + 2} A ${irisR} ${irisR} 0 0 0 ${ix + irisR} ${iy + 2} Z" fill="#fff" opacity=".10"/>`;
      s += `<circle cx="${ix}" cy="${iy}" r="${irisR * 0.48}" fill="#0d0907"/>`;
      s += `<circle cx="${ix + 5}" cy="${iy - 5}" r="${irisR * 0.24}" fill="#fff" opacity=".92"/>`;
      s += `<circle cx="${ix - 5}" cy="${iy + 5}" r="${irisR * 0.10}" fill="#fff" opacity=".6"/>`;
    }
    s += `<path d="${shape}" fill="none"/><rect x="${cx - w}" y="${top - 2}" width="${2 * w}" height="${Math.max(6, 9 * open)}" fill="#000" opacity=".22"/>`;
    s += `</g>`;
    // upper liner + wing
    const wingX = cx + side * (w + 14), wingY = cy - 10;
    s += `<path d="M ${cx - w - 2} ${cy + 1} C ${cx - w * 0.55} ${top - 3} ${cx + w * 0.55} ${top - 3} ${cx + w + 2} ${cy - 3}" stroke="#120b09" stroke-width="7" fill="none" stroke-linecap="round"/>`;
    if (o.wing) s += `<path d="M ${cx + side * w} ${cy - 3} L ${wingX} ${wingY}" stroke="#120b09" stroke-width="5" stroke-linecap="round"/>`;
    s += `<path d="M ${cx - w * 0.7} ${bot - 1} Q ${cx} ${bot + 4} ${cx + w * 0.7} ${bot - 1}" stroke="#3a2620" stroke-width="2.5" fill="none" opacity=".55"/>`;
    return s;
  }

  const EXPR = {
    neutral: { open: 1, brow: 0, mouth: "neutral" },
    sad:     { open: 0.85, brow: -1, mouth: "sad" },
    cry:     { open: 0.7, brow: -1.2, mouth: "sad", tears: true },
    scared:  { open: 1.3, brow: 1.2, mouth: "o", irisR: 12 },
    shock:   { open: 1.45, brow: 1.6, mouth: "O", irisR: 10 },
    smile:   { open: 0.9, brow: 0.2, mouth: "smile" },
    creepy:  { open: 0.62, brow: -0.2, mouth: "creepy", look: 0 },
    angry:   { open: 0.85, brow: -2, mouth: "angry" },
    closed:  { open: 0, brow: 0, mouth: "neutral" },
    worried: { open: 1, brow: -0.6, mouth: "flat" },
    whisper: { open: 0.8, brow: -0.3, mouth: "o" },
  };

  function mouth(kind, lip, t, talking) {
    const dark = "#3a1512";
    if (talking && ["neutral", "flat", "sad", "smile", "angry"].includes(kind)) {
      const o = 0.25 + 0.75 * Math.abs(Math.sin(t * 13.0 + Math.sin(t * 5.3) * 2));
      return `<ellipse cx="0" cy="98" rx="${22 + 4 * o}" ry="${3 + 13 * o}" fill="${dark}"/>` +
        `<path d="M -26 ${96 - 6 * o} Q 0 ${88 - 7 * o} 26 ${96 - 6 * o}" stroke="${lip}" stroke-width="6" fill="none" stroke-linecap="round"/>` +
        `<path d="M -22 ${100 + 9 * o} Q 0 ${112 + 12 * o} 22 ${100 + 9 * o}" stroke="${lip}" stroke-width="8" fill="none" stroke-linecap="round"/>`;
    }
    switch (kind) {
      case "smile": return `<path d="M -34 90 Q 0 116 34 90 Q 0 104 -34 90 Z" fill="${dark}" stroke="${lip}" stroke-width="6" stroke-linejoin="round"/>`;
      case "sad": return `<path d="M -28 104 Q 0 88 28 104" stroke="${lip}" stroke-width="8" fill="none" stroke-linecap="round"/>`;
      case "o": return `<ellipse cx="0" cy="100" rx="14" ry="17" fill="${dark}" stroke="${lip}" stroke-width="6"/>`;
      case "O": return `<ellipse cx="0" cy="104" rx="21" ry="29" fill="${dark}" stroke="${lip}" stroke-width="6"/>`;
      case "creepy": return `<path d="M -62 84 Q 0 132 62 84 Q 0 104 -62 84 Z" fill="#1b0b0b" stroke="${lip}" stroke-width="5" stroke-linejoin="round"/>` +
        `<path d="M -44 94 Q 0 108 44 94" stroke="#d9d4c4" stroke-width="5" fill="none" opacity=".8"/>`;
      case "angry": return `<path d="M -28 102 Q 0 94 28 102" stroke="${lip}" stroke-width="8" fill="none" stroke-linecap="round"/>`;
      case "flat": return `<path d="M -24 98 L 24 98" stroke="${lip}" stroke-width="7" stroke-linecap="round"/>`;
      default: return `<path d="M -26 94 Q 0 102 26 94" stroke="${lip}" stroke-width="6" fill="none" stroke-linecap="round"/>` +
        `<path d="M -18 100 Q 0 112 18 100" stroke="${lip}" stroke-width="8" fill="none" stroke-linecap="round"/>`;
    }
  }

  // Head + bust in local coords: head centre (0,0); torso reaches y=900.
  function drawBust(c, o) {
    const t = o.t, ghost = !!(c.ghost || o.ghost);
    const type = c.type || "woman";
    const female = ["woman", "girl", "oldwoman"].includes(type);
    const male = ["man", "oldman", "boy"].includes(type);
    let skin = c.skin;
    if (ghost) skin = c.ghostSkin || "#c4c7c3";
    const skinD = shade(skin, -0.18), skinL = shade(skin, 0.12);
    const ex = Object.assign({}, EXPR[o.expr] || EXPR.neutral);
    // blink
    const blinkPhase = (t + (o.seed || 0) * 1.7) % 3.6;
    let open = ex.open;
    if (open > 0 && blinkPhase < 0.14) open = Math.max(0.05, open * Math.abs(blinkPhase - 0.07) / 0.07);
    const ids = () => uid("c");
    const T = traits(c), F = FACE[T.face] || FACE.oval, EY = EYES[T.eyes] || EYES.almond, LP = LIPS[T.lips] || LIPS.medium, BR = BROWS[T.brows] || BROWS.medium;
    const G = T.eyeGap;
    const lip = ghost ? "#6f6a68" : (female ? "#a8423c" : "#7a3f33");
    let s = "";

    // ---- behind head: veil / hair ----
    if (female && c.veil) {
      const v = c.saree, vb = c.border;
      s += `<path d="M -250 900 C -250 520 -210 260 -170 40 C -150 -150 -110 -215 0 -222 C 110 -215 150 -150 170 40 C 210 260 250 520 250 900 Z" fill="${shade(v, -0.12)}"/>`;
      s += dots(-230, -200, 460, 1100, shade(v, 0.35), o.seed, 0.5);
    } else if (female || ghost) {
      const hc = c.hair;
      if (T.hairStyle === "bun" && !ghost && !c.braid) s += `<circle cx="0" cy="-170" r="78" fill="${hc}"/><path d="M -60 -200 Q 0 -230 60 -200" stroke="${shade(hc, 0.25)}" stroke-width="5" fill="none"/>`;
      else if (c.braid || (T.hairStyle === "braid" && !ghost)) s += `<path d="M 90 80 C 140 220 150 380 120 560" stroke="${hc}" stroke-width="40" fill="none" stroke-linecap="round"/>`;
      else s += `<path d="M -175 640 C -190 300 -180 -110 -125 -172 C -70 -222 70 -222 125 -172 C 180 -110 190 300 175 640 C 120 600 -120 600 -175 640 Z" fill="${hc}"/>`;
    }

    // ---- torso ----
    const top = male ? (c.kurta || "#efe9dc") : (c.blouse || "#e0a531");
    s += `<path d="M -40 150 L 40 150 L 46 250 L -46 250 Z" fill="${skinD}"/>`;
    s += `<path d="M -300 900 C -300 520 -260 300 -150 262 C -90 240 -60 236 -46 232 C -20 262 20 262 46 232 C 60 236 90 240 150 262 C 260 300 300 520 300 900 Z" fill="${top}"/>`;
    if (male) {
      s += `<path d="M 0 262 L 0 520" stroke="${shade(top, -0.18)}" stroke-width="4"/>`;
      [310, 370, 430].forEach(y => s += `<circle cx="10" cy="${y}" r="6" fill="${shade(top, -0.3)}"/>`);
      if (c.gamcha) s += `<path d="M -190 290 C -120 270 -60 262 -40 250 L -60 900 L -170 900 Z" fill="${c.gamcha}" opacity=".95"/>`;
    } else {
      // necklace
      if (c.necklace && !ghost) s += `<path d="M -50 238 Q 0 290 50 238" stroke="${c.necklace}" stroke-width="9" fill="none"/>`;
      // saree sash across chest
      const sc = c.saree, bc = c.border;
      s += `<path d="M -300 330 C -200 300 -120 290 -60 300 L 300 760 L 300 900 L 210 900 Z" fill="${sc}"/>`;
      s += `<path d="M -300 330 C -200 300 -120 290 -60 300 L 300 760" stroke="${bc}" stroke-width="16" fill="none"/>`;
      s += `<path d="M -300 380 L 210 900" stroke="${bc}" stroke-width="14" fill="none"/>`;
      s += dotsClip(sc, o.seed);
    }
    // veil front drapes (beside the face, over the shoulders)
    if (female && c.veil) {
      const v = c.saree, vb = c.border;
      s += `<path d="M -150 30 C -170 200 -200 420 -250 900 L -150 900 C -120 600 -105 330 -100 120 Z" fill="${v}"/>`;
      s += `<path d="M 150 30 C 170 200 200 420 250 900 L 150 900 C 120 600 105 330 100 120 Z" fill="${v}"/>`;
      s += `<path d="M -110 140 C -115 330 -130 600 -160 900" stroke="${vb}" stroke-width="15" fill="none"/>`;
      s += `<path d="M 110 140 C 115 330 130 600 160 900" stroke="${vb}" stroke-width="15" fill="none"/>`;
    }

    s += `<g transform="scale(${F[0]} ${F[1]})">`;
    // ---- ears ----
    s += `<ellipse cx="-118" cy="12" rx="16" ry="26" fill="${skinD}"/><ellipse cx="118" cy="12" rx="16" ry="26" fill="${skinD}"/>`;
    if (c.earrings && !ghost && T.earringStyle === "hoop") s += `<circle cx="-122" cy="52" r="17" stroke="#e3b13d" stroke-width="6" fill="none"/><circle cx="122" cy="52" r="17" stroke="#e3b13d" stroke-width="6" fill="none"/>`;
    else if (c.earrings && !ghost && T.earringStyle === "stud") s += `<circle cx="-120" cy="36" r="9" fill="#e3b13d"/><circle cx="120" cy="36" r="9" fill="#e3b13d"/>`;
    else if (c.earrings && !ghost) {
      const g = "#e3b13d";
      s += `<path d="M -120 36 l -10 22 l 20 0 z" fill="${g}"/><circle cx="-120" cy="64" r="7" fill="${g}"/>`;
      s += `<path d="M 120 36 l -10 22 l 20 0 z" fill="${g}"/><circle cx="120" cy="64" r="7" fill="${g}"/>`;
    }
    // ---- face ----
    const jw = 62 + F[2], ch = F[3];
    const face = `M -118 -20 C -118 -132 -62 -168 0 -168 C 62 -168 118 -132 118 -20 C 118 ${72 + F[2] * 0.6} ${jw} ${150 * ch} 0 ${154 * ch} C ${-jw} ${150 * ch} -118 ${72 + F[2] * 0.6} -118 -20 Z`;
    s += `<path d="${face}" fill="${skin}"/>`;
    s += `<path d="M 40 -150 C 100 -120 118 -60 116 0 C 110 80 60 140 0 154 C 50 120 90 60 92 -10 C 94 -80 70 -130 40 -150 Z" fill="${skinD}" opacity=".35"/>`;
    if (!ghost && female) s += `<circle cx="-64" cy="44" r="24" fill="#e06a6a" opacity=".22"/><circle cx="64" cy="44" r="24" fill="#e06a6a" opacity=".22"/>`;
    if (ghost) {
      s += `<g stroke="#5f625f" stroke-width="3.5" fill="none" stroke-linecap="round" opacity=".8">` +
        `<path d="M -80 -120 l 18 30 l -10 24 l 16 22"/><path d="M 70 40 l 20 18 l -6 26"/><path d="M -30 120 l 12 -16 l 18 4"/><path d="M 96 -60 l -20 14 l 6 20"/></g>`;
      s += `<path d="${face}" fill="#000" opacity=".06"/>`;
    }
    if (c.wrinkles) s += `<g stroke="${skinD}" stroke-width="3" fill="none" opacity=".8"><path d="M -50 -92 Q 0 -100 50 -92"/><path d="M -40 -80 Q 0 -86 40 -80"/><path d="M -80 24 q 12 10 26 8"/><path d="M 80 24 q -12 10 -26 8"/><path d="M -40 70 q -6 20 -2 34"/><path d="M 40 70 q 6 20 2 34"/></g>`;

    // ---- hair line / turban ----
    if (female) {
      const hc = c.hair;
      s += `<path d="M -118 -40 C -122 -150 -60 -178 0 -172 C 60 -178 122 -150 118 -40 C 96 -110 46 -134 4 -124 L 0 -138 L -4 -124 C -46 -134 -96 -110 -118 -40 Z" fill="${hc}"/>`;
      if (c.sindoor && !ghost) s += `<path d="M 0 -170 L 0 -128" stroke="#d42020" stroke-width="7" stroke-linecap="round"/>`;
    } else if (male) {
      s += `<path d="M -118 -30 C -120 -120 -70 -160 0 -160 C 70 -160 120 -120 118 -30 C 100 -90 60 -110 0 -110 C -60 -110 -100 -90 -118 -30 Z" fill="${c.hair}"/>`;
      if (c.turban) {
        const tc = c.turban;
        s += `<path d="M -138 -70 C -150 -190 -70 -250 0 -250 C 80 -250 150 -190 138 -70 C 100 -96 50 -108 0 -108 C -50 -108 -100 -96 -138 -70 Z" fill="${tc}"/>`;
        s += `<g stroke="${shade(tc, -0.22)}" stroke-width="6" fill="none"><path d="M -130 -110 C -60 -150 60 -170 132 -150"/><path d="M -120 -160 C -40 -200 60 -210 120 -190"/><path d="M -80 -215 C -20 -235 40 -240 90 -225"/></g>`;
      }
    }
    if (female && c.veil) {
      // hood edge over the head
      const v = c.saree, vb = c.border;
      s += `<path d="M -150 30 C -165 -110 -120 -205 0 -210 C 120 -205 165 -110 150 30 L 122 20 C 128 -120 80 -178 0 -180 C -80 -178 -128 -120 -122 20 Z" fill="${v}"/>`;
      s += `<path d="M -124 30 C -132 -110 -84 -184 0 -188 C 84 -184 132 -110 124 30" stroke="${vb}" stroke-width="14" fill="none"/>`;
    }

    if (ghost) {
      s += `<ellipse cx="${-G}" cy="-6" rx="56" ry="40" fill="#1a1416" opacity=".55"/><ellipse cx="${G}" cy="-6" rx="56" ry="40" fill="#1a1416" opacity=".55"/>`;
      s += `<path d="M -40 150 Q 0 170 40 150" stroke="#3a3436" stroke-width="4" fill="none" opacity=".6"/>`;
    }
    // ---- brows ----
    const b = ex.brow, bc = ghost ? "#3a3634" : (c.type === "oldwoman" || c.type === "oldman" ? "#8d8780" : "#17100d");
    s += `<path d="M ${-G - 34} ${-62 - b * 3} Q ${-G} ${-74 - b * 7 - BR[1]} ${-G + 30} ${-60 + b * 6}" stroke="${bc}" stroke-width="${BR[0]}" fill="none" stroke-linecap="round"/>`;
    s += `<path d="M ${G + 34} ${-62 - b * 3} Q ${G} ${-74 - b * 7 - BR[1]} ${G - 30} ${-60 + b * 6}" stroke="${bc}" stroke-width="${BR[0]}" fill="none" stroke-linecap="round"/>`;

    // ---- eyes ----
    const eo = { open, white: ghost ? "#e6e6e2" : "#f6efe4", iris: ghost ? "#2a2a2a" : (c.iris || "#4a2c1d"), irisR: ex.irisR || (ghost ? 9 : 15), wing: female && !ghost, hollow: !!c.hollowEyes && ghost, look: o.look || 0, size: EY[0], shapeOpen: EY[1] };
    s += eye(-G, -10, -1, eo, ids) + eye(G, -10, 1, eo, ids);
    if (c.glasses) s += `<g stroke="#1d1715" stroke-width="7" fill="#d8e4ea" fill-opacity=".12"><circle cx="-52" cy="-8" r="40"/><circle cx="52" cy="-8" r="40"/></g><path d="M -12 -12 Q 0 -20 12 -12" stroke="#1d1715" stroke-width="6" fill="none"/>`;

    // ---- nose ----
    const NOSE = {
      straight: "M -4 -6 C -8 26 -22 44 -16 56 C -8 64 10 64 18 56",
      small: "M -2 12 C -6 30 -14 44 -10 52 C -4 58 8 58 12 52",
      long: "M -4 -22 C -8 26 -20 54 -14 66 C -6 74 12 74 20 66",
      broad: "M -4 -6 C -8 26 -26 44 -20 56 C -10 66 14 66 24 56 M -26 56 C -34 46 -28 36 -18 40 M 26 56 C 34 46 28 36 18 40",
    };
    s += `<path d="${NOSE[T.nose] || NOSE.straight}" stroke="${shade(skin, -0.32)}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
    if (c.nosering && !ghost && T.nath === "ring") s += `<circle cx="24" cy="58" r="15" stroke="#e3b13d" stroke-width="5" fill="none"/><path d="M 36 50 C 70 40 100 20 118 10" stroke="#e3b13d" stroke-width="2.5" fill="none" opacity=".8"/>`;
    if (c.nosering && !ghost && T.nath === "big") s += `<circle cx="30" cy="66" r="26" stroke="#e3b13d" stroke-width="5" fill="none"/><circle cx="30" cy="92" r="6" fill="#c8171d"/><path d="M 52 54 C 80 40 104 22 118 10" stroke="#e3b13d" stroke-width="3" fill="none"/>`;
    if (c.nosering && !ghost && T.nath === "stud") s += `<circle cx="20" cy="50" r="6" fill="#f1e2a8" stroke="#e3b13d" stroke-width="2"/>`;
    if (c.bindi && !ghost) {
      if (T.bindiStyle === "big") s += `<circle cx="0" cy="-92" r="15" fill="#b0121a"/>`;
      else if (T.bindiStyle === "tilak") s += `<path d="M 0 -112 L 0 -74" stroke="#c8171d" stroke-width="8" stroke-linecap="round"/>`;
      else if (T.bindiStyle === "moon") s += `<path d="M -12 -96 A 13 13 0 0 0 12 -96" stroke="#c8171d" stroke-width="6" fill="none"/><circle cx="0" cy="-84" r="5" fill="#c8171d"/>`;
      else s += `<circle cx="0" cy="-92" r="10" fill="#c8171d"/>`;
    }
    const moleAt = { cheek: [58, 40], chin: [-22, 128], lip: [-34, 84] }[T.mole];
    if (moleAt) s += `<circle cx="${moleAt[0]}" cy="${moleAt[1]}" r="5" fill="#2a1712"/>`;
    if (T.godna && !ghost) s += `<g fill="#2f3f55" opacity=".85"><circle cx="0" cy="130" r="4"/><circle cx="-10" cy="142" r="4"/><circle cx="10" cy="142" r="4"/><circle cx="0" cy="154" r="3"/></g>`;
    if (c.bindi && ghost) s += `<circle cx="0" cy="-92" r="9" fill="#7a1d1d"/>`;
    if (male && c.mustache) s += `<path d="M -48 82 C -30 62 -10 68 0 74 C 10 68 30 62 48 82 C 30 76 10 82 0 80 C -10 82 -30 76 -48 82 Z" fill="${c.hair}"/>`;
    if (male && c.beard) s += `<path d="M -110 20 C -110 120 -60 190 0 196 C 60 190 110 120 110 20 C 90 100 60 120 0 122 C -60 120 -90 100 -110 20 Z" fill="${c.hair}"/>`;

    // ---- mouth ----
    s += `<g transform="translate(0 98) scale(${LP[0]} ${LP[1]}) translate(0 -98)">` + mouth(ex.mouth, lip, t, o.talking && open > 0) + `</g>`;
    if (ghost && !c.veil) {
      const hc = c.hair || "#0d0b0b", sw = Math.sin(t * 0.8) * 6;
      s += `<g stroke="${hc}" stroke-width="16" fill="none" stroke-linecap="round" opacity=".95">` +
        `<path d="M -40 -168 C ${-70 + sw} -60 ${-60 + sw} 40 ${-84 + sw} 190"/><path d="M -10 -168 C ${-30 + sw} -80 ${-20 + sw} 10 ${-40 + sw} 120"/>` +
        `<path d="M 30 -168 C ${50 + sw} -70 ${44 + sw} 30 ${70 + sw} 170"/><path d="M 80 -150 C ${110 + sw} -40 ${104 + sw} 60 ${120 + sw} 230"/></g>`;
    }
    if (ghost && (c.bloodTears || o.expr === "cry")) {
      s += `<path d="M -46 12 C -48 50 -52 90 -50 130 M 46 12 C 48 50 52 90 50 130" stroke="#5a0d0d" stroke-width="7" fill="none" opacity=".8"/>`;
    }
    // ---- tears ----
    if (ex.tears) {
      [-1, 1].forEach((sd, i) => {
        const p = ((t * 0.55 + i * 0.47) % 1);
        s += `<path d="M ${sd * (G - 4)} 6 C ${sd * G} 30 ${sd * (G + 4)} 60 ${sd * (G + 6)} 80" stroke="#cfe6f5" stroke-width="5" fill="none" opacity=".55"/>`;
        s += `<path d="M ${sd * (G + 2)} ${10 + p * 120} q -8 14 0 20 q 8 -6 0 -20 z" fill="#d8eefa" opacity="${0.9 * (1 - p)}"/>`;
      });
    }
    s += `</g>`;
    return s;
  }

  // scattered dot pattern (bandhani style) for veils
  function dots(x, y, w, h, col, seed, op) {
    let s = `<g fill="${col}" opacity="${op}">`;
    for (let i = 0; i < 70; i++) s += `<circle cx="${x + hash(i * 3.1 + (seed || 1)) * w}" cy="${y + hash(i * 7.7 + (seed || 1)) * h}" r="4"/>`;
    return s + `</g>`;
  }
  function dotsClip(col, seed) {
    let s = `<g fill="${shade(col, 0.45)}" opacity=".55">`;
    for (let i = 0; i < 40; i++) {
      const p = hash(i * 5.3 + (seed || 2));
      const x = lerp(-240, 280, p) + (hash(i * 9.1) - 0.5) * 60, y = lerp(360, 900, p) + (hash(i * 2.9) - 0.5) * 80;
      s += `<circle cx="${x}" cy="${y}" r="3.5"/>`;
    }
    return s + `</g>`;
  }

  // full body = bust (scaled) + lower body. local: head (0,0), feet y=1450
  function drawFull(c, o) {
    const type = c.type || "woman";
    const male = ["man", "oldman", "boy"].includes(type);
    const skin = (c.ghost || o.ghost) ? (c.ghostSkin || "#c4c7c3") : c.skin;
    let s = "";
    // arms
    const armCol = male ? (c.kurta || "#efe9dc") : skin;
    const sway = Math.sin(o.t * 1.6 + (o.seed || 0)) * 3;
    s += `<path d="M -250 330 C -290 520 -300 700 -${280 + sway} 820" stroke="${armCol}" stroke-width="70" fill="none" stroke-linecap="round"/>`;
    s += `<path d="M 250 330 C 290 520 300 700 ${280 - sway} 820" stroke="${armCol}" stroke-width="70" fill="none" stroke-linecap="round"/>`;
    s += `<circle cx="${-280 - sway}" cy="840" r="38" fill="${skin}"/><circle cx="${280 - sway}" cy="840" r="38" fill="${skin}"/>`;
    if (!male) s += `<path d="M -305 760 l 50 8 M 255 768 l 50 -8" stroke="#e3b13d" stroke-width="12"/>`;
    // lower body
    if (male) {
      const d = c.dhoti || "#efe9dc";
      s += `<path d="M -220 860 L -200 1410 L -40 1410 L 0 960 L 40 1410 L 200 1410 L 220 860 Z" fill="${d}"/>`;
      s += `<path d="M -110 1410 l -70 40 l 150 0 z M 110 1410 l 70 40 l -150 0 z" fill="${shade(skin, -0.2)}"/>`;
    } else {
      const sk = c.skirt || c.saree, bc = c.border;
      s += `<path d="M -230 840 C -260 1100 -300 1300 -320 1420 L 320 1420 C 300 1300 260 1100 230 840 Z" fill="${sk}"/>`;
      s += `<path d="M -318 1388 L 318 1388" stroke="${bc}" stroke-width="30"/>`;
      s += dots(-280, 880, 560, 480, shade(sk, 0.4), (o.seed || 3) + 5, 0.45);
      s += `<ellipse cx="-90" cy="1432" rx="54" ry="18" fill="${shade(skin, -0.2)}"/><ellipse cx="90" cy="1432" rx="54" ry="18" fill="${shade(skin, -0.2)}"/>`;
      if (c.reversedFeet) s += `<path d="M -90 1432 l -60 -6 M 90 1432 l -60 -6" stroke="${shade(skin, -0.35)}" stroke-width="12" stroke-linecap="round"/>`;
    }
    s += drawBust(c, o).replace(/C -300 520 -260 300|C 260 300 300 520 300 900/g, (m) => m); // bust on top
    return s;
  }

  function drawBaby(c, o) {
    const cl = c.cloth || "#f1ead8", skin = c.skin || "#e4b08c";
    const closed = (o.expr || "closed") !== "neutral";
    let s = `<ellipse cx="0" cy="60" rx="230" ry="300" fill="${cl}"/>`;
    s += `<path d="M -230 80 L 230 260 M -230 240 L 200 380" stroke="${c.border || "#c23a3a"}" stroke-width="22"/>`;
    s += `<circle cx="0" cy="-60" r="125" fill="${skin}"/>`;
    s += `<circle cx="-48" cy="-10" r="18" fill="#e06a6a" opacity=".3"/><circle cx="48" cy="-10" r="18" fill="#e06a6a" opacity=".3"/>`;
    if (closed) s += `<path d="M -62 -64 Q -44 -50 -26 -64 M 26 -64 Q 44 -50 62 -64" stroke="#2a1a14" stroke-width="7" fill="none" stroke-linecap="round"/>`;
    else s += `<circle cx="-44" cy="-62" r="12" fill="#1a110d"/><circle cx="44" cy="-62" r="12" fill="#1a110d"/>`;
    s += `<circle cx="60" cy="-40" r="11" fill="#141010"/>`; // nazar tika
    s += (o.expr === "cry") ? `<ellipse cx="0" cy="-10" rx="18" ry="22" fill="#5a1d1a"/>` : `<path d="M -14 -14 Q 0 -6 14 -14" stroke="#9b4a40" stroke-width="6" fill="none"/>`;
    return s;
  }

  function placeChar(spec, t, line, idx, nChars) {
    const c = charDef(spec.id);
    const frame = spec.frame || (c.type === "baby" ? "baby" : "bust");
    const talking = line && line.speaker === spec.id && !spec.mute;
    const o = { t, expr: spec.expr || "neutral", talking, seed: idx * 2.3 + 1, ghost: spec.ghost, look: spec.look || 0 };
    let x = spec.x != null ? spec.x : (nChars === 1 ? 540 : lerp(300, 780, idx / Math.max(1, nChars - 1)));
    let sc, y, body;
    if (c.type === "baby" || frame === "baby") { sc = spec.scale || 1.2; y = spec.y || 980; body = drawBaby(c, o); }
    else if (frame === "close") { sc = spec.scale || 2.7; y = spec.y || 860; body = drawBust(c, o); }
    else if (frame === "full") { sc = spec.scale || 0.42; const ground = spec.y || 1560; y = ground - 1440 * sc; body = drawFull(c, o); }
    else { sc = spec.scale || (nChars > 1 ? 1.05 : 1.3); y = spec.y || (nChars > 1 ? 900 : 820); body = drawBust(c, o); }
    // idle motion
    const bob = Math.sin(t * 1.3 + idx) * 4;
    let dx = 0, op = spec.opacity != null ? spec.opacity : 1;
    if (spec.anim === "float") dx = Math.sin(t * 0.9) * 14;
    if (spec.anim === "tremble") dx = (noise1(t * 22 + idx) - 0.5) * 8;
    if (spec.enter === "fade" && line) op *= clamp((t - line.start) / 0.8, 0, 1);
    if (spec.flicker) op *= 0.55 + 0.45 * noise1(t * 9 + idx);
    const flip = spec.flip ? -1 : 1;
    const ghostGlow = (spec.ghost || c.ghost) ? `<ellipse cx="0" cy="400" rx="330" ry="520" fill="url(#moonRay)" opacity=".5" transform="scale(1 1)"/>` : "";
    return `<g opacity="${op.toFixed(3)}" transform="translate(${x + dx} ${y + bob}) scale(${sc * flip} ${sc})">${ghostGlow}<g filter="url(#charfx)">${body}</g></g>`;
  }

  // ======================================================================
  //  PROPS
  // ======================================================================
  function flame(x, y, s, t, seed) {
    const f = 0.85 + 0.3 * noise1(t * 8 + seed);
    return `<g transform="translate(${x} ${y}) scale(${s})">` +
      `<circle cx="0" cy="-30" r="${110 * f}" fill="url(#glow)" opacity=".75"/>` +
      `<path d="M 0 ${-56 * f} C 14 -30 12 -10 0 -4 C -12 -10 -14 -30 0 ${-56 * f} Z" fill="#ffd36b"/>` +
      `<path d="M 0 ${-36 * f} C 6 -22 6 -12 0 -8 C -6 -12 -6 -22 0 ${-36 * f} Z" fill="#fff4c4"/></g>`;
  }
  const PROPS = {
    diya: (p, t) => `<g transform="translate(${p.x} ${p.y}) scale(${p.s || 1})"><path d="M -40 0 Q 0 34 40 0 Z" fill="#8a4a2a"/><path d="M -40 0 L 40 0" stroke="#5e2f1a" stroke-width="5"/></g>` + flame(p.x, p.y - 2 * (p.s || 1), p.s || 1, t, p.x),
    lantern: (p, t) => { const s = p.s || 1; return `<g transform="translate(${p.x} ${p.y}) scale(${s})"><path d="M 0 -150 L 0 -110" stroke="#2a2420" stroke-width="6"/><rect x="-40" y="-110" width="80" height="20" rx="6" fill="#3a302a"/><rect x="-34" y="-90" width="68" height="110" rx="20" fill="#f4c96a" opacity=".85"/><rect x="-44" y="20" width="88" height="20" rx="6" fill="#3a302a"/></g>` + `<circle cx="${p.x}" cy="${p.y - 40 * s}" r="${240 * s * (0.9 + 0.15 * noise1(t * 6))}" fill="url(#glow)" opacity=".6"/>`; },
    charpai: (p) => { const s = p.s || 1; let r = `<g transform="translate(${p.x} ${p.y}) scale(${s})"><rect x="-300" y="-30" width="600" height="40" fill="#8b6339"/>`; for (let i = -280; i <= 280; i += 28) r += `<path d="M ${i} -28 l 14 36" stroke="#c9a46a" stroke-width="6"/>`; return r + `<rect x="-290" y="10" width="22" height="110" fill="#6b4626"/><rect x="268" y="10" width="22" height="110" fill="#6b4626"/></g>`; },
    bowl: (p) => { const s = p.s || 1; return `<g transform="translate(${p.x} ${p.y}) scale(${s})"><ellipse cx="0" cy="-10" rx="80" ry="22" fill="${p.fill || "#f2efe6"}"/><path d="M -84 -10 Q 0 90 84 -10 Z" fill="#c99a32"/><path d="M -84 -10 L 84 -10" stroke="#e6bd55" stroke-width="6"/></g>`; },
    matka: (p) => { const s = p.s || 1; return `<g transform="translate(${p.x} ${p.y}) scale(${s})"><ellipse cx="0" cy="0" rx="150" ry="140" fill="#7b3f26"/><ellipse cx="0" cy="-130" rx="70" ry="22" fill="#4e2414"/><path d="M -140 -20 Q 0 20 140 -20" stroke="#a3603d" stroke-width="8" fill="none"/></g>`; },
    cradle: (p, t) => { const s = p.s || 1, a = Math.sin(t * 1.4) * 6; return `<g transform="translate(${p.x} ${p.y}) scale(${s})"><path d="M -160 -520 L -60 -40 M 160 -520 L 60 -40" stroke="#d8c39a" stroke-width="6"/><g transform="rotate(${a} 0 -520)"><path d="M -120 -60 Q 0 60 120 -60 Z" fill="#e9e1cf"/><path d="M -120 -60 Q 0 0 120 -60" stroke="#b43232" stroke-width="10" fill="none"/></g></g>`; },
    moon: (p) => `<circle cx="${p.x}" cy="${p.y}" r="${70 * (p.s || 1)}" fill="url(#moonG)"/><circle cx="${p.x}" cy="${p.y}" r="${220 * (p.s || 1)}" fill="#cfd8ff" opacity=".06"/>`,
    hand: (p, t) => {
      const s = p.s || 1, rise = p.rise ? clamp((t - (p.t0 || 0)) / 1.2, 0, 1) : 1;
      const col = p.fill || "#bdbfba";
      return `<g transform="translate(${p.x} ${p.y + (1 - ease(rise)) * 500}) rotate(${p.rot || 0}) scale(${s})">` +
        `<path d="M -70 400 L -60 40 C -60 0 60 0 60 40 L 70 400 Z" fill="${col}"/>` +
        `<path d="M -62 60 C -110 -20 -130 -120 -100 -150 C -80 -170 -66 -140 -64 -110 L -50 -20 L -40 -220 C -40 -260 0 -260 -2 -220 L 0 -40 L 20 -230 C 24 -270 62 -262 58 -222 L 44 -30 L 70 -170 C 80 -205 114 -196 106 -160 L 78 0 C 80 30 70 50 62 60 Z" fill="${col}"/>` +
        `<g stroke="#5c5f5a" stroke-width="5" fill="none" stroke-linecap="round"><path d="M -30 80 l 20 30 l -12 30"/><path d="M 20 150 l 16 -20 l 10 26"/><path d="M -24 -150 l 8 30"/><path d="M -20 220 l 30 20"/></g>` +
        `<g stroke="#6a5a48" stroke-width="10" fill="none"><path d="M -66 300 Q 0 320 66 300"/><path d="M -66 330 Q 0 350 66 330"/></g></g>`;
    },
    footprints: (p) => { let r = `<g fill="${p.fill || "#1a120e"}" opacity=".75">`; for (let i = 0; i < 6; i++) { const x = p.x + (i % 2 ? 50 : -50), y = p.y - i * 120; r += `<ellipse cx="${x}" cy="${y}" rx="26" ry="44"/><circle cx="${x}" cy="${y + (p.reversed ? -60 : 60)}" r="14"/>`; } return r + `</g>`; },
    payal: (p, t) => { let r = `<g transform="translate(${p.x} ${p.y}) scale(${p.s || 1})"><ellipse cx="0" cy="44" rx="150" ry="22" fill="#000" opacity=".45"/><path d="M -120 0 Q 0 60 120 0" stroke="#c9ccd0" stroke-width="8" fill="none"/>`; for (let i = -100; i <= 100; i += 25) r += `<circle cx="${i}" cy="${18 + 26 * (1 - Math.pow(i / 120, 2))}" r="11" fill="#d9dce0"/>`; const gl = 0.5 + 0.5 * Math.sin((t || 0) * 3); return r + `<circle cx="-25" cy="40" r="${6 + 8 * gl}" fill="#fff" opacity="${0.35 + 0.5 * gl}"/></g>`; },
    doll: (p) => { const s = p.s || 1; return `<g transform="translate(${p.x} ${p.y}) scale(${s})"><path d="M -60 160 L -40 20 L 40 20 L 60 160 Z" fill="#b8323a"/><circle cx="0" cy="-20" r="46" fill="#e6c9a8"/><circle cx="-16" cy="-24" r="7" fill="#111"/><circle cx="16" cy="-24" r="7" fill="#111"/><path d="M -14 0 Q 0 8 14 0" stroke="#7a2a2a" stroke-width="4" fill="none"/><path d="M -50 -40 Q 0 -100 50 -40" stroke="#1a1410" stroke-width="16" fill="none"/></g>`; },
    comb: (p) => `<g transform="translate(${p.x} ${p.y}) scale(${p.s || 1})"><rect x="-90" y="-20" width="180" height="40" rx="10" fill="#c8a272"/>${Array.from({ length: 14 }, (_, i) => `<rect x="${-84 + i * 12.5}" y="18" width="6" height="50" fill="#b48d5e"/>`).join("")}</g>`,
    bangles: (p, t) => `<ellipse cx="${p.x}" cy="${p.y + 20}" rx="${190 * (p.s || 1)}" ry="${120 * (p.s || 1)}" fill="url(#glow)" opacity=".35"/><ellipse cx="${p.x}" cy="${p.y + 120 * (p.s || 1)}" rx="${90 * (p.s || 1)}" ry="${16 * (p.s || 1)}" fill="#000" opacity=".35"/><g transform="translate(${p.x} ${p.y + Math.sin((t || 0) * 1.6) * 8}) rotate(${Math.sin((t || 0) * 0.9) * 3}) scale(${p.s || 1})" fill="none" stroke-width="12"><ellipse rx="70" ry="24" stroke="#c4202b"/><ellipse cy="20" rx="70" ry="24" stroke="#d8a53a"/><ellipse cy="40" rx="70" ry="24" stroke="#c4202b"/><path d="M -50 -14 L -30 -20" stroke="#fff" stroke-width="5" opacity="${(0.4 + 0.6 * Math.max(0, Math.sin((t || 0) * 3))).toFixed(2)}"/></g>`,
    rope: (p) => `<path d="M ${p.x} 0 L ${p.x} ${p.y}" stroke="#b49a6a" stroke-width="10"/>`,
    text: (p) => `<text x="${p.x}" y="${p.y}" font-size="${p.size || 40}" fill="${p.fill || "#cfc6b8"}" text-anchor="middle" font-family="Nirmala UI" font-weight="700">${esc(p.value)}</text>`,
  };
  const PROP_DEFAULT_POS = { diya: [200, 1180], lantern: [180, 700], charpai: [540, 1420], bowl: [800, 1500], matka: [190, 1560], cradle: [540, 1200], moon: [820, 300], hand: [600, 1250], footprints: [540, 1800], payal: [540, 1500], doll: [540, 1400], comb: [540, 1500], bangles: [540, 1500], rope: [540, 1000] };

  // ======================================================================
  //  BACKGROUNDS
  // ======================================================================
  function stars(n, seed, maxY) { let s = `<g fill="#fff">`; for (let i = 0; i < n; i++) s += `<circle cx="${hash(i + seed) * W}" cy="${hash(i * 3.3 + seed) * maxY}" r="${1 + hash(i * 7.1) * 2}" opacity="${0.3 + hash(i * 1.9) * 0.6}"/>`; return s + `</g>`; }
  function mandana(y, col, n) { let s = `<g stroke="${col}" stroke-width="5" fill="none" opacity=".9">`; const step = W / n; for (let i = 0; i < n; i++) { const x = step * (i + 0.5); s += `<path d="M ${x} ${y - 38} L ${x + 38} ${y} L ${x} ${y + 38} L ${x - 38} ${y} Z"/><circle cx="${x}" cy="${y}" r="9" fill="${col}"/>`; } return s + `</g>`; }
  function hut(x, y, s, wall, roof, lit, t) {
    const win = lit ? `<rect x="40" y="-150" width="80" height="70" fill="#f7c65a"/><path d="M 80 -150 V -80 M 40 -115 H 120" stroke="#6b4a1e" stroke-width="5"/><circle cx="80" cy="-115" r="${130 + 10 * noise1(t * 3)}" fill="url(#glow)" opacity=".45"/>` : `<rect x="40" y="-150" width="80" height="70" fill="#141018"/>`;
    return `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-200" y="-220" width="400" height="220" fill="${wall}"/><path d="M -250 -210 L 0 -380 L 250 -210 Z" fill="${roof}"/><rect x="-90" y="-140" width="80" height="140" fill="${shade(wall, -0.45)}"/>${win}</g>`;
  }
  function door(x, y, w, h, col, open, kundi, chain) {
    let s = `<rect x="${x - 20}" y="${y - 20}" width="${w + 40}" height="${h + 20}" fill="${shade(col, -0.45)}"/>`;
    if (open) s += `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#07060a"/><path d="M ${x} ${y} L ${x - w * 0.3} ${y - 30} L ${x - w * 0.3} ${y + h + 30} L ${x} ${y + h} Z" fill="${col}"/>`;
    else {
      s += `<rect x="${x}" y="${y}" width="${w / 2 - 3}" height="${h}" fill="${col}"/><rect x="${x + w / 2 + 3}" y="${y}" width="${w / 2 - 3}" height="${h}" fill="${shade(col, -0.06)}"/>`;
      for (let i = 1; i < 4; i++) s += `<path d="M ${x} ${y + h * i / 4} H ${x + w}" stroke="${shade(col, -0.25)}" stroke-width="4"/>`;
      for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) s += `<circle cx="${x + (j ? w - 24 : 24)}" cy="${y + 40 + i * (h - 80) / 3}" r="7" fill="#9a8f80"/>`;
      if (kundi) s += `<rect x="${x + w / 2 - 60}" y="${y + h * 0.42}" width="120" height="16" rx="8" fill="#6d6a66"/><circle cx="${x + w / 2 + 50}" cy="${y + h * 0.42 + 8}" r="16" fill="none" stroke="#8a8682" stroke-width="7"/>`;
      if (chain) { for (let i = 0; i < 7; i++) s += `<ellipse cx="${x - 40 + i * (w + 80) / 6}" cy="${y + h * 0.5}" rx="40" ry="22" fill="none" stroke="#b9b6b0" stroke-width="12"/>`; }
    }
    return s;
  }

  function wallFX(P, floorY) {
    return `<rect width="${W}" height="${floorY}" fill="url(#wallg)" opacity=".55"/><rect y="${floorY}" width="${W}" height="${H - floorY}" fill="url(#floorg)"/>` +
      `<rect y="${floorY - 8}" width="${W}" height="10" fill="#000" opacity=".35"/>`;
  }
  const BG = {
    black: () => `<rect width="${W}" height="${H}" fill="#000"/>`,
    village_night: (t, P, o) => `<rect width="${W}" height="${H}" fill="url(#sky)"/>${stars(90, 3, 900)}` +
      (o.moon !== false ? PROPS.moon({ x: 800, y: 330 }) : "") +
      depthLayer(t, 1020, 0.7, "#0c1120", 9, 3, 0.10) + `<path d="M 0 1080 C 200 1000 420 1040 600 990 C 800 940 950 1010 1080 980 L 1080 1920 L 0 1920 Z" fill="#141a2c"/>` + depthLayer(t, 1110, 1.0, "#0a0e1b", 6, 11, 0.12) +
      hut(560, 1180, 1.25, o.wall || "#4a3f5e", "#1d1724", o.lit !== false, t) +
      `<rect x="0" y="1180" width="${W}" height="740" fill="#1b1f2a"/>` + grassRow(1180, "#0f1320", 40),
    path_night: (t, P, o) => `<rect width="${W}" height="${H}" fill="url(#sky)"/>${stars(70, 9, 700)}` +
      depthLayer(t, 770, 0.5, "#0b1020", 12, 5, 0.12) + `<rect x="0" y="760" width="${W}" height="1160" fill="#18202c"/>` + hut(540, 790, 0.45, "#463c58", "#1b1622", true, t) +
      `<path d="M 470 800 L 610 800 L 1000 1920 L 80 1920 Z" fill="#4d4138"/>` + grassRow(800, "#0e131c", 24) +
      (o.sparks !== false ? sparks(t, 160, 820, 1920, 7) : ""),
    courtyard: (t, P, o) => `<rect width="${W}" height="${H}" fill="${P.wall}"/><rect y="0" width="${W}" height="260" fill="${shade(P.wall, 0.18)}"/>` +
      `<rect y="260" width="${W}" height="24" fill="${shade(P.wall, -0.25)}"/>` + mandana(420, "#f6ead2", 6) +
      `<rect x="300" y="560" width="300" height="760" fill="${shade(P.wall, -0.55)}"/><rect x="280" y="540" width="340" height="30" fill="#5b3a22"/>` +
      `<g stroke="#4f7a3c" stroke-width="6">${Array.from({ length: 10 }, (_, i) => `<path d="M ${330 + i * 26} 572 v 60"/>`).join("")}</g>` +
      `<rect x="760" y="1030" width="150" height="230" fill="${shade(P.wall, 0.15)}"/><path d="M 835 1030 C 790 940 800 860 835 820 C 870 860 880 940 835 1030 Z" fill="#3d7a35"/>` +
      `<rect y="1320" width="${W}" height="600" fill="${P.floor}"/>` + wallFX(P, 1320),
    room: (t, P, o) => `<rect width="${W}" height="${H}" fill="${P.wall}"/>` + mandana(260, shade(P.wall, 0.25), 5) +
      `<rect x="40" y="980" width="260" height="20" fill="${shade(P.wall, -0.35)}"/>` +
      door(720, 560, 300, 820, o.doorColor || "#5c3a22", o.door === "open", true, false) +
      (o.window ? `<rect x="120" y="520" width="180" height="230" fill="#0d1430"/>${Array.from({ length: 6 }, (_, i) => `<rect x="${130 + i * 30}" y="520" width="9" height="230" fill="${shade(P.wall, -0.4)}"/>`).join("")}` : "") +
      `<rect y="1380" width="${W}" height="540" fill="${P.floor}"/>` + wallFX(P, 1380) + (o.lamp !== false ? PROPS.diya({ x: 170, y: 975, s: 0.8 }, t) : ""),
    kitchen: (t, P, o) => {
      let s = `<rect width="${W}" height="${H}" fill="${P.wall}"/>`;
      [430, 830].forEach((y, r) => { s += `<rect x="30" y="${y + 120}" width="1020" height="22" fill="#4e3220"/>`; for (let i = 0; i < 5; i++) { const x = 80 + i * 192; const fill = (o.emptyJars && r === 0 && i === 2) ? 0 : 1; s += `<rect x="${x}" y="${y - 40}" width="150" height="160" rx="22" fill="#d9e1e6" opacity=".22" stroke="#c9d2d8" stroke-width="5"/>${fill ? `<rect x="${x + 8}" y="${y + 40}" width="134" height="72" rx="14" fill="#e9e6df" opacity=".75"/>` : ""}<rect x="${x + 36}" y="${y - 66}" width="78" height="30" rx="6" fill="#5a3a20"/>`; } });
      return s + `<rect y="1400" width="${W}" height="520" fill="${P.floor}"/>` + PROPS.matka({ x: 190, y: 1420, s: 1 });
    },
    door: (t, P, o) => `<rect width="${W}" height="${H}" fill="${P.wallDark}"/>` + door(170, 300, 740, 1300, o.doorColor || "#4f3220", o.door === "open", o.kundi !== false, o.chain) +
      `<rect y="1600" width="${W}" height="320" fill="${P.floor}"/>` + wallFX(P, 1600),
    well: (t, P, o) => `<rect width="${W}" height="${H}" fill="url(#sky)"/>${stars(80, 5, 900)}` + PROPS.moon({ x: 260, y: 360, s: 0.9 }) +
      depthLayer(t, 880, 0.6, "#0a0f1a", 10, 31, 0.1) + `<path d="M 0 900 C 300 860 700 880 1080 860 L 1080 1920 L 0 1920 Z" fill="#1b2130"/>` + tree(860, 980, 0.9, "#0b0f18") +
      `<ellipse cx="540" cy="1260" rx="330" ry="90" fill="#5d5a63"/><rect x="210" y="1260" width="660" height="330" fill="#4a4751"/><ellipse cx="540" cy="1590" rx="330" ry="90" fill="#4a4751"/><ellipse cx="540" cy="1260" rx="270" ry="64" fill="#06070b"/>` +
      `<g fill="#3c3a42">${Array.from({ length: 12 }, (_, i) => `<rect x="${220 + (i % 6) * 110}" y="${1300 + Math.floor(i / 6) * 110}" width="96" height="10"/>`).join("")}</g>` +
      `<path d="M 260 1270 L 260 820 L 820 820 L 820 1270" stroke="#4a3626" stroke-width="26" fill="none"/><path d="M 540 820 L 540 1150" stroke="#b49a6a" stroke-width="6"/>`,
    tree: (t, P, o) => `<rect width="${W}" height="${H}" fill="url(#sky)"/>${stars(70, 11, 800)}` + PROPS.moon({ x: 830, y: 260, s: 0.8 }) +
      depthLayer(t, 1440, 0.9, "#0a0f19", 8, 21, 0.14) + `<rect y="1450" width="${W}" height="470" fill="#141a24"/>` + tree(540, 1470, 1.9, "#090c13") + grassRow(1460, "#070a10", 30),
    field: (t, P, o) => `<rect width="${W}" height="${H}" fill="url(#sky)"/>` + `<circle cx="760" cy="760" r="90" fill="#f2b26a" opacity=".85"/>` +
      `<path d="M 0 900 C 300 860 700 900 1080 870 L 1080 1920 L 0 1920 Z" fill="${shade(P.floor, -0.2)}"/>` +
      Array.from({ length: 9 }, (_, i) => `<path d="M ${-200 + i * 170} 1920 L ${470 + i * 18} 900" stroke="${shade(P.floor, 0.12)}" stroke-width="${10 + i}" opacity=".5"/>`).join("") + grassRow(900, "#1c140e", 34),
    street: (t, P, o) => `<rect width="${W}" height="${H}" fill="url(#sky)"/>${stars(60, 13, 600)}` +
      `<path d="M 0 300 L 330 700 L 330 1350 L 0 1700 Z" fill="${shade(P.wall, -0.1)}"/><path d="M 1080 300 L 750 700 L 750 1350 L 1080 1700 Z" fill="${shade(P.wall, -0.25)}"/>` +
      `<path d="M 330 1350 L 750 1350 L 1080 1920 L 0 1920 Z" fill="${P.floor}"/>` + `<rect x="120" y="900" width="100" height="300" fill="#0a080c"/><rect x="860" y="880" width="110" height="320" fill="#0a080c"/>` +
      PROPS.lantern({ x: 790, y: 860, s: 0.7 }, t),
    ghat: (t, P, o) => `<rect width="${W}" height="${H}" fill="url(#sky)"/>${stars(60, 17, 700)}` + PROPS.moon({ x: 760, y: 300 }) +
      `<rect y="860" width="${W}" height="520" fill="#121b2c"/>` + Array.from({ length: 8 }, (_, i) => `<path d="M ${80 + i * 120} ${940 + i * 50} h 140" stroke="#c9d6ff" stroke-width="4" opacity="${0.12 + 0.1 * noise1(t * 2 + i)}"/>`).join("") +
      Array.from({ length: 6 }, (_, i) => `<rect x="0" y="${1380 + i * 90}" width="${W}" height="90" fill="${shade("#4b4248", -i * 0.06)}"/><rect x="0" y="${1380 + i * 90}" width="${W}" height="8" fill="#6a6066"/>`).join(""),
  };
  function depthLayer(t, y, scale, col, n, seed, mist) {
    let s = `<g fill="${col}">`;
    for (let i = 0; i < n; i++) {
      const x = ((i + hash(i * 3.1 + seed) * 0.8) / n) * (W + 200) - 100 + Math.sin(t * 0.15 + i) * 2;
      const hh = (120 + hash(i * 7.7 + seed) * 220) * scale;
      if (hash(i * 2.9 + seed) > 0.45) s += `<circle cx="${x}" cy="${y - hh}" r="${hh * 0.45}"/><rect x="${x - 7 * scale}" y="${y - hh}" width="${14 * scale}" height="${hh}"/>`;
      else s += `<path d="M ${x - 90 * scale} ${y} L ${x - 90 * scale} ${y - hh * 0.55} L ${x} ${y - hh * 0.95} L ${x + 90 * scale} ${y - hh * 0.55} L ${x + 90 * scale} ${y} Z"/>`;
    }
    s += `</g>`;
    if (mist) s += `<g filter="url(#blur)"><rect x="-100" y="${y - 60}" width="${W + 200}" height="150" fill="#aab4d6" opacity="${mist}"/></g>`;
    return s;
  }
  function grassRow(y, col, n) { let s = `<g fill="${col}">`; for (let i = 0; i < n; i++) { const x = hash(i * 4.1 + y) * W, h = 30 + hash(i * 2.2) * 70; s += `<path d="M ${x - 14} ${y + 6} L ${x} ${y - h} L ${x + 14} ${y + 6} Z"/>`; } return s + `</g>`; }
  function tree(x, y, s, col) {
    let r = `<g transform="translate(${x} ${y}) scale(${s})" fill="${col}"><path d="M -60 0 C -40 -200 -50 -320 -20 -420 L 20 -420 C 50 -320 40 -200 60 0 Z"/>`;
    for (let i = 0; i < 9; i++) r += `<circle cx="${(hash(i * 3.7) - 0.5) * 520}" cy="${-440 - hash(i * 5.3) * 240}" r="${120 + hash(i) * 80}"/>`;
    for (let i = 0; i < 9; i++) r += `<path d="M ${(hash(i * 1.7) - 0.5) * 460} -400 L ${(hash(i * 1.7) - 0.5) * 460} ${-140 + hash(i * 9) * 120}" stroke="${col}" stroke-width="5"/>`;
    return r + `</g>`;
  }
  function sparks(t, n, y0, y1, seed) {
    let s = `<g>`;
    for (let i = 0; i < n; i++) {
      const p = hash(i * 1.37 + seed), y = lerp(y0, y1, Math.pow(hash(i * 2.71 + seed), 0.7));
      const spread = lerp(80, 520, (y - y0) / (y1 - y0));
      const x = 540 + (p - 0.5) * 2 * spread + (hash(i * 9.1) - 0.5) * 200;
      const tw = 0.4 + 0.6 * noise1(t * 3 + i);
      s += `<circle cx="${x}" cy="${y}" r="${2 + hash(i * 4.4) * 4}" fill="#f6cf5a" opacity="${(0.4 + 0.6 * tw).toFixed(2)}"/>`;
    }
    return s + `</g>`;
  }

  // ======================================================================
  //  FX
  // ======================================================================
  function fxRain(t) { let s = `<g stroke="#b8c6ef" stroke-width="3" opacity=".35">`; for (let i = 0; i < 140; i++) { const x = hash(i * 1.3) * (W + 300) - 150, sp = 1600 + hash(i * 2.1) * 900; const y = ((hash(i * 3.7) * 2200 + t * sp) % 2200) - 150; s += `<path d="M ${x} ${y} l -18 70"/>`; } return s + `</g>`; }
  function dust(t, seed0) {
    let s = `<g filter="url(#blurS)" fill="#ffe9c0">`; const sd = Math.floor(seed0 * 7);
    for (let i = 0; i < 34; i++) {
      const bx = hash(i * 7.1 + sd) * W, sp = 10 + hash(i * 3.3) * 26;
      const x = (bx + Math.sin(t * 0.6 + i) * 40 + t * sp * 0.4) % W;
      const y = ((hash(i * 5.9 + sd) * 1900) - t * sp + 3800) % 1900;
      const r = 2 + hash(i * 1.7) * 5, tw = 0.25 + 0.5 * noise1(t * 1.4 + i);
      s += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(1)}" opacity="${(tw * 0.55).toFixed(2)}"/>`;
    }
    return s + `</g>`;
  }
  function fxFog(t) { let s = `<g filter="url(#blur)" fill="#c9cfdf">`; for (let i = 0; i < 6; i++) { const x = ((hash(i) * W + t * (20 + i * 8)) % (W + 600)) - 300; s += `<ellipse cx="${x}" cy="${1300 + i * 90}" rx="420" ry="90" opacity=".07"/>`; } return s + `</g>`; }

  // ======================================================================
  //  FRAME
  // ======================================================================
  function defs(t) {
    return `<defs>
      <radialGradient id="glow"><stop offset="0" stop-color="#ffcf6a" stop-opacity=".9"/><stop offset=".35" stop-color="#ff9e3a" stop-opacity=".35"/><stop offset="1" stop-color="#ff8a2a" stop-opacity="0"/></radialGradient>
      <radialGradient id="moonG"><stop offset="0" stop-color="#f4f6ff"/><stop offset="1" stop-color="#bcc6e6"/></radialGradient>
      <radialGradient id="vig" cx="50%" cy="48%" r="75%"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".78"/></radialGradient>
      <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${CUR.P.sky1}"/><stop offset="1" stop-color="${CUR.P.sky2}"/></linearGradient>
      <linearGradient id="botshade" x1="0" y1="0" x2="0" y2="1"><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".7"/></linearGradient>
      <filter id="blur"><feGaussianBlur stdDeviation="30"/></filter>
      <linearGradient id="wallg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".55"/><stop offset=".45" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".35"/></linearGradient>
      <linearGradient id="floorg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".07"/><stop offset=".25" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".45"/></linearGradient>
      <filter id="blurS"><feGaussianBlur stdDeviation="14"/></filter>
      <filter id="bloom" x="-5%" y="-5%" width="110%" height="110%"><feColorMatrix type="matrix" values="2 0 0 0 -1.05  0 2 0 0 -1.05  0 0 2 0 -1.05  0 0 0 1 0"/><feGaussianBlur stdDeviation="26"/></filter>
      <filter id="charfx" x="-10%" y="-10%" width="120%" height="120%" color-interpolation-filters="sRGB">
        <feGaussianBlur in="SourceAlpha" stdDeviation="9" result="b"/>
        <feOffset in="b" dx="-26" dy="-18" result="bo"/>
        <feComposite in="SourceAlpha" in2="bo" operator="out" result="rimMask"/>
        <feFlood flood-color="#ffd9a0" flood-opacity=".55"/><feComposite in2="rimMask" operator="in" result="rim"/>
        <feOffset in="b" dx="30" dy="26" result="bs"/>
        <feComposite in="SourceAlpha" in2="bs" operator="out" result="shMask"/>
        <feFlood flood-color="#05020a" flood-opacity=".38"/><feComposite in2="shMask" operator="in" result="sh"/>
        <feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="sh"/><feMergeNode in="rim"/></feMerge>
      </filter>
      <radialGradient id="moonRay" cx="50%" cy="0%" r="90%"><stop offset="0" stop-color="#cfdcff" stop-opacity=".5"/><stop offset="1" stop-color="#cfdcff" stop-opacity="0"/></radialGradient>
      <linearGradient id="gradeTop" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1c3a66"/><stop offset=".55" stop-color="#7f6a8c"/><stop offset="1" stop-color="#b8602a"/></linearGradient>
      <filter id="grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="1" seed="${Math.floor(t * 12) % 97}"/><feColorMatrix values="0 0 0 0 .5  0 0 0 0 .5  0 0 0 0 .5  0 0 0 .55 0"/></filter>
    </defs>`;
  }
  const CUR = { P: TOD.night };

  function camTransform(cam, p, t, shotStart) {
    let z = 1, tx = 0, ty = 0, fx = 540, fy = 820;
    const e = ease(clamp(p, 0, 1));
    switch (cam || "push") {
      case "push": z = lerp(1.0, 1.07, e); break;
      case "pushfast": z = lerp(1.0, 1.18, e); break;
      case "pull": z = lerp(1.09, 1.0, e); break;
      case "panleft": z = 1.08; tx = lerp(40, -40, e); break;
      case "panright": z = 1.08; tx = lerp(-40, 40, e); break;
      case "rise": z = 1.06; ty = lerp(50, -50, e); break;
      case "static": z = 1.0; break;
      case "snap": z = p < 0.06 ? lerp(1.35, 1.12, p / 0.06) : lerp(1.12, 1.17, e); break;
      case "drift": z = 1.05; tx = Math.sin(t * 0.5) * 18; ty = Math.cos(t * 0.4) * 12; break;
    }
    return { z, tx, ty, fx, fy };
  }

  function activeIndex(t) {
    const L = TL.shots;
    let lo = 0;
    for (let i = 0; i < L.length; i++) if (t >= L[i].start) lo = i;
    return lo;
  }

  window.loadProject = function (story, timeline) {
    STORY = story; TL = timeline; CHARS = story.characters || {};
    const hdr = document.getElementById("header");
    hdr.innerHTML = story.header === false ? "" : `<div class="part">${esc(story.part || "भाग 1")}</div><div class="tag">${esc(story.tagline || "लोककथा से प्रेरित")}</div>`;
    return { shots: TL.shots.length };
  };

  window.renderAt = function (t) {
    UID = 0;
    const i = activeIndex(t);
    const shot = TL.shots[i];
    const line = STORY.lines[shot.line];
    const sh = line.shot || {};
    const isEnd = sh.card === "end";
    CUR.P = TOD[sh.tod || (BG_TOD[sh.bg] || "night")] || TOD.night;
    const dur = Math.max(0.1, shot.end - shot.start);
    const p = (t - shot.start) / dur;
    const lt = t - shot.start;
    const lineCtx = { speaker: line.speaker, start: shot.start };

    let g = "";
    const bgfn = BG[isEnd ? "black" : (sh.bg || "room")] || BG.room;
    g += bgfn(t, CUR.P, sh.bgOpts || {});
    const props = (sh.props || []).map(pp => typeof pp === "string" ? { type: pp } : pp);
    const back = props.filter(pp => pp.layer === "back"), front = props.filter(pp => pp.layer !== "back");
    const drawProp = (pp) => { const f = PROPS[pp.type]; if (!f) return ""; const d = PROP_DEFAULT_POS[pp.type] || [540, 1400]; return f(Object.assign({ x: d[0], y: d[1], t0: shot.start }, pp), t); };
    g += back.map(drawProp).join("");
    const chars = isEnd ? [] : (sh.chars || []).map(c => (sh.title && c.y == null && (c.frame || 'bust') === 'bust') ? Object.assign({}, c, { y: 1000 }) : c);
    g += chars.map((c, k) => placeChar(c, t, lineCtx, k, chars.length)).join("");
    g += front.map(drawProp).join("");
    const fx = sh.fx || [];
    if (fx.includes("sparks")) g += sparks(t, 120, 1100, 1920, 21);
    if (fx.includes("rain")) g += fxRain(t);
    if (fx.includes("fog")) g += fxFog(t);
    if (!isEnd && sh.bg !== "black") g += dust(t, shot.start);

    // camera
    const cam = camTransform(sh.cam, p, t);
    let sx = 0, sy = 0;
    const shakeAmt = (sh.sting ? Math.max(0, 1 - lt / 0.6) * 16 : 0) + (fx.includes("shake") ? 6 : 0);
    if (fx.includes("glitch") && noise1(t * 6) > 0.78) { sx += (hash(Math.floor(t * 24)) - 0.5) * 60; }
    if (shakeAmt > 0) { sx = (noise1(t * 40) - 0.5) * 2 * shakeAmt; sy = (noise1(t * 37 + 9) - 0.5) * 2 * shakeAmt; }
    const hx = (noise1(t * 1.3) - 0.5) * 9, hy = (noise1(t * 1.1 + 7) - 0.5) * 7, hr = (noise1(t * 0.8 + 3) - 0.5) * 0.35;
    const tr = `translate(${cam.fx + cam.tx + sx + hx} ${cam.fy + cam.ty + sy + hy}) rotate(${hr.toFixed(3)}) scale(${cam.z * 1.015}) translate(${-cam.fx} ${-cam.fy})`;

    // light / mood overlays
    let ov = "";
    const night = CUR.P.night + (sh.darken || 0);
    if (night > 0 && !isEnd) ov += `<rect width="${W}" height="${H}" fill="#070512" opacity="${(night * 0.45).toFixed(3)}"/>`;
    if (fx.includes("flicker")) ov += `<rect width="${W}" height="${H}" fill="#000" opacity="${(0.05 + 0.22 * Math.pow(noise1(t * 7), 2)).toFixed(3)}"/>`;
    if (fx.includes("dark")) ov += `<rect width="${W}" height="${H}" fill="#000" opacity=".35"/>`;
    if (fx.includes("pulse")) { const hb = Math.pow(Math.max(0, Math.sin(t * 7.2)), 8); ov += `<rect width="${W}" height="${H}" fill="#3a0000" opacity="${(0.08 + 0.18 * hb).toFixed(3)}"/>`; }
    if (fx.includes("redglow")) ov += `<rect width="${W}" height="${H}" fill="#7a0d0d" opacity=".22"/>`;
    if (fx.includes("lightning")) { const fl = noise1(t * 3) > 0.82 ? 0.55 : 0; ov += `<rect width="${W}" height="${H}" fill="#dfe7ff" opacity="${fl}"/>`; }
    const lamps = props.filter(pp => pp.type === "diya" || pp.type === "lantern");
    if (!isEnd && lamps.length) {
      const d = PROP_DEFAULT_POS[lamps[0].type] || [200, 1180], lx = lamps[0].x != null ? lamps[0].x : d[0], ly = (lamps[0].y != null ? lamps[0].y : d[1]) - 60;
      const fl = 0.8 + 0.35 * noise1(t * 9);
      ov += `<circle cx="${lx}" cy="${ly}" r="${900 * fl}" fill="url(#glow)" opacity=".38" style="mix-blend-mode:screen"/>`;
    }
    if (!isEnd && sh.bg !== "black") {
      ov += `<rect width="${W}" height="${H}" fill="url(#gradeTop)" opacity=".22" style="mix-blend-mode:soft-light"/>`;
    }
    ov += `<rect width="${W}" height="${H}" fill="url(#vig)"/><rect width="${W}" height="${H}" fill="url(#botshade)"/>`;
    ov += `<rect width="${W}" height="${H}" filter="url(#grain)" opacity=".10"/>`;

    document.getElementById("stage").innerHTML =
      `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${defs(t)}<g id="scn" transform="${tr}">${g}</g>${(isEnd || sh.bg === "black") ? "" : `<use xlink:href="#scn" href="#scn" filter="url(#bloom)" style="mix-blend-mode:screen" opacity=".5"/>`}${ov}</svg>`;

    // flash / fades
    let flash = "";
    if (sh.sting && lt < 0.3) flash = `background:#fff;opacity:${(0.6 * (1 - lt / 0.3)).toFixed(3)}`;
    else if (sh.fade && lt < 0.45) flash = `background:#000;opacity:${(1 - lt / 0.45).toFixed(3)}`;
    else if (t < 0.5) flash = `background:#000;opacity:${(1 - t / 0.5).toFixed(3)}`;
    const tail = TL.duration - t;
    if (tail < 0.6) flash = `background:#000;opacity:${(1 - tail / 0.6).toFixed(3)}`;
    document.getElementById("flash").setAttribute("style", flash);

    // header
    document.getElementById("header").style.display = (isEnd || sh.bg === "black" || sh.noHeader) ? "none" : "block";

    // title overlay
    const ti = document.getElementById("title");
    if (sh.title && !isEnd) {
      const a = clamp(lt / 0.6, 0, 1);
      const tl = STORY.title_lines || [STORY.title, ""];
      ti.style.opacity = a; ti.style.transform = `scale(${lerp(1.08, 1, ease(a))})`;
      ti.innerHTML = `<div class="t1 stroke">${esc(tl[0])}</div>${tl[1] ? `<div class="t2 stroke">${esc(tl[1])}</div>` : ""}${STORY.title_sub ? `<div class="sub stroke">${esc(STORY.title_sub)}</div>` : ""}`;
    } else ti.innerHTML = "";

    // end card
    const ec = document.getElementById("endcard");
    if (isEnd) {
      const a = clamp(lt / 0.7, 0, 1);
      ec.style.opacity = a;
      ec.innerHTML = `<div class="q stroke">${esc(line.text)}</div>${STORY.end_sub ? `<div class="s">${esc(STORY.end_sub)}</div>` : ""}`;
    } else ec.innerHTML = "";

    // caption (split long lines into two timed halves)
    const cap = document.getElementById("caption");
    if (!isEnd && line.text && !sh.noCaption) {
      const parts = shot.parts || [line.text];
      const ed = shot.pedges || parts.map((_, q) => (q + 1) / parts.length);
      let k = 0; const pp0 = clamp((t - shot.start) / Math.max(0.1, (shot.end - shot.start) * 0.92), 0, 0.999);
      while (k < parts.length - 1 && pp0 >= ed[k]) k++;
      const who = line.speaker && CHARS[line.speaker] ? CHARS[line.speaker].name : "";
      cap.innerHTML = `${who ? `<div class="who stroke">${esc(who)}</div>` : ""}<div class="line stroke">${esc(parts[k])}</div>`;
    } else cap.innerHTML = "";
    return i;
  };

  const BG_TOD = { village_night: "night", path_night: "night", courtyard: "day", room: "night", kitchen: "night", door: "night", well: "night", tree: "night", field: "dusk", street: "night", ghat: "night", black: "dark" };
  window.__lok = { TRAITS, BG: Object.keys(BG), PROPS: Object.keys(PROPS), EXPR: Object.keys(EXPR) };
})();
