---
name: latent-reel
description: Use to turn a roast-show clip MP3 (guest + host) into a split-stage cartoon with lip-sync, reactions, HAHAHA stamps and captions (16:9 + 9:16).
---

# /latent-reel
Input: show clip MP3 with guest and host talking.

## Method
1. Transcribe with speaker labels, force-align every word, mark who talks each line.
2. Split stage: guest at a standing mic on dark curtain (left); host behind a desk with a big "H" wall (right); small show-logo bug in the corner (your own original logo).
3. Each person a flat cartoon resembling them (hair, beard, outfit, cap), lip-syncing whoever talks; the other reacts (smirk, laugh, facepalm).
4. On punchlines cut to a black screen with "HAHAHA" audience text or stamp a word like ROASTED.
5. Captions in the spoken language (Hindi/English), 2-4 words, yellow on the spoken word.
6. Render 16:9 and 9:16.

## Rules
- First run: confirm `ffmpeg -version`, `node -v` and `python3 -c 'import torchaudio'` all work; if the Python bits are missing run `pip install torch torchaudio uroman` (add `librosa` for beats, `faster-whisper` for transcripts, `demucs` for stem separation). Playwright + Chromium are already available.
- Draw everything in code: an HTML canvas page whose `window.renderFrame(t)` is a pure function of time, rendered frame by frame in headless Chrome with `node scripts/render_frames.js --html scene.html --out out.mp4 --w W --h H --fps 30 --dur SECONDS --audio audio.mp3` and encoded with ffmpeg. No stock footage, no image generators, so the look is identical every run.
- Time every word with forced alignment: `python3 scripts/align_words.py audio.mp3 script.txt align.json` (torchaudio MMS_FA; one script line per row; use `--window START END` to re-align a squeezed line). Every pop, cut and caption is driven from align.json. Never guess timings.
- Before the full render, write stills with `node scripts/render_frames.js --html scene.html --stills t1,t2,... --outdir stills`, tile them with `bash scripts/make_stills.sh` or show the PNGs, and wait for the user's feedback. Fix everything in one pass. Ask before overwriting any existing file.
- Render the MP4 with the original audio, then make a 720p copy under 20 MB with `bash scripts/whatsapp_copy.sh out.mp4`.
