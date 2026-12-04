---
name: podcast-explainer
description: Use to turn a 45-90 s podcast clip MP3 into an animated explainer with stick-figure metaphors, kinetic captions and the host as a lip-synced cartoon in a LIVE window (16:9 + 9:16).
---

# /podcast-explainer
Raj Shamani "Two Winners"-style explainer.

## Method
1. Transcribe, force-align, split into 6-10 ideas, each with a chapter chip (01 NO BACKUP, 02 NO PLAN B...).
2. One visual metaphor per idea on warm off-white: tightrope with no net, crossed-out word, line chart that turns around, two figures side by side.
3. Host as a flat cartoon (same face, beard, outfit every time), lip-synced to voice loudness, in a small LIVE window top corner. Open and close on a big shot of him at his desk.
4. Captions 3-4 words, bold condensed caps, spoken word yellow, key words in a red pill.
5. End on a big quote card with the main line and the podcast's credit.
6. Render 16:9, plus 9:16 with visuals in the top half and host below.

## Rules
- First run: confirm `ffmpeg -version`, `node -v` and `python3 -c 'import torchaudio'` all work; if the Python bits are missing run `pip install torch torchaudio uroman` (add `librosa` for beats, `faster-whisper` for transcripts, `demucs` for stem separation). Playwright + Chromium are already available.
- Draw everything in code: an HTML canvas page whose `window.renderFrame(t)` is a pure function of time, rendered frame by frame in headless Chrome with `node scripts/render_frames.js --html scene.html --out out.mp4 --w W --h H --fps 30 --dur SECONDS --audio audio.mp3` and encoded with ffmpeg. No stock footage, no image generators, so the look is identical every run.
- Time every word with forced alignment: `python3 scripts/align_words.py audio.mp3 script.txt align.json` (torchaudio MMS_FA; one script line per row; use `--window START END` to re-align a squeezed line). Every pop, cut and caption is driven from align.json. Never guess timings.
- Before the full render, write stills with `node scripts/render_frames.js --html scene.html --stills t1,t2,... --outdir stills`, tile them with `bash scripts/make_stills.sh` or show the PNGs, and wait for the user's feedback. Fix everything in one pass. Ask before overwriting any existing file.
- Render the MP4 with the original audio, then make a 720p copy under 20 MB with `bash scripts/whatsapp_copy.sh out.mp4`.
