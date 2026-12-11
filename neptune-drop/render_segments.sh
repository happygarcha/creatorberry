#!/bin/sh
# renders the film in short independent chunks (retry on crash), then joins them
H=/home/user/creatorberry/neptune-drop; export PATH=$HOME/tools/ffbin:$PATH; export LEMO_ANGLE=swiftshader; cd /root/lemo-opuscar
END=$(python3 -c "import json;print(json.load(open('$H/timeline.json'))['end'])")
: > "$H/out/list.txt"
a=0; while [ $(python3 -c "print(1 if $a < $END else 0)") = 1 ]; do b=$(python3 -c "print(min($a+(10 if $a<100 else (2 if $a<110 else (1 if $a<116 else 5))),$END))")
  f="$H/out/ck_$a.mp4"
  if [ ! -f "$f" ]; then n=0; until node core/render/video.mjs "$H" --fps 24 --workers 1 --size 1080x1920 --q "jit=2&ss=1&from=$a&to=$b" --out "$f"; do n=$((n+1)); rm -f "$f"; [ $n -ge 40 ] && exit 1; done; fi
  echo "file 'ck_$a.mp4'" >> "$H/out/list.txt"; a=$b
done
ffmpeg -y -loglevel error -f concat -safe 0 -i "$H/out/list.txt" -c copy "$H/out/video.mp4"
echo "done video"
