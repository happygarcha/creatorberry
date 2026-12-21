# Sound bed from the animation's own EVENTS list (events.json). Synthesised, no assets. Usage: vo.wav events.json out.wav cue.md
import sys, json, wave, numpy as np
vo, ev, out, cue = sys.argv[1:5]
w = wave.open(vo); sr = w.getframerate(); x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32)/32768; w.close()
E = json.load(open(ev)); n = len(x)+int(7*sr); t = np.arange(n)/sr
rng = np.random.default_rng(3)
y = (0.5*np.sin(2*np.pi*55*t)+0.3*np.sin(2*np.pi*82.5*t+1)+0.2*np.sin(2*np.pi*110.3*t))*0.035*(0.8+0.2*np.sin(2*np.pi*t/9))
def add(t0, s, g=1.0):
    i = int(max(t0, 0)*sr); j = min(n, i+len(s))
    if j > i: y[i:j] += s[:j-i]*g
def lp(a, k): return np.convolve(a, np.ones(k)/k, 'same')
def tt(d): return np.arange(int(d*sr))/sr
for e in E:
    k = e['type']; t0 = e['t']
    if k == 'whoosh':
        L = int(3*sr); env = np.sin(np.pi*np.linspace(0, 1, L))**2*np.linspace(1, .4, L); nz = rng.standard_normal(L); nz = lp(nz, 40)-lp(nz, 400)
        sw = np.sin(2*np.pi*np.cumsum(np.linspace(180, 900, L))/sr)*.4; add(t0, (nz*2.2+sw)*env, .06)
    elif k == 'thump':
        d = tt(1.6); add(t0, np.sin(2*np.pi*(48-10*d)*d)*np.exp(-d*3), .22)
    elif k == 'riser':
        d = tt(1.2 if 'anticipation' in e['what'] else 6.0); env = np.linspace(0, 1, len(d))**2; add(t0, np.sin(2*np.pi*np.cumsum(np.linspace(120, 700, len(d)))/sr)*env, .03)
    elif k == 'tick':
        d = tt(.05); add(t0, np.sin(2*np.pi*1800*d)*np.exp(-d*90), .05)
    elif k == 'chime':
        d = tt(1.2); add(t0, (np.sin(2*np.pi*1320*d)+.5*np.sin(2*np.pi*1980*d))*np.exp(-d*5), .025)
    elif k == 'pop':
        d = tt(.4); add(t0, (np.sin(2*np.pi*(300-400*d)*d)*np.exp(-d*14)+lp(rng.standard_normal(len(d)), 6)*np.exp(-d*30)*.6), .07)
    elif k == 'boom':
        d = tt(4.0); add(t0, np.sin(2*np.pi*(38-4*d)*d)*np.exp(-d*1.1)+.4*lp(rng.standard_normal(len(d)), 60)*np.exp(-d*2), .3)
m = x + y[:len(x)]; m = np.clip(m, -1, 1)
o = wave.open(out, 'wb'); o.setnchannels(1); o.setsampwidth(2); o.setframerate(sr); o.writeframes((m*32767).astype(np.int16).tobytes()); o.close()
with open(cue, 'w') as f:
    f.write("Leg 2 (Motion Director build) sound cue sheet - synthesised in numpy, every animation event has a cue\nDrone bed 55/82.5/110 Hz under everything.\n\n")
    for e in E: f.write(f"{e['t']:8.2f}s  {e['type']:7s} {e['what']}\n")
