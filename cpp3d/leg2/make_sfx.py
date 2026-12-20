# Synthesises a quiet SFX bed (drone + whoosh at each warp + arrival thump) and mixes under the VO.
import sys, wave, numpy as np
vo_path, stops_path, out_path, cue_path = sys.argv[1:5]
SR = 24000
w = wave.open(vo_path); sr = w.getframerate(); ch = w.getnchannels()
x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32)/32768
if ch > 1: x = x.reshape(-1, ch).mean(1)
w.close()
stops = [l.strip().split("|") for l in open(stops_path) if l.strip()]
T = float(stops[-1][3]); n = int(T*sr)+sr
t = np.arange(n)/sr
rng = np.random.default_rng(7)
drone = 0.5*np.sin(2*np.pi*55*t)+0.3*np.sin(2*np.pi*82.5*t+1)+0.2*np.sin(2*np.pi*110.3*t)
drone *= 0.04*(0.8+0.2*np.sin(2*np.pi*t/9))
sfx = drone.copy(); cues = []
def lp(a, k):
    return np.convolve(a, np.ones(k)/k, 'same')
for s in stops:
    t0 = float(s[2]); i = int(t0*sr); L = int(3.0*sr)
    if i+L > n: continue
    env = np.sin(np.pi*np.linspace(0, 1, L))**2 * np.linspace(1, .4, L)
    noise = rng.standard_normal(L); noise = lp(noise, 40) - lp(noise, 400)
    sw = np.sin(2*np.pi*np.cumsum(np.linspace(180, 900, L))/sr)*.4
    sfx[i:i+L] += (noise*2.2+sw)*env*0.06
    j = i+int(1.3*sr); M = int(1.6*sr); tt = np.arange(M)/sr
    sfx[j:j+M] += np.sin(2*np.pi*(48-10*tt)*tt)*np.exp(-tt*3)*0.22
    cues.append(f"{t0:7.2f}s  {s[0]:12s} whoosh (warp, 3 s)  +  {t0+1.3:.2f}s arrival thump")
mix = x + sfx[:len(x)] if len(sfx) >= len(x) else x
mix = np.clip(mix, -1, 1)
o = wave.open(out_path, 'wb'); o.setnchannels(1); o.setsampwidth(2); o.setframerate(sr)
o.writeframes((mix*32767).astype(np.int16).tobytes()); o.close()
open(cue_path, 'w').write("Leg 2 sound cue sheet (synthesised, no external assets)\nDrone bed: 55/82.5/110 Hz, slow 9 s swell\n"+"\n".join(cues)+"\n")
