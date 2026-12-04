---
name: sketch-to-motion
description: Use to turn 8-10 photos of paper sketches plus product photos and stock clips into a polished app-promo motion video with the sketch beside the finished scene (Kulhad chai style).
---

# /sketch-to-motion
Inputs: 8-10 sketch photos, product photos, stock clips (user-supplied), song.

## Method
1. Read each sketch: boxes, arrows, notes ("tap!", "zoom in + type", "flip up", "burst!"). One sketch = one scene.
2. Layout: static paper card labelled "Drawing" with the sketch; a bigger card labelled with the Claude logo + "Opus 5.5" where the finished scene plays. Nothing spills outside the card.
3. Build scenes from the supplied assets: real app icons, transparent product cutouts, stock video (rain, steam, pouring), mood photos. Ask for anything missing; no placeholders.
4. Do exactly what the notes say: finger tap + zoom, typing into a search bar, flip a result screen up, scroll a photo grid, burst a word into particles.
5. Cut on the song's beat (about every 0.55 s; confirm with `beats.py`); end on a logo card.
6. Render 9:16 and 16:9.

## Rules
- First run: confirm `ffmpeg -version`, `node -v` and `python3 -c 'import torchaudio'` all work; if the Python bits are missing run `pip install torch torchaudio uroman` (add `librosa` for beats, `faster-whisper` for transcripts, `demucs` for stem separation). Playwright + Chromium are already available.
- Draw everything in code: an HTML canvas page whose `window.renderFrame(t)` is a pure function of time, rendered frame by frame in headless Chrome with `node scripts/render_frames.js --html scene.html --out out.mp4 --w W --h H --fps 30 --dur SECONDS --audio audio.mp3` and encoded with ffmpeg. No stock footage, no image generators, so the look is identical every run.
- Time every word with forced alignment: `python3 scripts/align_words.py audio.mp3 script.txt align.json` (torchaudio MMS_FA; one script line per row; use `--window START END` to re-align a squeezed line). Every pop, cut and caption is driven from align.json. Never guess timings.
- Before the full render, write stills with `node scripts/render_frames.js --html scene.html --stills t1,t2,... --outdir stills`, tile them with `bash scripts/make_stills.sh` or show the PNGs, and wait for the user's feedback. Fix everything in one pass. Ask before overwriting any existing file.
- Render the MP4 with the original audio, then make a 720p copy under 20 MB with `bash scripts/whatsapp_copy.sh out.mp4`.
