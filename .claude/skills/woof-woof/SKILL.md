---
name: woof-woof
description: Use to turn a streamer's live moment (bark times or clip audio) into a cartoon: stare, then WOOF! bursts, flooding live chat and a viewer count shooting up (16:9 + 9:16).
---

# /woof-woof
Inputs: clip audio MP3, or just the bark times.

## Method
1. Find every bark/shout in the audio (energy peaks via `beats.py` onsets) and use those times as the beat. No audio: bark every 0.42 s after a short stare.
2. Streamer room: deep purple wall with halftone dots, an RGB light strip cycling colour, shelf with toys, LIVE badge with viewer count top-left.
3. Streamer as your own cartoon (big curly hair, red #7 jersey): stares, then on each bark his mouth opens wide, head jerks, hands go up.
4. On every bark pop a WOOF! comic burst in a new spot and a small camera shake.
5. Live chat panel on the right scrolling faster and faster (WOOF WOOF 🐶, bro is barking 💀, clip it 😂); viewer count jumps on each bark.
6. Render 16:9 and 9:16.

## Rules
- First run: confirm `ffmpeg -version`, `node -v` and `python3 -c 'import torchaudio'` all work; if the Python bits are missing run `pip install torch torchaudio uroman` (add `librosa` for beats, `faster-whisper` for transcripts, `demucs` for stem separation). Playwright + Chromium are already available.
- Draw everything in code: an HTML canvas page whose `window.renderFrame(t)` is a pure function of time, rendered frame by frame in headless Chrome with `node scripts/render_frames.js --html scene.html --out out.mp4 --w W --h H --fps 30 --dur SECONDS --audio audio.mp3` and encoded with ffmpeg. No stock footage, no image generators, so the look is identical every run.
- Time every word with forced alignment: `python3 scripts/align_words.py audio.mp3 script.txt align.json` (torchaudio MMS_FA; one script line per row; use `--window START END` to re-align a squeezed line). Every pop, cut and caption is driven from align.json. Never guess timings.
- Before the full render, write stills with `node scripts/render_frames.js --html scene.html --stills t1,t2,... --outdir stills`, tile them with `bash scripts/make_stills.sh` or show the PNGs, and wait for the user's feedback. Fix everything in one pass. Ask before overwriting any existing file.
- Render the MP4 with the original audio, then make a 720p copy under 20 MB with `bash scripts/whatsapp_copy.sh out.mp4`.
