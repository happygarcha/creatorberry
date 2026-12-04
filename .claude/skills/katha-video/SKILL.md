---
name: katha-video
description: Use to turn a 60-90 s pravachan MP3 into an animated story: characters act out the kahani, the speaker talks from a lip-synced corner badge, Hindi captions follow every word.
---

# /katha-video
Pravachan clip turned into an animated story.

## Inputs
60-90 s pravachan MP3. First run: confirm `ffmpeg -version`, `node -v` and `python3 -c 'import torchaudio'` all work; if the Python bits are missing run `pip install torch torchaudio uroman` (add `librosa` for beats, `faster-whisper` for transcripts, `demucs` for stem separation). Playwright + Chromium are already available.

## Method
1. If music/noise sits behind the voice, separate vocals: `python3 -m demucs --two-stems=vocals file.mp3`.
2. Transcribe in Devanagari with whisper large-v3 (`scripts/transcribe.py --lang hi --model large-v3`). **STOP and show the text so the user can correct wrong words.**
3. Force-align the corrected text and build a mouth-open curve from voice loudness.
4. Plan 20-26 shots in 6-8 chapters with Hindi titles. **Show the shot list before writing any code.**
5. Draw the speaker with respect (never comic) on a golden seat with a starry backdrop, plus the story's cast, in a flat Indian cartoon style.
6. Captions in 3-5 word Hindi chunks, spoken word in a marigold pill; chapter chip top-left; also a 9:16 version with the speaker below the story.

## Rules
- Draw everything in code: an HTML canvas page whose `window.renderFrame(t)` is a pure function of time, rendered frame by frame in headless Chrome with `node scripts/render_frames.js --html scene.html --out out.mp4 --w W --h H --fps 30 --dur SECONDS --audio audio.mp3` and encoded with ffmpeg. No stock footage, no image generators, so the look is identical every run.
- Time every word with forced alignment: `python3 scripts/align_words.py audio.mp3 script.txt align.json` (torchaudio MMS_FA; one script line per row; use `--window START END` to re-align a squeezed line). Every pop, cut and caption is driven from align.json. Never guess timings.
- Before the full render, write stills with `node scripts/render_frames.js --html scene.html --stills t1,t2,... --outdir stills`, tile them with `bash scripts/make_stills.sh` or show the PNGs, and wait for the user's feedback. Fix everything in one pass. Ask before overwriting any existing file.
- Render the MP4 with the original audio, then make a 720p copy under 20 MB with `bash scripts/whatsapp_copy.sh out.mp4`.
