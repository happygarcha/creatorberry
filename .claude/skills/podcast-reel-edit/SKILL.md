---
name: podcast-reel-edit
description: Use to make a tight podcast-style reel: pauses over 0.3 s cut, fixed headline bar with the topic, wide/1.2x punch-in alternating per sentence, clean captions with a yellow active word.
---

# /podcast-reel-edit
Input: a 9:16 talking-head clip.

## Method
1. Cut every pause longer than 0.3 s (word timings) with a tiny audio crossfade to avoid clicks.
2. Fixed headline bar with the topic (placed below the 250 px safe zone).
3. Alternate between wide and a punched-in 1.2x framing every sentence (cut, not zoom).
4. Clean white captions with a yellow active word.

## Rules
- First run: confirm `ffmpeg -version`, `node -v` and `python3 -c 'import torchaudio'` all work; if the Python bits are missing run `pip install torch torchaudio uroman` (add `librosa` for beats, `faster-whisper` for transcripts, `demucs` for stem separation). Playwright + Chromium are already available. (`faster-whisper` for transcripts; `mediapipe`/`rembg` where the method cuts the person out.)
- Transcribe the user's audio with word-level timings (`python3 scripts/transcribe.py clip.mp4 words.json --lang hi|en`) so every graphic lands on the word said.
- Keep text out of the top 250 px and the bottom 420 px (Instagram buttons and caption).
- Render a 1080x1920 MP4 at 30 fps with the user's original audio, plus a 720p copy under 20 MB (`bash scripts/whatsapp_copy.sh`). Never re-grade or filter the face unless this skill says so.
- Show 3 snapshots (`bash scripts/make_stills.sh`) before the final render; ask before overwriting files.
- Compose graphics as an HTML canvas via `window.renderFrame(t)` and `node scripts/render_frames.js`, or use ffmpeg filters where simpler.
