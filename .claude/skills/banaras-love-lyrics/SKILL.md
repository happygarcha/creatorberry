---
name: banaras-love-lyrics
description: Use to make a cute 9:16 lyric reel from a song, lyrics, 8 images T01-T08 and night/silhouette stock clips: Banarasi couple illustrations with push-ins, small blur-in lyrics, her/him cuts on 'tum', duotone word cuts at the end (Tum Tak style).
---

# /banaras-love-lyrics
Inputs: song MP3 (30-40 s), lyrics, images T01-T08, 8-10 silhouette/night stock clips.

> Exception to the no-generated-images rule: the ONLY generated images/clips are the ones the user makes from the prompts in this skill. Lyrics, light, motion and render are done in code. If an image or clip is missing, ask for it; never use a placeholder. Never re-grade the user's generated clips except where this skill says so.

## Method
1. Demucs vocals; force-align every word. One image per lyric line for the first lines. Show the plan: line -> image -> time.
2. Every image moves in code: slow 4-6% push toward the face, soft warm light leak drifting across, tiny sparkles. If the user made blink/smile clips use them; otherwise crossfade two stills for the smile.
3. Lyrics: one cluster per line in the clean sky or wall: small roman line (Quicksand) + one Devanagari key word (Rozha One, deep rose) blurring in at its sung time. Small, readable, off faces.
4. Repeated hook lines: cut between her close-up and his close-up on every "tum"; give him a small smile the second time.
5. Last part: each word alone, dead centre, white bold, over the stock clips graded duotone (deep blue for night, red for the last lines), one cut per word.
6. Pick a cover frame with the kite or umbrella for the thumbnail. 1080x1920 at 30 fps.

## Rules
- First run: confirm `ffmpeg -version`, `node -v` and `python3 -c 'import torchaudio'` all work; if the Python bits are missing run `pip install torch torchaudio uroman` (add `librosa` for beats, `faster-whisper` for transcripts, `demucs` for stem separation). Playwright + Chromium are already available.
- Draw everything in code: an HTML canvas page whose `window.renderFrame(t)` is a pure function of time, rendered frame by frame in headless Chrome with `node scripts/render_frames.js --html scene.html --out out.mp4 --w W --h H --fps 30 --dur SECONDS --audio audio.mp3` and encoded with ffmpeg. No stock footage, no image generators, so the look is identical every run.
- Time every word with forced alignment: `python3 scripts/align_words.py audio.mp3 script.txt align.json` (torchaudio MMS_FA; one script line per row; use `--window START END` to re-align a squeezed line). Every pop, cut and caption is driven from align.json. Never guess timings.
- Before the full render, write stills with `node scripts/render_frames.js --html scene.html --stills t1,t2,... --outdir stills`, tile them with `bash scripts/make_stills.sh` or show the PNGs, and wait for the user's feedback. Fix everything in one pass. Ask before overwriting any existing file.
- Render the MP4 with the original audio, then make a 720p copy under 20 MB with `bash scripts/whatsapp_copy.sh out.mp4`.
