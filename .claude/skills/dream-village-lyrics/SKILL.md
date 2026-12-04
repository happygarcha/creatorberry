---
name: dream-village-lyrics
description: Use to make a soft 9:16 anime lyric video from a song MP3, Devanagari lyrics and 21 clips (H1-H5 of him, D01-D16 of the village): memories open per line, golden hour to stars (Long Way From Home style).
---

# /dream-village-lyrics
Inputs: song MP3 (45-60 s), lyrics in Devanagari, 21 clips H1-H5 and D01-D16.

> Exception to the no-generated-images rule: the ONLY generated images/clips are the ones the user makes from the prompts in this skill. Lyrics, light, motion and render are done in code. If an image or clip is missing, ask for it; never use a placeholder. Never re-grade the user's generated clips except where this skill says so.

## Method
1. Demucs vocals; force-align every word. Give each lyric line one dream clip (D01-D16); place his shots (H1-H5) between groups of lines in order. Show table: line -> clip -> start/end time.
2. Join everything with 0.8 s ease-in dissolves, no hard cuts. Soft warm light leak and fine dust/grain ONLY on dream shots so memories feel warmer than the hill.
3. Lyrics: small white Hindi (Hind) in the lower middle, each word blurring in at its sung time, the line's key word bigger in soft script (Amita). Place in the clean sky or wall area of each clip, never over a face. No text on his close-ups: a line starting on a close-up waits for the next dream shot.
4. End on the last close-up of him under the stars; hold 2 s.
5. 1080x1920 at 30 fps with the song.

## Rules
- First run: confirm `ffmpeg -version`, `node -v` and `python3 -c 'import torchaudio'` all work; if the Python bits are missing run `pip install torch torchaudio uroman` (add `librosa` for beats, `faster-whisper` for transcripts, `demucs` for stem separation). Playwright + Chromium are already available.
- Draw everything in code: an HTML canvas page whose `window.renderFrame(t)` is a pure function of time, rendered frame by frame in headless Chrome with `node scripts/render_frames.js --html scene.html --out out.mp4 --w W --h H --fps 30 --dur SECONDS --audio audio.mp3` and encoded with ffmpeg. No stock footage, no image generators, so the look is identical every run.
- Time every word with forced alignment: `python3 scripts/align_words.py audio.mp3 script.txt align.json` (torchaudio MMS_FA; one script line per row; use `--window START END` to re-align a squeezed line). Every pop, cut and caption is driven from align.json. Never guess timings.
- Before the full render, write stills with `node scripts/render_frames.js --html scene.html --stills t1,t2,... --outdir stills`, tile them with `bash scripts/make_stills.sh` or show the PNGs, and wait for the user's feedback. Fix everything in one pass. Ask before overwriting any existing file.
- Render the MP4 with the original audio, then make a 720p copy under 20 MB with `bash scripts/whatsapp_copy.sh out.mp4`.
