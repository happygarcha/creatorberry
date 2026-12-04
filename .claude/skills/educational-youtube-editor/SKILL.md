---
name: educational-youtube-editor
description: Use to turn a long lesson recording into a clean chaptered 16:9 YouTube edit: mistakes and pauses removed, chapter cards, key-term text, simple diagrams, timestamps for the description.
---

# /educational-youtube-editor
Input: a long 16:9 lesson recording.

## Method
1. Transcribe with word timings. Remove mistakes, retakes (keep the last good take) and long pauses (> 0.6 s).
2. Add chapter cards where the topic changes, and output chapter timestamps (`00:00 Intro` format) for the YouTube description.
3. On-screen text for key terms and simple diagrams where a concept is explained, appearing on the word.
4. Render 1920x1080 instead of 9:16.

## Rules
- First run: confirm `ffmpeg -version`, `node -v` and `python3 -c 'import torchaudio'` all work; if the Python bits are missing run `pip install torch torchaudio uroman` (add `librosa` for beats, `faster-whisper` for transcripts, `demucs` for stem separation). Playwright + Chromium are already available. (`faster-whisper` for transcripts; `mediapipe`/`rembg` where the method cuts the person out.)
- Transcribe the user's audio with word-level timings (`python3 scripts/transcribe.py clip.mp4 words.json --lang hi|en`) so every graphic lands on the word said.
- Keep text inside the title-safe area (10% margin) of the 16:9 frame; the 9:16 Instagram safe zones do not apply here.
- Render 1920x1080 MP4 at 30 fps with the original audio (the 9:16 text safe zones do not apply; keep text inside the title-safe 90%), plus a 720p copy under 20 MB. Never re-grade or filter the face unless this skill says so.
- Show 3 snapshots (`bash scripts/make_stills.sh`) before the final render; ask before overwriting files.
- Compose graphics as an HTML canvas via `window.renderFrame(t)` and `node scripts/render_frames.js`, or use ffmpeg filters where simpler.
