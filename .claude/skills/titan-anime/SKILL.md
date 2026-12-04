---
name: titan-anime
description: Use to make an anime episode in an Attack-on-Titan-style walled world (walls, green capes, horses, titans) with original characters from a script and per-line voice MP3s.
---

# /titan-anime
Inputs: script + one voice MP3 per line.

## Method
1. Plan shots in a walled-city world: wall tops at sunset, a gate, training ground, castle in the clouds, titans peeking over the wall.
2. Design ORIGINAL characters (never copy real anime characters): anime faces, green capes with a wing emblem, brown harness straps. Save a character sheet and reuse it in every shot.
3. Use the world as metaphors: wall = the limit you break, gate opens when you succeed, Survey Corps-style flag = your mission.
4. Lip-sync every voice line; speed lines, impact frames and shake on big moments; a horse ride for the "mission" beat.
5. Captions 2-3 words, spoken word in the speaker's colour, small episode badge (ZERO SE FREELANCE · EP 3).
6. Render 9:16 and 16:9.

## Rules
- First run: confirm `ffmpeg -version`, `node -v` and `python3 -c 'import torchaudio'` all work; if the Python bits are missing run `pip install torch torchaudio uroman` (add `librosa` for beats, `faster-whisper` for transcripts, `demucs` for stem separation). Playwright + Chromium are already available.
- Draw everything in code: an HTML canvas page whose `window.renderFrame(t)` is a pure function of time, rendered frame by frame in headless Chrome with `node scripts/render_frames.js --html scene.html --out out.mp4 --w W --h H --fps 30 --dur SECONDS --audio audio.mp3` and encoded with ffmpeg. No stock footage, no image generators, so the look is identical every run.
- Time every word with forced alignment: `python3 scripts/align_words.py audio.mp3 script.txt align.json` (torchaudio MMS_FA; one script line per row; use `--window START END` to re-align a squeezed line). Every pop, cut and caption is driven from align.json. Never guess timings.
- Before the full render, write stills with `node scripts/render_frames.js --html scene.html --stills t1,t2,... --outdir stills`, tile them with `bash scripts/make_stills.sh` or show the PNGs, and wait for the user's feedback. Fix everything in one pass. Ask before overwriting any existing file.
- Render the MP4 with the original audio, then make a 720p copy under 20 MB with `bash scripts/whatsapp_copy.sh out.mp4`.
