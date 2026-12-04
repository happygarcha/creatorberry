---
name: triptych-timecode
description: Use to arrange three clips as three vertical panels, each with its own live timecode, highlighting the speaking panel and syncing the clips by audio.
---

# /triptych-timecode
Input: three clips.

## Method
1. Arrange three clips in three vertical panels (360 px wide each), each cropped to fill.
2. Separate timecode per panel (burned in).
3. Highlight the speaking panel (border/brightness by per-panel voice loudness).
4. Sync the clips by audio (cross-correlation of audio tracks to find offsets).

## Rules
- First run: confirm `ffmpeg -version`, `node -v` and `python3 -c 'import torchaudio'` all work; if the Python bits are missing run `pip install torch torchaudio uroman` (add `librosa` for beats, `faster-whisper` for transcripts, `demucs` for stem separation). Playwright + Chromium are already available. (`faster-whisper` for transcripts; `mediapipe`/`rembg` where the method cuts the person out.)
- Transcribe the user's audio with word-level timings (`python3 scripts/transcribe.py clip.mp4 words.json --lang hi|en`) so every graphic lands on the word said.
- Keep text out of the top 250 px and the bottom 420 px (Instagram buttons and caption).
- Render a 1080x1920 MP4 at 30 fps with the user's original audio, plus a 720p copy under 20 MB (`bash scripts/whatsapp_copy.sh`). Never re-grade or filter the face unless this skill says so.
- Show 3 snapshots (`bash scripts/make_stills.sh`) before the final render; ask before overwriting files.
- Compose graphics as an HTML canvas via `window.renderFrame(t)` and `node scripts/render_frames.js`, or use ffmpeg filters where simpler.
