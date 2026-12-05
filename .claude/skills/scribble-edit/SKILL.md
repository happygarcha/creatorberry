---
name: scribble-edit
description: Use to cover a 9:16 clip of the user moving in live marker doodles on every beat: wall doodles behind them, crowns/shades on the face, neon body outline, props following hands (Where Are U Now style).
---

# /scribble-edit
Inputs: 9:16 clip of the user (plain wall best), song MP3.

## Method
1. Track every frame with MediaPipe: person mask split into body/hair/clothes (selfie multiclass), face landmarks, pose landmarks (wrists, elbows, knees); smooth over a few frames. Models are already at `.claude/skills/_shared/assets/` (`selfie_multiclass_256x256.tflite`, `face_landmarker.task`, `pose_landmarker_full.task`); use the MediaPipe Tasks API (`ImageSegmenter`, `FaceLandmarker`, `PoseLandmarker`).
2. Beats and hits via `beats.py`. A new doodle look on every hit; never hold a look longer than 7 frames (>= 4 changes per second).
3. Wall: 15-25 marker doodles per look on a loose grid so no empty space (stars, hearts, rockets, cats, cactus, lightning, planets, mushrooms, notes, bombs, eyes, bubbles with BOOM/NAH) on a layer cut by the person mask so they sit behind the user.
4. Face: 1-3 doodles in face space scaled by face width and turning with the head (crown, horns, halo, round shades, glowing eyes, skull, flower crown, beard, mask, rainbow mouth).
5. Body: most looks get a glowing neon outline in one bright colour, a pattern on the shirt clipped to the clothes mask, a colourful scribble clipped to the hair. Some looks swap the whole background for a crayon backdrop (rainbow waves, stripes, op-art, galaxy, white burst) with the user pasted on top.
6. Props follow hands/knees (guitar between wrists, ball in a parabola) with a word like ELECTRIC.
7. Hand-drawn feel: thick wobbly marker lines, redrawn slightly differently every 1-2 frames; the user's handle small in a corner.

## Rules
- Draw every doodle in code (HTML canvas via `scripts/render_frames.js`, per-frame mask PNGs as inputs). No image generators.
- NEVER cover the face: doodles sit on top of it, never instead.
- Contact sheet before full render; ask before overwriting. 1080x1920 at 30 fps with the song, plus 720p copy under 20 MB. Check the render for black/empty frames (`ffmpeg -vf blackdetect`) before handing over.
