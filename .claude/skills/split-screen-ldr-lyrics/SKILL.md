---
name: split-screen-ldr-lyrics
description: Use to make a 60 s 16:9 anime lyric video of a long-distance couple (split screen, phones and chat, wall lyrics, walking legs, year of seasons with lyrics behind him, Spotify ending) from a song, lyrics and Flow images/clips (Aaoge Tum Kabhi style).
---

# /split-screen-ldr-lyrics
Inputs: song MP3 + cut start/end (e.g. 0:19-1:19, first word at 0:40), lyrics, Flow images and clips.

> Exception to the no-generated-images rule: the ONLY generated images/clips are the ones the user makes from the prompts in this skill. Lyrics, light, motion and render are done in code. If an image or clip is missing, ask for it; never use a placeholder. Never re-grade the user's generated clips except where this skill says so.

## Method
1. Demucs vocals; force-align exactly as written; cut the song where the user says. Show a minute-by-minute table of scenes vs lyric times before building.
2. Paint out the small Flow sparkle watermark in every clip, convert to frames, make contact sheets. Note any place Veo cut or zoomed inside a clip and use it on purpose (a push-in on his face becomes his reaction to the message).
3. **Scene 1 split screen**: his wake-up clip left, hers right, each cropped to keep the person centred; his side dull and desaturated, hers bright and vivid; thin white seam. Alarm rings on both on the first big beat.
4. **Scene 2 phones**: both halves blur and a phone rises in each. Her chat: she types a long sorry message, deletes it, types only "Good morning" and sends. His chat shows "typing..." and his messages from last night. The Good morning bubble flies in an arc across the seam into his phone. Then his face, a small smile, the seam slides right and pushes her out of frame.
5. **Scene 3 wall**: his smile fades, he leans back, camera rises to the empty sunlit wall, first line writes itself word by word in pencil handwriting, multiplied into the wall.
6. **Scene 4 legs**: his walk-loop clip left, hers right, cut at the centre so his back leg and her front leg read as one person walking. Small cut to full bodies, still split: him alone and sad, her laughing with the other man. Next line in thin condensed caps between them, then the seam pushes her out.
7. **Scene 5 a year passes**: chain season clips (summer, monsoon, October, Diwali night, fog) with short dissolves like one walk. Person cutout per frame (rembg isnet-anime); big words BEHIND him: first chorus one huge word at a time (AAOGE, then TUM), KABHI in the album red above his head, next line above his head, "gaayegi yeh zameen" painted on the floor in perspective sliding with the street, AASMAAN huge in the sky behind him. Where a cutout edge looks wrong, move that line above his head.
8. **Scene 6 ending**: he stops in the fog and takes out his phone; last AAOGE sits in front of him; push into the phone: red Spotify-style player with the album art and last line lit word by word; fade to black.
9. Mix: the song + quiet phone sounds (alarm, typing, send, receive), his side panned left, hers right. 1080p MP4 at **24 fps**.
- Lyrics never on a character's face or body: behind the cutout, above the head, or on the floor. His side stays dull, hers bright; never regrade beyond that.

## Rules
- First run: confirm `ffmpeg -version`, `node -v` and `python3 -c 'import torchaudio'` all work; if the Python bits are missing run `pip install torch torchaudio uroman` (add `librosa` for beats, `faster-whisper` for transcripts, `demucs` for stem separation). Playwright + Chromium are already available.
- Draw everything in code: an HTML canvas page whose `window.renderFrame(t)` is a pure function of time, rendered frame by frame in headless Chrome with `node scripts/render_frames.js --html scene.html --out out.mp4 --w W --h H --fps 30 --dur SECONDS --audio audio.mp3` and encoded with ffmpeg. No stock footage, no image generators, so the look is identical every run.
- Time every word with forced alignment: `python3 scripts/align_words.py audio.mp3 script.txt align.json` (torchaudio MMS_FA; one script line per row; use `--window START END` to re-align a squeezed line). Every pop, cut and caption is driven from align.json. Never guess timings.
- Before the full render, write stills with `node scripts/render_frames.js --html scene.html --stills t1,t2,... --outdir stills`, tile them with `bash scripts/make_stills.sh` or show the PNGs, and wait for the user's feedback. Fix everything in one pass. Ask before overwriting any existing file.
- Render the MP4 with the original audio, then make a 720p copy under 20 MB with `bash scripts/whatsapp_copy.sh out.mp4`.
