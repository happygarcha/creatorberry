---
name: rap-video
description: Use to make a full-energy cartoon rap video from a rap MP3, lyrics and 1-2 photos of the rapper: BOOM bursts, speed lines, lyrics slamming per beat (16:9 + 9:16).
---

# /rap-video
Inputs: rap MP3, lyrics, 1-2 photos of the rapper's look.

## Method
1. Separate vocals, force-align every word, beats and kicks with `beats.py`.
2. Rapper as your own bold cartoon caricature (outfit, shades, chain, haircut from the photos) with 4-5 poses: arms spread, pointing, leaning in, jumping.
3. Change pose and background on the beat: colour-block walls, radial speed lines, city at night.
4. Lyrics slam in word by word in heavy condensed caps, hook words red, BOOM/POW burst on the biggest words.
5. Camera punch and shake on every kick, white flash on the drop.
6. Render 16:9 and 9:16.

## Rules
- First run: confirm `ffmpeg -version`, `node -v` and `python3 -c 'import torchaudio'` all work; if the Python bits are missing run `pip install torch torchaudio uroman` (add `librosa` for beats, `faster-whisper` for transcripts, `demucs` for stem separation). Playwright + Chromium are already available.
- Draw everything in code: an HTML canvas page whose `window.renderFrame(t)` is a pure function of time, rendered frame by frame in headless Chrome with `node scripts/render_frames.js --html scene.html --out out.mp4 --w W --h H --fps 30 --dur SECONDS --audio audio.mp3` and encoded with ffmpeg. No stock footage, no image generators, so the look is identical every run.
- Time every word with forced alignment: `python3 scripts/align_words.py audio.mp3 script.txt align.json` (torchaudio MMS_FA; one script line per row; use `--window START END` to re-align a squeezed line). Every pop, cut and caption is driven from align.json. Never guess timings.
- Before the full render, write stills with `node scripts/render_frames.js --html scene.html --stills t1,t2,... --outdir stills`, tile them with `bash scripts/make_stills.sh` or show the PNGs, and wait for the user's feedback. Fix everything in one pass. Ask before overwriting any existing file.
- Render the MP4 with the original audio, then make a 720p copy under 20 MB with `bash scripts/whatsapp_copy.sh out.mp4`.
