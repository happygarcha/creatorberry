---
name: red-rap-lyrics
description: Use to make a fast red-graded rap lyric video in 4 sections (red glass card, rainy neon street, particle portrait, 3D word tower) from a song, lyrics, rapper photo and reference reels (Hola Amigo style; 9:16 + 16:9).
---

# /red-rap-lyrics
Inputs: rap MP3, lyrics (Devanagari ok), rapper photo, reference reel per section.

## Method
1. Demucs vocals; force-align every word as written; beats/kicks. Split into 4 sections and say which lines go in each.
2. Analyse each reference reel at 2 fps: fonts, sizes, colours, how words appear, the exact ease of each camera move; each section copies its reference.
3. **Section 1 lyrics card**: dark red glass card (cover art, title, artists, star + dots icons) unfolding from a corner page curl; behind it a huge tilted wall of lyric words in deep red drifting slowly. Lines scroll up with ease-in-out; each word goes dim red -> glowing white when sung.
4. **Section 2 rainy street**: dark red night street, city blocks, street lamps with light cones, rain streaks, splash ripples. Each line stands on the ground as 2-3 rows (big bold condensed row, then smaller red neon row flickering on), word by word on the voice, rippling reflection on the wet road. Slow push-in.
5. **Section 3 particle portrait**: remove photo background, 20-35k white stipple dots on deep red-black glow; dots fly in, breathe with the beat, drift off with red/white embers. Beside him each line as stacked italic condensed rows (Teko), each row scaled to similar width, words dim grey first and flashing white (keywords red) when sung.
6. **Section 4 word tower**: every word in 3D on a corner, front-face words right-aligned to the corner, some on the side face, key words big and red. On each sung word move the camera (target, yaw, pitch, roll, distance) to it with ease-in-out; pull back to show the whole tower at the end of the verse.
7. End on the last ad-lib as a huge white condensed word (DAMN!) slamming in with a shake and red echo trails. Mask and mute any swear words the user names: show first letter + *** and replace only the voice with the instrumental stem at that moment.
8. Red flash/zoom-blur cuts between sections, grain + vignette, 30 fps. Render 1080x1920 AND 1920x1080.

## Rules
- First run: confirm `ffmpeg -version`, `node -v` and `python3 -c 'import torchaudio'` all work; if the Python bits are missing run `pip install torch torchaudio uroman` (add `librosa` for beats, `faster-whisper` for transcripts, `demucs` for stem separation). Playwright + Chromium are already available.
- Draw everything in code: an HTML canvas page whose `window.renderFrame(t)` is a pure function of time, rendered frame by frame in headless Chrome with `node scripts/render_frames.js --html scene.html --out out.mp4 --w W --h H --fps 30 --dur SECONDS --audio audio.mp3` and encoded with ffmpeg. No stock footage, no image generators, so the look is identical every run.
- Time every word with forced alignment: `python3 scripts/align_words.py audio.mp3 script.txt align.json` (torchaudio MMS_FA; one script line per row; use `--window START END` to re-align a squeezed line). Every pop, cut and caption is driven from align.json. Never guess timings.
- Before the full render, write stills with `node scripts/render_frames.js --html scene.html --stills t1,t2,... --outdir stills`, tile them with `bash scripts/make_stills.sh` or show the PNGs, and wait for the user's feedback. Fix everything in one pass. Ask before overwriting any existing file.
- Render the MP4 with the original audio, then make a 720p copy under 20 MB with `bash scripts/whatsapp_copy.sh out.mp4`.
