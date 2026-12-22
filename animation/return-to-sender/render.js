// Usage: node render.js timeline.json voice_dir h|v frames_dir [frame,frame,...]
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
(async () => {
  const [tlf, vd, fmt, out, pick] = process.argv.slice(2), tl = JSON.parse(fs.readFileSync(tlf)), FPS = 24, env = {};
  for (const [n, l] of Object.entries(tl.lines)) {                       // mouth openness per frame
    const b = execFileSync('ffmpeg', ['-v', 'error', '-i', path.join(vd, path.basename(l.file)), '-f', 'f32le', '-ac', '1', '-ar', '24000', '-'], { maxBuffer: 1 << 28 });
    const a = new Float32Array(b.buffer, b.byteOffset, b.length / 4), r = [];
    for (let i = 0; i < a.length; i += 1000) { let s = 0, m = 0; for (let j = i; j < Math.min(a.length, i + 1000); j++) { s += a[j] * a[j]; m++; } r.push(Math.sqrt(s / m)); }
    const top = [...r].sort((x, y) => x - y)[Math.floor(r.length * .92)] || 1;
    env[n] = r.map(v => v < top * .12 ? 0 : Math.min(1, v / top));
  }
  const br = await chromium.launch(), p = await br.newPage();
  p.on('pageerror', e => { console.error(e.message); process.exit(1); });
  await p.goto('file://' + path.resolve(process.env.PAGE || path.join(__dirname, 'index.html')));
  await p.evaluate(([t, e, v]) => setup(t, e, v), [tl, env, fmt === 'v']);
  fs.mkdirSync(out, { recursive: true });
  const frames = pick ? pick.split(',').map(Number) : [...Array(Math.round(tl.dur * FPS)).keys()];
  for (const n of frames) fs.writeFileSync(path.join(out, String(n).padStart(5, '0') + '.jpg'), Buffer.from(await p.evaluate(n => render(n), n), 'base64'));
  await br.close(); console.log('rendered', frames.length);
})();
