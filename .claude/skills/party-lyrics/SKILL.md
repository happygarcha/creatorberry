---
name: party-lyrics
description: Use to make a loud party-anthem lyric video: gold and gem 3D lettering, red curtains, lavender smoke, confetti per beat, cartoon singer in the hook (16:9 + 9:16).
---

# /party-lyrics
Inputs: song MP3 + lyrics.

## Method
1. Separate vocals, force-align the verse, use windowed alignment (`--window`) for the hook (party vocals confuse aligners). Find every beat.
2. Stage: red velvet curtains, lavender smoke, soft spotlight.
3. Each line in chunky 3D display letters: gold for brand words, ruby/emerald/sapphire for the rest, popping in on its word.
4. Special-word gags: tequila glasses beside TEQUILA, gold chain under GOLD, 24K badge on CARAT.
5. In the hook: cartoon caricature of the singer (white suit, shades, mic) and a wall of the chanted word building on every beat, with confetti bursts.
6. Render 16:9 and 9:16.

## Rules
- First run: confirm `ffmpeg -version`, `node -v` and `python3 -c 'import torchaudio'` all work; if the Python bits are missing run `pip install torch torchaudio uroman` (add `librosa` for beats, `faster-whisper` for transcripts, `demucs` for stem separation). Playwright + Chromium are already available.
- Draw everything in code: an HTML canvas page whose `window.renderFrame(t)` is a pure function of time, rendered frame by frame in headless Chrome with `node scripts/render_frames.js --html scene.html --out out.mp4 --w W --h H --fps 30 --dur SECONDS --audio audio.mp3` and encoded with ffmpeg. No stock footage, no image generators, so the look is identical every run.
- Time every word with forced alignment: `python3 scripts/align_words.py audio.mp3 script.txt align.json` (torchaudio MMS_FA; one script line per row; use `--window START END` to re-align a squeezed line). Every pop, cut and caption is driven from align.json. Never guess timings.
- Before the full render, write stills with `node scripts/render_frames.js --html scene.html --stills t1,t2,... --outdir stills`, tile them with `bash scripts/make_stills.sh` or show the PNGs, and wait for the user's feedback. Fix everything in one pass. Ask before overwriting any existing file.
- Render the MP4 with the original audio, then make a 720p copy under 20 MB with `bash scripts/whatsapp_copy.sh out.mp4`.
