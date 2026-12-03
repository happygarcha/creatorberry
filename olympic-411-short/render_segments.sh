#!/bin/sh
# renders the film in three independent segments (a crash only loses one), then joins them
set -e
H=/home/user/creatorberry/olympic-411-short; export PATH=$HOME/tools/ffbin:$PATH; cd /root/lemo-opuscar
END=$(python3 -c "import json;print(json.load(open('$H/timeline.json'))['end'])")
for seg in "0 56 a" "56 112 b" "112 $END c"; do set -- $seg
  [ -f "$H/out/seg_$3.mp4" ] || node core/render/video.mjs "$H" --fps 24 --workers 3 --size 1080x1920 --q "jit=2&ss=1&from=$1&to=$2" --out "$H/out/seg_$3.mp4"
done
printf "file 'seg_a.mp4'\nfile 'seg_b.mp4'\nfile 'seg_c.mp4'\n" > "$H/out/list.txt"
ffmpeg -y -loglevel error -f concat -safe 0 -i "$H/out/list.txt" -c copy "$H/out/video.mp4"
echo "done video"
