---
name: price-tag-zoom
description: Use to add a slow push-in on a product or face with a price tag card swinging in on the spoken price, optional struck-through old price and a soft cha-ching.
---

# /price-tag-zoom
Input: a 9:16 talking-head clip.

## Method
1. Slowly zoom into the product or face over the whole sentence (1.00 -> 1.10).
2. Float a price tag card that swings in (pendulum ease) when the price is said.
3. Strike through the old price if a discount is mentioned.
4. Add a soft "cha-ching" (synthesised with ffmpeg) at the price word.

## Rules
- First run: confirm `ffmpeg -version`, `node -v` and `python3 -c 'import torchaudio'` all work; if the Python bits are missing run `pip install torch torchaudio uroman` (add `librosa` for beats, `faster-whisper` for transcripts, `demucs` for stem separation). Playwright + Chromium are already available. (`faster-whisper` for transcripts; `mediapipe`/`rembg` where the method cuts the person out.)
- Transcribe the user's audio with word-level timings (`python3 scripts/transcribe.py clip.mp4 words.json --lang hi|en`) so every graphic lands on the word said.
- Keep text out of the top 250 px and the bottom 420 px (Instagram buttons and caption).
- Render a 1080x1920 MP4 at 30 fps with the user's original audio, plus a 720p copy under 20 MB (`bash scripts/whatsapp_copy.sh`). Never re-grade or filter the face unless this skill says so.
- Show 3 snapshots (`bash scripts/make_stills.sh`) before the final render; ask before overwriting files.
- Compose graphics as an HTML canvas via `window.renderFrame(t)` and `node scripts/render_frames.js`, or use ffmpeg filters where simpler.
