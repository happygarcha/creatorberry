---
name: maut-ke-bare-mai-sochte-ho
description: Use to retell a podcast moment as a comic page (host's big question, silent beat, DEATH. slam with skull, guest gulps in an inset) from the clip audio and who-says-what (16:9 + 9:16).
---

# /maut-ke-bare-mai-sochte-ho
Inputs: podcast clip audio MP3, who says what.

## Method
1. Transcribe, mark who speaks each line, find the punchline word and the silent beat before it.
2. Both people as clean original comic portraits: thick outlines, flat colours, halftone dot shading. Never trace real photos.
3. Each line its own panel on a bright background (yellow, sky blue) with speed lines; words in a white speech bubble with the key word red; HA! bursts on laughs.
4. On the silent beat cut to a dark panel with a "..." bubble and hold. On the punchline slam DEATH. in on black with a skull, red burst and camera shake.
5. Listener's reaction in a small inset panel with a GULP! sticker; end on a tiny "THE END...?" tag.
6. Render 16:9 and 9:16.

## Rules
- First run: confirm `ffmpeg -version`, `node -v` and `python3 -c 'import torchaudio'` all work; if the Python bits are missing run `pip install torch torchaudio uroman` (add `librosa` for beats, `faster-whisper` for transcripts, `demucs` for stem separation). Playwright + Chromium are already available.
- Draw everything in code: an HTML canvas page whose `window.renderFrame(t)` is a pure function of time, rendered frame by frame in headless Chrome with `node scripts/render_frames.js --html scene.html --out out.mp4 --w W --h H --fps 30 --dur SECONDS --audio audio.mp3` and encoded with ffmpeg. No stock footage, no image generators, so the look is identical every run.
- Time every word with forced alignment: `python3 scripts/align_words.py audio.mp3 script.txt align.json` (torchaudio MMS_FA; one script line per row; use `--window START END` to re-align a squeezed line). Every pop, cut and caption is driven from align.json. Never guess timings.
- Before the full render, write stills with `node scripts/render_frames.js --html scene.html --stills t1,t2,... --outdir stills`, tile them with `bash scripts/make_stills.sh` or show the PNGs, and wait for the user's feedback. Fix everything in one pass. Ask before overwriting any existing file.
- Render the MP4 with the original audio, then make a 720p copy under 20 MB with `bash scripts/whatsapp_copy.sh out.mp4`.
