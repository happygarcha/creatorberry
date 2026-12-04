---
name: pink-spotify-clip-lyrics
description: Use to make a poetic 16:9 lyric video: pink tilted Spotify card, line-art rose, knockout text over the user's emotional clips, cinema letterbox, footstep path, split-screen last line (Alfaaz style).
---

# /pink-spotify-clip-lyrics
Inputs: song MP3, lyrics, 1-3 emotional clips with start times, cover image, Spotify logo PNG.

## Method
1. Demucs vocals; force-align every word; beats via `beats.py`; read lyrics for meaning, propose one visual idea per line or pair (rose, path, kiss, stars, split) and section times.
2. Prepare clips: trim from each start time, slow to fit, extract numbered frames so each film frame has an exact clip frame. Keep them dim and soft (darker gradient on the text side, slight blur), never brighter than the lyrics.
3. Spotify card in pink: cover art, title, artists, the user's Spotify logo, lyrics in big Inter bold, tilted in 3D with slow drift, far lines blurred; each word fades to white as sung with soft glow and a few sparks.
4. Rose section: neon pink line-art rose that draws itself stroke by stroke beside stacked lyric blocks mixing Great Vibes script, Inter bold caps and Instrument Serif italic, each word blurring in at its sung time.
5. Clip sections: Spotify-style lyrics over clip 1, then big Inter 900 words with the clip showing only inside the letters (knockout), ending with the camera flying through one letter into the full clip.
6. Story sections: cinema letterbox with subtitles and one key word in pink script; dotted footstep path with the lyric's letters placed along it; soft pink glow on words like kiss/love.
7. Last line split screen: clip on one side with the first half of the line, empty dark side with the second half turning to dust.
8. Soft blur / light-leak transitions, short audio fade, 1920x1080 at 30 fps (4K copy if asked).

## Rules
- First run: confirm `ffmpeg -version`, `node -v` and `python3 -c 'import torchaudio'` all work; if the Python bits are missing run `pip install torch torchaudio uroman` (add `librosa` for beats, `faster-whisper` for transcripts, `demucs` for stem separation). Playwright + Chromium are already available.
- Draw everything in code: an HTML canvas page whose `window.renderFrame(t)` is a pure function of time, rendered frame by frame in headless Chrome with `node scripts/render_frames.js --html scene.html --out out.mp4 --w W --h H --fps 30 --dur SECONDS --audio audio.mp3` and encoded with ffmpeg. No stock footage, no image generators, so the look is identical every run.
- Time every word with forced alignment: `python3 scripts/align_words.py audio.mp3 script.txt align.json` (torchaudio MMS_FA; one script line per row; use `--window START END` to re-align a squeezed line). Every pop, cut and caption is driven from align.json. Never guess timings.
- Before the full render, write stills with `node scripts/render_frames.js --html scene.html --stills t1,t2,... --outdir stills`, tile them with `bash scripts/make_stills.sh` or show the PNGs, and wait for the user's feedback. Fix everything in one pass. Ask before overwriting any existing file.
- Render the MP4 with the original audio, then make a 720p copy under 20 MB with `bash scripts/whatsapp_copy.sh out.mp4`.
