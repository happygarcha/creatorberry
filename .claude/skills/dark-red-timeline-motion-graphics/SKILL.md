---
name: dark-red-timeline-motion-graphics
description: Use for a dark red-tinted reel with a blinking REC dot, running timecode, an editing-timeline bar with a moving playhead and bold red keywords.
---

# /dark-red-timeline-motion-graphics
Input: a 9:16 talking-head clip.

## Method
1. Grade the footage dark with a red tint (this skill DOES grade the footage; apply it uniformly via ffmpeg `colorbalance`/`curves`).
2. Blinking REC dot and running timecode.
3. Editing-timeline bar along the bottom (above the 420 px zone) with a moving playhead.
4. Bold red keywords for the main points on their spoken word.

## Rules
- First run: confirm `ffmpeg -version`, `node -v` and `python3 -c 'import torchaudio'` all work; if the Python bits are missing run `pip install torch torchaudio uroman` (add `librosa` for beats, `faster-whisper` for transcripts, `demucs` for stem separation). Playwright + Chromium are already available. (`faster-whisper` for transcripts; `mediapipe`/`rembg` where the method cuts the person out.)
- Transcribe the user's audio with word-level timings (`python3 scripts/transcribe.py clip.mp4 words.json --lang hi|en`) so every graphic lands on the word said.
- Keep text out of the top 250 px and the bottom 420 px (Instagram buttons and caption).
- Render a 1080x1920 MP4 at 30 fps with the user's original audio, plus a 720p copy under 20 MB (`bash scripts/whatsapp_copy.sh`). This skill grades the footage dark red by design; apply it uniformly.
- Show 3 snapshots (`bash scripts/make_stills.sh`) before the final render; ask before overwriting files.
- Compose graphics as an HTML canvas via `window.renderFrame(t)` and `node scripts/render_frames.js`, or use ffmpeg filters where simpler.
