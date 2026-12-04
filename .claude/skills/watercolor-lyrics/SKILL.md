---
name: watercolor-lyrics
description: Use to make a soft panning lyric video from a song, lyrics and 10-14 watercolour scene images of one couple: images draw themselves ink-then-wash, leaves fall, lyrics write on (16:9).
---

# /watercolor-lyrics
Inputs: song MP3, lyrics, 10-14 watercolour images of the same couple (the skill writes the image prompts).

## Method
1. Plan one scene per line or pair of lines and WRITE the image prompts, keeping the same couple and outfits (her mustard sweater and maroon scarf, his brown corduroy jacket) in an autumn watercolour style. Ask for the images; no placeholders.
2. Separate vocals; force-align every word; find chorus repeats and reuse the same timing.
3. Lay scenes along one long warm paper sheet; move the camera slowly and constantly right.
4. Reveal every image like a painting: ink lines (edge-detect the image, draw strokes progressively) first, then the colour wash blooms outward from the middle (radial mask). A few maple leaves falling across.
5. Each lyric block in Amatic SC beside its scene, wiping on word by word as sung, placed so it never covers a face.
6. Render 1920x1080 with the song, in chunks if long.

## Rules
- First run: confirm `ffmpeg -version`, `node -v` and `python3 -c 'import torchaudio'` all work; if the Python bits are missing run `pip install torch torchaudio uroman` (add `librosa` for beats, `faster-whisper` for transcripts, `demucs` for stem separation). Playwright + Chromium are already available.
- Draw everything in code: an HTML canvas page whose `window.renderFrame(t)` is a pure function of time, rendered frame by frame in headless Chrome with `node scripts/render_frames.js --html scene.html --out out.mp4 --w W --h H --fps 30 --dur SECONDS --audio audio.mp3` and encoded with ffmpeg. No stock footage, no image generators, so the look is identical every run.
- Time every word with forced alignment: `python3 scripts/align_words.py audio.mp3 script.txt align.json` (torchaudio MMS_FA; one script line per row; use `--window START END` to re-align a squeezed line). Every pop, cut and caption is driven from align.json. Never guess timings.
- Before the full render, write stills with `node scripts/render_frames.js --html scene.html --stills t1,t2,... --outdir stills`, tile them with `bash scripts/make_stills.sh` or show the PNGs, and wait for the user's feedback. Fix everything in one pass. Ask before overwriting any existing file.
- Render the MP4 with the original audio, then make a 720p copy under 20 MB with `bash scripts/whatsapp_copy.sh out.mp4`.
