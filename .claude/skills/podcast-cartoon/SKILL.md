---
name: podcast-cartoon
description: Use to turn a podcast clip MP4, the user's voiceover MP3 and reaction cutouts into a gag: clip plays, an original cartoon kid sticker asks the big question, the user reacts (16:9 + 9:16).
---

# /podcast-cartoon
Inputs: podcast clip MP4, voiceover MP3, 3-4 transparent reaction photos.

## Method
1. Force-align the voiceover; mark three beats: podcast setup, kid's question, user's reply.
2. Play the clip during the setup, timed so its most dramatic frame lands just before the question.
3. Design an ORIGINAL cartoon kid (never copy an existing character): own hairstyle, glasses/outfit, mischievous raised eyebrow. Show as a white die-cut sticker sliding up over the clip.
4. Lip-sync the kid; speech bubbles pop on key words (the question, the nickname).
5. On the reply slide the user's reaction cutouts in from the side (shock on the scary word, laugh on the punchline) plus one prop gag (an EMI DUE bill flying up).
6. Captions 2-3 words, spoken word highlighted. Render 16:9 and 9:16.

## Rules
- First run: confirm `ffmpeg -version`, `node -v` and `python3 -c 'import torchaudio'` all work; if the Python bits are missing run `pip install torch torchaudio uroman` (add `librosa` for beats, `faster-whisper` for transcripts, `demucs` for stem separation). Playwright + Chromium are already available.
- Draw everything in code: an HTML canvas page whose `window.renderFrame(t)` is a pure function of time, rendered frame by frame in headless Chrome with `node scripts/render_frames.js --html scene.html --out out.mp4 --w W --h H --fps 30 --dur SECONDS --audio audio.mp3` and encoded with ffmpeg. No stock footage, no image generators, so the look is identical every run.
- Time every word with forced alignment: `python3 scripts/align_words.py audio.mp3 script.txt align.json` (torchaudio MMS_FA; one script line per row; use `--window START END` to re-align a squeezed line). Every pop, cut and caption is driven from align.json. Never guess timings.
- Before the full render, write stills with `node scripts/render_frames.js --html scene.html --stills t1,t2,... --outdir stills`, tile them with `bash scripts/make_stills.sh` or show the PNGs, and wait for the user's feedback. Fix everything in one pass. Ask before overwriting any existing file.
- Render the MP4 with the original audio, then make a 720p copy under 20 MB with `bash scripts/whatsapp_copy.sh out.mp4`.
