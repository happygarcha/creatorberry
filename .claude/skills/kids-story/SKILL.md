---
name: kids-story
description: Use to make a bright 60-second Hindi kids story from a voiceover MP3 and script: soft rounded characters, sunny world, Hindi speech bubbles, reacting companion, moral card.
---

# /kids-story
Inputs: ElevenLabs Hindi voiceover MP3 + script.

## Method
1. Force-align; mark key moments: problem, idea, solution, moral.
2. Bright rounded world: green hills, big sun, clouds, simple props, soft flat colours with dark outlines.
3. Cute simple main characters (big eyes, round shapes), 3-4 poses each.
4. Hindi speech bubbles for dialogue; question marks, sparkles, hearts for emotions.
5. An ORIGINAL companion character in a corner circle reacting (wow, worried, laughing).
6. End on a moral card. Render 16:9.

## Rules
- First run: confirm `ffmpeg -version`, `node -v` and `python3 -c 'import torchaudio'` all work; if the Python bits are missing run `pip install torch torchaudio uroman` (add `librosa` for beats, `faster-whisper` for transcripts, `demucs` for stem separation). Playwright + Chromium are already available.
- Draw everything in code: an HTML canvas page whose `window.renderFrame(t)` is a pure function of time, rendered frame by frame in headless Chrome with `node scripts/render_frames.js --html scene.html --out out.mp4 --w W --h H --fps 30 --dur SECONDS --audio audio.mp3` and encoded with ffmpeg. No stock footage, no image generators, so the look is identical every run.
- Time every word with forced alignment: `python3 scripts/align_words.py audio.mp3 script.txt align.json` (torchaudio MMS_FA; one script line per row; use `--window START END` to re-align a squeezed line). Every pop, cut and caption is driven from align.json. Never guess timings.
- Before the full render, write stills with `node scripts/render_frames.js --html scene.html --stills t1,t2,... --outdir stills`, tile them with `bash scripts/make_stills.sh` or show the PNGs, and wait for the user's feedback. Fix everything in one pass. Ask before overwriting any existing file.
- Render the MP4 with the original audio, then make a 720p copy under 20 MB with `bash scripts/whatsapp_copy.sh out.mp4`.
