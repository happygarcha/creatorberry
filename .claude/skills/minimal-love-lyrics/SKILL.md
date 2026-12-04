---
name: minimal-love-lyrics
description: Use to make a calm minimal 16:9 lyric video on a dark maroon page: stacked type (small script, big coral serif word, small row) with a tiny white line icon drawing itself per line (Tumhare Aane Se style).
---

# /minimal-love-lyrics
Inputs: song MP3 (or clip), lyrics, song title + artist.

## Method
1. Demucs vocals; force-align exactly as written; beats. Per line pick the one key word carrying the feeling and one small icon that shows it.
2. Page: dark maroon with soft lighter glow in the centre, strong vignette, fine film grain, a few slow drifting dust specks. Nothing else; the words are the video.
3. Opening: song title in coral script fades in, then artist in small thin spaced caps, then both fade before the first word.
4. Stacked block centred: lead-in words small white handwritten script, key word huge in coral serif italic (Abril Fatface or Playfair Italic), rest of the line medium white serif below. Each word blurs in and rises a little exactly when sung; the block breathes slightly on the beat.
5. Icons: one thin white line icon per line, drawn stroke by stroke beside the block (door swinging open on "aane", sun on "din", two hearts, paper plane on a dotted arc, clock, couple holding hands), small and diary-like.
6. Between lines the block blurs out and the next blurs in. Short audio fade, 1920x1080 at 30 fps.

## Rules
- First run: confirm `ffmpeg -version`, `node -v` and `python3 -c 'import torchaudio'` all work; if the Python bits are missing run `pip install torch torchaudio uroman` (add `librosa` for beats, `faster-whisper` for transcripts, `demucs` for stem separation). Playwright + Chromium are already available.
- Draw everything in code: an HTML canvas page whose `window.renderFrame(t)` is a pure function of time, rendered frame by frame in headless Chrome with `node scripts/render_frames.js --html scene.html --out out.mp4 --w W --h H --fps 30 --dur SECONDS --audio audio.mp3` and encoded with ffmpeg. No stock footage, no image generators, so the look is identical every run.
- Time every word with forced alignment: `python3 scripts/align_words.py audio.mp3 script.txt align.json` (torchaudio MMS_FA; one script line per row; use `--window START END` to re-align a squeezed line). Every pop, cut and caption is driven from align.json. Never guess timings.
- Before the full render, write stills with `node scripts/render_frames.js --html scene.html --stills t1,t2,... --outdir stills`, tile them with `bash scripts/make_stills.sh` or show the PNGs, and wait for the user's feedback. Fix everything in one pass. Ask before overwriting any existing file.
- Render the MP4 with the original audio, then make a 720p copy under 20 MB with `bash scripts/whatsapp_copy.sh out.mp4`.
