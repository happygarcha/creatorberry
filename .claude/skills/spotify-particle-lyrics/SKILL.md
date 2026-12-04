---
name: spotify-particle-lyrics
description: Use to make a 16:9 lyric video in four looks (tilted Spotify card, particle portrait morph, gold motion graphics, rain-on-glass player) from a song, lyrics, 1-2 photos, cover art, Spotify logo and a reference reel (Kalyani style).
---

# /spotify-particle-lyrics
Inputs: song MP3, lyrics, 1-2 artist photos, Spotify logo PNG, reference reel.

## Method
1. Demucs vocals; force-align every word on the vocal track; beats/kicks via `beats.py`. Say which lines are rap vs sung; propose sections: Spotify card -> particles -> Spotify again -> motion graphics -> rain ending.
2. Analyse the reference reel at 2 fps; write down fonts, colours, word timing, transitions, camera moves; the motion-graphic part copies that style.
3. **Spotify card**: deep maroon card with cover art, title, artists and the user's Spotify logo (white behind its transparent bars), lyrics in big Inter bold, tilted in 3D with slow camera drift, lines far from the sung one blurred. Each word fades dark -> white (ease-in-out) as sung with soft glow, spark burst across the word, small cross glints and a light point riding the word.
4. **Particle portrait**: remove photo backgrounds (rembg), turn each into 20-25k stipple dots (local contrast + edges so faces read), white on near-black. Dots breathe with the beat, drift with red/white embers. On a chosen word morph every dot from photo 1 to photo 2 with a fast staggered swirl and flash ring. At the end blow dots apart. No artist names on screen.
5. **Right-side lyrics** during particles: rows alternating Inter 900 white caps and Instrument Serif italic red, each word popping with small overshoot at its sung time, letters bouncing on beats, each block blurring out before the next.
6. **Motion graphics** (reference style): gold serif words stacked and changing fast with blur in/out, moon on a starfield, curved lyric wall turning like a cylinder. Each lyric shown once, never a duplicate big word.
7. **Rain ending**: blurred B&W music player (cover card, progress bar, lyric rows lighting as sung) behind glass with hundreds of small refracting drops, a few running drops with trails, grain, vignette.
8. White flash/blur cuts between sections, short audio fade in/out, 1920x1080 at 30 fps with the song.

## Rules
- First run: confirm `ffmpeg -version`, `node -v` and `python3 -c 'import torchaudio'` all work; if the Python bits are missing run `pip install torch torchaudio uroman` (add `librosa` for beats, `faster-whisper` for transcripts, `demucs` for stem separation). Playwright + Chromium are already available.
- Draw everything in code: an HTML canvas page whose `window.renderFrame(t)` is a pure function of time, rendered frame by frame in headless Chrome with `node scripts/render_frames.js --html scene.html --out out.mp4 --w W --h H --fps 30 --dur SECONDS --audio audio.mp3` and encoded with ffmpeg. No stock footage, no image generators, so the look is identical every run.
- Time every word with forced alignment: `python3 scripts/align_words.py audio.mp3 script.txt align.json` (torchaudio MMS_FA; one script line per row; use `--window START END` to re-align a squeezed line). Every pop, cut and caption is driven from align.json. Never guess timings.
- Before the full render, write stills with `node scripts/render_frames.js --html scene.html --stills t1,t2,... --outdir stills`, tile them with `bash scripts/make_stills.sh` or show the PNGs, and wait for the user's feedback. Fix everything in one pass. Ask before overwriting any existing file.
- Render the MP4 with the original audio, then make a 720p copy under 20 MB with `bash scripts/whatsapp_copy.sh out.mp4`.
