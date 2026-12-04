---
name: talking-head-edit
description: Use to edit a raw 9:16 talking-head clip: captions on every word, split-screen windows for what the speaker names, full-screen demos, comment-keyword CTA. Never re-grades the face.
---

# /talking-head-edit
Fully edited talking-head reel. The speaker's face is never re-coloured.

## Method
1. iPhone HDR footage: convert with Apple's `avconvert` (needs a Mac; on Linux ask the user to convert first). NEVER use an ffmpeg colour filter, never change brightness or grade the face.
2. Transcribe with word timings (`scripts/transcribe.py`). Start on the full face. When the speaker names a thing, move him into the bottom window and show it in the top window (image, GIF, website scroll, PDF pages), 20 px rounded corners, no gap at the bottom.
3. On "main dikhata hoon" / "dekho": pause the clip, play the demo video full screen, then carry on.
4. Captions 2-3 words, spoken word in light blue, palette deep green #1f3a2c and light blue #a8ecfc.
5. End with a comment-keyword CTA: comment box typing the word, then a DM bubble.

## Rules
- Keep text out of the top 250 px and bottom 420 px.
- Every graphic lands on the word spoken (word-level timings).
- Render 1080x1920 at 30 fps with the ORIGINAL audio. Show 3 snapshots before the final render; ask before overwriting files. Render the MP4 with the original audio, then make a 720p copy under 20 MB with `bash scripts/whatsapp_copy.sh out.mp4`.
