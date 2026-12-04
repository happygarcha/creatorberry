---
name: one-take-forest-lyrics
description: Use to make a seamless 16:9 one-take lyric video from a song, lyrics and Google Flow clips: retimed clips with locked joins, lyrics behind characters via person mattes, per-word hero moves, TV-pixel moment, gold-particle ending (Iss Tarah style).
---

# /one-take-forest-lyrics
Inputs: song MP3, lyrics, Flow clips.

> Exception to the no-generated-images rule: the ONLY generated images/clips are the ones the user makes from the prompts in this skill. Lyrics, light, motion and render are done in code. If an image or clip is missing, ask for it; never use a placeholder. Never re-grade the user's generated clips except where this skill says so.

## Method
1. Demucs vocals; force-align every word as written. Find the true tempo and bars; check by ear (trackers can be off by a few BPM).
2. Contact sheets of every clip; list the moments that matter. Retime each clip with a piecewise time map so its events land on the words, optical-flow in-betweens (`minterpolate`) for slow parts. Skip bad frames at clip start/end (reference sheet, jump to another shot).
3. Person matte for every frame (u2net human seg) and a camera track of the background (feature tracking/homography). Draw lyrics between forest and people so characters walk in front of the words; lock the words to the world so they move with the camera.
4. Fonts: Rozha One for big Hindi hero words, Playfair Display Italic for Hinglish lines. Cream text with a two-pass dark shadow so it reads on bright sky. Measure where bodies stand from the mattes before placing any word; keep lines off faces.
5. Hero-word moves from meaning: दुआ rises from his open hands, सजदा bows flat to the ground, मीरा splits into मी and रा and opens around her, jhanke shakes on the beat, agar trembles, जाना burns into the light, bhar lo rotates in a ring around them.
6. Joins: every clip change keeps the same object in the same place. Measure the TV or his face on both sides, move/scale each shot so it stays locked through the join and eases back; hide leftovers with dust, petals or a flash.
7. देखा moment: freeze the TV frame, turn her into pixel particles while the screen goes white with the word on it, zoom into the screen, then zoom out of the blank TV in the next clip as she climbs out.
8. Ending: if clips need extra seconds, keep the beat by reusing the instrumental from whole bars earlier. Finish on his small smile, fade to white with the song title.
- Never change the colour grade of the clips. Show contact sheet AND frame strips across every join before the full render. Render MP4 with the song plus a smaller WhatsApp copy.

## Rules
- First run: confirm `ffmpeg -version`, `node -v` and `python3 -c 'import torchaudio'` all work; if the Python bits are missing run `pip install torch torchaudio uroman` (add `librosa` for beats, `faster-whisper` for transcripts, `demucs` for stem separation). Playwright + Chromium are already available.
- Draw everything in code: an HTML canvas page whose `window.renderFrame(t)` is a pure function of time, rendered frame by frame in headless Chrome with `node scripts/render_frames.js --html scene.html --out out.mp4 --w W --h H --fps 30 --dur SECONDS --audio audio.mp3` and encoded with ffmpeg. No stock footage, no image generators, so the look is identical every run.
- Time every word with forced alignment: `python3 scripts/align_words.py audio.mp3 script.txt align.json` (torchaudio MMS_FA; one script line per row; use `--window START END` to re-align a squeezed line). Every pop, cut and caption is driven from align.json. Never guess timings.
- Before the full render, write stills with `node scripts/render_frames.js --html scene.html --stills t1,t2,... --outdir stills`, tile them with `bash scripts/make_stills.sh` or show the PNGs, and wait for the user's feedback. Fix everything in one pass. Ask before overwriting any existing file.
- Render the MP4 with the original audio, then make a 720p copy under 20 MB with `bash scripts/whatsapp_copy.sh out.mp4`.
