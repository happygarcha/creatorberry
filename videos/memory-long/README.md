# What if your mom had secretly trained your memory for 15 years?

`memory-long.mp4`: 1920x1080, 21:53, English, second person. `thumbnail.jpg` is the cover, `memory-long.srt` the subtitles, `story.txt` the script and shot list.

## Title options
1. What If Your MOM Had Been Secretly Training Your MEMORY for 15 YEARS?
2. You Can't Forget ANYTHING... Because of SOCKS
3. My Mom Had a Secret Binder About Me

## Description and chapters
Mom says she is just bad at laundry. Fifteen years later, you find the binder.

0:00 Day one
1:24 The bedtime story
2:19 Socks
3:11 Keys
3:56 The grocery list
4:50 The car
5:31 The birthday party
6:42 School
8:01 The bike thief
9:07 Cards
9:43 The pizza
10:42 Viral
11:14 The talk show
12:24 Victor
13:35 The binder
14:52 Why
16:14 Final training
16:41 The championship
18:14 Blackout
20:03 Aftermath
20:41 Next morning

## Production notes
Characters and story are original; the format follows the "What If" storytelling genre. Narration is AI text-to-speech (Kokoro, voice `am_michael`), so tick the AI-generated content label when uploading. Music and effects are synthesized by `render.py`.

## Rebuild
1. `pip install kokoro-onnx soundfile playwright numpy pillow`
2. In `work/`: download `kokoro-v1.0.onnx` (save as `kokoro.onnx`) and `voices-v1.0.bin` (as `voices.bin`) from the kokoro-onnx releases, then `npm install three@0.170.0`
3. `python3 voice.py && python3 render.py stills && python3 render.py video`
