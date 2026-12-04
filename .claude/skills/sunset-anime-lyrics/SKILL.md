---
name: sunset-anime-lyrics
description: Use to make a happy 16:9 love lyric video from a song, lyrics, 6-7 anime clips and 15-20 backlit stock clips: sunset verse with blur-in lyrics, then one-word-at-a-time refrain with red->gold->white grade (Aarzu style).
---

# /sunset-anime-lyrics
Inputs: song MP3 (30-40 s), lyrics, 6-7 anime clips, 15-20 short backlit/silhouette stock clips.

> Exception to the no-generated-images rule: the ONLY generated images/clips are the ones the user makes from the prompts in this skill. Lyrics, light, motion and render are done in code. If an image or clip is missing, ask for it; never use a placeholder. Never re-grade the user's generated clips except where this skill says so.

## Method
1. Demucs vocals; force-align. If the refrain aligns badly under the music, align it on the full mix in a small window (`--window`) around its start. Show where the verse ends and the refrain starts.
2. Verse: one anime clip per line, soft dissolves, light leaks and lens flares following the sun. Cream lyrics: a small line with one bigger key word, blurring in word by word in the clean sky.
3. Refrain: every sung word alone, dead centre, bold white, one fast cut per word over the stock clips graded warm: deep red at the start, then gold, then near white at the end.
4. End on the marigold-field shot with the last word fading out. Lyrics never over a face. 1920x1080 at 30 fps.

## Rules
- First run: confirm `ffmpeg -version`, `node -v` and `python3 -c 'import torchaudio'` all work; if the Python bits are missing run `pip install torch torchaudio uroman` (add `librosa` for beats, `faster-whisper` for transcripts, `demucs` for stem separation). Playwright + Chromium are already available.
- Draw everything in code: an HTML canvas page whose `window.renderFrame(t)` is a pure function of time, rendered frame by frame in headless Chrome with `node scripts/render_frames.js --html scene.html --out out.mp4 --w W --h H --fps 30 --dur SECONDS --audio audio.mp3` and encoded with ffmpeg. No stock footage, no image generators, so the look is identical every run.
- Time every word with forced alignment: `python3 scripts/align_words.py audio.mp3 script.txt align.json` (torchaudio MMS_FA; one script line per row; use `--window START END` to re-align a squeezed line). Every pop, cut and caption is driven from align.json. Never guess timings.
- Before the full render, write stills with `node scripts/render_frames.js --html scene.html --stills t1,t2,... --outdir stills`, tile them with `bash scripts/make_stills.sh` or show the PNGs, and wait for the user's feedback. Fix everything in one pass. Ask before overwriting any existing file.
- Render the MP4 with the original audio, then make a 720p copy under 20 MB with `bash scripts/whatsapp_copy.sh out.mp4`.
