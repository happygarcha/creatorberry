#!/usr/bin/env python3
"""Compose the C++ render with captions, progress bar, Like/Share/Subscribe end frame and the loudness-normalised voice.
Usage: compose.py bg.mp4 timings.json vo.wav endframe.png out.mp4 total_seconds"""
import sys, json, subprocess, re, os
sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "..", "tools"))
import build_video as B
bg, tim, vo, ov, out, total = sys.argv[1], json.load(open(sys.argv[2])), sys.argv[3], sys.argv[4], sys.argv[5], float(sys.argv[6])
vo, ov = sys.argv[3], sys.argv[4]
tim = json.load(open(sys.argv[2]))
ass = out + ".ass"; B.write_ass(ass, B.caption_events(tim, 0, total))
if os.environ.get("CAP_TOP"):  # cockpit film: keep captions off the data screens
    t = open(ass).read().replace("DejaVu Sans,58,","DejaVu Sans,42,").replace(",3,10,0,2,120,120,150,1",",3,8,0,8,200,200,34,1"); open(ass,"w").write(t)
r = subprocess.run(["ffmpeg","-hide_banner","-i",vo,"-af","loudnorm=I=-16:TP=-1.5:LRA=11:print_format=json","-f","null","-"],capture_output=True,text=True)
m = json.loads(re.search(r"\{[^{}]*\"input_i\"[^{}]*\}", r.stderr, re.S).group(0))
af = (f"loudnorm=I=-16:TP=-1.5:LRA=11:measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}:"
      f"measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true,apad=pad_dur=8")
S = total - 11
fc = (f"[0:v]subtitles={ass}[cap];[3:v]format=rgba,fade=t=in:st={S:.2f}:d=0.6:alpha=1[ov];[cap][ov]overlay=0:0:shortest=1[c2];"
      f"[c2][2:v]overlay=x='-W+W*t/{total:.3f}':y=H-h:shortest=1[v]")
cmd = ["ffmpeg","-y","-hide_banner","-loglevel","error","-i",bg,"-i",vo,
       "-f","lavfi","-i",f"color=c=white@0.85:s=1920x8:r=30",
       "-loop","1","-framerate","30","-t",f"{total:.3f}","-i",ov,
       "-filter_complex",fc,"-filter_complex_script" if False else "-map","[v]","-map","1:a","-af",af,
       "-c:v","libx264","-preset","medium","-crf",os.environ.get("CRF","18"),"-pix_fmt","yuv420p","-c:a","aac","-b:a","192k","-ar","48000",
       "-t",f"{total:.3f}","-movflags","+faststart",out]
subprocess.run(cmd, check=True); print("wrote", out)
