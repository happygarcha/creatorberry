---
name: miniature-painting-lyrics
description: Use to make a seamless 16:9 miniature-painting lyric video (Khat style) from a song MP3, Devanagari lyrics, title and artist: gives the real Gemini image prompts and Google Flow clip prompts, then cuts ~11 shots with meaning-driven lyric effects.
---

# /miniature-painting-lyrics
Inputs: song MP3 (60-75 s), lyrics in Devanagari, song title, artist name.

> Exception to the no-generated-images rule: the ONLY generated images/clips are the ones the user makes from the prompts in this skill. Lyrics, light, motion and render are done in code. If an image or clip is missing, ask for it; never use a placeholder. Never re-grade the user's generated clips except where this skill says so.

Prompts live in `khat-prompts.md` in this folder: give them to the user WORD FOR WORD for Khat. For any other song keep the style lines, the 2x2 grid and the two-part clip structure, change only people/places/objects to fit the lyrics.

## Method
1. Demucs vocals; force-align every word exactly as written; beats via `beats.py`. Write the story in one line and a table of which picture belongs to each lyric line; show it.
2. Give the 3 Gemini image prompts. The user makes each at highest quality and saves `sheet-1.png`, `sheet-2.png`, `sheet-3.png`. Cut each sheet along its grid into 4 separate 1920x1080 frames named A-L (sheet 1 = C,F,H,I; sheet 2 = B,E,G,J; sheet 3 = A,D,K,L; TL,TR,BL,BR order). All people are on sheet 1 so they stay consistent.
3. Give the 4 round-1 Flow prompts one at a time with the two frames to attach. User uses Frames to Video at 16:9 with 2 outputs on a Veo model that takes first + last frame. Tell them to run clip 3 FIRST (hardest; shows whether two scenes fit in one clip) and to re-roll if a face melts, a hard cut appears or text shows.
4. When the 4 clips are back, watch where they feel slow/empty; cut first/last frames for the 4 round-2 prompts at the listed times and give those prompts (ink vine to temple, pop-up house, couple together, letter over the town).
5. Re-cut all 8 clips into ~11 shots running close to real speed (nothing stretched). Mute the Flow audio. Flow may not land on the exact last frame: drop any part where a person's look changes. Time each shot to its lyric line; hide joins with a zoom through an object, glow from the flame, soft fade or a watercolour bloom spreading across the frame.
6. Lyrics: Devanagari in Tiro Devanagari Hindi, Kalam for handwritten words, a few words at a time in the empty part of each shot. Each word appears exactly when sung; effect per line by meaning: writing words are written on stroke by stroke, the prayer rises from the diya flame, the house line folds up like the pop-up house, the blue paint line is revealed with a dry-brush stroke, the flower line blows in on the wind, the khat line is written on the envelope and moves with it. Torn paper slip behind a word on a busy shot so it stays readable.
7. Open on the title in Caladea with the artist name small below over the hands folding flowers; fade out before the first line. End on the hand lifting the letter at the blue door, then fade out. Light paper grain, 1920x1080 at 30 fps with the song.

## Rules
- First run: confirm `ffmpeg -version`, `node -v` and `python3 -c 'import torchaudio'` all work; if the Python bits are missing run `pip install torch torchaudio uroman` (add `librosa` for beats, `faster-whisper` for transcripts, `demucs` for stem separation). Playwright + Chromium are already available.
- Draw everything in code: an HTML canvas page whose `window.renderFrame(t)` is a pure function of time, rendered frame by frame in headless Chrome with `node scripts/render_frames.js --html scene.html --out out.mp4 --w W --h H --fps 30 --dur SECONDS --audio audio.mp3` and encoded with ffmpeg. No stock footage, no image generators, so the look is identical every run.
- Time every word with forced alignment: `python3 scripts/align_words.py audio.mp3 script.txt align.json` (torchaudio MMS_FA; one script line per row; use `--window START END` to re-align a squeezed line). Every pop, cut and caption is driven from align.json. Never guess timings.
- Before the full render, write stills with `node scripts/render_frames.js --html scene.html --stills t1,t2,... --outdir stills`, tile them with `bash scripts/make_stills.sh` or show the PNGs, and wait for the user's feedback. Fix everything in one pass. Ask before overwriting any existing file.
- Render the MP4 with the original audio, then make a 720p copy under 20 MB with `bash scripts/whatsapp_copy.sh out.mp4`.
