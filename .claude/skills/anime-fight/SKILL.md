---
name: anime-fight
description: Use to make a one-punch-style anime fight gag from a voiceover MP3 and a second-punch joke: bored hero KOs a monster, then punches Monday morning into a holiday (16:9 + 9:16).
---

# /anime-fight
Inputs: voiceover MP3, joke for the second punch.

## Method
1. Force-align; mark the two punch words and the reveal word.
2. ORIGINAL hero (own hairstyle, outfit, bored half-lidded stare) and ORIGINAL monster (horns, extra eyes, jagged grin); never copy existing anime characters.
3. Anime sunset sky over a ruined city. First punch: radial speed lines, impact flash, screen shake, big DHISHUM! burst.
4. Monster bursts into confetti with a small "villain gaayab" label.
5. Second joke: drop in the relatable thing (MONDAY 9 AM calendar page) and punch it into the payoff (HOLIDAY ✨).
6. Render 16:9 and 9:16.

## Rules
- First run: confirm `ffmpeg -version`, `node -v` and `python3 -c 'import torchaudio'` all work; if the Python bits are missing run `pip install torch torchaudio uroman` (add `librosa` for beats, `faster-whisper` for transcripts, `demucs` for stem separation). Playwright + Chromium are already available.
- Draw everything in code: an HTML canvas page whose `window.renderFrame(t)` is a pure function of time, rendered frame by frame in headless Chrome with `node scripts/render_frames.js --html scene.html --out out.mp4 --w W --h H --fps 30 --dur SECONDS --audio audio.mp3` and encoded with ffmpeg. No stock footage, no image generators, so the look is identical every run.
- Time every word with forced alignment: `python3 scripts/align_words.py audio.mp3 script.txt align.json` (torchaudio MMS_FA; one script line per row; use `--window START END` to re-align a squeezed line). Every pop, cut and caption is driven from align.json. Never guess timings.
- Before the full render, write stills with `node scripts/render_frames.js --html scene.html --stills t1,t2,... --outdir stills`, tile them with `bash scripts/make_stills.sh` or show the PNGs, and wait for the user's feedback. Fix everything in one pass. Ask before overwriting any existing file.
- Render the MP4 with the original audio, then make a 720p copy under 20 MB with `bash scripts/whatsapp_copy.sh out.mp4`.
