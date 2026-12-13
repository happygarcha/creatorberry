#!/usr/bin/env python3
"""Final mux + package. Usage: finalize.py video_only.mp4 vo.wav out_dir
- two-pass loudnorm of the voice to -16 LUFS / -1.5 dBTP, mux AAC 192k with the concat-copied video (H.264 copy)."""
import subprocess, sys, json, re
v,vo,out=sys.argv[1:4]
r=subprocess.run(["ffmpeg","-hide_banner","-i",vo,"-af","loudnorm=I=-16:TP=-1.5:LRA=11:print_format=json","-f","null","-"],capture_output=True,text=True)
m=json.loads(re.search(r"\{[^{}]*\"input_i\"[^{}]*\}",r.stderr,re.S).group(0))
af=(f"loudnorm=I=-16:TP=-1.5:LRA=11:measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}:"
    f"measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true,apad=pad_dur=2")
subprocess.run(["ffmpeg","-y","-hide_banner","-loglevel","error","-i",v,"-i",vo,"-map","0:v","-map","1:a","-c:v","copy","-af",af,
  "-c:a","aac","-b:a","192k","-ar","48000","-shortest","-movflags","+faststart",out+"/video.mp4"],check=True)
print("wrote",out+"/video.mp4")
