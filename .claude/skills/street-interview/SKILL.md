---
name: street-interview
description: Use to turn a street-interview MP3 (two voices) into a flat cartoon night-street scene with big punchline caption words and zooms (16:9 + 9:16).
---

# /street-interview
Input: interview audio MP3 with both voices.

## Method
1. Transcribe with speaker labels, force-align every word, mark punchlines.
2. Night street: shop shutters, streetlight, passing auto, flat colours.
3. Interviewee an original flat cartoon with expressive face (worried, shocked, laughing), lip-synced; interviewer only a hand holding a mic.
4. On every punchline slam one big caption word in a bold serif (wake, THIS, why) and zoom in on the face.
5. 2-4 word captions otherwise, spoken word highlighted.
6. Render 16:9 and 9:16.

## Rules
- First run: confirm `ffmpeg -version`, `node -v` and `python3 -c 'import torchaudio'` all work; if the Python bits are missing run `pip install torch torchaudio uroman` (add `librosa` for beats, `faster-whisper` for transcripts, `demucs` for stem separation). Playwright + Chromium are already available.
- Draw everything in code: an HTML canvas page whose `window.renderFrame(t)` is a pure function of time, rendered frame by frame in headless Chrome with `node scripts/render_frames.js --html scene.html --out out.mp4 --w W --h H --fps 30 --dur SECONDS --audio audio.mp3` and encoded with ffmpeg. No stock footage, no image generators, so the look is identical every run.
- Time every word with forced alignment: `python3 scripts/align_words.py audio.mp3 script.txt align.json` (torchaudio MMS_FA; one script line per row; use `--window START END` to re-align a squeezed line). Every pop, cut and caption is driven from align.json. Never guess timings.
- Before the full render, write stills with `node scripts/render_frames.js --html scene.html --stills t1,t2,... --outdir stills`, tile them with `bash scripts/make_stills.sh` or show the PNGs, and wait for the user's feedback. Fix everything in one pass. Ask before overwriting any existing file.
- Render the MP4 with the original audio, then make a 720p copy under 20 MB with `bash scripts/whatsapp_copy.sh out.mp4`.
