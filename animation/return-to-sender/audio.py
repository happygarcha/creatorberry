"""Mix voice, synthesized rain/effects and an original drone. Usage: audio.py timeline.json voice_dir out.wav"""
import sys,json,subprocess,wave,numpy as np
SR=44100;tl=json.load(open(sys.argv[1]));vd=sys.argv[2];N=int(tl['dur']*SR)
rng=np.random.default_rng(3);t=np.arange(N)/SR
L={int(k):v for k,v in tl['lines'].items()}
def load(f): return np.frombuffer(subprocess.check_output(['ffmpeg','-v','error','-i',f,'-f','f32le','-ac','1','-ar',str(SR),'-']),np.float32)
def band(x,lo,hi):
    X=np.fft.rfft(x);f=np.fft.rfftfreq(len(x),1/SR);X*=1/(1+(lo/(f+1e-6))**4)/(1+(f/hi)**4);return np.fft.irfft(X,len(x))
def norm(x): return x/(np.abs(x).max()+1e-9)
mix=np.zeros(N);voice=np.zeros(N)
def put(at,x,g=1.0,dst=None):
    d=mix if dst is None else dst;i=int(at*SR);j=min(N,i+len(x))
    if i<N: d[i:j]+=x[:j-i]*g
def env(n,a,r): e=np.ones(n);A=int(a*SR);R=int(r*SR);e[:A]=np.linspace(0,1,A);e[-R:]*=np.linspace(1,0,R);return e
def level(x):                                    # same speaking loudness for every line
    loud=x[np.abs(x)>np.abs(x).max()*.08];g=0.11/(np.sqrt(np.mean(loud**2))+1e-9);return x*min(g,0.95/(np.abs(x).max()+1e-9))
for n,l in L.items(): put(l['t0'],level(load(f"{vd}/{l['file'].split('/')[-1]}")),1.0,voice)
# rain bed and drops
rain=band(rng.standard_normal(N),500,6500);rain=rain/rain.std()*.014
drops=np.zeros(N);idx=rng.integers(0,N,int(tl['dur']*35));drops[idx]=rng.random(len(idx));rain+=band(drops,1500,8000)*.10
mix+=rain*env(N,.8,1.5)
# original low drone: two detuned sines and a slow swell, rising at the end
dr=(np.sin(2*np.pi*55*t)+.7*np.sin(2*np.pi*55.6*t)+.35*np.sin(2*np.pi*82.4*t))*(.55+.45*np.sin(2*np.pi*t/11))
g=np.interp(t,[0,3,L[8]['t0'],L[11]['t0'],tl['dur']-2,tl['dur']],[.006,.012,.014,.03,.042,0]);mix+=dr*g
def creak(d,f0,f1):
    n=int(d*SR);f=np.linspace(f0,f1,n)*(1+.06*rng.standard_normal(n).cumsum()/np.sqrt(n));p=2*np.pi*np.cumsum(f)/SR
    return (np.sign(np.sin(p))*.5+np.sin(p*2.76))*env(n,.08,.25)*(.6+.4*np.sin(2*np.pi*13*np.arange(n)/SR))
put(.5,band(creak(1.0,190,120),200,2500),.035)
def chime(f):
    n=int(.55*SR);x=np.arange(n)/SR;return (np.sin(2*np.pi*f*x)+.3*np.sin(2*np.pi*f*2.01*x))*np.exp(-x*7)*np.minimum(1,x*200)
put(L[8]['t0']+.45,chime(740),.09);put(L[8]['t0']+.62,chime(988),.08)
put(L[10]['t0']-.05,chime(660),.06)
def thump(f=70,d=.5):
    x=np.arange(int(d*SR))/SR;return np.sin(2*np.pi*f*x*(1-x*.4))*np.exp(-x*9)
put(L[11]['t0']-.15,thump(),.22)
# cloth and shoe movement
for at,g in ((L[4]['t0']-.1,.05),(L[13]['t0'],.09),(L[16]['t0']+1.0,.06)):
    n=int(.35*SR);put(at,norm(band(rng.standard_normal(n),900,4000))*env(n,.12,.18),g)
# breathing during the silent inspection and before the scrape
def breath(d,g,at):
    n=int(d*SR);x=norm(band(rng.standard_normal(n),350,1400));put(at,x*np.sin(np.linspace(0,np.pi,n))**2,g)
for k,at in enumerate((L[6]['t1']+.6,L[6]['t1']+2.4,L[6]['t1']+4.1)): breath(1.1,.035 if k%2 else .05,at)
# phone-light tick on metal
for at in (L[6]['t1']+1.5,L[6]['t1']+3.3): put(at,chime(2300)*np.exp(-np.arange(int(.55*SR))/SR*30),.04)
# metal scrape inside the wall
n=int(2.2*SR);s=norm(band(rng.standard_normal(n),1400,5200))*(.5+.5*np.abs(np.sin(2*np.pi*17*np.arange(n)/SR)))
s=s*.7+norm(creak(2.2,420,300))*.4
for d,gg in ((0,1),(.013,.6),(.029,.4)): put(L[18]['t0']+.5+d,s*env(n,.15,.6),.16*gg)
# duck the bed under speech
lev=np.convolve(np.abs(voice),np.ones(4410)/4410,'same');duck=1-.45*np.clip(lev/.03,0,1)
out=voice*0.95+mix*duck
out*=min(1,0.93/np.abs(out).max())
w=wave.open('/dev/stdout' if sys.argv[3]=='-' else sys.argv[3],'wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((out*32767).astype(np.int16).tobytes());w.close()
