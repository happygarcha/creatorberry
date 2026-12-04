#!/usr/bin/env node
// Frame-by-frame HTML renderer: loads a page that exposes window.renderFrame(t) (a pure function of time in seconds),
// screenshots every frame in headless Chrome and pipes them into ffmpeg.
// Usage: node render_frames.js --html scene.html --out out.mp4 --w 1080 --h 1920 --fps 30 --dur 12.5 [--audio voice.mp3] [--aac 256k]
//        node render_frames.js --html scene.html --stills 0.5,3,7.2 --outdir stills --w 1080 --h 1920   (stills only, for contact sheets)
// Optional page hooks: window.renderFrame(t) may return a Promise; window.__ready (Promise) is awaited before the first frame.
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const fs = require('fs'), path = require('path');
const a = {}; for (let i = 2; i < process.argv.length; i++) { const k = process.argv[i]; if (k.startsWith('--')) a[k.slice(2)] = process.argv[++i]; }
const W = +(a.w || 1080), H = +(a.h || 1920), FPS = +(a.fps || 30), DUR = +(a.dur || 5);
if (!a.html || (!a.out && !a.stills)) { console.error('need --html and (--out or --stills)'); process.exit(2); }
(async () => {
  const browser = await chromium.launch({ args: ['--no-sandbox', '--allow-file-access-from-files', '--disable-web-security'] });
  const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
  page.on('console', m => { if (m.type() === 'error') console.error('[page]', m.text()); });
  page.on('pageerror', e => console.error('[pageerror]', e.message));
  await page.goto('file://' + path.resolve(a.html)); 
  await page.evaluate(() => window.__ready || null);
  await page.evaluate(() => document.fonts && document.fonts.ready);
  const shot = async t => { await page.evaluate(t => window.renderFrame(t), t); return page.screenshot({ type: a.fmt === 'png' ? 'png' : 'jpeg', quality: 95 }); };
  if (a.stills) {
    fs.mkdirSync(a.outdir || 'stills', { recursive: true });
    for (const t of a.stills.split(',').map(Number)) {
      await page.evaluate(t => window.renderFrame(t), t);
      fs.writeFileSync(path.join(a.outdir || 'stills', `still_${t.toFixed(2).padStart(7, '0')}.png`), await page.screenshot({ type: 'png' }));
    }
    await browser.close(); return;
  }
  const n = Math.round(DUR * FPS);
  const args = ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-i', '-'];
  if (a.audio) args.push('-i', a.audio);
  args.push('-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', a.crf || '16', '-preset', 'medium', '-r', String(FPS));
  if (a.audio) args.push('-c:a', 'aac', '-b:a', a.aac || '256k', '-shortest');
  args.push('-movflags', '+faststart', a.out);
  const ff = spawn('ffmpeg', args, { stdio: ['pipe', 'inherit', 'inherit'] });
  for (let i = 0; i < n; i++) {
    const buf = await shot(i / FPS);
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    if (i % FPS === 0) process.stderr.write(`\rframe ${i}/${n}`);
  }
  ff.stdin.end(); await new Promise(r => ff.on('close', r)); await browser.close();
  console.error(`\ndone -> ${a.out}`);
})();
