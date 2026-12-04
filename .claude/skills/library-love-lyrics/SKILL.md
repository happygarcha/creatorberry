---
name: library-love-lyrics
description: Use to make a soft 16:9 anime lyric video from a song, lyrics and 11 clips telling a library meet-cute (eye contact, collision, walk away, look back) with handwritten blur-in lyrics (Rehbara style).
---

# /library-love-lyrics
Inputs: song MP3 (30-40 s), lyrics, 11 clips.

> Exception to the no-generated-images rule: the ONLY generated images/clips are the ones the user makes from the prompts in this skill. Lyrics, light, motion and render are done in code. If an image or clip is missing, ask for it; never use a placeholder. Never re-grade the user's generated clips except where this skill says so.

## Method
1. Demucs vocals; force-align. One clip per lyric line in story order (shelf -> eye contact -> collision -> books -> smile -> walk away -> she looks back -> he looks back -> both leave). Show table: line -> clip -> time.
2. Darken the top third of every frame slightly so lyrics sit in calm space. If a clip has a dark bar or wrong framing, zoom from the bottom so faces stay in frame.
3. Lyrics handwritten (Nothing You Could Do), small lines; key words like "rehbara"/"tumse" bigger in Sacramento; each word blurring in at its sung time. Move each line left or right so it never sits over a face.
4. Soft crossfades, floating dust in light beams, slow push on eye-contact and look-back shots. End on the empty library. 1920x1080.

## Rules
- First run: confirm `ffmpeg -version`, `node -v` and `python3 -c 'import torchaudio'` all work; if the Python bits are missing run `pip install torch torchaudio uroman` (add `librosa` for beats, `faster-whisper` for transcripts, `demucs` for stem separation). Playwright + Chromium are already available.
- Draw everything in code: an HTML canvas page whose `window.renderFrame(t)` is a pure function of time, rendered frame by frame in headless Chrome with `node scripts/render_frames.js --html scene.html --out out.mp4 --w W --h H --fps 30 --dur SECONDS --audio audio.mp3` and encoded with ffmpeg. No stock footage, no image generators, so the look is identical every run.
- Time every word with forced alignment: `python3 scripts/align_words.py audio.mp3 script.txt align.json` (torchaudio MMS_FA; one script line per row; use `--window START END` to re-align a squeezed line). Every pop, cut and caption is driven from align.json. Never guess timings.
- Before the full render, write stills with `node scripts/render_frames.js --html scene.html --stills t1,t2,... --outdir stills`, tile them with `bash scripts/make_stills.sh` or show the PNGs, and wait for the user's feedback. Fix everything in one pass. Ask before overwriting any existing file.
- Render the MP4 with the original audio, then make a 720p copy under 20 MB with `bash scripts/whatsapp_copy.sh out.mp4`.
