---
name: anime-reel
description: Use to turn a script and per-line voice MP3s into an anime-style episode with original characters drawn in code, lip-synced mouths, speed lines, impact frames and captions (9:16 and 16:9).
---

# /anime-reel
Anime-style episode with original characters, lip-synced to your voice lines (Zero Se Freelance style).

## Inputs
Script + one voice MP3 per line. First run: confirm `ffmpeg -version`, `node -v` and `python3 -c 'import torchaudio'` all work; if the Python bits are missing run `pip install torch torchaudio uroman` (add `librosa` for beats, `faster-whisper` for transcripts, `demucs` for stem separation). Playwright + Chromium are already available.

## Method
1. Split the script into shots: who speaks, where, the camera move. Show the shot list.
2. Draw each character in anime style (big eyes, thick clean outlines, flat colours with ONE shade tone). Save a character sheet PNG first and reuse the exact same drawing code in every shot.
3. Force-align every voice line. Mouth open/close follows the loudness envelope of that character's voice (RMS per frame, smoothed). Add blinks and small idle motion.
4. On key lines add speed lines, impact frames (1-2 frame inverted flash), screen shake and chibi reactions.
5. Captions: 2-3 words, the spoken word in the speaker's colour. SFX on the hits. No background music unless asked.
6. Render 9:16 (1080x1920) for reels and a 16:9 (1920x1080) copy.

## Rules
- Draw everything in code: an HTML canvas page whose `window.renderFrame(t)` is a pure function of time, rendered frame by frame in headless Chrome with `node scripts/render_frames.js --html scene.html --out out.mp4 --w W --h H --fps 30 --dur SECONDS --audio audio.mp3` and encoded with ffmpeg. No stock footage, no image generators, so the look is identical every run.
- Time every word with forced alignment: `python3 scripts/align_words.py audio.mp3 script.txt align.json` (torchaudio MMS_FA; one script line per row; use `--window START END` to re-align a squeezed line). Every pop, cut and caption is driven from align.json. Never guess timings.
- Before the full render, write stills with `node scripts/render_frames.js --html scene.html --stills t1,t2,... --outdir stills`, tile them with `bash scripts/make_stills.sh` or show the PNGs, and wait for the user's feedback. Fix everything in one pass. Ask before overwriting any existing file.
- Render the MP4 with the original audio, then make a 720p copy under 20 MB with `bash scripts/whatsapp_copy.sh out.mp4`.
