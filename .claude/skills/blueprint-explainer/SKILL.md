---
name: blueprint-explainer
description: Use to turn a 3-10 minute voiceover MP3 plus facts/numbers into a long blueprint-style YouTube explainer with live calculations (16:9 + 9:16 cut-downs).
---

# /blueprint-explainer
Inputs: voiceover MP3 (3-10 min), the facts/numbers covered.

## Method
1. Transcribe and force-align; split into sheets, one topic each (Loan amount, Interest, Tenure, CIBIL, Documents...), each with a sheet number in a title block.
2. Style: deep blue blueprint paper with fine grid, thin white lines, monospace labels, yellow for key numbers.
3. Each idea a technical diagram that builds stroke by stroke: policy file with labelled boxes, ruler for the loan range, gauge for CIBIL, flow of steps.
4. Spoken numbers calculate live: EMI table filling in, total counting up, bar growing (compute from the user's facts; never invent figures).
5. Captions 3-5 words at the bottom, key word yellow; small sheet label in the corner throughout.
6. Render 16:9 for YouTube plus 9:16 cut-downs of the best minute.

## Rules
- First run: confirm `ffmpeg -version`, `node -v` and `python3 -c 'import torchaudio'` all work; if the Python bits are missing run `pip install torch torchaudio uroman` (add `librosa` for beats, `faster-whisper` for transcripts, `demucs` for stem separation). Playwright + Chromium are already available.
- Draw everything in code: an HTML canvas page whose `window.renderFrame(t)` is a pure function of time, rendered frame by frame in headless Chrome with `node scripts/render_frames.js --html scene.html --out out.mp4 --w W --h H --fps 30 --dur SECONDS --audio audio.mp3` and encoded with ffmpeg. No stock footage, no image generators, so the look is identical every run.
- Time every word with forced alignment: `python3 scripts/align_words.py audio.mp3 script.txt align.json` (torchaudio MMS_FA; one script line per row; use `--window START END` to re-align a squeezed line). Every pop, cut and caption is driven from align.json. Never guess timings.
- Before the full render, write stills with `node scripts/render_frames.js --html scene.html --stills t1,t2,... --outdir stills`, tile them with `bash scripts/make_stills.sh` or show the PNGs, and wait for the user's feedback. Fix everything in one pass. Ask before overwriting any existing file.
- Render the MP4 with the original audio, then make a 720p copy under 20 MB with `bash scripts/whatsapp_copy.sh out.mp4`.
