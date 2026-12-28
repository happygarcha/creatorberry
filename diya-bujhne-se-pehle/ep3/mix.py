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
# crickets + wind all night; thinner while something calls from below
for at in np.arange(0.3,E(15),.85):
    t=t_(.22);add(bed,np.sin(2*np.pi*4300*t)*(np.sin(2*np.pi*32*t)>0)*np.sin(np.pi*t/.22),at+rng.random()*.1,.004 if T(8)<at<E(11) else .012)
wind=filt(rng.standard_normal(N),[120,500],'band');tt=np.arange(N)/SR
bed+=wind*(.011+.007*np.sin(2*np.pi*.11*tt))*(tt<E(15)+.3)
D=146.83
for at,semi,d in[(0.3,1,2.6),(T(1),0,4),(T(2),7,4),(T(2)+4,6,3.6),(T(5),3,4),(T(6),0,4),(T(7),1,3.2),(T(8),6,3.8),(T(10),1,4),(T(12),7,3.2),(T(13),0,4.5),(T(15),6,4)]:
    add(bed,bow(D*2**(semi/12),d),at,.035)
def splash(d=.9):
    t=t_(d);return filt(rng.standard_normal(len(t)),[400,3500],'band')*np.exp(-t*5)*np.clip(t*40,0,1)
def creak(d=.32,f=260):
    t=t_(d);x=np.sin(2*np.pi*np.cumsum(f+90*t+30*np.sin(31*t))/SR);return filt(x*(np.sin(2*np.pi*37*t)>.1),[250,2000],'band')*np.sin(np.pi*t/d)
def chime(f):
    t=t_(.3);return np.sin(2*np.pi*f*t)*np.exp(-t*14)
def drip():
    t=t_(.18);return np.sin(2*np.pi*np.cumsum(700+2600*t)/SR)*np.exp(-t*22)
add(fx,drum(60,1.3),0,.9);add(fx,gong(98),E(0)+.05,.5)
for at in (.5,1.6): add(fx,drip(),at,.18)
add(fx,splash(),T(2)+3.1,.25)
for k in range(9): add(fx,chime(2600+rng.random()*900),T(3)+.9+k*.13,.09)
t=t_(.7);bleat=filt(np.sign(np.sin(2*np.pi*np.cumsum(330+25*np.sin(2*np.pi*9*t))/SR)),[500,2200],'band')*(.6+.4*np.sin(2*np.pi*9*t))*np.sin(np.pi*t/.7)
add(fx,bleat,T(4)+1.3,.16)
t=t_(E(5)-T(5)+.5);river=filt(rng.standard_normal(len(t)),[250,1800],'band')*(.7+.3*np.sin(2*np.pi*1.7*t))*np.clip(t/.5,0,1)*np.clip((len(t)/SR-t)/.6,0,1)
add(fx,river,T(5),.16);add(fx,drum(50,1.4),T(5)+1.3,.7)
add(fx,splash(1.2),E(6)-.6,.5)
for at in np.arange(T(6)+.2,E(6)-.7,.42): add(fx,creak(.22,320),at,.1)
for at in np.arange(T(7),E(11),.78): add(fx,creak(),at,.17)
for at in np.arange(E(8),E(11),1.3): add(fx,drip(),at,.14)
add(fx,drum(55),T(7)+.1,.8);add(fx,gong(75,4),T(10)+.3,.45)
add(fx,splash(),T(12),.35);add(fx,drum(60),T(12)+1.0,.45)
add(fx,gong(130,3),T(13)-.2,.3)
for at in np.arange(T(15)+.2,E(15),.7): add(fx,creak(),at,.12)
add(fx,gong(70,5),E(15)+.3,1.0);add(fx,drum(45,1.5),E(15)+.3,.9)
t=t_(.9);add(fx,filt(rng.standard_normal(len(t)),[2000,8000],'band')*np.exp(-t*5),E(15)+1.45,.12)
add(bed,bow(D*2**(1/12),3),E(15)+1.9,.04)
v,sr=sf.read(H/'voice/placed.wav');assert sr==SR
v=v[:N]/np.max(np.abs(v));v=np.sign(v)*np.abs(v)**.8
env=filt(np.abs(v),6,'low');duck=1-.55*np.clip(env/.08,0,1)
mix=np.pad(v,(0,N-len(v)))*.6+bed*np.pad(duck,(0,N-len(duck)),constant_values=1)+fx*.45
mix/=max(1,np.max(np.abs(mix))/.95)
(H/'out').mkdir(exist_ok=True);sf.write(H/'out/mix.wav',np.stack([mix,mix],1),SR)
