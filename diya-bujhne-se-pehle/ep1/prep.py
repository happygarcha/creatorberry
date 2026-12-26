import json,subprocess,pathlib,numpy as np,soundfile as sf
H=pathlib.Path(__file__).parent
a=json.load(open(H/'voice/align.json'))['alignment']
lines=[];cur='';t0=None;t1=0
for c,x,y in zip(a['characters']+['\n'],a['character_start_times_seconds']+[0],a['character_end_times_seconds']+[0]):
    if c=='\n':
        if cur.strip(): lines.append([cur.strip(),t0,t1])
        cur='';t0=None;continue
    if t0 is None:t0=x
    cur+=c;t1=y
subprocess.run(['ffmpeg','-v','error','-y','-i',str(H/'voice/ep1.mp3'),'-ar','48000','-ac','1',str(H/'voice/ep1.wav')],check=True)
v,sr=sf.read(H/'voice/ep1.wav');dur=len(v)/sr
cuts=[0]+[(lines[i][2]+lines[i+1][1])/2 for i in range(len(lines)-1)]+[dur]
# extra silence before each line (seconds)
gap=[0,.3,1.2,1.2,.5,.6,.3,.5,.6,.4,.9,.6,.7,1.9,.5]
t=3.8;out=[];segs=[]
import re
for i,(txt,s,e) in enumerate(lines):
    t+=gap[i]
    segs.append((cuts[i],cuts[i+1],t))
    out.append({"i":i,"text":re.sub(r'\[[a-z ]+\]\s*','',txt),"t0":round(t+s-cuts[i],3),"t1":round(t+e-cuts[i],3)})
    t+=cuts[i+1]-cuts[i]
DUR=round(t+5.0,2)
buf=np.zeros(int(DUR*sr))
for c0,c1,at in segs:
    x=v[int(c0*sr):int(c1*sr)].copy();n=min(480,len(x)//2)
    x[:n]*=np.linspace(0,1,n);x[-n:]*=np.linspace(1,0,n)
    j=int(at*sr);buf[j:j+len(x)]+=x
sf.write(H/'voice/placed.wav',buf,sr)
json.dump({"dur":DUR,"L":out},open(H/'timeline.json','w'),ensure_ascii=False)
open(H/'timeline.js','w').write('window.TL='+json.dumps({"dur":DUR,"L":out},ensure_ascii=False)+';')
for l in out: print(l['i'],l['t0'],l['t1'],l['text'])
print(DUR,len(lines))
