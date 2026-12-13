#!/usr/bin/env python3
"""Contact sheets of source clips for a visual check. Usage: sheet.py out_prefix file1 file2 ... (8 clips per sheet, 3 frames each)"""
import sys, subprocess, json, os, tempfile
from PIL import Image, ImageDraw
pre=sys.argv[1]; files=sys.argv[2:]; TW,TH=320,180
def dur(f):
    try: return float(subprocess.run(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",f],capture_output=True,text=True).stdout.strip())
    except: return 0
for s in range(0,len(files),8):
    grp=files[s:s+8]; im=Image.new("RGB",(TW*3,(TH+16)*len(grp)),"black"); d=ImageDraw.Draw(im)
    for r,f in enumerate(grp):
        D=dur(f)
        for c,p in enumerate((0.15,0.5,0.85)):
            tmp=tempfile.mktemp(suffix=".png")
            subprocess.run(["ffmpeg","-y","-loglevel","error","-ss",f"{D*p:.2f}","-i",f,"-frames:v","1","-vf",f"scale={TW}:{TH}",tmp])
            if os.path.exists(tmp): im.paste(Image.open(tmp),(c*TW,r*(TH+16)+16)); os.remove(tmp)
        d.text((4,r*(TH+16)+2),f"{s+r}: {os.path.basename(f)} ({D:.0f}s)",fill="yellow")
    im.save(f"{pre}_{s//8}.png"); print(f"{pre}_{s//8}.png")
