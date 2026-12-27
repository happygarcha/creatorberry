import json,pathlib,sys,numpy as np,soundfile as sf
from scipy.signal import butter,sosfilt
H=pathlib.Path(__file__).parent
TL=json.load(open(H/'timeline.json'));L=TL['L'];SR=48000;N=int(TL['dur']*SR);rng=np.random.default_rng(3)
T=lambda i:L[i]['t0'];E=lambda i:L[i]['t1']
def t_(d): return np.arange(int(d*SR))/SR
def filt(x,f,kind): return sosfilt(butter(2,f,kind,fs=SR,output='sos'),x)
bed=np.zeros(N);fx=np.zeros(N)
def add(b,x,at,g=1.0):
    j=int(at*SR);n=min(len(x),N-j)
    if n>0:b[j:j+n]+=x[:n]*g
def drum(f=72,d=1.1):
    t=t_(d);ph=2*np.pi*np.cumsum(f*(1+.6*np.exp(-t*25)))/SR
    return np.sin(ph)*np.exp(-t*5)+filt(rng.standard_normal(len(t)),900,'low')*np.exp(-t*40)*.5
def gong(f=110,d=4.0):
    t=t_(d);x=sum(a*np.sin(2*np.pi*f*m*t*(1-.015*(1-np.exp(-t*2))))*np.exp(-t*k) for m,a,k in[(1,1,.9),(1.48,.6,1.2),(2.09,.45,1.5),(2.74,.35,2),(3.9,.2,3)])
    return (x+filt(rng.standard_normal(len(t)),[1500,6000],'band')*np.exp(-t*6)*.4)*.45
def wood():
    t=t_(.15);return (np.sin(2*np.pi*900*t)+.5*np.sin(2*np.pi*1420*t))*np.exp(-t*45)
def bow(f,d,vib=5.2):
    t=t_(d);fr=f*(1+.012*np.sin(2*np.pi*vib*t)*np.clip(t*2,0,1));ph=2*np.pi*np.cumsum(fr)/SR
    x=sum(np.sin(k*ph)/k**1.3 for k in range(1,12));x=filt(x,[350,2200],'band')
    env=np.clip(t/.6,0,1)*np.clip((d-t)/1.0,0,1);return x*env
# crickets + wind, silent before the last voice
for at in np.arange(0.3,E(12)+.3,.85):
    t=t_(.22);add(bed,np.sin(2*np.pi*4300*t)*(np.sin(2*np.pi*32*t)>0)*np.sin(np.pi*t/.22),at+rng.random()*.1,.012)
wind=filt(rng.standard_normal(N),[120,500],'band');tt=np.arange(N)/SR
bed+=wind*(.012+.008*np.sin(2*np.pi*.11*tt))*(tt<E(12)+.6)
# bowed line, raised 4th / flat 7th
D=146.83
for at,semi,d in[(0.6,0,3.4),(T(1),7,3.2),(T(1)+3.3,6,2.4),(T(2),3,2.6),(T(4),0,4.5),(T(6),1,4),(T(7),0,4.2),(T(10),7,3),(T(10)+3,5,3),(T(11),6,3.5),(T(12),7,2.6)]:
    add(bed,bow(D*2**(semi/12),d),at,.035)
add(fx,drum(60,1.3),0,.9);add(fx,gong(98),TL['hook']['t1']+.1,.5)
for k in (0,.28): add(fx,wood(),TL['hook']['t1']-.05+k,.35)
for c,g in[(E(3)-.8,.5),(T(5),.65),(T(9),.95)]: add(fx,drum(),max(0,c-.12),g)
for i in range(3): add(fx,wood(),T(2)+.1+i*.55,.12)
for at in np.arange(T(7),E(7)+.5,.95): add(fx,drum(55,.4),at,.5);add(fx,drum(50,.4),at+.24,.3)
add(fx,gong(150,2),E(9)+.05,.5)
t=t_(1.1);cre=np.sin(2*np.pi*np.cumsum(230+120*t+40*np.sin(17*t))/SR);cre=filt(cre*(np.sin(2*np.pi*23*t)>.2),[300,2500],'band')*np.sin(np.pi*t/1.1)
add(fx,cre,E(10)-1.0,.18)
add(fx,drum(60),E(12)+.5,.55)            # single hit, then silence
add(fx,gong(70,5),E(14)+.35,1.0);add(fx,drum(45,1.5),E(14)+.35,.9)
t=t_(.9);add(fx,filt(rng.standard_normal(len(t)),[2000,8000],'band')*np.exp(-t*5),E(14)+1.45,.12)
add(bed,bow(D*2**(1/12),3.5),E(14)+2.0,.04)
v,sr=sf.read(H/'voice/placed.wav');assert sr==SR
v=v[:N]/np.max(np.abs(v));v=np.sign(v)*np.abs(v)**.8
env=filt(np.abs(v),6,'low');duck=1-.55*np.clip(env/.08,0,1)
mix=np.pad(v,(0,N-len(v)))*.6+bed*np.pad(duck,(0,N-len(duck)),constant_values=1)+fx*.45
mix/=max(1,np.max(np.abs(mix))/.95)
(H/'out').mkdir(exist_ok=True);sf.write(H/'out/mix.wav',np.stack([mix,mix],1),SR)
