---
name: baba-pusho
description: Use to turn a Puneet Superstar audio clip MP3 into a Baba Pusho cartoon class: Pusho preaching under a big Om, fixed student cast reacting, explainer scenes for named places, captions and stickers (16:9 + 9:16).
---

# /baba-pusho
Input: Puneet Superstar audio clip (MP3).

## Method
1. Transcribe Hindi in Devanagari (whisper large-v3), let the user fix wrong words, force-align the corrected text.
2. Same cast in every clip: Baba Pusho (long white beard, dark cap, saffron shawl) at a desk, students: footballer in #7 jersey, man in kurta, old bearded baba, Greek marble bust.
3. Warm beige hall with a big golden Om, hourglass and plants. Pusho's mouth follows the voice; students react (shock, laugh, take notes).
4. When a line names a place or thing cut to a quick explainer scene for it (a temple, a mosque and a gurudwara lighting up in turn), drawn respectfully.
5. Small "पुशो वाणी" badge top-left, stickers on key words (COPY, RED FLAG), Hindi captions with the spoken word yellow on a dark band.
6. Render 16:9 and 9:16.

## Rules
- First run: confirm `ffmpeg -version`, `node -v` and `python3 -c 'import torchaudio'` all work; if the Python bits are missing run `pip install torch torchaudio uroman` (add `librosa` for beats, `faster-whisper` for transcripts, `demucs` for stem separation). Playwright + Chromium are already available.
- Draw everything in code: an HTML canvas page whose `window.renderFrame(t)` is a pure function of time, rendered frame by frame in headless Chrome with `node scripts/render_frames.js --html scene.html --out out.mp4 --w W --h H --fps 30 --dur SECONDS --audio audio.mp3` and encoded with ffmpeg. No stock footage, no image generators, so the look is identical every run.
- Time every word with forced alignment: `python3 scripts/align_words.py audio.mp3 script.txt align.json` (torchaudio MMS_FA; one script line per row; use `--window START END` to re-align a squeezed line). Every pop, cut and caption is driven from align.json. Never guess timings.
- Before the full render, write stills with `node scripts/render_frames.js --html scene.html --stills t1,t2,... --outdir stills`, tile them with `bash scripts/make_stills.sh` or show the PNGs, and wait for the user's feedback. Fix everything in one pass. Ask before overwriting any existing file.
- Render the MP4 with the original audio, then make a 720p copy under 20 MB with `bash scripts/whatsapp_copy.sh out.mp4`.
