#!/usr/bin/env python3
"""Cut vertical 1080x1920 Shorts from the friction long video's animation + VO mix.
usage: make_shorts.py BG_MP4 MIX_WAV TIMINGS_JSON AVATAR OUTDIR"""
import json, re, subprocess, sys, os
from PIL import Image, ImageDraw, ImageFont
bg, mix, tj, avatar, out = sys.argv[1:6]
tim = json.load(open(tj)); os.makedirs(out, exist_ok=True)
FULL = "What If Friction Disappeared for 5 Seconds?"
# (slug, first_sentence_start, last_sentence_end, title line 1, line 2)
SH = [
 ("cars-cant-brake", 215.8, 258.7, "NO BRAKES.", "NO STEERING."),
 ("sand-flows-flat", 136.2, 166.9, "SAND POURS", "FLAT"),
 ("every-slope-a-slide", 98.3, 125.6, "EVERY SLOPE", "BECOMES A SLIDE"),
 ("what-holds-your-house", 259.6, 293.9, "WHAT HOLDS YOUR", "HOUSE TOGETHER?"),
 ("hands-cant-hold-cup", 319.2, 348.5, "YOUR HANDS", "CAN'T HOLD A CUP"),
 ("you-cant-take-a-step", 56.9, 84.9, "YOU CAN'T", "TAKE A STEP"),
]
TAIL = 3.4
def ts(t):
    h=int(t//3600); m=int(t%3600//60); s=t%60
    return f"{h}:{m:02d}:{s:05.2f}"
def chunks(words):
    out=[];cur=[]
    for w in words:
        cur.append(w)
        if len(cur)>=3 or re.search(r"[.,?!:;]$", w[0]): out.append(cur);cur=[]
    if cur: out.append(cur)
    return out
def ass(t0, dur, l1, l2):
    hdr=f"""[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920
[V4+ Styles]
Format: Name,Fontname,Fontsize,PrimaryColour,SecondaryColour,OutlineColour,BackColour,Bold,Italic,Underline,StrikeOut,ScaleX,ScaleY,Spacing,Angle,BorderStyle,Outline,Shadow,Alignment,MarginL,MarginR,MarginV,Encoding
Style: Cap,Inter,92,&H00FFFFFF,&H000000FF,&H00000000,&H80000000,-1,0,0,0,100,100,0,0,1,9,2,5,40,40,0,1
Style: Title1,Inter,104,&H0000E5FF,&H000000FF,&H00000000,&H80000000,-1,0,0,0,100,100,0,0,1,10,3,8,40,40,250,1
Style: Title2,Inter,104,&H00FFFFFF,&H000000FF,&H00000000,&H80000000,-1,0,0,0,100,100,0,0,1,10,3,8,40,40,375,1
[Events]
Format: Layer,Start,End,Style,Name,MarginL,MarginR,MarginV,Effect,Text
"""
    ev=[f"Dialogue: 0,{ts(0)},{ts(dur-TAIL)},Title1,,0,0,0,,{l1}",f"Dialogue: 0,{ts(0)},{ts(dur-TAIL)},Title2,,0,0,0,,{l2}"]
    return hdr, ev
for slug, a, b, l1, l2 in SH:
    sents=[x for x in tim if x['start']>=a-0.05 and x['end']<=b+0.05]
    t0=max(0,sents[0]['start']-0.35); t1=sents[-1]['end']+0.5; clip=t1-t0; dur=clip+TAIL
    hdr,ev=ass(t0,dur,l1,l2)
    ch_all=[]
    for s in sents:
        ws=s['text'].split(); tot=sum(len(w)+1 for w in ws); t=s['start']; span=s['end']-s['start']; items=[]
        for w in ws:
            d=span*(len(w)+1)/tot; items.append((w,t-t0,t-t0+d)); t+=d
        for c in chunks(items): ch_all.append(c)
    for i,c in enumerate(ch_all):
        st=c[0][1]; en=ch_all[i+1][0][1] if i+1<len(ch_all) else c[-1][2]
        en=min(en,c[-1][2]+0.35)
        txt=" ".join(w[0] for w in c).upper().replace("{","").replace("}","")
        ev.append(f"Dialogue: 1,{ts(st)},{ts(max(en,st+0.2))},Cap,,0,0,0,,{{\\an5\\pos(540,1370)}}{txt}")
    ap=f"{out}/{slug}.ass"; open(ap,"w").write(hdr+"\n".join(ev)+"\n")
    # end card
    W,H=1080,1920; card=Image.new("RGB",(W,H),(12,16,28)); d=ImageDraw.Draw(card)
    F=lambda n,s: ImageFont.truetype(f"/usr/share/fonts/opentype/inter/Inter-{n}.otf",s)
    av=Image.open(avatar).convert("RGB").resize((300,300)); m=Image.new("L",(300,300),0); ImageDraw.Draw(m).ellipse((0,0,299,299),fill=255); card.paste(av,(390,420),m)
    def ctr(t,y,f,fill): w=d.textlength(t,font=f); d.text(((W-w)/2,y),t,font=f,fill=fill)
    ctr("ZAPZAPPER",770,F("Bold",84),(255,255,255)); ctr("WATCH THE FULL VIDEO",930,F("Bold",64),(0,229,255))
    ctr("What If Friction Disappeared",1030,F("SemiBold",58),(255,255,255)); ctr("for 5 Seconds?",1105,F("SemiBold",58),(255,255,255))
    ctr("Link in the description",1260,F("Medium",48),(200,210,225)); ctr("and the pinned comment",1325,F("Medium",48),(200,210,225))
    ctr("SUBSCRIBE",1480,F("Bold",70),(255,229,0))
    cp=f"{out}/{slug}_card.png"; card.save(cp)
    D=f"{dur:.3f}"
    vf=(f"[0:v]split[a][b];"
        f"[a]scale=-2:1920,crop=1080:1920,gblur=sigma=70,eq=brightness=-0.35:saturation=0.8[bgb];"
        f"[b]scale=1080:608:flags=lanczos[fg];[bgb][fg]overlay=0:520[v1];"
        f"[v1]tpad=stop_mode=clone:stop_duration={TAIL},subtitles={ap}[v2];"
        f"color=c=0x00E5FF:s=1080x10:d={D}[pb];[v2][pb]overlay=x='-W+W*t/{D}':y=1906[v3];"
        f"[v3][2:v]overlay=0:0:enable='gte(t,{clip:.3f})'[v]")
    af=f"[1:a]afade=t=in:d=0.15,apad=pad_dur={TAIL},loudnorm=I=-16:TP=-1.5:LRA=11[a]"
    cmd=["ffmpeg","-loglevel","error","-y","-ss",f"{t0:.3f}","-t",f"{clip:.3f}","-i",bg,"-ss",f"{t0:.3f}","-t",f"{clip:.3f}","-i",mix,
         "-loop","1","-framerate","30","-i",cp,"-filter_complex",vf+";"+af,"-map","[v]","-map","[a]","-t",D,
         "-r","30","-c:v","libx264","-preset","medium","-crf","20","-pix_fmt","yuv420p","-c:a","aac","-b:a","192k","-movflags","+faststart",f"{out}/{slug}.mp4"]
    print(slug,round(dur,1),"s",flush=True); subprocess.run(cmd,check=True)
