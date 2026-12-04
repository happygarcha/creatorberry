---
name: roblox-town
description: Use to turn a voiceover MP3, its script (one line per row) and a reference photo of the hero into a funny 9:16 Roblox-style 3D story reel told in one continuous camera move, with a billboard clock, stickers and a looping sunglasses ending.
---

# /roblox-town

One continuous-camera 9:16 Roblox-style 3D story reel (no cuts), in the style of the Jensen Huang "11 din GTA khelta raha" video.

## Inputs
Voiceover MP3 (ElevenLabs works), script with one line per row, reference photo of the main person's look (hair, glasses, signature outfit). Ask for any that is missing. First run: confirm `ffmpeg -version`, `node -v` and `python3 -c 'import torchaudio'` all work; if the Python bits are missing run `pip install torch torchaudio uroman` (add `librosa` for beats, `faster-whisper` for transcripts, `demucs` for stem separation). Playwright + Chromium are already available. Also `npm i three` in the working folder.

## Method
1. **Clean the voice.** `python3 scripts/clean_voice.py voice.mp3 voice_clean.wav --target SECONDS`: pauses longer than 0.22 s are shortened; if still over the target, speed up by at most 8%; normalise to -16 LUFS. Then `python3 scripts/align_words.py voice_clean.wav script.txt align.json` and show the start and end time of every line in a table.
2. **Plan the story as places on ONE small street** (3-4 spots: hero's house, the road, company plaza with a glass boardroom, a shop). Write ONE continuous camera route as keyframes on word times: fly out of windows, glide in through glass walls, follow people across the road, zoom through a window to show what someone is doing. Time jumps happen only on a big in-world billboard (date chip + share price), never with a cut. **Show the route as a table (time, word, position, target, move) before building.**
3. **Roblox look.** R6 blocky characters from bevelled rounded parts (head, torso, arms, legs); faces are drawn decals with 4-5 expressions; studded baseplate ground; 3 soft pastel building colours; ACES tone mapping; soft sun shadows; a soft dark blob shadow under every character. Copy the hero from the photo (hair colour/shape, glasses on the face decal, signature outfit such as a glossy black leather jacket) and give him ONE gag prop for the payoff (black shades that slide down over his glasses).
4. **Keep every frame clean.** At most 5-6 extras per place, each with one clear action (look up at the billboard, drop coffee, cheer with both arms). Faces always toward the camera: seat people on the far side of tables; turn the hero to camera when he stops. Keep trees and props off every sightline; the camera never passes through a wall, person or table; seat people so heads clear the table.
5. **In-world text** only on screens and the billboard, laid out for 9:16 (stacked centre, nothing important at the edges). Billboard: date chip, ticker, price (red when falling, green when rising). Boardroom screen: one simple chart with a RECORD stamp. On top: word-by-word bouncing captions in the **first 5 seconds only** (near top, inside the Instagram safe area), then none. One sticker at a time per key fact (-28%, RECORD, +30%, joke lines), 1.5-2.5 s each, popping in with a bounce.
6. **Loop.** Frame 0 starts on the payoff object (the game on his TV, full screen) and whips round to the hero within 1 s. At the end push slowly into the sunglasses until one lens fills the screen, show the game reflected in it, and crossfade into the exact frame-0 crop.
7. **Sound.** No music. Small SFX on story beats (controller clicks, falling tone on the crash, cash ding on RECORD, phone ring, door creak, zip + shine for the shades, crowd cheer), all sidechain-ducked about 18 dB under the voice (`sidechaincompress`) so the voice leads.
8. **Thumbnail.** 9:16 still from the hero's best close-up with a 3-line question hook in a tall bold font (e.g. "NVIDIA BOSS WENT / 11 DAYS / TO PLAY GTA 6?") and before -> after numbers as two coloured chips, plus a 4:5 crop for the profile grid.

## Render settings
1080x1920, 30 fps, voice + SFX mix as AAC; also a 720p copy under 20 MB (`scripts/whatsapp_copy.sh`). Three.js scene rendered through `scripts/render_frames.js` (`window.renderFrame(t)` sets camera, poses and stickers purely from t).

## Rules
- Draw everything in code: an HTML canvas page whose `window.renderFrame(t)` is a pure function of time, rendered frame by frame in headless Chrome with `node scripts/render_frames.js --html scene.html --out out.mp4 --w W --h H --fps 30 --dur SECONDS --audio audio.mp3` and encoded with ffmpeg. No stock footage, no image generators, so the look is identical every run.
- Time every word with forced alignment: `python3 scripts/align_words.py audio.mp3 script.txt align.json` (torchaudio MMS_FA; one script line per row; use `--window START END` to re-align a squeezed line). Every pop, cut and caption is driven from align.json. Never guess timings. Every camera move, pose and sticker lands on a spoken word.
- Show a **contact sheet of about 26 stills** across the whole take before the full render; fix everything in one pass; ask before overwriting files.
