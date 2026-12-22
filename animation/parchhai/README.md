# परछाईं (Parchhai)

Original fiction, Hindi vertical horror reel. Part 1 of a series.
Narrator: Kokoro-82M `hf_alpha` (Apache-2.0), an AI voice: say so in the description.
Drawing tools and frame renderer come from `../return-to-sender`. Needs a Devanagari font (`fonts-noto-core`).

```sh
KOKORO_DIR=path/to/kmodel python3 build.py work        # voice, timing, sound
cd work && PAGE=../../index.html node ../../../return-to-sender/render.js tl.json audio v frames
ffmpeg -framerate 24 -i frames/%05d.jpg -i mix.wav -c:v libx264 -crf 21 -pix_fmt yuv420p \
  -c:a aac -b:a 192k -af loudnorm=I=-15:TP=-1.5 -ar 48000 -shortest part1.mp4
```
