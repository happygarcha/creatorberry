---
name: particle-text
description: Use to build a key word or short phrase out of scattered dots pulled into the letter shapes on the beat, held, then blown apart, in the user's brand colours.
---

# /particle-text
Input: a 9:16 talking-head clip.

## Method
1. Pick a key word or short phrase (word timings).
2. Scatter particles across the frame, then pull them into the letter shapes (sample the glyph mask; assign targets by sorted order for a clean fly-in).
3. Hold the word, then blow it apart on the next beat.
4. Match particle colour to the user's brand colours (ask if unknown).

## Rules
- First run: confirm `ffmpeg -version`, `node -v` and `python3 -c 'import torchaudio'` all work; if the Python bits are missing run `pip install torch torchaudio uroman` (add `librosa` for beats, `faster-whisper` for transcripts, `demucs` for stem separation). Playwright + Chromium are already available. (`faster-whisper` for transcripts; `mediapipe`/`rembg` where the method cuts the person out.)
- Transcribe the user's audio with word-level timings (`python3 scripts/transcribe.py clip.mp4 words.json --lang hi|en`) so every graphic lands on the word said.
- Keep text out of the top 250 px and the bottom 420 px (Instagram buttons and caption).
- Render a 1080x1920 MP4 at 30 fps with the user's original audio, plus a 720p copy under 20 MB (`bash scripts/whatsapp_copy.sh`). Never re-grade or filter the face unless this skill says so.
- Show 3 snapshots (`bash scripts/make_stills.sh`) before the final render; ask before overwriting files.
- Compose graphics as an HTML canvas via `window.renderFrame(t)` and `node scripts/render_frames.js`, or use ffmpeg filters where simpler.
