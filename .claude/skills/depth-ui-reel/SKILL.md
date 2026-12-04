---
name: depth-ui-reel
description: Use to put floating app UI cards (chat bubbles, stats, browser windows) behind the speaker's head with the body cut out in front, animated on the words they relate to.
---

# /depth-ui-reel
Input: a 9:16 talking-head clip.

## Method
1. Cut the speaker out on every frame (person segmentation: `rembg` with u2net_human_seg or MediaPipe selfie segmentation); save matte PNGs per frame; smooth edges (slight feather, temporal smoothing).
2. Draw clean UI cards (chat bubbles, stats, browser windows) between the background and the person in an HTML canvas.
3. Animate each card in on the word it relates to (from word timings), slight float, soft shadow.
4. Composite order: original frame as background -> UI cards -> person matte on top, so the UI sits behind the head.

## Rules
- First run: confirm `ffmpeg -version`, `node -v` and `python3 -c 'import torchaudio'` all work; if the Python bits are missing run `pip install torch torchaudio uroman` (add `librosa` for beats, `faster-whisper` for transcripts, `demucs` for stem separation). Playwright + Chromium are already available. (`faster-whisper` for transcripts; `mediapipe`/`rembg` where the method cuts the person out.)
- Transcribe the user's audio with word-level timings (`python3 scripts/transcribe.py clip.mp4 words.json --lang hi|en`) so every graphic lands on the word said.
- Keep text out of the top 250 px and the bottom 420 px (Instagram buttons and caption).
- Render a 1080x1920 MP4 at 30 fps with the user's original audio, plus a 720p copy under 20 MB (`bash scripts/whatsapp_copy.sh`). Never re-grade or filter the face unless this skill says so.
- Show 3 snapshots (`bash scripts/make_stills.sh`) before the final render; ask before overwriting files.
- Compose graphics as an HTML canvas via `window.renderFrame(t)` and `node scripts/render_frames.js`, or use ffmpeg filters where simpler.
