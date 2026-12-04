#!/usr/bin/env bash
# Contact sheet: N evenly spaced stills from a video, tiled into one PNG.  Usage: make_stills.sh video.mp4 [N=12] [cols=4] [out=contact.png]
set -e; V="$1"; N="${2:-12}"; C="${3:-4}"; OUT="${4:-contact.png}"
D=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$V"); R=$(awk -v n="$N" -v d="$D" 'BEGIN{print n/d}')
ROWS=$(( (N + C - 1) / C ))
ffmpeg -y -loglevel error -i "$V" -vf "fps=$R,scale=360:-1,drawtext=text='%{pts\:hms}':x=6:y=6:fontsize=18:fontcolor=white:box=1:boxcolor=black@0.5,tile=${C}x${ROWS}" -frames:v 1 "$OUT" && echo "wrote $OUT"
