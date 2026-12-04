---
name: gold-tower-lyrics
description: Use to make a fast 16:9 gold-on-black rap lyric video (particle portrait slide, Instagram post caption, tilted lyrics card, three 3D word towers, particle ending) from a song, exact lyrics, 3 photos and cover art (Ashke style).
---

# /gold-tower-lyrics
Inputs: rap MP3 (45-60 s), lyrics exactly as to be shown, 2 rapper photos from slightly different angles, 1 ending photo, cover/poster image.

## Method
1. Demucs vocals; force-align every word as written; beats. Split into sections: particle opener, Instagram post, lyrics card, three word towers, particle ending. Show which lines go in each.
2. One look: warm black with soft gold glow (#e9c879 gold, cream white, no other colours). Inter 900 bold words, Instrument Serif italic gold accent words. Grain + soft vignette on every section.
3. **Particle opener**: remove background of the first two photos, each to 25-30k stipple dots (local contrast + edges so the face reads) in warm cream on black. Dots fly in and settle with ease-out, breathe with the beat, a few drift off as gold embers. Rapper left, lyrics right in 2-word rows (Inter 900 caps, then gold serif italic), each word easing in from soft blur as sung.
4. On the chosen line the camera swings and every dot travels from photo 1 to the matching spot in photo 2 (sort both dot sets in reading order and pair), staggered with a soft arc, so he slides to the right with no cut; lyrics move left.
5. **Instagram post**: the cover as a post (round story avatar, username, likes counter, heart/comment/share/save icons). Camera eases from picture down to caption; the lyric types in word by word as sung; last word becomes a blue hashtag with a double-tap heart.
6. **Lyrics card**: dark warm card (cover art, title, artist, progress bar, play button) tilted in 3D, ONE slow eased camera push, no other moves. Every line fits one row. Lines scroll up with ease-in-out, current line grows slightly, each word fades dim -> cream with soft gold glow when sung. Never draw over the header.
7. **Three word towers**, one per verse part. Every word a 3D plane; longest word per line big and gold, rest cream; on every sung word the camera eases (target, yaw, pitch, roll, distance) to that word, then pulls back at the end. Tower 1 corner (front words right-aligned to the corner, short words on the side face). Tower 2 words lying flat in rows running away from the camera, camera flying low over them. Tower 3 words wrapped around a big column in a spiral reading left to right, camera orbiting to each word, back-facing words hidden.
8. **Particle ending**: last photo as a centred gold particle portrait flying in, lyrics under him word by word in Inter 900 caps, sung word bigger and gold; on the last word the dots blow apart.
9. Join every section with an eased zoom-blur crossfade (old shot zooms out and blurs while new sharpens in, soft gold bloom), never a hard flash. Short audio fade, 1920x1080 at 30 fps.

## Rules
- First run: confirm `ffmpeg -version`, `node -v` and `python3 -c 'import torchaudio'` all work; if the Python bits are missing run `pip install torch torchaudio uroman` (add `librosa` for beats, `faster-whisper` for transcripts, `demucs` for stem separation). Playwright + Chromium are already available.
- Draw everything in code: an HTML canvas page whose `window.renderFrame(t)` is a pure function of time, rendered frame by frame in headless Chrome with `node scripts/render_frames.js --html scene.html --out out.mp4 --w W --h H --fps 30 --dur SECONDS --audio audio.mp3` and encoded with ffmpeg. No stock footage, no image generators, so the look is identical every run.
- Time every word with forced alignment: `python3 scripts/align_words.py audio.mp3 script.txt align.json` (torchaudio MMS_FA; one script line per row; use `--window START END` to re-align a squeezed line). Every pop, cut and caption is driven from align.json. Never guess timings.
- Before the full render, write stills with `node scripts/render_frames.js --html scene.html --stills t1,t2,... --outdir stills`, tile them with `bash scripts/make_stills.sh` or show the PNGs, and wait for the user's feedback. Fix everything in one pass. Ask before overwriting any existing file.
- Render the MP4 with the original audio, then make a 720p copy under 20 MB with `bash scripts/whatsapp_copy.sh out.mp4`.
