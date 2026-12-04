---
name: storybook-tower-lyrics
description: Use to make a warm 9:16 Haryanvi love-story lyric reel from a song, lyrics and 12 painted frames V01-V12: slow pushes, dissolves, effects, and a crimson/cream Devanagari word tower in each frame's clean sky (Banjaara Mai Tera style).
---

# /storybook-tower-lyrics
Inputs: song MP3 (30-60 s), lyrics (Hinglish or Devanagari), frames V01-V12 (images or Flow clips).

> Exception to the no-generated-images rule: the ONLY generated images/clips are the ones the user makes from the prompts in this skill. Lyrics, light, motion and render are done in code. If an image or clip is missing, ask for it; never use a placeholder. Never re-grade the user's generated clips except where this skill says so.

## Method
1. Demucs vocals; force-align exactly as written (re-align a bad repeated chorus in a window). Show table: lyric line -> frame -> start time, one frame per line or pair, before building.
2. Write every lyric in Devanagari (user corrects spellings); split each line into a word tower of 2-4 short rows (e.g. आशिक था / बावळा / बणाया / तेरे प्यार नै रै), one Devanagari word per sung word so each has its own time.
3. For every frame draw a y-grid and find its clean band (plain sky, haze, wall, water) inside x 130-950 and roughly y 150-800 of 1080x1920. Never text on a face, hands or hair. Mark each band LIGHT or DARK from brightness.
4. Look: Rozha One, centred, each row scaled to fill the same width (justified tower, rows capped so a single word doesn't get huge, line height ~0.9). LIGHT bands: deep crimson (#b3262e fading to #7c121b) with soft dark-red drop shadow. DARK bands: warm cream (#fff6e2 -> #f0d6a2) with dark shadow.
5. Each word eases in from an 18 px blur with a slight rise and 1.07 -> 1 scale at its sung time (ease-out cubic). Tower holds until the line is sung, then blurs out before the next frame.
6. Each frame: slow push-in 1.00 -> 1.06 toward the people, 0.8 s soft dissolve into the next, gentle bloom, grain, vignette, one small fitting effect (fireflies, stars, embers, dust, warm light leak). If given Flow clips use their calmest 3-4 s.
7. Audio fade in 0.1 s, out over the last 0.7 s; render 1080x1920 at 30 fps in short chunks with the song.
- Show a contact sheet of stills at the end of EVERY line before the full render.

## Rules
- First run: confirm `ffmpeg -version`, `node -v` and `python3 -c 'import torchaudio'` all work; if the Python bits are missing run `pip install torch torchaudio uroman` (add `librosa` for beats, `faster-whisper` for transcripts, `demucs` for stem separation). Playwright + Chromium are already available.
- Draw everything in code: an HTML canvas page whose `window.renderFrame(t)` is a pure function of time, rendered frame by frame in headless Chrome with `node scripts/render_frames.js --html scene.html --out out.mp4 --w W --h H --fps 30 --dur SECONDS --audio audio.mp3` and encoded with ffmpeg. No stock footage, no image generators, so the look is identical every run.
- Time every word with forced alignment: `python3 scripts/align_words.py audio.mp3 script.txt align.json` (torchaudio MMS_FA; one script line per row; use `--window START END` to re-align a squeezed line). Every pop, cut and caption is driven from align.json. Never guess timings.
- Before the full render, write stills with `node scripts/render_frames.js --html scene.html --stills t1,t2,... --outdir stills`, tile them with `bash scripts/make_stills.sh` or show the PNGs, and wait for the user's feedback. Fix everything in one pass. Ask before overwriting any existing file.
- Render the MP4 with the original audio, then make a 720p copy under 20 MB with `bash scripts/whatsapp_copy.sh out.mp4`.
