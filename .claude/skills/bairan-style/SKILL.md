---
name: bairan-style
description: Use to make a romantic watercolour lyric video from a Hindi/Haryanvi song MP3 and lyrics: paper-sticker cutouts, polaroids, sunflower, beating heart, fast-in slow-settle motion (Bairan reel).
---

# /bairan-style
Inputs: song MP3 + lyrics, one sung line per row.

## Method
1. Tell the user the feeling and one picture for every line, then separate vocals and force-align every word.
2. Paint everything in watercolour (uneven pigment, darker dried edges, granulation, paper texture), then cut each piece out with a white paper border and soft drop shadow.
3. Two original characters (boy, girl) with live eyes that look and blink. Big face close-ups, a thinking pose, an extreme eye close-up; memories as polaroids, torn paper strips, thought clouds.
4. Every move: fast in, long slow settle (exponential ease-out), never a bounce; each cut glides in with a small push and drift.
5. Painted wall backgrounds per scene (sky blue, grey, park green, beige). Gold 3D title at the start, glass-shatter transition near the end.
6. Captions bottom-centre in a Devanagari serif, each word fading up at its sung time. Show stills before rendering. 1920x1080 with the song.

## Rules
- First run: confirm `ffmpeg -version`, `node -v` and `python3 -c 'import torchaudio'` all work; if the Python bits are missing run `pip install torch torchaudio uroman` (add `librosa` for beats, `faster-whisper` for transcripts, `demucs` for stem separation). Playwright + Chromium are already available.
- Draw everything in code: an HTML canvas page whose `window.renderFrame(t)` is a pure function of time, rendered frame by frame in headless Chrome with `node scripts/render_frames.js --html scene.html --out out.mp4 --w W --h H --fps 30 --dur SECONDS --audio audio.mp3` and encoded with ffmpeg. No stock footage, no image generators, so the look is identical every run.
- Time every word with forced alignment: `python3 scripts/align_words.py audio.mp3 script.txt align.json` (torchaudio MMS_FA; one script line per row; use `--window START END` to re-align a squeezed line). Every pop, cut and caption is driven from align.json. Never guess timings.
- Before the full render, write stills with `node scripts/render_frames.js --html scene.html --stills t1,t2,... --outdir stills`, tile them with `bash scripts/make_stills.sh` or show the PNGs, and wait for the user's feedback. Fix everything in one pass. Ask before overwriting any existing file.
- Render the MP4 with the original audio, then make a 720p copy under 20 MB with `bash scripts/whatsapp_copy.sh out.mp4`.
