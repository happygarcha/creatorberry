---
name: personal-broll-library
description: Use to search the user's own B-roll folder in plain English ('me walking at night') and get the 3 best matching clips with timestamps; builds and updates an index.
---

# /personal-broll-library
Input: a folder of B-roll clips. Later: plain-English scene requests.

## Method
1. Go through every clip: `ffprobe` for duration, sample a frame every 2 s (`ffmpeg -vf fps=0.5`), and LOOK at the frames.
2. Write a short description per clip/segment (place, action, mood, time of day, people) into `broll_index.json` (`{file, start, end, description, tags}`), plus a hash/mtime so unchanged clips are skipped next time.
3. When asked for a scene in plain English, search the index (keywords + judgement) and return the 3 best matches with file and timestamps; offer a preview still of each.
4. When new clips are added, update the index incrementally.

## Rules
- Index lives next to the footage; ask before overwriting an existing index (merge instead).
- If the request is for an edit, hand the chosen clips to the calling skill; this skill only searches. Transcribe any speech in a clip with word timings (`scripts/transcribe.py`) and index it too.
- Any 9:16 render made from results: 1080x1920 at 30 fps with the original audio, text out of the top 250 px and bottom 420 px, 3 snapshots before final render, never re-grade the face.
