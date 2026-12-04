---
name: flicker-edit
description: Use to make the viral flicker edit from a model shot and the same empty frame plus a song: cut between them ~8 times a second on the beat so the model appears and vanishes, with face-anchored zooms.
---

# /flicker-edit
Inputs: shot/photo of the model, the same frame without her, song MP3 (optional reference reel).

## Method
1. If a reference reel is attached, measure its cut rate from frame differences (`select='gt(scene,0.1)'`); the viral one swaps about every 0.1-0.13 s.
2. Beats via `beats.py`. Swap model/empty every quarter beat (~8 per second in sync).
3. Open on one beat of the model; end on the last beat with only the empty beach so she is gone.
4. Crop both to 9:16 with the horizon at the same height; grade both to one warm sunset look (a little contrast, warm tint, soft vignette, fine grain) so cuts are seamless.
5. Every time the model appears zoom ~3% toward her face, ease-out over that quarter beat, on top of a slow 8% push-in over the whole edit. Anchor every zoom on her face so it stays put.
6. Very short soft white flash on the strongest beats; song as audio.

## Rules
- Do cutting, zooms and grade in code (Python numpy piped into ffmpeg, or canvas frame by frame). No manual splits.
- Both shots framed exactly the same; only the model changes on a cut.
- Contact sheet before full render; ask before overwriting. 1080x1920 with the song, plus 720p copy under 20 MB (`scripts/whatsapp_copy.sh`).
