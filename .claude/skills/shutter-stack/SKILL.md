---
name: shutter-stack
description: Use to make a photo-stack reel: polaroid-style cards dropping in at slight angles on a white camera flash, stacking with soft shadows and a shutter sound on every beat.
---

# /shutter-stack
Input: a 9:16 talking-head clip.

## Method
1. Take the photos the user attaches (or grab frames from the clip).
2. On each beat (`scripts/beats.py`) flash white for 2-3 frames and drop a polaroid-style card at a slight random angle (-6 to +6 degrees).
3. Stack cards on top of each other with soft shadows.
4. Add a shutter sound on every drop (synthesise a short click with ffmpeg `aevalsrc`/noise burst) mixed under the voice.

## Rules
- First run: confirm `ffmpeg -version`, `node -v` and `python3 -c 'import torchaudio'` all work; if the Python bits are missing run `pip install torch torchaudio uroman` (add `librosa` for beats, `faster-whisper` for transcripts, `demucs` for stem separation). Playwright + Chromium are already available. (`faster-whisper` for transcripts; `mediapipe`/`rembg` where the method cuts the person out.)
- Transcribe the user's audio with word-level timings (`python3 scripts/transcribe.py clip.mp4 words.json --lang hi|en`) so every graphic lands on the word said.
- Keep text out of the top 250 px and the bottom 420 px (Instagram buttons and caption).
- Render a 1080x1920 MP4 at 30 fps with the user's original audio, plus a 720p copy under 20 MB (`bash scripts/whatsapp_copy.sh`). Never re-grade or filter the face unless this skill says so.
- Show 3 snapshots (`bash scripts/make_stills.sh`) before the final render; ask before overwriting files.
- Compose graphics as an HTML canvas via `window.renderFrame(t)` and `node scripts/render_frames.js`, or use ffmpeg filters where simpler.
