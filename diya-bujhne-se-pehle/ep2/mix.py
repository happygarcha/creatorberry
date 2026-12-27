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
# crickets + wind, silent once the guest speaks
for at in np.arange(0.3,T(11),.85):
    t=t_(.22);add(bed,np.sin(2*np.pi*4300*t)*(np.sin(2*np.pi*32*t)>0)*np.sin(np.pi*t/.22),at+rng.random()*.1,.01)
wind=filt(rng.standard_normal(N),[120,500],'band');tt=np.arange(N)/SR
bed+=wind*(.01+.007*np.sin(2*np.pi*.11*tt))*(tt<T(11))
D=146.83
for at,semi,d in[(0.4,1,3.2),(T(1),0,3.6),(T(2),7,2.8),(T(3),3,4),(T(3)+4,1,3.5),(T(4),0,4.5),(T(5),6,2.6),(T(6),7,3),(T(8),1,4),(T(9),6,3),(T(10),0,4),(T(12),1,3),(T(13),6,4)]:
    add(bed,bow(D*2**(semi/12),d),at,.035)
def clink(f=1900):
    t=t_(.7);return (np.sin(2*np.pi*f*t)+.6*np.sin(2*np.pi*f*1.51*t))*np.exp(-t*9)
add(fx,drum(60,1.3),0,.9);add(fx,gong(98),E(0)+.05,.5)
for i in range(6): add(fx,clink(1500+i*60),T(2)+i*.28,.07)
add(fx,clink(900),T(5)+.4,.3);add(fx,drum(),T(5)+.4,.7)
for k in range(9): add(fx,wood(),T(6)+.1+k*.16,.07)            # laughter taps
for k in range(5): add(fx,clink(700+rng.random()*80),T(7)+.1+k*.13,.12)  # the plate will not lift
add(fx,drum(55),T(7)+.8,.8)
t=t_(.16);crack=filt(rng.standard_normal(len(t)),[900,5000],'band')*np.exp(-t*30)
add(fx,crack,T(8)+.5,.6);add(fx,crack,T(8)+.62,.4)
t=t_(.14);munch=filt(rng.standard_normal(len(t)),[250,1400],'band')*np.sin(np.pi*t/.14)
for k,at in enumerate(np.arange(T(9),T(11)-.1,.35)): add(fx,munch,at,.34 if at<T(10)-.1 else .12)
add(fx,drum(60),T(11),.55)
add(fx,gong(75,4),T(12)-.2,.7)
add(fx,gong(70,5),E(13)+.3,1.0);add(fx,drum(45,1.5),E(13)+.3,.9)
t=t_(.9);add(fx,filt(rng.standard_normal(len(t)),[2000,8000],'band')*np.exp(-t*5),E(13)+1.45,.12)
add(bed,bow(D*2**(1/12),3),E(13)+1.9,.04)
v,sr=sf.read(H/'voice/placed.wav');assert sr==SR
v=v[:N]/np.max(np.abs(v));v=np.sign(v)*np.abs(v)**.8
env=filt(np.abs(v),6,'low');duck=1-.55*np.clip(env/.08,0,1)
mix=np.pad(v,(0,N-len(v)))*.6+bed*np.pad(duck,(0,N-len(duck)),constant_values=1)+fx*.45
mix/=max(1,np.max(np.abs(mix))/.95)
(H/'out').mkdir(exist_ok=True);sf.write(H/'out/mix.wav',np.stack([mix,mix],1),SR)
