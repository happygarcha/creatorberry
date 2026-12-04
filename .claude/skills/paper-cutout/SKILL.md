---
name: paper-cutout
description: Use to make a paper-cutout music video in 15 fps stop-motion from a song MP3 and lyrics: cut-paper characters, floating islands, lyric tags popping on words (16:9 + 9:16).
---

# /paper-cutout
Inputs: song MP3 + lyrics.

## Method
1. Separate vocals, force-align every word.
2. Build characters and sets from cut paper: flat colours, slightly rough edges (noise-perturbed outlines), drop shadow under each piece, fibre texture.
3. Animate in 15 fps stop-motion steps (quantise t to 1/15 s inside renderFrame); characters walk, wave, float between scenes like sky islands.
4. Each lyric word on its own little paper tag popping in at its sung time and bouncing on the beat.
5. Grain + soft vignette; streaming badges (generic Spotify/Apple Music-style badges) in a corner early on.
6. Render 16:9 and 9:16 (encode at 30 fps, duplicating frames).

## Rules
- First run: confirm `ffmpeg -version`, `node -v` and `python3 -c 'import torchaudio'` all work; if the Python bits are missing run `pip install torch torchaudio uroman` (add `librosa` for beats, `faster-whisper` for transcripts, `demucs` for stem separation). Playwright + Chromium are already available.
- Draw everything in code: an HTML canvas page whose `window.renderFrame(t)` is a pure function of time, rendered frame by frame in headless Chrome with `node scripts/render_frames.js --html scene.html --out out.mp4 --w W --h H --fps 30 --dur SECONDS --audio audio.mp3` and encoded with ffmpeg. No stock footage, no image generators, so the look is identical every run.
- Time every word with forced alignment: `python3 scripts/align_words.py audio.mp3 script.txt align.json` (torchaudio MMS_FA; one script line per row; use `--window START END` to re-align a squeezed line). Every pop, cut and caption is driven from align.json. Never guess timings.
- Before the full render, write stills with `node scripts/render_frames.js --html scene.html --stills t1,t2,... --outdir stills`, tile them with `bash scripts/make_stills.sh` or show the PNGs, and wait for the user's feedback. Fix everything in one pass. Ask before overwriting any existing file.
- Render the MP4 with the original audio, then make a 720p copy under 20 MB with `bash scripts/whatsapp_copy.sh out.mp4`.
