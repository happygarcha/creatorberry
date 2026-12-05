---
name: filmy-red-lyrics
description: Use to make a fast full-red old-Bollywood-poster rap lyric video (particle face, retro title card, Spotify view, 3D word towers, chorus portrait, blood-red finish) from a rap MP3, lyrics, title/artists and one poster photo (Filam style).
---

# /filmy-red-lyrics
Inputs: rap MP3 (45-60 s), lyrics exactly as to be shown, song title + artists, one poster/photo of the face.

## Method
1. Demucs vocals; force-align every word (MMS_FA); kicks and the drop via `beats.py`; find every gap with music but no vocals. If a repeated chorus gets pushed into a silent gap, copy the timing of the same chorus from where it aligned well. Parts: particle opener, title card in the first music break, Spotify view on the drop, word towers for fast verses, particle portrait for the chorus, column tower to the end. Show the line split and any words where the singer says something different from the lyrics BEFORE building.
2. One look: full red. Dark red sun rays like an old film poster turning slowly, bright red #ff2e3f hot words, cream #f6e7c8 rest, bright red #c3121f lyrics card. Only two fonts: Rockwell bold (slab; Rockwell is proprietary, so use the installed Roboto Slab 900 as the stand-in unless the user supplies Rockwell) for title and hot words, Inter 900 caps for everything else. Grain + vignette everywhere.
3. **Particle opener**: cut the face out of the poster (key out its background colour, keep the biggest shape) -> ~20k stipple dots (local contrast + edges so eyes read); darkest dots red, brightest cream, soft glow. Dots fly in and settle, a few drift off as embers. Face left, lyrics right in 2-word rows (Inter 900 cream, then big red Rockwell), each word easing in from a blur as sung. On the chosen line every dot travels to the same spot of the face on the right (pair both dot sets in reading order) with a soft arc and camera swing; lyrics move left.
4. **Title card** in the music break: red sun rays from the bottom, colour poster cut-out rising from below, song title slamming in letter by letter in Rockwell cream with dark outline and red 3D extrude, artists typing out under it. Film flicker + scratches. Last second: rays spin faster and screen shakes, then hard cut on the drop with a cream flash.
5. **Spotify view** on the drop: bright red lyrics card (cover art, title, artists, progress bar, play button) tilted in 3D with one slow push. Past lines pale pink, coming lines dark red, current line grows and each word turns white with soft glow when sung; lines scroll up smoothly.
6. **Fast verses as 3D word towers**: every word a plane; longest word of each line big red Rockwell, rest Inter 900 cream. Camera eases to each sung word but never faster than ~0.25 s, so very fast words share one move. First a corner tower, then words lying on the floor in rows with the camera flying low and pulling back at the end. Tiny red flash on every kick.
7. **Chorus** again as a centred particle portrait (same face, bigger) on red rays, assembling in the music gap before it; chorus builds under him word by word in Inter 900 caps, sung word red and slightly bigger.
8. **Last verse** wrapped round a column in a spiral, camera orbiting to each word. On the final key word (like KHOON) dark blood red floods down the screen behind the words with a red flash, then fade out.
9. Cuts between parts: fast whip ~0.25 s (old shot punches in and slides sideways with motion blur, new one snaps in from smaller, red flash in the middle). Short fade in/out, 1920x1080 at 30 fps.

## Rules
- First run: confirm `ffmpeg -version`, `node -v` and `python3 -c 'import torchaudio'` all work; if the Python bits are missing run `pip install torch torchaudio uroman` (add `librosa` for beats, `faster-whisper` for transcripts, `demucs` for stem separation). Playwright + Chromium are already available.
- Draw everything in code: an HTML canvas page whose `window.renderFrame(t)` is a pure function of time, rendered frame by frame in headless Chrome with `node scripts/render_frames.js --html scene.html --out out.mp4 --w W --h H --fps 30 --dur SECONDS --audio audio.mp3` and encoded with ffmpeg. No stock footage, no image generators, so the look is identical every run.
- Time every word with forced alignment: `python3 scripts/align_words.py audio.mp3 script.txt align.json` (torchaudio MMS_FA; one script line per row; use `--window START END` to re-align a squeezed line). Every pop, cut and caption is driven from align.json. Never guess timings.
- Before the full render, write stills with `node scripts/render_frames.js --html scene.html --stills t1,t2,... --outdir stills`, tile them with `bash scripts/make_stills.sh` or show the PNGs, and wait for the user's feedback. Fix everything in one pass. Ask before overwriting any existing file.
- Render the MP4 with the original audio, then make a 720p copy under 20 MB with `bash scripts/whatsapp_copy.sh out.mp4`.
