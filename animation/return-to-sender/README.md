# Return to Sender

Original fiction, adapted as 2D cel animation drawn in code. One story in three parts.
Status: Episode 1 opening sample (first 18 lines), awaiting approval of look and voices.

| File | Purpose |
|---|---|
| `script.txt` | Locked narration with speaker codes |
| `tts.py` | Records each line: female voice with Kokoro, male voice with a local VoiceStudio server |
| `kvoice.py` | Kokoro-82M wrapper (model files in `KOKORO_DIR`) |
| `timeline.py` | Places lines and pauses on the episode clock |
| `rig.js` | Characters and sets |
| `film_e1.js` | Episode 1 shots (16:9 and 9:16 framings), captions, titles |
| `audio.py` | Voice mix with synthesized rain, effects and drone |
| `render.js` | Draws frames with Playwright; encode them with ffmpeg |

Voices are AI-generated: say so in the video description. Narrator: Kokoro-82M `af_heart`
(Apache-2.0, from `onnx-community/Kokoro-82M-v1.0-ONNX`). Daniel: Supertonic-3 (OpenRAIL-M).
Needs `pip install kokoro-onnx soundfile numpy`.
Generated audio and video are not stored in the repository.

```sh
KOKORO_DIR=path/to/kmodel python3 tts.py       # Daniel's lines need VoiceStudio on localhost:3900
python3 timeline.py E1 1 18 lines.json tl.json
python3 audio.py tl.json audio mix.wav
node render.js tl.json audio h frames           # v for vertical
ffmpeg -framerate 24 -i frames/%05d.jpg -i mix.wav -c:v libx264 -crf 19 -pix_fmt yuv420p \
  -c:a aac -b:a 192k -af loudnorm=I=-15:TP=-1.5 -ar 48000 -shortest out.mp4
```
