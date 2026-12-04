---
name: youtube-clips
description: Use to find the 5 best 30-60 s moments in a long 16:9 YouTube video or link and turn each into a captioned 9:16 clip with a title card, following the speaker's face.
---

# /youtube-clips
Input: a long 16:9 video or a YouTube link.

## Method
1. Download if given a link (`yt-dlp`), transcribe the full video with word timings.
2. Score every moment for hook strength, a complete thought, and energy (voice loudness, pace, laughter). Pick the top 5, each 30-60 s, starting on a strong first line and ending on a finished thought; list them with timestamps and a one-line reason.
3. Reframe each to 9:16 by following the speaker's face (face detection per frame, smoothed crop path; never jittery).
4. Add 2-3 word captions (current word highlighted) and a title card per clip.

## Rules
- First run: confirm `ffmpeg -version`, `node -v` and `python3 -c 'import torchaudio'` all work; if the Python bits are missing run `pip install torch torchaudio uroman` (add `librosa` for beats, `faster-whisper` for transcripts, `demucs` for stem separation). Playwright + Chromium are already available. (`faster-whisper` for transcripts; `mediapipe`/`rembg` where the method cuts the person out.)
- Transcribe the user's audio with word-level timings (`python3 scripts/transcribe.py clip.mp4 words.json --lang hi|en`) so every graphic lands on the word said.
- Keep text out of the top 250 px and the bottom 420 px (Instagram buttons and caption).
- Render each clip as 1080x1920 MP4 at 30 fps with the original audio. Never re-grade or filter the face unless this skill says so.
- Show 3 snapshots (`bash scripts/make_stills.sh`) before the final render; ask before overwriting files.
- Compose graphics as an HTML canvas via `window.renderFrame(t)` and `node scripts/render_frames.js`, or use ffmpeg filters where simpler.
