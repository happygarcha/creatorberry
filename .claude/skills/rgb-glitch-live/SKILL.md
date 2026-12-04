---
name: rgb-glitch-live
description: Use for RGB channel splits on emphasis words, torn horizontal slices and a live news chyron bar with the topic, kept short so the face stays readable.
---

# /rgb-glitch-live
Input: a 9:16 talking-head clip.

## Method
1. Offset the red and blue channels on emphasis words (`rgbashift` or canvas channel split).
2. Tear the frame into horizontal slices that shift for a few frames.
3. Run a live chyron bar along the bottom (above the 420 px zone) with the topic.
4. Keep glitches short (<= 6 frames) so the face stays readable.

## Rules
- First run: confirm `ffmpeg -version`, `node -v` and `python3 -c 'import torchaudio'` all work; if the Python bits are missing run `pip install torch torchaudio uroman` (add `librosa` for beats, `faster-whisper` for transcripts, `demucs` for stem separation). Playwright + Chromium are already available. (`faster-whisper` for transcripts; `mediapipe`/`rembg` where the method cuts the person out.)
- Transcribe the user's audio with word-level timings (`python3 scripts/transcribe.py clip.mp4 words.json --lang hi|en`) so every graphic lands on the word said.
- Keep text out of the top 250 px and the bottom 420 px (Instagram buttons and caption).
- Render a 1080x1920 MP4 at 30 fps with the user's original audio, plus a 720p copy under 20 MB (`bash scripts/whatsapp_copy.sh`). Glitch effects are intentional and short; the base footage is not re-graded.
- Show 3 snapshots (`bash scripts/make_stills.sh`) before the final render; ask before overwriting files.
- Compose graphics as an HTML canvas via `window.renderFrame(t)` and `node scripts/render_frames.js`, or use ffmpeg filters where simpler.
