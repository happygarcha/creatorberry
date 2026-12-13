#!/bin/sh
# short chunks; each chunk is checked for blank frames and retried (default GL, then swiftshader)
H=/home/user/creatorberry/cockpit-long-l3; export PATH=$HOME/tools/ffbin:$PATH; cd /root/lemo-opuscar
END=$(python3 -c "import json;print(json.load(open('$H/timeline.json'))['end'])")
TAIL=115; : > "$H/out/list.txt"; a=0
while [ $(python3 -c "print(1 if $a < $END else 0)") = 1 ]; do b=$(python3 -c "print(min($a+5,$END))")
  f="$H/out/ck_$a.mp4"
  if [ ! -f "$f" ]; then n=0
    while : ; do
      n=$((n+1)); [ $n -ge 25 ] && exit 1
      if [ $n -gt 6 ]; then export LEMO_ANGLE=swiftshader; fi
      node core/render/video.mjs "$H" --fps 24 --workers 1 --size 1920x1080 --q "jit=2&ss=1&from=$a&to=$b" --out "$f" >/dev/null 2>&1 || { rm -f "$f"; continue; }
      m=$(ffmpeg -i "$f" -vf "scale=108:192,signalstats,metadata=print:key=lavfi.signalstats.YAVG" -an -f null - 2>&1 | grep YAVG | sed 's/.*=//' | awk 'BEGIN{m=99}{if($1<m)m=$1}END{print m}')
      TH=2; [ $(python3 -c "print(1 if $a>=$TAIL else 0)") = 1 ] && TH=0.2; if [ $(python3 -c "print(1 if $m>=$TH else 0)") = 1 ]; then break; fi
      rm -f "$f"
    done
  fi
  echo "file 'ck_$a.mp4'" >> "$H/out/list.txt"; echo "ok $a"; a=$b
done
ffmpeg -y -loglevel error -f concat -safe 0 -i "$H/out/list.txt" -c copy "$H/out/video.mp4"
echo "done video"
