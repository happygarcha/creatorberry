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

## Rules
- Build every shot with Python (`bpy`) and render headless with EEVEE. This machine has no GPU or display, so wrap Blender in a virtual display: `xvfb-run -a blender -b scene.blend -P build.py -- ...` (verified working with Blender 4.0 + Mesa). No stock footage or image generators.
- Time every word with forced alignment: `python3 scripts/align_words.py audio.mp3 script.txt align.json` (torchaudio MMS_FA; one script line per row; use `--window START END` to re-align a squeezed line). Every pop, cut and caption is driven from align.json. Never guess timings. Time every cut, number and caption.
- India maps: use the official Natural Earth India point-of-view boundary (`ne_10m_admin_0_countries_ind`, already downloaded to `.claude/skills/_shared/assets/ne_10m_admin_0_countries_ind.geojson`; the India feature has NAME == 'India'). Never draw the outline by hand.
- Show one still of every shot before the full render; ask before overwriting files.
- Render 1080x1920 MP4 with the user's voice, plus a 720p copy under 20 MB (`bash scripts/whatsapp_copy.sh`).
