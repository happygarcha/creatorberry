# What if your mom had secretly trained your memory for 15 years?

`memory-long.mp4`: 1920x1080, 19:30, English, second person. `thumbnail.jpg` is the cover, `memory-long.srt` the subtitles, `story.txt` the script and shot list.

## Title options
1. What If Your MOM Had Been Secretly Training Your MEMORY for 15 YEARS?
2. You Can't Forget ANYTHING... Because of SOCKS
3. My Mom Had a Secret Binder About Me

## Description and chapters
Mom says she is just bad at laundry. Fifteen years later, you find the binder.

0:00 Day one
1:04 The bedtime story
1:46 Socks
2:39 Keys
3:22 The grocery list
4:10 The car
4:43 The birthday party
5:47 School
6:59 The bike thief
8:01 Cards
8:34 The pizza
9:28 Viral
9:55 The talk show
11:06 Victor
12:09 The binder
13:15 Why
14:21 Final training
14:54 The championship
16:14 Blackout
17:54 Aftermath
18:24 Next morning

## Production notes
Characters and story are original; the format follows the "What If" storytelling genre. Narration is AI text-to-speech (Kokoro, voice `am_michael`), so tick the AI-generated content label when uploading. Music and effects are synthesized by `render.py`.

## Rebuild
1. `pip install kokoro-onnx soundfile playwright numpy pillow`
2. In `work/`: download `kokoro-v1.0.onnx` (save as `kokoro.onnx`) and `voices-v1.0.bin` (as `voices.bin`) from the kokoro-onnx releases, then `npm install three@0.170.0`
3. `python3 voice.py && python3 render.py stills && python3 render.py video`
