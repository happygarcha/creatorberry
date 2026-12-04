---
name: pusho-reel
description: Use to turn a Puneet Superstar audio clip MP3 into a 'Baba Pusho' cartoon reel with a fixed cast, scene per line, Hindi captions and stickers (16:9 + 9:16).
---

# /pusho-reel
Input: Puneet Superstar audio clip (MP3).

## Method
1. Transcribe Hindi in Devanagari (whisper large-v3), STOP so the user can fix wrong words, then force-align the corrected text.
2. Fixed cast, identical every episode: Baba Pusho (long white beard, dark cap, saffron shawl) and students: footballer in #7 jersey, young man in kurta, old bearded baba, Greek marble bust.
3. One scene per line: classroom with chalkboard titled "पुशो ज्ञान केंद्र", temples, sunset lake, bridge, living room. Pusho's mouth follows the voice; students react (laugh, shock, nod).
4. Small "पुशो वाणी" badge top-left; pop stickers on key words (RED FLAG, अभागा, 100% STEEL).
5. Captions: Hindi, 3-5 words, spoken word yellow, on a dark band at the bottom.
6. Render 16:9 and 9:16.

## Rules
- First run: confirm `ffmpeg -version`, `node -v` and `python3 -c 'import torchaudio'` all work; if the Python bits are missing run `pip install torch torchaudio uroman` (add `librosa` for beats, `faster-whisper` for transcripts, `demucs` for stem separation). Playwright + Chromium are already available.
- Draw everything in code: an HTML canvas page whose `window.renderFrame(t)` is a pure function of time, rendered frame by frame in headless Chrome with `node scripts/render_frames.js --html scene.html --out out.mp4 --w W --h H --fps 30 --dur SECONDS --audio audio.mp3` and encoded with ffmpeg. No stock footage, no image generators, so the look is identical every run.
- Time every word with forced alignment: `python3 scripts/align_words.py audio.mp3 script.txt align.json` (torchaudio MMS_FA; one script line per row; use `--window START END` to re-align a squeezed line). Every pop, cut and caption is driven from align.json. Never guess timings.
- Before the full render, write stills with `node scripts/render_frames.js --html scene.html --stills t1,t2,... --outdir stills`, tile them with `bash scripts/make_stills.sh` or show the PNGs, and wait for the user's feedback. Fix everything in one pass. Ask before overwriting any existing file.
- Render the MP4 with the original audio, then make a 720p copy under 20 MB with `bash scripts/whatsapp_copy.sh out.mp4`.
