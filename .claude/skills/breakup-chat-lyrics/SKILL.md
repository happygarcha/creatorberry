---
name: breakup-chat-lyrics
description: Use to make a 16:9 heartbreak lyric video from a song, lyrics, cover art, 3-6 clips and 2-4 chat lines: red glass card plays a breakup chat in the intro, then karaoke card, shatter, clips, fire title, pink neon ending (Choo Lo style).
---

# /breakup-chat-lyrics
Inputs: song MP3 (40-60 s), lyrics, cover art, 3-6 clips/photos, the 2-4 intro chat lines.

## Method
1. Demucs vocals; force-align exactly as written; beats and the instrumental-intro length. Parts: chat intro, glass card, clips, fire title, neon ending. Say which clip goes with which lines; each clip once.
2. **Chat intro** (instrumental, before the first word): dark red frosted-glass card with cover art, title, artist like a music app, tilted slightly in 3D. Inside, a chat like a real phone: user's red bubble pops in with a soft bounce, small "Read" under it, three typing dots, then her grey reply slides in. Space messages across the intro so the last lands a beat before the vocals, then blur the chat away.
3. **Glass card** becomes the lyrics screen: each word fills dim -> bright exactly when sung, next line waits blurred below, soft shine sweeps each line change; behind it a slow scrolling wall of giant deep-red caps lyric words.
4. Crack the card with thin light lines, shatter into glass shards flying at the camera with a red bloom into the clips.
5. **Clips** full screen, natural colours, slow push-in. Lyrics in empty space (sky above a person, ground below a horizon, never over a face): small tracked caps row, one big Inter 800 caps row, one word in pink script writing itself on, word by word on the voice. Still photos made alive: twinkling stars, shooting star, drifting clouds or light.
6. **Fire title** (instrumental break): cut the song title out of black as giant Inter 900 letters with the band name above in small tracked caps so a fire clip burns only inside the letters; then letters grow until the fire fills the screen.
7. **Pink neon ending**: every clip in a pink duotone, darker at the bottom; lyric words drop in one by one, flicker on like neon and land with a splash ripple on a wet floor that mirrors them. Light rain, one falling star near the end, finish on the title in glowing neon script, fade out.
8. Grain + vignette, white flashes or red burns between parts, short audio fade, 1920x1080 at 30 fps.

## Rules
- First run: confirm `ffmpeg -version`, `node -v` and `python3 -c 'import torchaudio'` all work; if the Python bits are missing run `pip install torch torchaudio uroman` (add `librosa` for beats, `faster-whisper` for transcripts, `demucs` for stem separation). Playwright + Chromium are already available.
- Draw everything in code: an HTML canvas page whose `window.renderFrame(t)` is a pure function of time, rendered frame by frame in headless Chrome with `node scripts/render_frames.js --html scene.html --out out.mp4 --w W --h H --fps 30 --dur SECONDS --audio audio.mp3` and encoded with ffmpeg. No stock footage, no image generators, so the look is identical every run.
- Time every word with forced alignment: `python3 scripts/align_words.py audio.mp3 script.txt align.json` (torchaudio MMS_FA; one script line per row; use `--window START END` to re-align a squeezed line). Every pop, cut and caption is driven from align.json. Never guess timings.
- Before the full render, write stills with `node scripts/render_frames.js --html scene.html --stills t1,t2,... --outdir stills`, tile them with `bash scripts/make_stills.sh` or show the PNGs, and wait for the user's feedback. Fix everything in one pass. Ask before overwriting any existing file.
- Render the MP4 with the original audio, then make a 720p copy under 20 MB with `bash scripts/whatsapp_copy.sh out.mp4`.
