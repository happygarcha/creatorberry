---
name: glow-lyrics
description: Use to make a dreamy dusk lyric video from a song MP3 and lyrics: flat vector scenes, silhouettes telling the story, a golden birdcage symbol, bloom, grain, glowing lyric words (16:9 + 9:16).
---

# /glow-lyrics
Inputs: song MP3 + lyrics, one sung line per row.

## Method
1. Tell the user the feeling and one picture per line; separate vocals; force-align every word.
2. Flat vector scenes in a dusk palette (deep purple, violet, magenta, pale pink horizon): layered drifting clouds, calm sea with thin light lines, a beach.
3. Silhouettes and glowing figures: singer as dark silhouette, the person he misses as a soft white glowing figure, one strong recurring symbol (golden birdcage on puppet strings).
4. Bloom on every light source/glowing figure, fine grain over everything. Slow camera between scenes with soft cross-dissolves, never hard cuts.
5. Sung line at the top in Quicksand, each word fading in white with soft glow exactly when sung.
6. Render 1920x1080 and a 9:16 version with the song.

## Rules
- First run: confirm `ffmpeg -version`, `node -v` and `python3 -c 'import torchaudio'` all work; if the Python bits are missing run `pip install torch torchaudio uroman` (add `librosa` for beats, `faster-whisper` for transcripts, `demucs` for stem separation). Playwright + Chromium are already available.
- Draw everything in code: an HTML canvas page whose `window.renderFrame(t)` is a pure function of time, rendered frame by frame in headless Chrome with `node scripts/render_frames.js --html scene.html --out out.mp4 --w W --h H --fps 30 --dur SECONDS --audio audio.mp3` and encoded with ffmpeg. No stock footage, no image generators, so the look is identical every run.
- Time every word with forced alignment: `python3 scripts/align_words.py audio.mp3 script.txt align.json` (torchaudio MMS_FA; one script line per row; use `--window START END` to re-align a squeezed line). Every pop, cut and caption is driven from align.json. Never guess timings.
- Before the full render, write stills with `node scripts/render_frames.js --html scene.html --stills t1,t2,... --outdir stills`, tile them with `bash scripts/make_stills.sh` or show the PNGs, and wait for the user's feedback. Fix everything in one pass. Ask before overwriting any existing file.
- Render the MP4 with the original audio, then make a 720p copy under 20 MB with `bash scripts/whatsapp_copy.sh out.mp4`.
