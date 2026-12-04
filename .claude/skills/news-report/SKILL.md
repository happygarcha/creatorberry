---
name: news-report
description: Use to make a Hinglish Fireship-style tech-news report from a topic or 2-3 article links: script for ElevenLabs first, then flat dark cards with red boxes, hard cuts every ~2 s, SFX, 9:16 and 16:9.
---

# /news-report
Hinglish tech-news report, Fireship style.

## Inputs
A news topic or 2-3 article links. Later: the voice MP3. First run: confirm `ffmpeg -version`, `node -v` and `python3 -c 'import torchaudio'` all work; if the Python bits are missing run `pip install torch torchaudio uroman` (add `librosa` for beats, `faster-whisper` for transcripts, `demucs` for stem separation). Playwright + Chromium are already available.

## Method
1. Read the links, fact-check every claim, write a ~60 s Hinglish script: BREAKING cold open, 2-3 stories, comment-keyword CTA. Hand it over ready for ElevenLabs v3: Hindi in Devanagari, brand names in English, [tone] tags. Stop and wait for the voice.
2. With the MP3: force-align it and plan a hard cut every 1.5-3 s.
3. Recreate each source as a flat card (release notes, pricing table, leaderboard, tweet) on #242021, thin red box + orange highlighter on the key line, then a zoom-in.
4. In 9:16, put the user's face cutout at the bottom, swapping expression with the tone of each line.
5. SFX on the same cues: whoosh on cuts, ding on numbers, sting on BREAKING. Credit every source on screen.
6. Render 9:16 and 16:9.

## Rules
- Draw everything in code: an HTML canvas page whose `window.renderFrame(t)` is a pure function of time, rendered frame by frame in headless Chrome with `node scripts/render_frames.js --html scene.html --out out.mp4 --w W --h H --fps 30 --dur SECONDS --audio audio.mp3` and encoded with ffmpeg. No stock footage, no image generators, so the look is identical every run.
- Time every word with forced alignment: `python3 scripts/align_words.py audio.mp3 script.txt align.json` (torchaudio MMS_FA; one script line per row; use `--window START END` to re-align a squeezed line). Every pop, cut and caption is driven from align.json. Never guess timings.
- Before the full render, write stills with `node scripts/render_frames.js --html scene.html --stills t1,t2,... --outdir stills`, tile them with `bash scripts/make_stills.sh` or show the PNGs, and wait for the user's feedback. Fix everything in one pass. Ask before overwriting any existing file.
- Render the MP4 with the original audio, then make a 720p copy under 20 MB with `bash scripts/whatsapp_copy.sh out.mp4`.
