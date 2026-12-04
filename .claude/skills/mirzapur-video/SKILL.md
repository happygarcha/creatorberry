---
name: mirzapur-video
description: Use to turn a web-series dialogue MP3 plus a POV line into a comic meme: bold comic portrait of the don, changing halftone backgrounds, POV caption pill (16:9 + 9:16).
---

# /mirzapur-video
Inputs: dialogue MP3, POV caption text.

## Method
1. Force-align; mark beats: the pause, the stare, the punchline.
2. Draw the don as your own bold comic caricature (original): thick outlines, flat colours, halftone shading, props like shades, tilak, chai glass.
3. Swap background every beat (green bokeh, cream halftone, purple night); radiating speed lines and a HAAN! burst on the punchline.
4. POV caption in a blue pill at the bottom the whole time.
5. Small moves only: slow push-in, eyebrow raise, shades sliding down, steam rising from the chai.
6. Render 16:9 and 9:16.

## Rules
- First run: confirm `ffmpeg -version`, `node -v` and `python3 -c 'import torchaudio'` all work; if the Python bits are missing run `pip install torch torchaudio uroman` (add `librosa` for beats, `faster-whisper` for transcripts, `demucs` for stem separation). Playwright + Chromium are already available.
- Draw everything in code: an HTML canvas page whose `window.renderFrame(t)` is a pure function of time, rendered frame by frame in headless Chrome with `node scripts/render_frames.js --html scene.html --out out.mp4 --w W --h H --fps 30 --dur SECONDS --audio audio.mp3` and encoded with ffmpeg. No stock footage, no image generators, so the look is identical every run.
- Time every word with forced alignment: `python3 scripts/align_words.py audio.mp3 script.txt align.json` (torchaudio MMS_FA; one script line per row; use `--window START END` to re-align a squeezed line). Every pop, cut and caption is driven from align.json. Never guess timings.
- Before the full render, write stills with `node scripts/render_frames.js --html scene.html --stills t1,t2,... --outdir stills`, tile them with `bash scripts/make_stills.sh` or show the PNGs, and wait for the user's feedback. Fix everything in one pass. Ask before overwriting any existing file.
- Render the MP4 with the original audio, then make a 720p copy under 20 MB with `bash scripts/whatsapp_copy.sh out.mp4`.
