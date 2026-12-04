---
name: sketch-doodle-edit
description: Use to turn one photo plus its Gemini pencil-sketch version and a song into the sketch doodle edit: people flicker photo/sketch on the beat, white wind lines, scribble outline, handwritten line.
---

# /sketch-doodle-edit
Inputs: one photo (people against open sky), its pencil-sketch version from Gemini, song MP3.

## Method
1. FIRST give the user a Gemini prompt: "Turn ONLY the people in this photo into a clean pencil sketch (soft graphite lines, light cross-hatching, white paper tone). Keep the background, sky and every non-person pixel exactly identical, same framing and size. No text, no watermark." Wait for the sketch.
2. Align sketch to photo (feature match / `cv2.findTransformECC`); use the sketch only where Gemini changed the people (difference mask); sky/background stay the real photo. Paint over Gemini's sparkle watermark with photo pixels.
3. Fit to 9:16: scale up, crop sides, extend sky smoothly at the top if too short. NEVER mirror the sky.
4. Beats via `beats.py`. On the opening beats flicker people between photo and sketch, one switch per beat.
5. Then white doodle wind lines swooshing across the sky, a white scribble outline tracing the people (from the difference mask), and a handwritten line (e.g. "Your time on Earth is limited! Live it!") writing itself in word by word.
6. Hand-drawn feel: wobbly white marker lines redrawn slightly differently every 2 frames.

## Rules
- Doodles/outline/handwriting in code (HTML canvas via `scripts/render_frames.js`); the only generated image is the user's Gemini sketch.
- Text out of the top 250 px and bottom 420 px. Contact sheet before full render; ask before overwriting.
- Render 1080x1920 with the song, plus 720p copy under 20 MB.
