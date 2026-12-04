---
name: minimal-lyrics
description: Use to make a quiet minimal lyric video: flat horizon, lone silhouette walking, wind streak lines, sky colour following each line's mood, one small serif line (Bayaan Safar style) in 16:9 + 9:16.
---

# /minimal-lyrics
Inputs: song MP3 + lyrics, one sung line per row.

## Method
1. Give each line a mood colour (dusty rose, slate grey night, warm gold dawn); separate vocals; force-align.
2. Minimal world: one flat horizon, low hills, sun or moon, a single silhouette that keeps walking across the frame; one landmark when a line needs it (tall ruin, road).
3. Wind as hundreds of thin streak lines sweeping the sky with the music, faster on loud parts.
4. Crossfade sky and ground colours to each line's mood colour.
5. Only the current line, small, centred near the bottom in Cormorant, white, sung word turning gold.
6. Slow and calm: no shakes, no pops. Render 1920x1080 and 9:16 with the song.

## Rules
- First run: confirm `ffmpeg -version`, `node -v` and `python3 -c 'import torchaudio'` all work; if the Python bits are missing run `pip install torch torchaudio uroman` (add `librosa` for beats, `faster-whisper` for transcripts, `demucs` for stem separation). Playwright + Chromium are already available.
- Draw everything in code: an HTML canvas page whose `window.renderFrame(t)` is a pure function of time, rendered frame by frame in headless Chrome with `node scripts/render_frames.js --html scene.html --out out.mp4 --w W --h H --fps 30 --dur SECONDS --audio audio.mp3` and encoded with ffmpeg. No stock footage, no image generators, so the look is identical every run.
- Time every word with forced alignment: `python3 scripts/align_words.py audio.mp3 script.txt align.json` (torchaudio MMS_FA; one script line per row; use `--window START END` to re-align a squeezed line). Every pop, cut and caption is driven from align.json. Never guess timings.
- Before the full render, write stills with `node scripts/render_frames.js --html scene.html --stills t1,t2,... --outdir stills`, tile them with `bash scripts/make_stills.sh` or show the PNGs, and wait for the user's feedback. Fix everything in one pass. Ask before overwriting any existing file.
- Render the MP4 with the original audio, then make a 720p copy under 20 MB with `bash scripts/whatsapp_copy.sh out.mp4`.
