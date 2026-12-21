# Sound bed from the animation's own EVENTS list. Synthesised, no external assets.
# usage: make_sfx.py vo.wav events.json out.wav cue.md
import sys, json, wave, numpy as np
vo, evp, out, cue = sys.argv[1:5]
w = wave.open(vo); sr = w.getframerate(); x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32)/32768; w.close()
E = json.load(open(evp)); n = len(x)+int(8*sr); t = np.arange(n)/sr; rng = np.random.default_rng(11)
y = (0.5*np.sin(2*np.pi*65*t)+0.3*np.sin(2*np.pi*97.5*t+1))*0.025*(0.8+0.2*np.sin(2*np.pi*t/11))   # quiet ambience bed
def add(t0, s, g=1.0):
    i = int(max(t0, 0)*sr); j = min(n, i+len(s))
    if j > i: y[i:j] += s[:j-i]*g
def tt(d): return np.arange(int(d*sr))/sr
def lp(a, k): return np.convolve(a, np.ones(k)/k, 'same')
for e in E:
    k, t0 = e['type'], e['t']
    if k == 'whoosh':
        L = int(1.6*sr); env = np.sin(np.pi*np.linspace(0, 1, L))**2; nz = rng.standard_normal(L); nz = lp(nz, 30)-lp(nz, 300); add(t0, nz*2.2*env, .05)
    elif k == 'tick':
        d = tt(.05); add(t0, np.sin(2*np.pi*1800*d)*np.exp(-d*90), .05)
    elif k == 'tock':
        d = tt(.12); add(t0, np.sin(2*np.pi*(700 if int(t0) % 2 else 520)*d)*np.exp(-d*30), .09)
    elif k == 'powerdown':
        d = tt(1.2); add(t0, np.sin(2*np.pi*np.cumsum(np.linspace(900, 70, len(d)))/sr)*np.exp(-d*2.5), .2)
    elif k == 'powerup':
        d = tt(.8); add(t0, np.sin(2*np.pi*np.cumsum(np.linspace(70, 1000, len(d)))/sr)*np.exp(-d*3), .2)
    elif k == 'thump':
        d = tt(1.2); add(t0, np.sin(2*np.pi*(55-12*d)*d)*np.exp(-d*4), .3)
    elif k == 'thud':
        d = tt(.6); add(t0, np.sin(2*np.pi*(70-30*d)*d)*np.exp(-d*8)+lp(rng.standard_normal(len(d)), 40)*np.exp(-d*14)*.5, .3)
    elif k == 'slide':
        L = int(3.0*sr); env = np.sin(np.pi*np.linspace(0, 1, L))**.7; nz = rng.standard_normal(L); nz = lp(nz, 12)-lp(nz, 120); add(t0, nz*3*env, .045)
    elif k == 'glass':
        L = int(.9*sr); d = np.arange(L)/sr; s = np.zeros(L)
        for f in rng.uniform(2500, 7000, 14): s += np.sin(2*np.pi*f*d)*np.exp(-d*rng.uniform(6, 20))
        add(t0, s*.12+rng.standard_normal(L)*np.exp(-d*40)*.2, .22)
m = np.clip(x + y[:len(x)], -1, 1)
o = wave.open(out, 'wb'); o.setnchannels(1); o.setsampwidth(2); o.setframerate(sr); o.writeframes((m*32767).astype(np.int16).tobytes()); o.close()
with open(cue, 'w') as f:
    f.write("Friction video sound cue sheet - synthesised in numpy; every animated event has a cue\nQuiet 65/97 Hz ambience under everything.\n\n")
    for e in E: f.write(f"{e['t']:8.2f}s  {e['type']:9s} {e['what']}\n")
