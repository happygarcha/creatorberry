---
name: anime-doodle-lyrics
description: Use to make a moody 16:9 lyric video from a song, lyrics and 3-6 anime clips: deep-navy grade, line-art-to-colour blooms on every cut, white marker doodles showing each line's hidden meaning, outline lyrics that trace then fill (Parvah Nahi style).
---

# /anime-doodle-lyrics
Inputs: song MP3 (or clip), lyrics, 3-6 horizontal anime clips with start times.

## Method
1. Demucs vocals; force-align; beats. Read every line for its deeper meaning and write one doodle idea per line before building.
2. Watch every clip at 2 fps; list usable moments (range + what happens). Map each line to the matching moment in a shot table; never reuse a moment. Horizontal clips only; never pillarbox a vertical clip.
3. Grade all footage the same: soft deep-navy multiply so doodles and text glow. At every cut start from an edge-detected line-art version of the new shot and bloom into full colour over 0.5 s.
4. Doodles: white marker lines with a slightly shaky hand-drawn feel, drawn stroke by stroke with a pen dot, next to the subject, never over a face. Show each line's meaning: hands cupping a falling comet, question mark morphing to a heart, rain that grows flowers, stitched heart healing while band-aids float away, red thread tying two hands, heartbeat line ending in a heart.
5. Lyrics: each word an outline (Cormorant italic for small rows, Kaushan Script for the key word) tracing itself with a pen dot exactly when sung, then filling white or warm pink. Mid-frame left/centre/right in empty space, never at the bottom where phone players cover.
6. Soft light leaks, floating dust, gentle push-in per shot, short audio fade, 1920x1080 at 30 fps.

## Rules
- First run: confirm `ffmpeg -version`, `node -v` and `python3 -c 'import torchaudio'` all work; if the Python bits are missing run `pip install torch torchaudio uroman` (add `librosa` for beats, `faster-whisper` for transcripts, `demucs` for stem separation). Playwright + Chromium are already available.
- Draw everything in code: an HTML canvas page whose `window.renderFrame(t)` is a pure function of time, rendered frame by frame in headless Chrome with `node scripts/render_frames.js --html scene.html --out out.mp4 --w W --h H --fps 30 --dur SECONDS --audio audio.mp3` and encoded with ffmpeg. No stock footage, no image generators, so the look is identical every run.
- Time every word with forced alignment: `python3 scripts/align_words.py audio.mp3 script.txt align.json` (torchaudio MMS_FA; one script line per row; use `--window START END` to re-align a squeezed line). Every pop, cut and caption is driven from align.json. Never guess timings.
- Before the full render, write stills with `node scripts/render_frames.js --html scene.html --stills t1,t2,... --outdir stills`, tile them with `bash scripts/make_stills.sh` or show the PNGs, and wait for the user's feedback. Fix everything in one pass. Ask before overwriting any existing file.
- Render the MP4 with the original audio, then make a 720p copy under 20 MB with `bash scripts/whatsapp_copy.sh out.mp4`.
