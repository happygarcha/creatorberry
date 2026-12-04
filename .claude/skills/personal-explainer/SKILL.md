---
name: personal-explainer
description: Use to make an explainer in the user's own voice from a voiceover MP3, topic and source links: credited real footage, step-by-step diagrams, popping numbers, RAAZ chips (9:16 + 16:9).
---

# /personal-explainer
Inputs: voiceover MP3, topic, source links.

## Method
1. Fact-check the topic from the links; split the voiceover into 3-4 "raaz", each with a chip like RAAZ #1 · ULTA CHIPAKNA.
2. Real footage of the subject where it exists, ALWAYS with a small "Footage: source" credit, darkened so graphics read (the footage is the only non-generated asset; ask the user for/confirm the clips).
3. A clean diagram per idea that builds piece by piece as spoken: airflow arrows, a tank with a pressure number, labelled parts.
4. Pop big numbers on the word (7,145 PSI, x300!) and "NA ✗" chips for what it is not (NA VFX ✗, NA RASSI ✗).
5. Captions 2-3 words with the active word highlighted; a hook question at the start.
6. Render 9:16 and 16:9.

## Rules
- First run: confirm `ffmpeg -version`, `node -v` and `python3 -c 'import torchaudio'` all work; if the Python bits are missing run `pip install torch torchaudio uroman` (add `librosa` for beats, `faster-whisper` for transcripts, `demucs` for stem separation). Playwright + Chromium are already available.
- Draw everything in code: an HTML canvas page whose `window.renderFrame(t)` is a pure function of time, rendered frame by frame in headless Chrome with `node scripts/render_frames.js --html scene.html --out out.mp4 --w W --h H --fps 30 --dur SECONDS --audio audio.mp3` and encoded with ffmpeg. No stock footage, no image generators, so the look is identical every run.
- Time every word with forced alignment: `python3 scripts/align_words.py audio.mp3 script.txt align.json` (torchaudio MMS_FA; one script line per row; use `--window START END` to re-align a squeezed line). Every pop, cut and caption is driven from align.json. Never guess timings.
- Before the full render, write stills with `node scripts/render_frames.js --html scene.html --stills t1,t2,... --outdir stills`, tile them with `bash scripts/make_stills.sh` or show the PNGs, and wait for the user's feedback. Fix everything in one pass. Ask before overwriting any existing file.
- Render the MP4 with the original audio, then make a 720p copy under 20 MB with `bash scripts/whatsapp_copy.sh out.mp4`.
