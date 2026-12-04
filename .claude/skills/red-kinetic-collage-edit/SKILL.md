---
name: red-kinetic-collage-edit
description: Use for black-and-white high-contrast footage with cut-out collage text, paper textures, one glowing red word per sentence and shake/zoom on emphasis words.
---

# /red-kinetic-collage-edit
Input: a 9:16 talking-head clip.

## Method
1. Turn the footage black and white with strong contrast (this skill grades by design).
2. Cut-out collage text and paper textures.
3. One key word per sentence glows red.
4. Quick shake and zoom on emphasis words.

## Rules
- First run: confirm `ffmpeg -version`, `node -v` and `python3 -c 'import torchaudio'` all work; if the Python bits are missing run `pip install torch torchaudio uroman` (add `librosa` for beats, `faster-whisper` for transcripts, `demucs` for stem separation). Playwright + Chromium are already available. (`faster-whisper` for transcripts; `mediapipe`/`rembg` where the method cuts the person out.)
- Transcribe the user's audio with word-level timings (`python3 scripts/transcribe.py clip.mp4 words.json --lang hi|en`) so every graphic lands on the word said.
- Keep text out of the top 250 px and the bottom 420 px (Instagram buttons and caption).
- Render a 1080x1920 MP4 at 30 fps with the user's original audio, plus a 720p copy under 20 MB (`bash scripts/whatsapp_copy.sh`). This skill grades the footage black and white by design.
- Show 3 snapshots (`bash scripts/make_stills.sh`) before the final render; ask before overwriting files.
- Compose graphics as an HTML canvas via `window.renderFrame(t)` and `node scripts/render_frames.js`, or use ffmpeg filters where simpler.
