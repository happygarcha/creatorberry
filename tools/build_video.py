#!/usr/bin/env python3
"""Assemble a long-form explainer from VO timings + footage plan.
plan.json: [{"scene":sec,"start":s,"end":e,"clips":[{"file":path,"ss":..,"d":..}, ...]}]  (made by plan_shots.py)
Per scene: trim -> scale/crop 1920x1080@30 -> 0.3 s xfade inside the scene -> burn captions + progress bar.
Scene files are concatenated with -c copy; VO (loudnorm -16 LUFS) is muxed as AAC afterwards."""
import json, subprocess, sys, os, re
W,H,FPS,XF=1920,1080,30,0.3
def run(cmd): 
    r=subprocess.run(cmd,capture_output=True,text=True)
    if r.returncode: print(" ".join(cmd)[:400]); print(r.stderr[-1500:]); sys.exit(1)
def ass_time(t): 
    cs=int(round(t*100)); return f"{cs//360000}:{cs//6000%60:02d}:{cs//100%60:02d}.{cs%100:02d}"
def caption_events(timings, t0, t1):
    ev=[]
    for it in timings:
        if it["end"]<=t0 or it["start"]>=t1: continue
        words=it["text"].split(); n=len(words)
        weights=[max(2,len(re.sub(r"\W","",w))+1) for w in words]; tot=sum(weights)
        dur=it["end"]-it["start"]; acc=0; times=[]
        for w in weights: times.append((it["start"]+dur*acc/tot, it["start"]+dur*(acc+w)/tot)); acc+=w
        # group words: up to 4 words or ~26 chars, break after punctuation
        g=[];cur=[]
        for i,w in enumerate(words):
            cur.append(i)
            if len(cur)>=4 or sum(len(words[j]) for j in cur)>=24 or re.search(r"[.,?!:;]$",w): g.append(cur);cur=[]
        if cur: g.append(cur)
        for grp in g:
            a=times[grp[0]][0]; b=times[grp[-1]][1]
            ev.append((a-t0,min(b+0.12,it["end"]+0.3)-t0," ".join(words[j] for j in grp)))
    return ev
def write_ass(path,ev):
    hdr=f"""[Script Info]
ScriptType: v4.00+
PlayResX: {W}
PlayResY: {H}
WrapStyle: 2

[V4+ Styles]
Format: Name,Fontname,Fontsize,PrimaryColour,SecondaryColour,OutlineColour,BackColour,Bold,Italic,Underline,StrikeOut,ScaleX,ScaleY,Spacing,Angle,BorderStyle,Outline,Shadow,Alignment,MarginL,MarginR,MarginV,Encoding
Style: Cap,DejaVu Sans,58,&H00FFFFFF,&H00FFFFFF,&H00000000,&H99000000,1,0,0,0,100,100,0,0,3,10,0,2,120,120,150,1

[Events]
Format: Layer,Start,End,Style,Name,MarginL,MarginR,MarginV,Effect,Text
"""
    with open(path,"w") as f:
        f.write(hdr)
        for a,b,t in ev:
            f.write(f"Dialogue: 0,{ass_time(max(0,a))},{ass_time(b)},Cap,,0,0,0,,{t.replace(chr(10),' ')}\n")
def main(plan_p,timings_p,vo_wav,outdir,total,ov=None):
    plan=json.load(open(plan_p)); timings=json.load(open(timings_p)); os.makedirs(outdir,exist_ok=True)
    scenes=[]
    for k,sc in enumerate(plan):
        T=[c["d"] for c in sc["clips"]]; n=len(T); out=f"{outdir}/scene_{k:02d}.mp4"
        cmd=["ffmpeg","-y","-hide_banner","-loglevel","error"]
        for i,c in enumerate(sc["clips"]):
            D=T[i]+(XF if i<n-1 else 0)
            cmd+=["-ss",f"{c['ss']:.3f}","-t",f"{D:.3f}","-i",c["file"]]
        cmd+=["-f","lavfi","-i",f"color=c=white@0.85:s={W}x8:r={FPS}"]
        last_scene=(k==len(plan)-1 and ov)
        if last_scene: cmd+=["-loop","1","-framerate",str(FPS),"-t",f"{sc['end']-sc['start']:.3f}","-i",ov]
        fc=[]
        for i in range(n):
            fc.append(f"[{i}:v]fps={FPS},scale={W}:{H}:force_original_aspect_ratio=increase,crop={W}:{H},setsar=1,format=yuv420p,setpts=PTS-STARTPTS[v{i}]")
        last="v0"; acc=T[0]
        for i in range(1,n):
            fc.append(f"[{last}][v{i}]xfade=transition=fade:duration={XF}:offset={acc:.3f}[x{i}]"); last=f"x{i}"; acc+=T[i]
        ass=f"{outdir}/scene_{k:02d}.ass"; write_ass(ass,caption_events(timings,sc["start"],sc["end"]))
        off=sc["start"]
        fc.append(f"[{last}]subtitles={ass}[cap]")
        if last_scene:
            S=max(0,sc["end"]-sc["start"]-11)
            fc.append(f"[{n+1}:v]format=rgba,fade=t=in:st={S:.2f}:d=0.6:alpha=1[ov]")
            fc.append(f"[cap][ov]overlay=0:0:shortest=1[cap2]")
            cap="cap2"
        else: cap="cap"
        fc.append(f"[{cap}][{n}:v]overlay=x='-W+W*(t+{off:.3f})/{total:.3f}':y=H-h:shortest=1[out]")
        cmd+=["-filter_complex",";".join(fc),"-map","[out]","-t",f"{sc['end']-sc['start']:.3f}","-r",str(FPS),
              "-c:v","libx264","-preset","medium","-crf","20","-pix_fmt","yuv420p","-g","60","-an",out]
        run(cmd); scenes.append(out); print("scene",k,sc["scene"],f"{sc['end']-sc['start']:.1f}s",len(T),"clips",flush=True)
    lst=f"{outdir}/list.txt"; open(lst,"w").write("".join(f"file '{os.path.abspath(s)}'\n" for s in scenes))
    run(["ffmpeg","-y","-hide_banner","-loglevel","error","-f","concat","-safe","0","-i",lst,"-c","copy",f"{outdir}/video_only.mp4"])
if __name__=="__main__": main(sys.argv[1],sys.argv[2],sys.argv[3],sys.argv[4],float(sys.argv[5]),sys.argv[6] if len(sys.argv)>6 else None)
