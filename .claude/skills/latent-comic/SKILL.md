---
name: latent-comic
description: Use to retell a show clip as a 9:16 comic: caricature judges at the desk on top, speaker close-up with a gag below, halftone, bursts and speech-bubble captions.
---

# /latent-comic
Inputs: show clip (MP4 + MP3), transcript if any, screenshots of the judges.

## Method
1. Contact sheet of the clip; find every camera cut with ffmpeg scene detection (`select='gt(scene,0.3)'`); decide who speaks each line from who holds the mic and whose mouth moves. Write lines as `SPEAKER|text`.
2. Force-align every word. If a line looks squeezed re-align in its own window; cap words that stretch over a pause.
3. Each judge a comic caricature from the screenshots (hair, glasses/shades, beard, outfit, blue cube mic). Lip-sync only the speaker; others look at the speaker and laugh on audience laughs.
4. Top panel: the desk (dark curtain with blue and red glow, phones, juice cartons, red buzzer). Switch between the three-judge and wide five-judge shot exactly where the original cuts.
5. Bottom panel: speaker close-up slams in fresh per line with a gag for that line (calendar for "3 saal baad", drunk globe, range meter, pile of shoes) and a burst word (WAAH!, HAHAHA!).
6. Captions: comic speech bubble on the seam, 2-4 words, tail at the speaker, spoken word in their colour. Inside the Instagram safe zone. 1080x1920 at 30 fps.

## Rules
- First run: confirm `ffmpeg -version`, `node -v` and `python3 -c 'import torchaudio'` all work; if the Python bits are missing run `pip install torch torchaudio uroman` (add `librosa` for beats, `faster-whisper` for transcripts, `demucs` for stem separation). Playwright + Chromium are already available.
- Draw everything in code: an HTML canvas page whose `window.renderFrame(t)` is a pure function of time, rendered frame by frame in headless Chrome with `node scripts/render_frames.js --html scene.html --out out.mp4 --w W --h H --fps 30 --dur SECONDS --audio audio.mp3` and encoded with ffmpeg. No stock footage, no image generators, so the look is identical every run.
- Time every word with forced alignment: `python3 scripts/align_words.py audio.mp3 script.txt align.json` (torchaudio MMS_FA; one script line per row; use `--window START END` to re-align a squeezed line). Every pop, cut and caption is driven from align.json. Never guess timings.
- Before the full render, write stills with `node scripts/render_frames.js --html scene.html --stills t1,t2,... --outdir stills`, tile them with `bash scripts/make_stills.sh` or show the PNGs, and wait for the user's feedback. Fix everything in one pass. Ask before overwriting any existing file.
- Render the MP4 with the original audio, then make a 720p copy under 20 MB with `bash scripts/whatsapp_copy.sh out.mp4`.
