---
name: ink-line-lyrics
description: Use to make a fast lyric video drawn as ONE glowing ink line that morphs into a new drawing on every key word, with camera punches on kicks (9:16 + 16:9).
---

# /ink-line-lyrics
Inputs: song MP3 + lyrics.

## Method
1. Demucs vocals, force-align every word, beat grid and kicks via `scripts/beats.py`.
2. One drawing per key word from the lyric's meaning (heart, chase, road, eye with star, two figures colliding, constellation), all from a single continuous line (one polyline resampled to a fixed point count so morphing is point-to-point).
3. Morph in ~0.3 s right on the sung word; a glowing pen nib rides the redraw wave.
4. Rush: camera punch + shake on every kick, speed streaks on chase shots, background tint shifting by section (navy, indigo, plum, crimson).
5. Captions 2-3 word chunks slamming in, sung word gold, one big keyword per line popping and fading.
6. 9:16 inside the Instagram safe area, plus 16:9 with keywords in the side columns.

## Rules
- First run: confirm `ffmpeg -version`, `node -v` and `python3 -c 'import torchaudio'` all work; if the Python bits are missing run `pip install torch torchaudio uroman` (add `librosa` for beats, `faster-whisper` for transcripts, `demucs` for stem separation). Playwright + Chromium are already available.
- Draw everything in code: an HTML canvas page whose `window.renderFrame(t)` is a pure function of time, rendered frame by frame in headless Chrome with `node scripts/render_frames.js --html scene.html --out out.mp4 --w W --h H --fps 30 --dur SECONDS --audio audio.mp3` and encoded with ffmpeg. No stock footage, no image generators, so the look is identical every run.
- Time every word with forced alignment: `python3 scripts/align_words.py audio.mp3 script.txt align.json` (torchaudio MMS_FA; one script line per row; use `--window START END` to re-align a squeezed line). Every pop, cut and caption is driven from align.json. Never guess timings.
- Before the full render, write stills with `node scripts/render_frames.js --html scene.html --stills t1,t2,... --outdir stills`, tile them with `bash scripts/make_stills.sh` or show the PNGs, and wait for the user's feedback. Fix everything in one pass. Ask before overwriting any existing file.
- Render the MP4 with the original audio, then make a 720p copy under 20 MB with `bash scripts/whatsapp_copy.sh out.mp4`.
