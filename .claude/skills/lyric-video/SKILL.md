---
name: lyric-video
description: Use to make a hand-drawn crayon lyric video on a dark chalkboard from a song MP3 and its lyrics (one sung line per row), with a doodle per line.
---

# /lyric-video
Crayon-on-chalkboard lyric video.

## Inputs
Song MP3 + lyrics, one sung line per row. First run: confirm `ffmpeg -version`, `node -v` and `python3 -c 'import torchaudio'` all work; if the Python bits are missing run `pip install torch torchaudio uroman` (add `librosa` for beats, `faster-whisper` for transcripts, `demucs` for stem separation). Playwright + Chromium are already available.

## Method
1. Separate vocals (`python3 -m demucs --two-stems=vocals song.mp3`), force-align lyrics to the vocal stem, find beats (`python3 scripts/beats.py song.mp3 beats.json`).
2. Write each word on letter by letter at its exact sung time, mixed playful fonts, pastel crayon palette on dark navy board.
3. Mask every stroke with a crayon grain texture and re-jitter it 8 times a second so it looks hand-drawn.
4. One simple doodle per line, stroke by stroke (moon, globe, lightning bolt, heart tunnel).
5. Pop and shake on beats; clear the board just before the next line starts.
6. Render 16:9, song as AAC 256k.

## Rules
- Draw everything in code: an HTML canvas page whose `window.renderFrame(t)` is a pure function of time, rendered frame by frame in headless Chrome with `node scripts/render_frames.js --html scene.html --out out.mp4 --w W --h H --fps 30 --dur SECONDS --audio audio.mp3` and encoded with ffmpeg. No stock footage, no image generators, so the look is identical every run.
- Time every word with forced alignment: `python3 scripts/align_words.py audio.mp3 script.txt align.json` (torchaudio MMS_FA; one script line per row; use `--window START END` to re-align a squeezed line). Every pop, cut and caption is driven from align.json. Never guess timings.
- Before the full render, write stills with `node scripts/render_frames.js --html scene.html --stills t1,t2,... --outdir stills`, tile them with `bash scripts/make_stills.sh` or show the PNGs, and wait for the user's feedback. Fix everything in one pass. Ask before overwriting any existing file.
- Render the MP4 with the original audio, then make a 720p copy under 20 MB with `bash scripts/whatsapp_copy.sh out.mp4`.
