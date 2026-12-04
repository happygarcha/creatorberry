---
name: particle-chart
description: Use to turn data the speaker mentions into a bar chart built from thousands of particles that pour down and settle into bars of the right heights.
---

# /particle-chart
Input: a 9:16 talking-head clip.

## Method
1. Take the data mentioned (or a small table the user gives); confirm the numbers.
2. Drop thousands of small particles that settle into bars of exactly proportional heights (physics-lite: fall, bounce, settle; deterministic by seed so frames are pure functions of time).
3. Label each bar once it settles.
4. Keep the chart in the upper half so the face stays visible.

## Rules
- First run: confirm `ffmpeg -version`, `node -v` and `python3 -c 'import torchaudio'` all work; if the Python bits are missing run `pip install torch torchaudio uroman` (add `librosa` for beats, `faster-whisper` for transcripts, `demucs` for stem separation). Playwright + Chromium are already available. (`faster-whisper` for transcripts; `mediapipe`/`rembg` where the method cuts the person out.)
- Transcribe the user's audio with word-level timings (`python3 scripts/transcribe.py clip.mp4 words.json --lang hi|en`) so every graphic lands on the word said.
- Keep text out of the top 250 px and the bottom 420 px (Instagram buttons and caption).
- Render a 1080x1920 MP4 at 30 fps with the user's original audio, plus a 720p copy under 20 MB (`bash scripts/whatsapp_copy.sh`). Never re-grade or filter the face unless this skill says so.
- Show 3 snapshots (`bash scripts/make_stills.sh`) before the final render; ask before overwriting files.
- Compose graphics as an HTML canvas via `window.renderFrame(t)` and `node scripts/render_frames.js`, or use ffmpeg filters where simpler.
