"""Record the narration, time it and mix sound. Usage: build.py workdir   (needs KOKORO_DIR)"""
import os,sys,json,wave,numpy as np,soundfile as sf
H=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,os.path.join(H,'..','return-to-sender'))
from kvoice import K
W=sys.argv[1];os.makedirs(W+'/audio',exist_ok=True)
text=[l.strip() for l in open(H+'/script.txt',encoding='utf-8') if l.strip() and l[0]!='#']
# the mother's words and the final question are separate lines on screen
last=text[-2].split(', ',1);text=text[:-2]+[last[0]+',',last[1],text[-1]]
PAUSE={1:.6,2:.7,3:.9,5:.9,6:.6,7:1.1,8:.8,9:2.2,10:.5,11:.9}
t=.8;lines={};clips=[]
for n,s in enumerate(text,1):
    a,sr=K.create(s,voice='hf_alpha',speed=.88 if n<10 else .8,lang='hi');sf.write(f'{W}/audio/P{n:02d}.wav',a,sr)
    d=len(a)/sr;lines[n]=dict(text=s,t0=round(t,3),t1=round(t+d,3),file=f'P{n:02d}.wav');clips.append((t,a,sr));t+=d+PAUSE.get(n,.4)
dur=round(t+4.6,3);json.dump(dict(dur=dur,lines=lines),open(W+'/tl.json','w'),ensure_ascii=False)
SR=44100;N=int(dur*SR);x=np.arange(N)/SR;rng=np.random.default_rng(5);mix=np.zeros(N);voice=np.zeros(N)
def put(at,y,g=1,d=None):
    d=mix if d is None else d;i=int(at*SR);j=min(N,i+len(y))
    if 0<=i<N:d[i:j]+=y[:j-i]*g
def band(y,lo,hi):
    Y=np.fft.rfft(y);f=np.fft.rfftfreq(len(y),1/SR);return np.fft.irfft(Y/(1+(lo/(f+1e-6))**4)/(1+(f/hi)**4),len(y))
for at,a,sr in clips:
    a=np.interp(np.arange(int(len(a)*SR/sr))/SR,np.arange(len(a))/sr,a);loud=a[np.abs(a)>np.abs(a).max()*.08];a=a*min(.11/np.sqrt(np.mean(loud**2)),.95/np.abs(a).max());put(at,a,1,voice)
L=lines
# crickets
chirp=np.sin(2*np.pi*4300*x)*(np.sin(2*np.pi*31*x)>0)*(np.sin(2*np.pi*1.7*x)>.55);mix+=chirp*.008*np.interp(x,[0,L[7]['t0'],L[7]['t0']+.4,dur],[1,1,0,0])
# drone that climbs toward the end
dr=np.sin(2*np.pi*49*x)+.8*np.sin(2*np.pi*51.9*x)+.3*np.sin(2*np.pi*98.7*x)
mix+=dr*np.interp(x,[0,2,L[6]['t0'],L[9]['t0'],L[12]['t0'],L[12]['t1']+1,dur-3,dur],[.01,.018,.025,.045,.05,.12,.02,0])
def tone_(f,d,dec):
    y=np.arange(int(d*SR))/SR;return np.sin(2*np.pi*f*y)*np.exp(-y*dec)*np.minimum(1,y*300)
def bell(at,g):
    for f,a in ((620,1),(1244,.5),(1873,.3),(2510,.15)):put(at,tone_(f,3.5,1.4),g*a)
bell(.1,.07);bell(L[6]['t0']-.2,.06)
def beat(at,g):
    put(at,tone_(52,.35,14),g);put(at+.22,tone_(47,.35,16),g*.7)
b=L[7]['t0']
while b<L[10]['t0']:
    beat(b,.17);b+=max(.62,1.15-(b-L[7]['t0'])*.05)
def whoosh(at,d,g,lo,hi):
    y=band(rng.standard_normal(int(d*SR)),lo,hi);y/=np.abs(y).max();put(at,y*np.linspace(0,1,len(y))**2,g)
for k in range(4):put(L[2]['t0']+.3+k*1.25,band(rng.standard_normal(int(.3*SR)),200,1800)*np.exp(-np.arange(int(.3*SR))/SR*12),.09)  # spade
i0=L[6]['t0']+(L[6]['t1']-L[6]['t0'])*.45
for k in range(11):whoosh(i0+k*.17,.16,.05,500,4000)
whoosh(L[9]['t0']+.4,1.6,.16,80,700)
whoosh(L[12]['t1']-1.6,1.8,.3,60,2500)
e=L[12]['t1']+.15;put(e,tone_(41,1.6,2.2),.55)
y=band(rng.standard_normal(int(1.1*SR)),900,6000);y/=np.abs(y).max();put(e,y*np.exp(-np.arange(len(y))/SR*3.5),.3)
lev=np.convolve(np.abs(voice),np.ones(4410)/4410,'same');out=voice*.95+mix*(1-.4*np.clip(lev/.03,0,1));out=np.tanh(out*1.05)
out*=min(1,.93/np.abs(out).max())
w=wave.open(W+'/mix.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((out*32767).astype(np.int16).tobytes());w.close()
print('duration',dur,len(lines),'lines')
