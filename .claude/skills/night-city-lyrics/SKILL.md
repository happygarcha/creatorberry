---
name: night-city-lyrics
description: Use to make a dreamy 16:9 lyric video from a song, lyrics and title/artist: drawn eye opening, moon eyes, walking silhouettes, gold handwritten lyrics on a glowing path through a night city, pink bokeh sunset meeting (Akhiyaan style).
---

# /night-city-lyrics
Inputs: song MP3 (or clip), lyrics, song title + artist.

## Method
1. Demucs vocals; force-align exactly as written; beats. Tell the love story in one line (who misses whom, where they meet) before building.
2. **Opening (intro)**: one small star of light in the black stretches into a thin line, opens into a big hand-drawn eye with starry iris and lashes; title in thin spaced caps fades in under it. Then two smaller eyes side by side under a full moon glancing at each other on the first lines.
3. Flat scenes with silhouettes and soft gradients: purple dusk hill with two small people walking; night skyline of hundreds of tiny lit windows flickering on one by one; pink-orange sunset full of soft bokeh circles; cream paper page with simple line drawings (two teacups, polaroid, two hands making a heart) for memory lines. Pick the scene per line.
4. Lyrics: handwritten script in warm gold with soft glow; each word writes itself on when sung, sitting on a thin glowing line of light curving through the scene like a path; older words fade a little as new ones come. Words stay in the empty sky or on the path, never over the people.
5. On the chorus the two silhouettes walk toward each other from both sides of the sunset, a tiny eye floats between them, they stop close on the last line. Slow camera drift, soft crossfades, drifting dust and stars.
6. Short audio fade, 1920x1080 at 30 fps.

## Rules
- First run: confirm `ffmpeg -version`, `node -v` and `python3 -c 'import torchaudio'` all work; if the Python bits are missing run `pip install torch torchaudio uroman` (add `librosa` for beats, `faster-whisper` for transcripts, `demucs` for stem separation). Playwright + Chromium are already available.
- Draw everything in code: an HTML canvas page whose `window.renderFrame(t)` is a pure function of time, rendered frame by frame in headless Chrome with `node scripts/render_frames.js --html scene.html --out out.mp4 --w W --h H --fps 30 --dur SECONDS --audio audio.mp3` and encoded with ffmpeg. No stock footage, no image generators, so the look is identical every run.
- Time every word with forced alignment: `python3 scripts/align_words.py audio.mp3 script.txt align.json` (torchaudio MMS_FA; one script line per row; use `--window START END` to re-align a squeezed line). Every pop, cut and caption is driven from align.json. Never guess timings.
- Before the full render, write stills with `node scripts/render_frames.js --html scene.html --stills t1,t2,... --outdir stills`, tile them with `bash scripts/make_stills.sh` or show the PNGs, and wait for the user's feedback. Fix everything in one pass. Ask before overwriting any existing file.
- Render the MP4 with the original audio, then make a 720p copy under 20 MB with `bash scripts/whatsapp_copy.sh out.mp4`.
