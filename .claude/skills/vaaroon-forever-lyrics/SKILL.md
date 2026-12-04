---
name: vaaroon-forever-lyrics
description: Use to make a soft 16:9 romantic lyric video from a song, lyrics and 12 Muse-made clips (01-12.mp4), one per line, with an Instagram-post dive into the title over the moon.
---

# /vaaroon-forever-lyrics
Inputs: song MP3 (or 45-60 s clip), lyrics, title + artists, clips 01.mp4-12.mp4.

## Method
1. Demucs vocals; force-align every word exactly as written; beats and every music break. Tell the story in one line and show a table: line -> clip number -> time range before building.
2. Watch every clip at 2 fps. One clip per line in order; use only the part where faces and hands stay clean (drop any frame where a face melts or a hand changes). Mute clip audio; retime each to its line without a stretched look.
3. One look: night-blue grade, glowing whites, light motes, slow push-in per clip, soft crossfades. Inter 300 tracked caps for small words, Instrument Serif italic for lyrics, white with soft blue glow and dark shadow.
4. Find the empty part of each shot and put the lyric there. NEVER over a face, an eye's pupil or joined hands. Mix hierarchy blocks (small caps row + one huge serif key word like VAAROON) with simple centred bottom lines, each word fading in from soft blur when sung.
5. Music break: Instagram post of the moon clip (likes, lyric caption, hashtag) that the camera dives into, landing on the title in big glowing serif with artists in small caps over the moon.
6. Meaning moments: thread line = thin glowing line drawing between words; khushi line = sparkles burst from the key word; last line (naina tore tijori mori hai) = push into the eye and words turn to light.
7. Short audio fade; 1920x1080 at 30 fps.
- If a clip is missing, ask for it; never use a placeholder.

## Rules
- First run: confirm `ffmpeg -version`, `node -v` and `python3 -c 'import torchaudio'` all work; if the Python bits are missing run `pip install torch torchaudio uroman` (add `librosa` for beats, `faster-whisper` for transcripts, `demucs` for stem separation). Playwright + Chromium are already available.
- Draw everything in code: an HTML canvas page whose `window.renderFrame(t)` is a pure function of time, rendered frame by frame in headless Chrome with `node scripts/render_frames.js --html scene.html --out out.mp4 --w W --h H --fps 30 --dur SECONDS --audio audio.mp3` and encoded with ffmpeg. No stock footage, no image generators, so the look is identical every run.
- Time every word with forced alignment: `python3 scripts/align_words.py audio.mp3 script.txt align.json` (torchaudio MMS_FA; one script line per row; use `--window START END` to re-align a squeezed line). Every pop, cut and caption is driven from align.json. Never guess timings.
- Before the full render, write stills with `node scripts/render_frames.js --html scene.html --stills t1,t2,... --outdir stills`, tile them with `bash scripts/make_stills.sh` or show the PNGs, and wait for the user's feedback. Fix everything in one pass. Ask before overwriting any existing file.
- Render the MP4 with the original audio, then make a 720p copy under 20 MB with `bash scripts/whatsapp_copy.sh out.mp4`.
