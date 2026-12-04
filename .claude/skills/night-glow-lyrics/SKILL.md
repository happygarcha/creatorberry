---
name: night-glow-lyrics
description: Use to make a 16:9 night-blue lyric video from a song, lyrics and 2-4 emotional clips: shot table matching lines to moments, Instagram-post dive into the title, tracked-caps + huge serif key word lyrics (Dooron Dooron style).
---

# /night-glow-lyrics
Inputs: song MP3, lyrics, 2-4 emotional clips, song title + artists.

## Method
1. Demucs vocals; force-align every word; beats; read lyrics, tell the story in one line before building.
2. Watch every clip at 2 fps; list usable moments (time range + what happens). Map each line to the matching moment in a shot table; never reuse a moment.
3. One look: night-blue grade, glowing whites, soft light motes, slow push-ins, crossfades. One font family: Inter 300 tracked caps for small words, Instrument Serif italic for lyrics; white with soft blue glow and dark shadow under text.
4. Opening: first clip quiet, no text; then an Instagram post of clip 2 (likes, lyric as caption, hashtag) that the camera dives into, landing on the title in big glowing serif with artists in small caps.
5. Key lines: hierarchy block in empty space beside people (small caps row, one huge serif key word, medium row) entering with slide/rise/scale/letter fade on sung words. In-between lines: simple centred bottom line. Mix both.
6. Meaning moments: split lines like mitti/pari into a grey dusty word and a glowing word with sparkles; "dooron dooron" drifts apart letter by letter; last line (kahan main) dissolves into light.
7. Dim any blown-out clip moment (brightness + contrast per shot) so text wins. Short audio fade, 1920x1080 at 30 fps.

## Rules
- First run: confirm `ffmpeg -version`, `node -v` and `python3 -c 'import torchaudio'` all work; if the Python bits are missing run `pip install torch torchaudio uroman` (add `librosa` for beats, `faster-whisper` for transcripts, `demucs` for stem separation). Playwright + Chromium are already available.
- Draw everything in code: an HTML canvas page whose `window.renderFrame(t)` is a pure function of time, rendered frame by frame in headless Chrome with `node scripts/render_frames.js --html scene.html --out out.mp4 --w W --h H --fps 30 --dur SECONDS --audio audio.mp3` and encoded with ffmpeg. No stock footage, no image generators, so the look is identical every run.
- Time every word with forced alignment: `python3 scripts/align_words.py audio.mp3 script.txt align.json` (torchaudio MMS_FA; one script line per row; use `--window START END` to re-align a squeezed line). Every pop, cut and caption is driven from align.json. Never guess timings.
- Before the full render, write stills with `node scripts/render_frames.js --html scene.html --stills t1,t2,... --outdir stills`, tile them with `bash scripts/make_stills.sh` or show the PNGs, and wait for the user's feedback. Fix everything in one pass. Ask before overwriting any existing file.
- Render the MP4 with the original audio, then make a 720p copy under 20 MB with `bash scripts/whatsapp_copy.sh out.mp4`.
