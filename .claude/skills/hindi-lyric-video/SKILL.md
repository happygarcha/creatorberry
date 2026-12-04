---
name: hindi-lyric-video
description: Use to make a calm Hindi lyric video from a Hindi song MP3 and Devanagari lyrics: aged paper, rain, ink handwriting, footprints walking across the page (Banjaare Barsaat style).
---

# /hindi-lyric-video
Inputs: Hindi song MP3 + Devanagari lyrics, one line per row.

## Method
1. `python3 -m demucs --two-stems=vocals song.mp3`; force-align Devanagari lyrics to the vocal stem (romanise each word for the aligner via uroman, keep Devanagari on screen).
2. Background: aged paper texture, soft vignette, light rain streaks that never stop.
3. Each line writes on letter by letter at its sung time in a clean Devanagari font, in ink, slightly offset from the previous line like a diary page.
4. Footprints walk across the page in time with the beat; every new verse moves the camera slowly along the path.
5. Small story moments on key words (umbrella, train, lamp) in the same ink style.
6. Render 16:9, song as AAC 256k.

## Rules
- First run: confirm `ffmpeg -version`, `node -v` and `python3 -c 'import torchaudio'` all work; if the Python bits are missing run `pip install torch torchaudio uroman` (add `librosa` for beats, `faster-whisper` for transcripts, `demucs` for stem separation). Playwright + Chromium are already available.
- Draw everything in code: an HTML canvas page whose `window.renderFrame(t)` is a pure function of time, rendered frame by frame in headless Chrome with `node scripts/render_frames.js --html scene.html --out out.mp4 --w W --h H --fps 30 --dur SECONDS --audio audio.mp3` and encoded with ffmpeg. No stock footage, no image generators, so the look is identical every run.
- Time every word with forced alignment: `python3 scripts/align_words.py audio.mp3 script.txt align.json` (torchaudio MMS_FA; one script line per row; use `--window START END` to re-align a squeezed line). Every pop, cut and caption is driven from align.json. Never guess timings.
- Before the full render, write stills with `node scripts/render_frames.js --html scene.html --stills t1,t2,... --outdir stills`, tile them with `bash scripts/make_stills.sh` or show the PNGs, and wait for the user's feedback. Fix everything in one pass. Ask before overwriting any existing file.
- Render the MP4 with the original audio, then make a 720p copy under 20 MB with `bash scripts/whatsapp_copy.sh out.mp4`.
