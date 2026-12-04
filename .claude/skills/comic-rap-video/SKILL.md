---
name: comic-rap-video
description: Use to make a loud desi rap video drawn as a moving comic book from a rap MP3, lyrics, title/artist and photos: literal scene per line, comic panels, KRAAK/POW bursts, Hindi cream caption box.
---

# /comic-rap-video
Inputs: rap MP3 (30-60 s verse), lyrics, song title + artist, 1-2 photos per rapper.

## Method
1. Demucs vocals; force-align every word of the lyrics AS WRITTEN on the vocal track, keeping ad-libs in brackets apart from the main line. Beats/kicks with `beats.py`. Pick one literal funny picture per line ("road pad denge" = road cracks open behind the car; "gobhi khod denge" = cauliflowers fly out of the field) and **show the line-by-line scene list**.
2. Cast = own bold cartoon caricatures from the photos (thick black outlines, flat colours): main rapper + 1-2 crew, each with own hair/shades/beard/outfit, 4-5 poses (hands out, pointing, mic, punch, holding prop). Props drawn the same way: boxy red hatchback with the song name on the door, plus anything the lyrics mention (cash, tyre, lathi).
3. Each line gets its own scene changing the moment it starts: sugarcane field at sunset, desert with a buggy, night plaza with red car, purple speed-line wall, red halftone wall. On some lines split into comic panels on a dark page slamming in one by one, each on the word it shows.
4. Current line in a cream comic narration box at the bottom, slightly tilted, thick black border, font Yatra One. Each word pops in exactly when sung; the sung word is red and a bit bigger; sung words stay black. Ad-libs in small white speech bubbles beside the box after the line.
5. Comic sound burst on the biggest words: white spiky star with the word in Bangers/Yatra One (KRAAK!, POW!, SKRRT! or the Hindi word), popping and fading in under 1 s.
6. Hit like the track: camera shake on every kick, small punch-in + white flash at each line start, RGB split on hits, green digital glitch on lines naming the car. Light halftone, grain, vignette, thick black page border.
7. Open with a yellow title tag top-left (song + artist) that leaves after a few seconds. Near the end line the crew up on a sunburst; finish on the main rapper slamming a prop into the ground, a final burst and the song name in Bangers on a red burst, then fade to black. 1920x1080 at 30 fps with the song.

## Rules
- First run: confirm `ffmpeg -version`, `node -v` and `python3 -c 'import torchaudio'` all work; if the Python bits are missing run `pip install torch torchaudio uroman` (add `librosa` for beats, `faster-whisper` for transcripts, `demucs` for stem separation). Playwright + Chromium are already available.
- Draw everything in code: an HTML canvas page whose `window.renderFrame(t)` is a pure function of time, rendered frame by frame in headless Chrome with `node scripts/render_frames.js --html scene.html --out out.mp4 --w W --h H --fps 30 --dur SECONDS --audio audio.mp3` and encoded with ffmpeg. No stock footage, no image generators, so the look is identical every run.
- Time every word with forced alignment: `python3 scripts/align_words.py audio.mp3 script.txt align.json` (torchaudio MMS_FA; one script line per row; use `--window START END` to re-align a squeezed line). Every pop, cut and caption is driven from align.json. Never guess timings.
- Before the full render, write stills with `node scripts/render_frames.js --html scene.html --stills t1,t2,... --outdir stills`, tile them with `bash scripts/make_stills.sh` or show the PNGs, and wait for the user's feedback. Fix everything in one pass. Ask before overwriting any existing file.
- Render the MP4 with the original audio, then make a 720p copy under 20 MB with `bash scripts/whatsapp_copy.sh out.mp4`.
