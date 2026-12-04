---
name: personal-short-form-reels
description: Use to turn a 9:16 talking-head clip into a fast personal reel: silences and fillers cut, B-roll cutaways every 2-3 s, word-by-word captions, punch-in zooms.
---

# /personal-short-form-reels
Input: a 9:16 talking-head clip.

## Method
1. Cut silences and filler words (um, uh, matlab, basically) using word timings so pacing stays tight.
2. Every 2-3 s cut away to a matching clip from the user's B-roll folder, searched by what is being said (use the `personal-broll-library` index if it exists, else ask for the folder).
3. 2-3 word captions with the current word highlighted.
4. Punch-in zoom (about 1.12x, 6-8 frames ease-out) on key words.

## Rules
- First run: confirm `ffmpeg -version`, `node -v` and `python3 -c 'import torchaudio'` all work; if the Python bits are missing run `pip install torch torchaudio uroman` (add `librosa` for beats, `faster-whisper` for transcripts, `demucs` for stem separation). Playwright + Chromium are already available. (`faster-whisper` for transcripts; `mediapipe`/`rembg` where the method cuts the person out.)
- Transcribe the user's audio with word-level timings (`python3 scripts/transcribe.py clip.mp4 words.json --lang hi|en`) so every graphic lands on the word said.
- Keep text out of the top 250 px and the bottom 420 px (Instagram buttons and caption).
- Render a 1080x1920 MP4 at 30 fps with the user's original audio, plus a 720p copy under 20 MB (`bash scripts/whatsapp_copy.sh`). Never re-grade or filter the face unless this skill says so.
- Show 3 snapshots (`bash scripts/make_stills.sh`) before the final render; ask before overwriting files.
- Compose graphics as an HTML canvas via `window.renderFrame(t)` and `node scripts/render_frames.js`, or use ffmpeg filters where simpler.
