---
name: match-cut
description: Use to make a match-cut reel: the same keyword shown on different pages (web page, document, poster) landing in exactly the same spot and size on screen, cut on the voice's beat.
---

# /match-cut
Input: a 9:16 talking-head clip.

## Method
1. Find the repeated keyword in the script (word timings).
2. For each repeat show a different background (web page, document, poster) containing that word (the user supplies or confirms the assets; otherwise draw them as HTML pages).
3. Detect each word's bounding box (render the HTML and measure it) and align every version to the same position and size so the cut is seamless.
4. Cut on the beat of the voice, on the word's onset.

## Rules
- First run: confirm `ffmpeg -version`, `node -v` and `python3 -c 'import torchaudio'` all work; if the Python bits are missing run `pip install torch torchaudio uroman` (add `librosa` for beats, `faster-whisper` for transcripts, `demucs` for stem separation). Playwright + Chromium are already available. (`faster-whisper` for transcripts; `mediapipe`/`rembg` where the method cuts the person out.)
- Transcribe the user's audio with word-level timings (`python3 scripts/transcribe.py clip.mp4 words.json --lang hi|en`) so every graphic lands on the word said.
- Keep text out of the top 250 px and the bottom 420 px (Instagram buttons and caption).
- Render a 1080x1920 MP4 at 30 fps with the user's original audio, plus a 720p copy under 20 MB (`bash scripts/whatsapp_copy.sh`). Never re-grade or filter the face unless this skill says so.
- Show 3 snapshots (`bash scripts/make_stills.sh`) before the final render; ask before overwriting files.
- Compose graphics as an HTML canvas via `window.renderFrame(t)` and `node scripts/render_frames.js`, or use ffmpeg filters where simpler.
