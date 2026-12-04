---
name: crayon-carousel
description: Use to make a 4:5 Instagram carousel from 3-10 photos and their Gemini crayon drawings: drawing on top labelled 'One day', real photo below labelled 'Day one'.
---

# /crayon-carousel
Inputs: 3-10 photos, and their crayon drawings from Gemini saved as `<name>_drawing.<ext>`.

## Method
1. FIRST give the user a Gemini prompt: "Redraw this photo as a colourful crayon drawing on white paper: same pose, outfit and place, bold wax-crayon strokes, a bit childlike." They save results next to the photos with `_drawing` at the end.
2. One 4:5 slide (1080x1350) per photo: drawing on the top half, real photo on the bottom half, both cropped to fill, thin white gap between.
3. Crop each half around the person (face/body detection, e.g. OpenCV or mediapipe) so nobody is cut off; never stretch an image.
4. "One day" top-left of the drawing, "Day one" top-left of the photo, handwritten white font (Caveat) with a soft shadow.
5. Export numbered PNGs (`slide_01.png`...) in photo order plus one contact sheet.

## Rules
- Only generated images are the user's crayon drawings. Layout and text in code (Python Pillow or HTML canvas); download Caveat from Google Fonts if not present.
- Keep the person fully in frame in both halves. Show the FIRST slide before making the rest; ask before overwriting files.
