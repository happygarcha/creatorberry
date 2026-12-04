---
name: glass-to-neon-lyrics
description: Use to make an emotional 16:9 lyric video that shifts mood (red glass card that shatters, full-screen clips with lyrics in empty space, fire-in-letters key line, pink neon rain ending) from a song, lyrics, cover art and 4-6 clips (Arz Kiya Hai style).
---

# /glass-to-neon-lyrics
Inputs: song MP3, lyrics, cover art, 4-6 clips/photos with the mood wanted for each part.

## Method
1. Demucs vocals; force-align exactly as written; beats. Read lyrics for meaning, split into parts: card, clips, key line, neon ending. Say which clip goes with which lines; use each clip once.
2. **Glass card**: dark red frosted-glass card (cover art, title, artists) like the Apple Music lyrics screen, tilted slightly in 3D. Each word fills dim -> bright exactly when sung, the next line waits blurred below, soft shine sweeps on every line change. Behind it a slow scrolling wall of lyric words in giant deep-red caps.
3. End of part 1: crack the card with thin light lines, then shatter into glass shards flying toward the camera with a red bloom into part 2.
4. **Clips**: each full screen in natural colours with slow push-in. Lyrics in the empty space (above the person or below the horizon, never over a face): small tracked caps row, one big Inter 800 caps row, one word in red Great Vibes script that writes itself on, all word by word on the voice. On a still photo (starry field) make it alive: twinkling stars, a few shooting stars, drifting light.
5. **Key line**: cut the words out of black as giant Inter 900 letters so a fire (or any bright clip) burns only inside the letters, then let letters grow until the clip fills the screen. Soft white flashes or red burns between shots.
6. **Pink neon ending**: all clips in a pink duotone, darker at the bottom. Neon words drop in one by one with a small bounce, flicker on like a sign, land with a splash ripple and drops on a wet floor that mirrors them. Light rain and a few drops on glass. On the last word hold the frame and fade out.
7. Grain + soft vignette everywhere, short audio fade, 1920x1080 at 30 fps.

## Rules
- First run: confirm `ffmpeg -version`, `node -v` and `python3 -c 'import torchaudio'` all work; if the Python bits are missing run `pip install torch torchaudio uroman` (add `librosa` for beats, `faster-whisper` for transcripts, `demucs` for stem separation). Playwright + Chromium are already available.
- Draw everything in code: an HTML canvas page whose `window.renderFrame(t)` is a pure function of time, rendered frame by frame in headless Chrome with `node scripts/render_frames.js --html scene.html --out out.mp4 --w W --h H --fps 30 --dur SECONDS --audio audio.mp3` and encoded with ffmpeg. No stock footage, no image generators, so the look is identical every run.
- Time every word with forced alignment: `python3 scripts/align_words.py audio.mp3 script.txt align.json` (torchaudio MMS_FA; one script line per row; use `--window START END` to re-align a squeezed line). Every pop, cut and caption is driven from align.json. Never guess timings.
- Before the full render, write stills with `node scripts/render_frames.js --html scene.html --stills t1,t2,... --outdir stills`, tile them with `bash scripts/make_stills.sh` or show the PNGs, and wait for the user's feedback. Fix everything in one pass. Ask before overwriting any existing file.
- Render the MP4 with the original audio, then make a 720p copy under 20 MB with `bash scripts/whatsapp_copy.sh out.mp4`.
