# Cartoon puppet-rig short

`scripts/anim.js` draws both character rigs, the backgrounds and all 239 frames on a canvas.
`data.json` holds the measured camera motion, end fade and per-frame mouth shapes.
The source clip is not stored here.

Render (needs Node with Playwright, and ffmpeg), from this folder:

    node scripts/render.js out
    ffmpeg -framerate 24 -i out/%04d.png -i <source.mp4> -map 0:v -map 1:a \
      -c:v libx264 -crf 16 -pix_fmt yuv420p -c:a copy cartoon.mp4

`scripts/prep.py` is the record of how `data.json` was built (lip-sync timing and fade).
It reads `audio.wav`, `cam.json` and `frames/` extracted from the source clip.
