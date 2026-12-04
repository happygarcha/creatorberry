---
name: aarti-video
description: Use to make a devotional aarti video from an aarti MP3 and Devanagari lines: glowing diyas, flickering flames, bell/damru pulses, gold Devanagari lines (16:9 + 9:16).
---

# /aarti-video
Inputs: aarti MP3 + lines in Devanagari.

## Method
1. Force-align the lines (romanise for the aligner); find bell and damru hits (`beats.py` onsets on the percussive band).
2. Temple scene with warm light: rows of diyas, big aarti thali, flames flickering with the music, smoke, floating embers.
3. Deity in a respectful illustrated style with soft halo glow, never a photo.
4. Each line in bold Devanagari with a gold glow, key word bigger, appearing at its sung time.
5. Pulse flames and a gentle camera push on every bell hit; flower-petal shower at the end.
6. Render 16:9 and 9:16.

## Rules
- First run: confirm `ffmpeg -version`, `node -v` and `python3 -c 'import torchaudio'` all work; if the Python bits are missing run `pip install torch torchaudio uroman` (add `librosa` for beats, `faster-whisper` for transcripts, `demucs` for stem separation). Playwright + Chromium are already available.
- Draw everything in code: an HTML canvas page whose `window.renderFrame(t)` is a pure function of time, rendered frame by frame in headless Chrome with `node scripts/render_frames.js --html scene.html --out out.mp4 --w W --h H --fps 30 --dur SECONDS --audio audio.mp3` and encoded with ffmpeg. No stock footage, no image generators, so the look is identical every run.
- Time every word with forced alignment: `python3 scripts/align_words.py audio.mp3 script.txt align.json` (torchaudio MMS_FA; one script line per row; use `--window START END` to re-align a squeezed line). Every pop, cut and caption is driven from align.json. Never guess timings.
- Before the full render, write stills with `node scripts/render_frames.js --html scene.html --stills t1,t2,... --outdir stills`, tile them with `bash scripts/make_stills.sh` or show the PNGs, and wait for the user's feedback. Fix everything in one pass. Ask before overwriting any existing file.
- Render the MP4 with the original audio, then make a 720p copy under 20 MB with `bash scripts/whatsapp_copy.sh out.mp4`.
