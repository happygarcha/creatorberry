---
name: red-silhouette-lyrics
description: Use to make a still cinematic 16:9 lyric video of orange-red silhouettes on charcoal green film with one small serif phrase, beat cuts and dry-brush light strokes (Afsos style) from a song and lyrics with | phrase marks.
---

# /red-silhouette-lyrics
Inputs: song MP3 (40-60 s), lyrics with | marking each phrase split, song title.

## Method
1. Demucs vocals; force-align exactly as written; split at the | marks into short phrases, one at a time on screen; beats via `beats.py`; write a shot table: phrase, shot, any brush stroke.
2. Background: flat charcoal green #1F2622 with a faint soft light in the middle, old-film dust specks, thin vertical scratches flickering 1-2 frames, fine grain. No gradients on figures, no other colours.
3. Figures: two ORIGINAL silhouettes drawn in code (a guitarist playing, a man standing still) in flat orange-red #E0462E with light paper grain and the guitar body slightly darker. NEVER trace a real person or a frame from another video. They stand apart and never touch.
4. Shots: hard cuts on the beat, no fades, no camera moves. Framings: both figures wide, guitarist medium, man medium in profile, guitarist close, very close on guitar neck and strings. Leave some phrases completely empty, just text on the green.
5. Lyrics: one small serif line (EB Garamond ~54 px) off-white, always centred (even over a figure); cuts on with its phrase and off at its end, NO animation.
6. Light strokes: a few times, a dry-brush stroke of green, pink or red paint sweeps across on a strong beat, drawn on along its length with rough bristle edges, then gone. Rare, so each is an event.
7. Ending: last phrase alone on the green, a final silhouette holds, audio fades over 0.5 s. 1920x1080 at **24 fps** with the song.

## Rules
- First run: confirm `ffmpeg -version`, `node -v` and `python3 -c 'import torchaudio'` all work; if the Python bits are missing run `pip install torch torchaudio uroman` (add `librosa` for beats, `faster-whisper` for transcripts, `demucs` for stem separation). Playwright + Chromium are already available.
- Draw everything in code: an HTML canvas page whose `window.renderFrame(t)` is a pure function of time, rendered frame by frame in headless Chrome with `node scripts/render_frames.js --html scene.html --out out.mp4 --w W --h H --fps 30 --dur SECONDS --audio audio.mp3` and encoded with ffmpeg. No stock footage, no image generators, so the look is identical every run.
- Time every word with forced alignment: `python3 scripts/align_words.py audio.mp3 script.txt align.json` (torchaudio MMS_FA; one script line per row; use `--window START END` to re-align a squeezed line). Every pop, cut and caption is driven from align.json. Never guess timings.
- Before the full render, write stills with `node scripts/render_frames.js --html scene.html --stills t1,t2,... --outdir stills`, tile them with `bash scripts/make_stills.sh` or show the PNGs, and wait for the user's feedback. Fix everything in one pass. Ask before overwriting any existing file.
- Render the MP4 with the original audio, then make a 720p copy under 20 MB with `bash scripts/whatsapp_copy.sh out.mp4`.
