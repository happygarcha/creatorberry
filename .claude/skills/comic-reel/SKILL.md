---
name: comic-reel
description: Use to retell a famous movie scene's dialogue audio as a comic book: halftone panels, speed lines, BOOM bursts and speech bubbles per line (16:9 + 9:16).
---

# /comic-reel
Input: the scene's dialogue audio MP3.

## Method
1. Transcribe, split into one panel per line with speaker and delivery (angry, calm, shocked).
2. Each character a bold comic portrait: thick black outlines, flat colours, halftone dot shading (original drawings, not traced).
3. Bright background per panel (orange, green, purple, yellow) with radiating speed lines pulsing on the loudest word.
4. Dialogue in a white speech bubble in comic lettering, key word red; BOOM/POW/burst sticker on dramatic beats.
5. Cut between panels with a comic page flip or zoom-punch; thick black frame around the whole video.
6. Render 16:9 and 9:16.

## Rules
- First run: confirm `ffmpeg -version`, `node -v` and `python3 -c 'import torchaudio'` all work; if the Python bits are missing run `pip install torch torchaudio uroman` (add `librosa` for beats, `faster-whisper` for transcripts, `demucs` for stem separation). Playwright + Chromium are already available.
- Draw everything in code: an HTML canvas page whose `window.renderFrame(t)` is a pure function of time, rendered frame by frame in headless Chrome with `node scripts/render_frames.js --html scene.html --out out.mp4 --w W --h H --fps 30 --dur SECONDS --audio audio.mp3` and encoded with ffmpeg. No stock footage, no image generators, so the look is identical every run.
- Time every word with forced alignment: `python3 scripts/align_words.py audio.mp3 script.txt align.json` (torchaudio MMS_FA; one script line per row; use `--window START END` to re-align a squeezed line). Every pop, cut and caption is driven from align.json. Never guess timings.
- Before the full render, write stills with `node scripts/render_frames.js --html scene.html --stills t1,t2,... --outdir stills`, tile them with `bash scripts/make_stills.sh` or show the PNGs, and wait for the user's feedback. Fix everything in one pass. Ask before overwriting any existing file.
- Render the MP4 with the original audio, then make a 720p copy under 20 MB with `bash scripts/whatsapp_copy.sh out.mp4`.
