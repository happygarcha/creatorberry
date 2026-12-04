---
name: neon-outline
description: Use to trace a glowing neon outline around the speaker on every frame, with neon-sign words for key points and a darkened background.
---

# /neon-outline
Input: a 9:16 talking-head clip.

## Method
1. Segment the speaker per frame, extract the outline (matte edge, smoothed over frames) and draw a glowing neon line (stacked blurs).
2. Neon-sign style words for key points on their spoken word.
3. Darken the background so the neon pops (not the face).
4. Flicker the neon slightly like a real sign.

## Rules
- First run: confirm `ffmpeg -version`, `node -v` and `python3 -c 'import torchaudio'` all work; if the Python bits are missing run `pip install torch torchaudio uroman` (add `librosa` for beats, `faster-whisper` for transcripts, `demucs` for stem separation). Playwright + Chromium are already available. (`faster-whisper` for transcripts; `mediapipe`/`rembg` where the method cuts the person out.)
- Transcribe the user's audio with word-level timings (`python3 scripts/transcribe.py clip.mp4 words.json --lang hi|en`) so every graphic lands on the word said.
- Keep text out of the top 250 px and the bottom 420 px (Instagram buttons and caption).
- Render a 1080x1920 MP4 at 30 fps with the user's original audio, plus a 720p copy under 20 MB (`bash scripts/whatsapp_copy.sh`). Never re-grade or filter the face unless this skill says so.
- Show 3 snapshots (`bash scripts/make_stills.sh`) before the final render; ask before overwriting files.
- Compose graphics as an HTML canvas via `window.renderFrame(t)` and `node scripts/render_frames.js`, or use ffmpeg filters where simpler.
