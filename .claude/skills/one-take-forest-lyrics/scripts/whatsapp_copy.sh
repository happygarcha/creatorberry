#!/usr/bin/env bash
# 720p copy under 20 MB (target 18 MB). Usage: whatsapp_copy.sh in.mp4 [out.mp4]
set -e; IN="$1"; OUT="${2:-${IN%.mp4}_720p.mp4}"
D=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$IN")
VB=$(awk -v d="$D" 'BEGIN{b=int((18*8*1024*1024/d)/1000)-128; if(b>4500)b=4500; if(b<200)b=200; print b}')
SC="scale='if(gt(iw,ih),-2,720)':'if(gt(iw,ih),720,-2)'"
ffmpeg -y -loglevel error -i "$IN" -vf "$SC" -c:v libx264 -b:v ${VB}k -maxrate $((VB*3/2))k -bufsize $((VB*3))k -preset slow -pix_fmt yuv420p -c:a aac -b:a 128k -movflags +faststart "$OUT"
SZ=$(stat -c %s "$OUT"); echo "wrote $OUT ($((SZ/1024/1024)) MB, ${VB}k video)"; [ "$SZ" -lt 20971520 ] || { echo "WARNING: still over 20 MB"; exit 1; }
