---
name: painted-beat-edit
description: Use to remake a viral footage edit with no footage: paint acrylic-mural images in code and cut between them on every half-beat with a slow zoom, from a song and a reference reel.
---

# /painted-beat-edit
Inputs: song MP3, reference reel.

## Method
1. Analyse the reference at 2 fps: every cut, hold time, beat landing.
2. Rebuild the same edit with images painted in code in acrylic mural style with visible brush strokes (e.g. Shiv aarti: a blue Lord Shiva face with crescent moon and tilak; a priest doing aarti with fire), drawn respectfully.
3. Cut between them on every half-beat (beats via `beats.py`), slow continuous zoom, moving fire and glow.
4. One big moment on the drop: open Shiva's eyes exactly on it.
5. No text. 9:16, 1080x1920, song as the audio.

## Rules
- First run: confirm `ffmpeg -version`, `node -v` and `python3 -c 'import torchaudio'` all work; if the Python bits are missing run `pip install torch torchaudio uroman` (add `librosa` for beats, `faster-whisper` for transcripts, `demucs` for stem separation). Playwright + Chromium are already available.
- Draw everything in code: an HTML canvas page whose `window.renderFrame(t)` is a pure function of time, rendered frame by frame in headless Chrome with `node scripts/render_frames.js --html scene.html --out out.mp4 --w W --h H --fps 30 --dur SECONDS --audio audio.mp3` and encoded with ffmpeg. No stock footage, no image generators, so the look is identical every run.
- Time every word with forced alignment: `python3 scripts/align_words.py audio.mp3 script.txt align.json` (torchaudio MMS_FA; one script line per row; use `--window START END` to re-align a squeezed line). Every pop, cut and caption is driven from align.json. Never guess timings.
- Before the full render, write stills with `node scripts/render_frames.js --html scene.html --stills t1,t2,... --outdir stills`, tile them with `bash scripts/make_stills.sh` or show the PNGs, and wait for the user's feedback. Fix everything in one pass. Ask before overwriting any existing file.
- Render the MP4 with the original audio, then make a 720p copy under 20 MB with `bash scripts/whatsapp_copy.sh out.mp4`.
