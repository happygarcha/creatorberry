---
name: glass-stat-card
description: Use to show each stated number as a frosted-glass card over the footage with a label and a count-up from zero, sliding out when the speaker moves on.
---

# /glass-stat-card
Input: a 9:16 talking-head clip.

## Method
1. Find every number or stat mentioned (word timings; keep the exact value said).
2. Frosted blurred-glass card over the footage (backdrop blur of the real frame, white 1 px edge, soft shadow) with label and number.
3. Count the number up from zero, finishing exactly as the number is said (ease-out).
4. Slide the card out when the speaker moves on.

## Rules
- First run: confirm `ffmpeg -version`, `node -v` and `python3 -c 'import torchaudio'` all work; if the Python bits are missing run `pip install torch torchaudio uroman` (add `librosa` for beats, `faster-whisper` for transcripts, `demucs` for stem separation). Playwright + Chromium are already available. (`faster-whisper` for transcripts; `mediapipe`/`rembg` where the method cuts the person out.)
- Transcribe the user's audio with word-level timings (`python3 scripts/transcribe.py clip.mp4 words.json --lang hi|en`) so every graphic lands on the word said.
- Keep text out of the top 250 px and the bottom 420 px (Instagram buttons and caption).
- Render a 1080x1920 MP4 at 30 fps with the user's original audio, plus a 720p copy under 20 MB (`bash scripts/whatsapp_copy.sh`). Never re-grade or filter the face unless this skill says so.
- Show 3 snapshots (`bash scripts/make_stills.sh`) before the final render; ask before overwriting files.
- Compose graphics as an HTML canvas via `window.renderFrame(t)` and `node scripts/render_frames.js`, or use ffmpeg filters where simpler.
