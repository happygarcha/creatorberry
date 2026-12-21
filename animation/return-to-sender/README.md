# Return to Sender

Original fiction, adapted as 2D cel animation drawn in code. One story in three parts.
Status: Episode 1 opening sample (first 18 lines), awaiting approval of look and voices.

| File | Purpose |
|---|---|
| `script.txt` | Locked narration with speaker codes |
| `tts.py` | Records each line with a local VoiceStudio server (Supertonic-3) |
| `timeline.py` | Places lines and pauses on the episode clock |
| `rig.js` | Characters and sets |
| `film_e1.js` | Episode 1 shots (16:9 and 9:16 framings), captions, titles |
| `audio.py` | Voice mix with synthesized rain, effects and drone |
| `render.js` | Draws frames with Playwright; encode them with ffmpeg |

Voices are AI-generated (Supertonic-3, OpenRAIL-M): say so in the video description.
Generated audio and video are not stored in the repository.

```sh
python3 tts.py                                  # needs VoiceStudio on localhost:3900
python3 timeline.py E1 1 18 lines.json tl.json
python3 audio.py tl.json audio mix.wav
node render.js tl.json audio h frames           # v for vertical
ffmpeg -framerate 24 -i frames/%05d.jpg -i mix.wav -c:v libx264 -crf 19 -pix_fmt yuv420p \
  -c:a aac -b:a 192k -af loudnorm=I=-15:TP=-1.5 -ar 48000 -shortest out.mp4
```
