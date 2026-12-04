---
name: business-short-form-reels
description: Use to make a business reel with docs, decks or screen recordings as B-roll: cut to the right page on the word, highlight the exact line, clean corporate captions, one-line takeaway card.
---

# /business-short-form-reels
Input: a 9:16 talking-head clip.

## Method
1. Ask the user for the documents, slides or screen recordings to use; no placeholders.
2. Cut to the right page/slide when it is mentioned, with a highlight box on the exact line.
3. Clean corporate caption style (sans-serif, white on a subtle dark pill).
4. End with a one-line takeaway card.

## Rules
- First run: confirm `ffmpeg -version`, `node -v` and `python3 -c 'import torchaudio'` all work; if the Python bits are missing run `pip install torch torchaudio uroman` (add `librosa` for beats, `faster-whisper` for transcripts, `demucs` for stem separation). Playwright + Chromium are already available. (`faster-whisper` for transcripts; `mediapipe`/`rembg` where the method cuts the person out.)
- Transcribe the user's audio with word-level timings (`python3 scripts/transcribe.py clip.mp4 words.json --lang hi|en`) so every graphic lands on the word said.
- Keep text out of the top 250 px and the bottom 420 px (Instagram buttons and caption).
- Render a 1080x1920 MP4 at 30 fps with the user's original audio, plus a 720p copy under 20 MB (`bash scripts/whatsapp_copy.sh`). Never re-grade or filter the face unless this skill says so.
- Show 3 snapshots (`bash scripts/make_stills.sh`) before the final render; ask before overwriting files.
- Compose graphics as an HTML canvas via `window.renderFrame(t)` and `node scripts/render_frames.js`, or use ffmpeg filters where simpler.
