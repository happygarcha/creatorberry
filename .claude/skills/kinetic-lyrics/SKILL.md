---
name: kinetic-lyrics
description: Use to make big kinetic-typography lyrics for an English song: words punch in on the beat in chunky letters on black with paint splats and confetti (16:9 + 9:16).
---

# /kinetic-lyrics
Inputs: song MP3 + lyrics.

## Method
1. Separate vocals, force-align every word, beats with `scripts/beats.py`.
2. Black background; each line builds word by word in heavy rounded display caps; the line's key word is 2-3x bigger (BELIEVE, BEAUTIFUL, DREAM).
3. Each word lands exactly on its sung time with pop + squash + small shake on strong beats.
4. Accents that fit the words: falling petals, rain drips on "smoke and mirrors", pink paint splat behind "miracle", sparkles on the chorus.
5. Open with artist names as a title card; clear each line with a quick wipe.
6. Render 16:9 and 9:16.

## Rules
- First run: confirm `ffmpeg -version`, `node -v` and `python3 -c 'import torchaudio'` all work; if the Python bits are missing run `pip install torch torchaudio uroman` (add `librosa` for beats, `faster-whisper` for transcripts, `demucs` for stem separation). Playwright + Chromium are already available.
- Draw everything in code: an HTML canvas page whose `window.renderFrame(t)` is a pure function of time, rendered frame by frame in headless Chrome with `node scripts/render_frames.js --html scene.html --out out.mp4 --w W --h H --fps 30 --dur SECONDS --audio audio.mp3` and encoded with ffmpeg. No stock footage, no image generators, so the look is identical every run.
- Time every word with forced alignment: `python3 scripts/align_words.py audio.mp3 script.txt align.json` (torchaudio MMS_FA; one script line per row; use `--window START END` to re-align a squeezed line). Every pop, cut and caption is driven from align.json. Never guess timings.
- Before the full render, write stills with `node scripts/render_frames.js --html scene.html --stills t1,t2,... --outdir stills`, tile them with `bash scripts/make_stills.sh` or show the PNGs, and wait for the user's feedback. Fix everything in one pass. Ask before overwriting any existing file.
- Render the MP4 with the original audio, then make a 720p copy under 20 MB with `bash scripts/whatsapp_copy.sh out.mp4`.
