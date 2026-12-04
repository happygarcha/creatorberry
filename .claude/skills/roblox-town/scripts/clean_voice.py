#!/usr/bin/env python3
"""Clean a voiceover: shorten pauses > 0.22 s, speed up by at most 8% to hit a target length, normalise to -16 LUFS.
Usage: clean_voice.py in.mp3 out.wav [--target SECONDS]   (needs ffmpeg + python3, no extra packages)"""
import sys, subprocess, re, json
inp, out = sys.argv[1], sys.argv[2]
target = float(sys.argv[sys.argv.index('--target')+1]) if '--target' in sys.argv else None
def dur(f): return float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f]))
log = subprocess.run(['ffmpeg','-i',inp,'-af','silencedetect=n=-35dB:d=0.22','-f','null','-'],capture_output=True,text=True).stderr
st=[float(x) for x in re.findall(r'silence_start: ([\d.]+)',log)]; en=[float(x) for x in re.findall(r'silence_end: ([\d.]+)',log)]
total = dur(inp); keep=[]; cur=0.0; KEEP_PAUSE=0.22
for s,e in zip(st,en):            # keep 0.22 s of each long pause (split around its middle)
    a = s + KEEP_PAUSE/2; b = e - KEEP_PAUSE/2
    if b - a > 0.01: keep.append((cur, a)); cur = b
keep.append((cur,total))
parts=''.join(f"[0:a]atrim={a:.3f}:{b:.3f},asetpts=N/SR/TB[p{i}];" for i,(a,b) in enumerate(keep))
cat=''.join(f"[p{i}]" for i in range(len(keep)))+f"concat=n={len(keep)}:v=0:a=1[c]"
subprocess.run(['ffmpeg','-y','-loglevel','error','-i',inp,'-filter_complex',parts+cat,'-map','[c]','/tmp/_cv_tight.wav'],check=True)
d = dur('/tmp/_cv_tight.wav'); tempo = 1.0
if target and d > target: tempo = min(d/target, 1.08)     # never faster than +8%
af = (f"atempo={tempo:.4f}," if tempo>1.0001 else "") + "loudnorm=I=-16:TP=-1.5:LRA=11"
subprocess.run(['ffmpeg','-y','-loglevel','error','-i','/tmp/_cv_tight.wav','-af',af,'-ar','44100',out],check=True)
nd = dur(out); print(json.dumps({"original":round(total,2),"after_pauses":round(d,2),"tempo":round(tempo,3),"final":round(nd,2),"target":target,"over_target":bool(target and nd>target+0.05)}))
