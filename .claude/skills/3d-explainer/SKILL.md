---
name: 3d-explainer
description: Use to make a 3D animated news explainer in Blender (rockets, 3D India map, storms, Earth) cut on the words of the user's voiceover, with popping numbers and captions (1080x1920).
---

# /3d-explainer
Blender-built 3D news explainer (Professor of Claude ISRO / Cyclone Arnab style). Inputs: voiceover MP3, topic (2-3 article links).

## Method
1. Check Blender: `blender -b --version`. If missing, install (`apt-get install -y blender` or download from blender.org) and re-check that `blender -b` runs headless.
2. Transcribe and force-align the voiceover. Split into 6-9 shots, one idea per shot. **Tell the user the shot list before building.**
3. Each shot = clean simple 3D models in its own area of ONE Blender scene: soft studio light, slow camera push or orbit, bloom on lights, flames, glowing pins.
4. Cut to each shot's camera on the exact word that starts its idea (timeline markers bound to cameras from align.json). Any 3D text in English only (Blender cannot draw Devanagari).
5. Pop big numbers/labels as spoken (4 LAUNCH PADS, 2029, 125 KM/H) plus word-by-word captions with the key word orange, outside the top 250 px and bottom 420 px.
6. Mix voice with small SFX: whoosh on every cut, low rumble under launches, wind under storms.

## Proven pipeline (built and tested on the Earth "fall into a planet" reel; copy `templates/earth-example/`)
- `scene.py` renders ONE Blender scene as a pure function of time: `frame(t)` sets camera, subject, shader inputs, then renders PNGs. Run in parallel halves: `xvfb-run -a blender -b -P scene.py -- --frames A B --out frames --res 1080 1920 --samples 10`. Measured on 4 CPU cores with no GPU: ~1.8 s per 1080x1920 frame, so ~60-80 min for 60 s at 30 fps; test at `--res 540 960 --samples 8` first (~2 s per frame).
- Cutaway trick: build a sphere, rotate its mesh off-axis by a few degrees BEFORE the Boolean (vertices sitting on the cut planes cause artefacts), cut an octant with a cube, tag the new flat faces by normal + position (not by material transfer, which does not work), colour them with a shader driven by world-space radius. Never leave coplanar duplicate surfaces (z-fighting); delete the atmosphere's cut faces.
- Use `view_transform = 'Standard'` for hot glowing colours; Filmic turns them muddy beige. Keep the camera inside the empty cut-out (positive x, y, z) or it ends up inside solid rock and renders grey.
- Text, numbers, depth counters and captions are NOT drawn in Blender. `overlay.html` draws the Blender frame as the background and the overlays on top in headless Chrome (`node scripts/render_frames.js --html overlay.html --out out.mp4 --w 1080 --h 1920 --fps 30 --dur 60 --audio mix.wav`), so everything is driven by `align.json`. Keep numbers honest: map any live counter to real values (e.g. depth in km), never to the exaggerated visual scale.
- `build_audio.py`: voice delayed to its start offset, whoosh on every cut, rumble, boom, pops, soft ticks, sidechain-ducked ~18 dB under the voice, loudnorm -16 LUFS.

## Rules
- Build every shot with Python (`bpy`) and render headless with EEVEE. This machine has no GPU or display, so wrap Blender in a virtual display: `xvfb-run -a blender -b scene.blend -P build.py -- ...` (verified working with Blender 4.0 + Mesa). No stock footage or image generators.
- Time every word with forced alignment: `python3 scripts/align_words.py audio.mp3 script.txt align.json` (torchaudio MMS_FA; one script line per row; use `--window START END` to re-align a squeezed line). Every pop, cut and caption is driven from align.json. Never guess timings. Time every cut, number and caption.
- India maps: use the official Natural Earth India point-of-view boundary (`ne_10m_admin_0_countries_ind`, already downloaded to `.claude/skills/_shared/assets/ne_10m_admin_0_countries_ind.geojson`; the India feature has NAME == 'India'). Never draw the outline by hand.
- Show one still of every shot before the full render; ask before overwriting files.
- Render 1080x1920 MP4 with the user's voice via `node scripts/render_frames.js`, plus a 720p copy under 20 MB (`bash scripts/whatsapp_copy.sh`); contact sheets with `bash scripts/make_stills.sh`.
