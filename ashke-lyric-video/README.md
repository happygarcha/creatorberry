# Ashke cartoon lyric video (0:28-0:57)

Needs the clean-cartoon-lyric-video skill's engine (path at the top of `video.py`), plus
`pip install opencv-python-headless pillow numpy scipy` and ffmpeg.

The song is not stored here. Save it as `song.mp3` in this folder, then:

    cp timing.keep timing.json
    python prep.py
    python video.py render out.mp4         # 4:3
    python video_tall.py render reel.mp4   # 9:16
