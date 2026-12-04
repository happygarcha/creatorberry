---
name: shadow-puppet
description: Use to tell a kids story as tholu bommalata shadow puppets: black cut-out characters with pin joints on a glowing orange screen, from a story voiceover MP3 and script.
---

# /shadow-puppet
Inputs: story voiceover MP3 + script.

## Method
1. Force-align the voiceover; split the story into scenes.
2. Every character and prop a flat black silhouette with small cut-out holes for patterns and pin joints so arms, legs and jaws swing.
3. Light the screen from behind: warm orange glow with a soft hot spot, faint lamp flicker, fabric texture.
4. Puppets wobble slightly as if held on sticks; characters move closer to the screen (sharper) or back (softer) for emphasis.
5. Hindi narration line at the bottom in clean Devanagari, key word in red.
6. Render 16:9.

## Rules
- First run: confirm `ffmpeg -version`, `node -v` and `python3 -c 'import torchaudio'` all work; if the Python bits are missing run `pip install torch torchaudio uroman` (add `librosa` for beats, `faster-whisper` for transcripts, `demucs` for stem separation). Playwright + Chromium are already available.
- Draw everything in code: an HTML canvas page whose `window.renderFrame(t)` is a pure function of time, rendered frame by frame in headless Chrome with `node scripts/render_frames.js --html scene.html --out out.mp4 --w W --h H --fps 30 --dur SECONDS --audio audio.mp3` and encoded with ffmpeg. No stock footage, no image generators, so the look is identical every run.
- Time every word with forced alignment: `python3 scripts/align_words.py audio.mp3 script.txt align.json` (torchaudio MMS_FA; one script line per row; use `--window START END` to re-align a squeezed line). Every pop, cut and caption is driven from align.json. Never guess timings.
- Before the full render, write stills with `node scripts/render_frames.js --html scene.html --stills t1,t2,... --outdir stills`, tile them with `bash scripts/make_stills.sh` or show the PNGs, and wait for the user's feedback. Fix everything in one pass. Ask before overwriting any existing file.
- Render the MP4 with the original audio, then make a 720p copy under 20 MB with `bash scripts/whatsapp_copy.sh out.mp4`.
