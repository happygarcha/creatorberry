#!/bin/sh
# usage: run_leg.sh N  -> renders leg N (events, mix, video chunks, mux) to cockpit-long-lN/out/legN.mp4
N=$1; H=/home/user/creatorberry/cockpit-long-l$N; export PATH=$HOME/tools/ffbin:$PATH
sh $H/build_main.sh; cd /root/lemo-opuscar
node core/render/events.mjs $H >/dev/null 2>&1
/root/lemo-opuscar/.venv/bin/python $H/mix.py > $H/out/mix.log 2>&1
sh $H/render_segments.sh > $H/out/render.log 2>&1
[ -f $H/out/video.mp4 ] || exit 1
ffmpeg -y -loglevel error -i $H/out/video.mp4 -i $H/out/mix.wav -map 0:v -map 1:a -c:v libx264 -preset medium -crf 23 -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart $H/out/leg$N.mp4
m=$(ffmpeg -i $H/out/leg$N.mp4 -vf "scale=192:108,signalstats,metadata=print:key=lavfi.signalstats.YAVG" -an -f null - 2>&1 | grep YAVG | sed 's/.*=//' | awk 'BEGIN{m=99}{if($1<m)m=$1}END{print m}')
echo "leg $N min YAVG $m" > $H/out/done.txt
rm -f $H/out/ck_*.mp4 $H/out/video.mp4
