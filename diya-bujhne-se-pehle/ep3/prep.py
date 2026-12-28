# Cut the narration into its lines (voice/segments.json), tighten long pauses, place them on the film's timeline.
import json,subprocess,pathlib,numpy as np,soundfile as sf
H=pathlib.Path(__file__).parent; segs=json.load(open(H/'voice/segments.json')); sr=48000
subprocess.run(['ffmpeg','-v','error','-y','-i',str(H/'voice/ep3.mp3'),'-ar','48000','-ac','1',str(H/'voice/ep3.wav')],check=True)
v,_=sf.read(H/'voice/ep3.wav')
def tighten(x,keep=0.45,th=0.012):
    n=480; loud=np.array([np.sqrt(np.mean(x[i:i+n]**2))>th for i in range(0,len(x),n)])
    idx=np.flatnonzero(loud); x=x[max(0,idx[0]-3)*n:(idx[-1]+8)*n]; loud=loud[max(0,idx[0]-3):idx[-1]+8]
    out=[];run=0
    for k in range(len(loud)):
        run=0 if loud[k] else run+1
        if run<=int(keep*100): out.append(x[k*n:(k+1)*n])
    return np.concatenate(out)
gap=[0,.15,.3,.6,.4,.7,.6,.4,.5,.4,.5,.4,.7,1.1,.4,.5]   # silence before each line, seconds
h=tighten(v[int(segs[0]['a']*sr):int(segs[0]['b']*sr)].copy(),keep=0.2)
hook={"text":segs[0]['text'],"t0":0.15,"t1":round(0.15+len(h)/sr,3)}
t=hook['t1']+0.3;out=[{"i":0,**hook}];parts=[(h,hook['t0'])]
for i,s in enumerate(segs):
    if i==0: continue
    x=tighten(v[int(s['a']*sr):int(s['b']*sr)].copy()); f=min(480,len(x)//2)
    x[:f]*=np.linspace(0,1,f); x[-f:]*=np.linspace(1,0,f)
    t+=gap[i]; parts.append((x,t)); out.append({"i":len(out),"text":s['text'],"t0":round(t,3),"t1":round(t+len(x)/sr,3)}); t+=len(x)/sr
DUR=round(t+4.4,2); buf=np.zeros(int(DUR*sr))
for x,at in parts:
    j=int(at*sr); buf[j:j+len(x)]+=x
sf.write(H/'voice/placed.wav',buf,sr)
json.dump({"dur":DUR,"hook":hook,"L":out},open(H/'timeline.json','w'),ensure_ascii=False)
open(H/'timeline.js','w').write('window.TL='+json.dumps({"dur":DUR,"hook":hook,"L":out},ensure_ascii=False)+';')
for l in out: print(l['i'],l['t0'],l['t1'],l['text'])
print(DUR)
