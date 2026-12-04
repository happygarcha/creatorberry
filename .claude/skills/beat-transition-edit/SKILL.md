---
name: beat-transition-edit
description: Use to make the trending beat edit: the user's dance video in smooth slow motion cutting to photos on every music hit with zoom-blur dissolves and a warm film grade, copied from a reference reel.
---

# /beat-transition-edit
Inputs: model video, 3+ photos, song MP3, reference reel.

## Method
1. Analyse the reference reel at 2 fps (`ffmpeg -i ref.mp4 -vf fps=2 f_%04d.png`): every transition, hold time per shot, the beat it cuts on, the colour grade.
2. Beats and hits in the song with `scripts/beats.py`; cut on the same grid as the reference (usually every hit).
3. Play the user's video in smooth slow motion (half speed; interpolate with `minterpolate` if 30 fps) on ONE continuous clock so motion carries on every time it returns.
4. Alternate with the photos on each hit; each photo keeps its own slow zoom that continues on every return.
5. Short zoom-blur dissolve on each cut; the reference's grade (warm film: lift blacks, soften whites, warm tint, vignette, fine grain) - applied to photos/transitions, not to the face footage unless the reference grade is requested.
6. Song as the audio, 9:16 1080x1920. Show a contact sheet first, then render.

## Rules
- Transcribe the user's audio with word-level timings (`python3 scripts/transcribe.py`) so every graphic lands on the word said.
- Keep text out of the top 250 px and the bottom 420 px (Instagram buttons and caption).
- Render 1080x1920 MP4 at 30 fps with the user's original audio. Never re-grade or filter the face unless this skill says so.
- Show 3 snapshots before the final render; ask before overwriting files.
- First run: confirm `ffmpeg -version`, `node -v` and `python3 -c 'import torchaudio'` all work; if the Python bits are missing run `pip install torch torchaudio uroman` (add `librosa` for beats, `faster-whisper` for transcripts, `demucs` for stem separation). Playwright + Chromium are already available. (Frame composition via `scripts/render_frames.js` or ffmpeg filters, whichever fits.)
