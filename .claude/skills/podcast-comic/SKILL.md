---
name: podcast-comic
description: Use to retell a podcast clip as a 9:16 comic book: guest drawn in the studio below, a new comic panel slams in on top for every point, burst words and Hindi speech-bubble captions.
---

# /podcast-comic
Raj Shamani "ladke ko kab jaanoge"-style comic reel.

## Inputs
Podcast clip (MP3/MP4), Devanagari transcript, 1-2 screenshots of guest and studio. First run: confirm `ffmpeg -version`, `node -v` and `python3 -c 'import torchaudio'` all work; if the Python bits are missing run `pip install torch torchaudio uroman` (add `librosa` for beats, `faster-whisper` for transcripts, `demucs` for stem separation). Playwright + Chromium are already available.

## Method
1. Split transcript to one row per point; force-align every word (MMS_FA). If a line looks squeezed, re-align inside its own window (`--window`).
2. Draw the guest as a comic character matching the screenshot (hair, beard, outfit) with the studio behind (bookshelf, Break the Cage poster, framed wall, mic). Lip-sync to the audio; mood per line: calm, smile, angry, sad.
3. Top panel: new comic panel per point (TEST #1, TEST #2 ... FINAL VERDICT), each with its own halftone colour, a drawing for the point and a burst word popping on the key word with a sound effect.
4. Captions: white speech bubble on the seam between panels, 2-3 words, only the spoken word in red, tail pointing at the guest.
5. Everything inside the Instagram safe zone. 1080x1920 at 30 fps.

## Rules
- Draw everything in code: an HTML canvas page whose `window.renderFrame(t)` is a pure function of time, rendered frame by frame in headless Chrome with `node scripts/render_frames.js --html scene.html --out out.mp4 --w W --h H --fps 30 --dur SECONDS --audio audio.mp3` and encoded with ffmpeg. No stock footage, no image generators, so the look is identical every run.
- Time every word with forced alignment: `python3 scripts/align_words.py audio.mp3 script.txt align.json` (torchaudio MMS_FA; one script line per row; use `--window START END` to re-align a squeezed line). Every pop, cut and caption is driven from align.json. Never guess timings.
- Before the full render, write stills with `node scripts/render_frames.js --html scene.html --stills t1,t2,... --outdir stills`, tile them with `bash scripts/make_stills.sh` or show the PNGs, and wait for the user's feedback. Fix everything in one pass. Ask before overwriting any existing file.
- Render the MP4 with the original audio, then make a 720p copy under 20 MB with `bash scripts/whatsapp_copy.sh out.mp4`.
