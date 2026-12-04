---
name: red-sun-lyrics
description: Use to make a quiet aching 16:9 lyric video: crumpled indigo paper, huge crimson disc, bare black tree losing a red leaf per line, tiny ink drawing per line, red calligraphy lyrics (Kaisey Jiyun style; plus a 9:16 version).
---

# /red-sun-lyrics
Inputs: song MP3 (30-60 s), lyrics, song title, artist name.

## Method
1. Demucs vocals; force-align exactly as written. Pick one tiny picture per line (tear, two people holding hands, rain cloud, heart, sunrise, crescent, broken heart, shooting star, question mark); show the list.
2. Background: crumpled indigo paper (#141A78 -> #0D1158) with soft fold lines and drifting light beams. Huge crimson disc (#E5334A, warmer glowing centre) rises in the first seconds and pulses very slightly with the song.
3. Tree: bare black tree grows from the ground line in front of the disc during the title, branch by branch. A small hunched figure sits under it in thin line art. Red leaves on the branches; one falls on every lyric line and settles on the ground, so the tree is nearly empty at the end.
4. Inside the disc the picture for each line draws itself in thin black ink as sung, holds, fades before the next. Small and simple, like a thought.
5. Lyrics: flowing red calligraphy (Great Vibes) in the empty side of the frame, a small line above and key word bigger below (lighter pink for small words); each word blurs in exactly when sung. Title in the same script, artist under it in thin condensed caps (Saira Extra Condensed), fading out before the first line.
6. Ending: last leaf falls, lyrics clear, slow fade to black. Light paper grain, short audio fade, 1920x1080 at 30 fps plus a 9:16 version with disc and tree on top and lyrics below.

## Rules
- First run: confirm `ffmpeg -version`, `node -v` and `python3 -c 'import torchaudio'` all work; if the Python bits are missing run `pip install torch torchaudio uroman` (add `librosa` for beats, `faster-whisper` for transcripts, `demucs` for stem separation). Playwright + Chromium are already available.
- Draw everything in code: an HTML canvas page whose `window.renderFrame(t)` is a pure function of time, rendered frame by frame in headless Chrome with `node scripts/render_frames.js --html scene.html --out out.mp4 --w W --h H --fps 30 --dur SECONDS --audio audio.mp3` and encoded with ffmpeg. No stock footage, no image generators, so the look is identical every run.
- Time every word with forced alignment: `python3 scripts/align_words.py audio.mp3 script.txt align.json` (torchaudio MMS_FA; one script line per row; use `--window START END` to re-align a squeezed line). Every pop, cut and caption is driven from align.json. Never guess timings.
- Before the full render, write stills with `node scripts/render_frames.js --html scene.html --stills t1,t2,... --outdir stills`, tile them with `bash scripts/make_stills.sh` or show the PNGs, and wait for the user's feedback. Fix everything in one pass. Ask before overwriting any existing file.
- Render the MP4 with the original audio, then make a 720p copy under 20 MB with `bash scripts/whatsapp_copy.sh out.mp4`.
