---
name: phone-chat-lyrics
description: Use to make an emotional 16:9 lyric video where the lyrics arrive as chat messages on the hero's phone (Barsaat Spider-Man style) from a song, lyrics and 5-8 clips with time ranges.
---

# /phone-chat-lyrics
Inputs: song MP3 (40-60 s), lyrics, song title, 5-8 clips with the time range wanted from each (one shows someone looking at a phone).

## Method
1. Demucs vocals; force-align exactly as written; bar length via `beats.py`; cut on bars. Work out whose voice the song is in and who it is sung to; tell the story in one line and write a shot table: lyric line, clip, time range, meaning. Use the user's time ranges exactly; tell them before using anything else from a clip.
2. Prepare and LOOK at clips first. Many vertical clips are widescreen footage stored sideways: rotate. Crop every clip to fill 1920x1080 with no black bars/pillarboxing; crop out watermarks. Flip a shot horizontally if that makes the person face the phone. Find real cut points so no stray frame gets in. Slow shots so they feel soft; `minterpolate` where a clip would stutter; if something ugly crosses the lens, dissolve across it on a bar.
3. **Phone**: realistic dark phone on the right, only in shots where the person looks down at it; full-screen shots elsewhere. Eases in with blur, slightly tilted, breathing, soft light glow behind. Top bar with time, small round photo, her name and "online"; Message box at the bottom. One detail from the character's world (thin spider-web crack in the glass for Spider-Man).
4. **Lyrics in the phone**: each line a grey received bubble. Typing dots (and "typing..." in the top bar) about 1 s before; bubble blurs in just before the first word; each word brightens dim -> white exactly when sung. Old messages stay and scroll up so the unanswered pile keeps growing.
5. **Full-screen lyrics** in the empty side of the shot, never over a face. One classic font only (Optima or equivalent; Optima is proprietary, so use the installed Marcellus unless the user supplies it; never a typical AI-looking font). 2-3 rows: lead-in words small tracked caps or italic, the one feeling word huge in warm gold gradient. Each word eases in from soft blur on the voice and blurs out the same way, no pops/bounces. Soft dark gradient behind text only where needed.
6. **Story beats**: when a line says night is coming, slowly sink the picture from day into deep blue keeping the reds. Turning-point line: time the action to it (mask on at the key word, tip off the building as the line ends); leaving line on the leap/lonely swing. Irreplaceable line on the shot of their photo.
7. **Eye shot**: close-up of the eye on pure black with the lyric in the black space, everything else faded to black. A tear swells, falls and lands as the first raindrop; its ripple opens into the next scene. A round shape like the moon may dissolve into the eye.
8. Rain grows: thin angled streaks + refracting drops on the lens, none in warm flashback shots. Cross-cut the two people alone at sunset, one shot per bar, then a warm memory shot.
9. **Title** on the instrumental break: shot of him from behind, title in big gold letters BEHIND his head (cut a head mask so it passes in front), gap between letters so his head hides none, subtitle on clear sky. Old-film dust + one thin vertical scratch.
10. **Unsent message**: camera pushes into the phone, he types "I love you" letter by letter, the cursor waits, he deletes it letter by letter, top bar changes to "last seen", screen goes dark. No raindrops on the phone here.
11. Ending: the fall and the catch on the last lyric; last thing seen is them holding each other; slow fade to black. Grain + vignette, short audio fade, 1920x1080 at 30 fps.

## Rules
- First run: confirm `ffmpeg -version`, `node -v` and `python3 -c 'import torchaudio'` all work; if the Python bits are missing run `pip install torch torchaudio uroman` (add `librosa` for beats, `faster-whisper` for transcripts, `demucs` for stem separation). Playwright + Chromium are already available.
- Draw everything in code: an HTML canvas page whose `window.renderFrame(t)` is a pure function of time, rendered frame by frame in headless Chrome with `node scripts/render_frames.js --html scene.html --out out.mp4 --w W --h H --fps 30 --dur SECONDS --audio audio.mp3` and encoded with ffmpeg. No stock footage, no image generators, so the look is identical every run.
- Time every word with forced alignment: `python3 scripts/align_words.py audio.mp3 script.txt align.json` (torchaudio MMS_FA; one script line per row; use `--window START END` to re-align a squeezed line). Every pop, cut and caption is driven from align.json. Never guess timings.
- Before the full render, write stills with `node scripts/render_frames.js --html scene.html --stills t1,t2,... --outdir stills`, tile them with `bash scripts/make_stills.sh` or show the PNGs, and wait for the user's feedback. Fix everything in one pass. Ask before overwriting any existing file.
- Render the MP4 with the original audio, then make a 720p copy under 20 MB with `bash scripts/whatsapp_copy.sh out.mp4`.
