---
name: madhubani-kahani
description: Use to turn a Hindi story voiceover MP3 into a Panchatantra-style story told as an animated Madhubani painting with speech bubbles.
---

# /madhubani-kahani
Panchatantra-style story as a living Madhubani painting.

## Inputs
Hindi story voiceover MP3. First run: confirm `ffmpeg -version`, `node -v` and `python3 -c 'import torchaudio'` all work; if the Python bits are missing run `pip install torch torchaudio uroman` (add `librosa` for beats, `faster-whisper` for transcripts, `demucs` for stem separation). Playwright + Chromium are already available.

## Method
1. Transcribe in Devanagari (`python3 scripts/transcribe.py voice.mp3 t.json --lang hi`), show the text for corrections, then force-align every word.
2. Plan one painted scene per line: the place, the characters, the one action that matters. Show the plan.
3. Paint in Madhubani style: bold black DOUBLE outlines, flat red, yellow, indigo and green, every shape filled with line patterns (hatching, dots, scales), fish-scale water, inside a thick red-yellow decorated folk border.
4. Animate small things on the spoken word: monkey jumps, crocodile jaw snaps, water ripples.
5. Dialogue in speech bubbles that pop in on the first spoken word of each line (Devanagari font, e.g. Noto Sans Devanagari / Hind).
6. Render 1920x1080.

## Rules
- Draw everything in code: an HTML canvas page whose `window.renderFrame(t)` is a pure function of time, rendered frame by frame in headless Chrome with `node scripts/render_frames.js --html scene.html --out out.mp4 --w W --h H --fps 30 --dur SECONDS --audio audio.mp3` and encoded with ffmpeg. No stock footage, no image generators, so the look is identical every run.
- Time every word with forced alignment: `python3 scripts/align_words.py audio.mp3 script.txt align.json` (torchaudio MMS_FA; one script line per row; use `--window START END` to re-align a squeezed line). Every pop, cut and caption is driven from align.json. Never guess timings. (romanise Devanagari for the aligner; keep Devanagari on screen).
- Before the full render, write stills with `node scripts/render_frames.js --html scene.html --stills t1,t2,... --outdir stills`, tile them with `bash scripts/make_stills.sh` or show the PNGs, and wait for the user's feedback. Fix everything in one pass. Ask before overwriting any existing file.
- Render the MP4 with the original audio, then make a 720p copy under 20 MB with `bash scripts/whatsapp_copy.sh out.mp4`.
