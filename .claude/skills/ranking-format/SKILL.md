---
name: ranking-format
description: Use to turn a talking-head clip into a tier-list reel: items ranked one by one S to F, cards sliding into rows with grade pops and sounds.
---

# /ranking-format
Input: a 9:16 talking-head clip.

## Method
1. Read the items and the user's ranking from what is said (word timings); confirm the list with the user if any item is unclear.
2. Show a tier board (S, A, B, C, D, F rows) with each item card sliding into its row on the word.
3. Pop a big letter grade with a sound cue for each placement.
4. End on the full board. Keep the board in the upper area so the face stays visible.

## Rules
- First run: confirm `ffmpeg -version`, `node -v` and `python3 -c 'import torchaudio'` all work; if the Python bits are missing run `pip install torch torchaudio uroman` (add `librosa` for beats, `faster-whisper` for transcripts, `demucs` for stem separation). Playwright + Chromium are already available. (`faster-whisper` for transcripts; `mediapipe`/`rembg` where the method cuts the person out.)
- Transcribe the user's audio with word-level timings (`python3 scripts/transcribe.py clip.mp4 words.json --lang hi|en`) so every graphic lands on the word said.
- Keep text out of the top 250 px and the bottom 420 px (Instagram buttons and caption).
- Render a 1080x1920 MP4 at 30 fps with the user's original audio, plus a 720p copy under 20 MB (`bash scripts/whatsapp_copy.sh`). Never re-grade or filter the face unless this skill says so.
- Show 3 snapshots (`bash scripts/make_stills.sh`) before the final render; ask before overwriting files.
- Compose graphics as an HTML canvas via `window.renderFrame(t)` and `node scripts/render_frames.js`, or use ffmpeg filters where simpler.
