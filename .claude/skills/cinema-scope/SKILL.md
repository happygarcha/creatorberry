---
name: cinema-scope
description: Use for a 2.39:1 cinemascope look with black bars, film grain, a warm film grade, a serif title card and slow cinematic punch-ins.
---

# /cinema-scope
Input: a 9:16 talking-head clip.

## Method
1. Add black bars for a 2.39:1 frame inside the 1080x1920 canvas (visible picture 1080x452; centre it).
2. Film grain and a warm film grade (this skill grades by design).
3. Open with a serif title card for the topic.
4. Slow cinematic punch-ins (1.00 -> 1.08).

## Rules
- First run: confirm `ffmpeg -version`, `node -v` and `python3 -c 'import torchaudio'` all work; if the Python bits are missing run `pip install torch torchaudio uroman` (add `librosa` for beats, `faster-whisper` for transcripts, `demucs` for stem separation). Playwright + Chromium are already available. (`faster-whisper` for transcripts; `mediapipe`/`rembg` where the method cuts the person out.)
- Transcribe the user's audio with word-level timings (`python3 scripts/transcribe.py clip.mp4 words.json --lang hi|en`) so every graphic lands on the word said.
- Keep text out of the top 250 px and the bottom 420 px (Instagram buttons and caption).
- Render a 1080x1920 MP4 at 30 fps with the user's original audio, plus a 720p copy under 20 MB (`bash scripts/whatsapp_copy.sh`). This skill adds a warm film grade by design.
- Show 3 snapshots (`bash scripts/make_stills.sh`) before the final render; ask before overwriting files.
- Compose graphics as an HTML canvas via `window.renderFrame(t)` and `node scripts/render_frames.js`, or use ffmpeg filters where simpler.
