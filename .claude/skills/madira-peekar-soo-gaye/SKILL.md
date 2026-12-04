---
name: madira-peekar-soo-gaye
description: Use to turn a famous movie dialogue MP3 into a comic scene (speaker one's line fills a bubble word by word, speaker two explodes in close-up with speed lines and colour flash) in 16:9 + 9:16.
---

# /madira-peekar-soo-gaye
Inputs: dialogue audio MP3 and the words of each line.

## Method
1. Transcribe, split by speaker, force-align every word so bubbles fill exactly as said.
2. Flat comic scene: setting (wooden hall with pillars and doorway) and each character as your own bold cartoon, thick outlines, halftone shading.
3. Speaker one: mid shot with a small gesture (raised hand); white speech bubble writes the line word by word.
4. Speaker two: tight close-up on a green halftone background with radiating speed lines; the bubble grows on every repeated word (CHEE, CHEE CHEE...) and the speed lines pulse.
5. On the last word flash the background to purple and add a small burst sticker.
6. Render 16:9 and 9:16.

## Rules
- First run: confirm `ffmpeg -version`, `node -v` and `python3 -c 'import torchaudio'` all work; if the Python bits are missing run `pip install torch torchaudio uroman` (add `librosa` for beats, `faster-whisper` for transcripts, `demucs` for stem separation). Playwright + Chromium are already available.
- Draw everything in code: an HTML canvas page whose `window.renderFrame(t)` is a pure function of time, rendered frame by frame in headless Chrome with `node scripts/render_frames.js --html scene.html --out out.mp4 --w W --h H --fps 30 --dur SECONDS --audio audio.mp3` and encoded with ffmpeg. No stock footage, no image generators, so the look is identical every run.
- Time every word with forced alignment: `python3 scripts/align_words.py audio.mp3 script.txt align.json` (torchaudio MMS_FA; one script line per row; use `--window START END` to re-align a squeezed line). Every pop, cut and caption is driven from align.json. Never guess timings.
- Before the full render, write stills with `node scripts/render_frames.js --html scene.html --stills t1,t2,... --outdir stills`, tile them with `bash scripts/make_stills.sh` or show the PNGs, and wait for the user's feedback. Fix everything in one pass. Ask before overwriting any existing file.
- Render the MP4 with the original audio, then make a 720p copy under 20 MB with `bash scripts/whatsapp_copy.sh out.mp4`.
