---
name: neon-lyrics
description: Use to make a synthwave rap lyric video: neon grid, retro sun, cartoon rapper in a varsity jacket, glowing Hindi/English lyrics (16:9 + 9:16).
---

# /neon-lyrics
Inputs: song MP3, lyrics, photos of the rapper's look.

## Method
1. Separate vocals, force-align lyrics, find beats.
2. Synthwave world: purple-to-pink sky, striped retro sun, scrolling neon grid floor, city skyline.
3. Rapper as your own cartoon caricature in the signature outfit, pose changes every few lines.
4. Each line in glowing neon (Hindi and English as sung), key word yellow, flickering on like a neon sign.
5. Pulse sun and grid on the beat; chromatic glitch on the hook.
6. Render 16:9 and 9:16.

## Rules
- First run: confirm `ffmpeg -version`, `node -v` and `python3 -c 'import torchaudio'` all work; if the Python bits are missing run `pip install torch torchaudio uroman` (add `librosa` for beats, `faster-whisper` for transcripts, `demucs` for stem separation). Playwright + Chromium are already available.
- Draw everything in code: an HTML canvas page whose `window.renderFrame(t)` is a pure function of time, rendered frame by frame in headless Chrome with `node scripts/render_frames.js --html scene.html --out out.mp4 --w W --h H --fps 30 --dur SECONDS --audio audio.mp3` and encoded with ffmpeg. No stock footage, no image generators, so the look is identical every run.
- Time every word with forced alignment: `python3 scripts/align_words.py audio.mp3 script.txt align.json` (torchaudio MMS_FA; one script line per row; use `--window START END` to re-align a squeezed line). Every pop, cut and caption is driven from align.json. Never guess timings.
- Before the full render, write stills with `node scripts/render_frames.js --html scene.html --stills t1,t2,... --outdir stills`, tile them with `bash scripts/make_stills.sh` or show the PNGs, and wait for the user's feedback. Fix everything in one pass. Ask before overwriting any existing file.
- Render the MP4 with the original audio, then make a 720p copy under 20 MB with `bash scripts/whatsapp_copy.sh out.mp4`.
