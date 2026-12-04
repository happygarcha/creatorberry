---
name: crayon-rain-lyrics
description: Use to make a quiet sad 16:9 lyric video from a song, Devanagari lyrics, images and 2 Flow clips: crayon rain, handwritten lyrics, thought bubble into her spring, lyrics on the wet road, phone player, lightning room, unread chat (Finding Her style).
---

# /crayon-rain-lyrics
Inputs: song MP3, lyrics in Devanagari, Google Flow images and 2 clips.

> Exception to the no-generated-images rule: the ONLY generated images/clips are the ones the user makes from the prompts in this skill. Lyrics, light, motion and render are done in code. If an image or clip is missing, ask for it; never use a placeholder. Never re-grade the user's generated clips except where this skill says so.

## Method
1. Demucs vocals; force-align every word exactly as written. Split into 5 scenes (rain walk, her spring, bus stand + phone, sleepless room, chat); show which lines go in each.
2. Paint out the small Gemini sparkle watermark in every image/clip; turn clips into 30 fps frames. Never change their colours.
3. **Scene 1 rain walk**: walk clip full screen with soft crayon rain on top. First line writes on word by word in big cream crayon handwriting in the open space top right. Second line lies on the wet road in street perspective and slides with the ground; make a person matte per frame (rembg/u2net_human_seg) so he walks over the words. On the dream word, three small dots rise from his head and puff into a crayon thought bubble with her portrait; camera eases toward it.
4. **Scene 2 her spring**: camera flies into the bubble until her spring clip fills the frame. Falling petals; lines written in the sky in graphite with one key word in rose pink. At the end wash colour out to rainy grey-blue and dissolve to the bus stand.
5. **Scene 3 bus stand**: chalky crayon line above the shelter (clear of the streetlamp), last words on the wet road in perspective. Push into the phone, dissolve through the close-up to a Spotify-style now-playing screen with a teal lyrics card; current line fills word by word in white with soft glow and sparkles lifting off each word; card scrolls with the song.
6. **Scene 4**: hard cut on the first word to the dark room; darken the bedroom image and flash it to full brightness on 4 key words like lightning. Scratch lyrics onto the empty wall in chalk, one word at a time, with soft blue-white glow brighter in every flash.
7. **Scene 5 chat**: WhatsApp-style dark chat on a phone over the blurred room. Her name and portrait, last seen on an old date, her old voice note playing with moving playhead. His lyrics appear as green messages filling word by word, each with a single grey tick. On the last word the voice note stops, screen dims, fade to black after a 2 s tail.
- Slow calm movement, smooth ease-out on every transition; only ONE hard cut. Render 16:9 MP4 with the song plus a smaller WhatsApp copy.

## Rules
- First run: confirm `ffmpeg -version`, `node -v` and `python3 -c 'import torchaudio'` all work; if the Python bits are missing run `pip install torch torchaudio uroman` (add `librosa` for beats, `faster-whisper` for transcripts, `demucs` for stem separation). Playwright + Chromium are already available.
- Draw everything in code: an HTML canvas page whose `window.renderFrame(t)` is a pure function of time, rendered frame by frame in headless Chrome with `node scripts/render_frames.js --html scene.html --out out.mp4 --w W --h H --fps 30 --dur SECONDS --audio audio.mp3` and encoded with ffmpeg. No stock footage, no image generators, so the look is identical every run.
- Time every word with forced alignment: `python3 scripts/align_words.py audio.mp3 script.txt align.json` (torchaudio MMS_FA; one script line per row; use `--window START END` to re-align a squeezed line). Every pop, cut and caption is driven from align.json. Never guess timings.
- Before the full render, write stills with `node scripts/render_frames.js --html scene.html --stills t1,t2,... --outdir stills`, tile them with `bash scripts/make_stills.sh` or show the PNGs, and wait for the user's feedback. Fix everything in one pass. Ask before overwriting any existing file.
- Render the MP4 with the original audio, then make a 720p copy under 20 MB with `bash scripts/whatsapp_copy.sh out.mp4`.
