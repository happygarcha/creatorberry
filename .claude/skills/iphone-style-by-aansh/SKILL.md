---
name: iphone-style-by-aansh
description: Use to float frosted iOS-style widgets and sliding notifications (weather, calendar, notes) over the footage for the points the speaker makes, in a light Apple look.
---

# /iphone-style-by-aansh
Input: a 9:16 talking-head clip.

## Method
1. Turn the points into iOS-style widgets (weather, calendar, notes, notifications), drawn in code.
2. Frosted glass, rounded corners and an SF-like font look (use Inter if SF is unavailable).
3. Slide notifications down from the top (below the 250 px zone) as things are mentioned.
4. Keep everything in Apple's light, clean style.

## Rules
- First run: confirm `ffmpeg -version`, `node -v` and `python3 -c 'import torchaudio'` all work; if the Python bits are missing run `pip install torch torchaudio uroman` (add `librosa` for beats, `faster-whisper` for transcripts, `demucs` for stem separation). Playwright + Chromium are already available. (`faster-whisper` for transcripts; `mediapipe`/`rembg` where the method cuts the person out.)
- Transcribe the user's audio with word-level timings (`python3 scripts/transcribe.py clip.mp4 words.json --lang hi|en`) so every graphic lands on the word said.
- Keep text out of the top 250 px and the bottom 420 px (Instagram buttons and caption).
- Render a 1080x1920 MP4 at 30 fps with the user's original audio, plus a 720p copy under 20 MB (`bash scripts/whatsapp_copy.sh`). Never re-grade or filter the face unless this skill says so.
- Show 3 snapshots (`bash scripts/make_stills.sh`) before the final render; ask before overwriting files.
- Compose graphics as an HTML canvas via `window.renderFrame(t)` and `node scripts/render_frames.js`, or use ffmpeg filters where simpler.
