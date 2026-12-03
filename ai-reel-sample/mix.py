"""Score (synthesised: vibraphone, glockenspiel, harp, pizzicato bass, bowed pad, plotter tick), foley from events.json, narration, mix -> out/mix.wav (48 kHz stereo).
Run from anywhere: python mix.py   (uses LIB for the sfx helpers)."""
import os, sys, json
import numpy as np, soundfile as sf
from scipy.signal import resample_poly
LIB = os.environ.get('LIB', '/root/lemo-opuscar'); sys.path.insert(0, os.path.join(LIB, 'core', 'audio'))
import sfx as S
SR = S.SR; HERE = os.path.dirname(os.path.abspath(__file__))
TL = json.load(open(os.path.join(HERE, 'timeline.json'))); EV = json.load(open(os.path.join(HERE, 'events.json')))['ev']
DUR = float(TL['end']); N = int(DUR * SR)
FILM_END = float(TL['end'])
BEAT = 60 / 96; rng = np.random.default_rng(11)
mf = lambda m: 440 * 2 ** ((m - 69) / 12)
def tt(d): return np.arange(int(round(d * SR))) / SR

# ---------------- instruments (mono) ----------------
def vibes(f, d=1.6, v=1.0, hard=True):
    t = tt(d); e = np.exp(-t / (1.1 if d > .8 else d))
    x = np.sin(2 * np.pi * f * t) * e + .28 * np.sin(2 * np.pi * f * 3.98 * t) * np.exp(-t / .25) * (1 if hard else .3) + .12 * np.sin(2 * np.pi * f * 10.2 * t) * np.exp(-t / .08)
    x *= 1 + .12 * np.sin(2 * np.pi * 5.2 * t); return x * v
def glock(f, d=1.2, v=1.0):
    t = tt(d); return (np.sin(2 * np.pi * f * t) + .35 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t / .15) + .15 * np.sin(2 * np.pi * f * 5.4 * t) * np.exp(-t / .05)) * np.exp(-t / .55) * v
def pluck(f, d=1.4, v=1.0, bright=.5):
    n = int(SR / f); buf = rng.uniform(-1, 1, n) * np.hanning(n) ** .5; out = np.zeros(int(d * SR)); i = 0; prev = buf.copy()
    for k in range(0, len(out), n):
        seg = prev[:min(n, len(out) - k)]; out[k:k + len(seg)] = seg
        prev = (prev + np.roll(prev, 1)) / 2 * (0.996 - .02 * (1 - bright))
    return S.lp(out, 5000 * bright + 1500) * v * 1.4
def pizz(f, d=.7, v=1.0):
    t = tt(d); x = np.sin(2 * np.pi * f * t) * np.exp(-t / .22) + .45 * np.sin(2 * np.pi * f * 2 * t) * np.exp(-t / .1) + .2 * np.sin(2 * np.pi * f * 3 * t) * np.exp(-t / .05)
    return x * v
def pad(freqs, d, v=1.0):
    t = tt(d); a = np.minimum(t / 1.4, 1) * np.minimum((d - t) / 1.2, 1)
    x = sum(np.sin(2 * np.pi * f * t + rng.random() * 6) * .5 + np.sin(2 * np.pi * f * 2.003 * t) * .2 + np.sin(2 * np.pi * f * .5 * t) * .15 for f in freqs)
    return x * a * (1 + .06 * np.sin(2 * np.pi * .23 * t)) * v / len(freqs)
def tick(v=1.0): d = .03; return S.hp(S.noise(d), 3500) * S.env_exp(d, .004) * v

# ---------------- score ----------------
mus = np.zeros((N, 2))
def put(x, at, g=1.0, pan=0.0): S.add(mus, x.astype(np.float64), at, g, pan)
C, E, G, A, D, F, B = 0, 4, 7, 9, 2, 5, 11
def n(oct, pc): return 12 * (oct + 1) + pc
bar = BEAT * 4
# ================= UPBEAT AI-REEL SCORE (118 bpm, A minor: kick, hats, clap, bass, arp, pad, risers) =================
V = TL['vo']; DU = TL['dur']; EN = lambda k: V[k] + DU[k]
BPM = 118; BT = 60 / BPM
lerp = lambda a, b, u: a + (b - a) * min(max(u, 0), 1)
def saw(f, d, det=.005):
    t = tt(d); return sum(2 * ((f * (1 + k * det) * t) % 1) - 1 for k in (-1, 0, 1)) / 3
def kick(v=1.0):
    d = .32; t = tt(d); fr = 48 * (1 + 3.2 * np.exp(-t / .035)); return (np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-t / .16) + .25 * S.lp(S.noise(d), 700) * np.exp(-t / .01)) * v
def hat(v=1.0, d=.06): return S.hp(S.noise(d), 6500) * np.exp(-tt(d) / .018) * v
def clap(v=1.0):
    d = .22; t = tt(d); return S.bp(S.noise(d), 900, 4200) * (np.exp(-t / .045) + .6 * np.exp(-np.maximum(t - .012, 0) / .05) * (t > .012)) * v
def bass(f, d=.42, v=1.0):
    t = tt(d); x = saw(f, d, .003) + .5 * np.sin(2 * np.pi * f * t); return S.lp(x, 520) * np.exp(-t / .3) * np.minimum(t / .008, 1) * v
def lead(f, d=.3, v=1.0):
    t = tt(d); x = saw(f, d, .004) + .4 * saw(f * 2, d, .005); return S.lp(x, 2600) * np.exp(-t / .16) * np.minimum(t / .004, 1) * v
def riser(d, v=1.0):
    t = tt(d); n_ = S.noise(d); out = np.zeros_like(n_)
    for k in range(5): out += S.bp(n_, 300 * 1.7 ** k, 500 * 1.7 ** k) * (t / d) ** (1.3 + k * .12) / 5
    return out * (t / d) ** 2 * v
def stab(freqs, d=.5, v=1.0):
    t = tt(d); return sum(S.lp(saw(f, d, .006), 1800) for f in freqs) / len(freqs) * np.exp(-t / .22) * v
A1, F1, C2, G1 = 33, 29, 36, 31          # bass roots (MIDI)
prog = [(33, [57, 60, 64]), (29, [53, 57, 60]), (36, [55, 60, 64]), (31, [55, 59, 62])]
def groove(a_, b_, lvl=1.0, full=True):
    bar = 4 * BT; k = 0; t_ = a_
    while t_ + bar <= b_ + .01:
        root, ch = prog[k % 4]; k += 1
        for i in range(4):
            tb = t_ + i * BT; put(kick(1), tb, .55 * lvl, 0)
            put(hat(.8), tb + BT / 2, .12 * lvl, .25)
            if full: put(hat(.5, .04), tb + BT / 4, .05 * lvl, -.2); put(hat(.5, .04), tb + 3 * BT / 4, .05 * lvl, .2)
            if i in (1, 3): put(clap(1), tb, .22 * lvl, 0)
        for i in range(8): put(bass(mf(root + (12 if i in (3, 6) else 0)), .38), t_ + i * BT / 2, .50 * lvl, 0)
        if full:
            for i in range(16): put(lead(mf(ch[(i * 2 + (i // 4)) % 3] + 12 * (i % 4 == 3)), .22), t_ + i * BT / 4, .16 * lvl, -.4 + .05 * (i % 16))
            put(stab([mf(m_) for m_ in ch], .9), t_, .22 * lvl, 0); put(stab([mf(m_) for m_ in ch], .5), t_ + 2.5 * BT, .16 * lvl, 0)
        t_ += bar
# hook: pulse + riser into the drop
put(riser(V['a1'] - V['h2'], 1.0), V['h2'], .35, 0)
for i in range(int((V['a1'] - 0.3) / BT)): put(kick(1), 0.3 + i * BT, .30 + .25 * (i / max(1, int((V['a1'] - 0.3) / BT))), 0) if i % 2 == 0 else put(hat(.7), 0.3 + i * BT, .12, .2)
put(kick(1), V['a1'] - .02, .9, 0)
# the drop: full groove through the steps (tip beats stay in), a pause-less build into the result
groove(V['a1'], V['r1'], 1.0, True)
put(riser(1.6, 1.0), V['r1'] - 1.6, .35, 0)
# result: stripped groove (no lead), then the call to action with a bright resolve
groove(V['r1'], V['c1'], .8, False)
put(riser(1.0, 1.0), V['c1'] - 1.0, .3, 0)
put(stab([mf(m_) for m_ in [57, 61, 64, 69]], 2.0), V['c1'], .30, 0)
for i, (p_, t_) in enumerate([(69, 0.0), (73, BT / 2), (76, BT), (81, 1.5 * BT)]): put(glock(mf(p_), 1.2), V['c1'] + .3 + t_, .18, -.3 + .2 * i)
put(pad([mf(45), mf(52), mf(57), mf(61)], 6.0), V['c1'], .35)
mus = S.limit(mus[:, 0], .8)[:, None].repeat(2, 1) * 0 + mus * 1.0

# ---------------- foley from the picture events ----------------
fol = np.zeros((N, 2))
def F_(x, at, g=1.0, pan=0.0): S.add(fol, x.astype(np.float64), at, g, pan)
def L2(*a):
    m = min(len(x) for x in a); return [x[:m] for x in a]
def glide(f0, f1, d, v=1.0):
    t = tt(d); f = f0 * (f1 / f0) ** (t / d); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.minimum(t / .03, 1) * np.minimum((d - t) / .06, 1) * v
for e in EV:
    t0, ty, d, pan = e['t'], e['type'], e.get('d', .4), e.get('pan', 0); p1 = e.get('pan1', pan)
    if ty == 'swell': F_(S.lp(glide(380, 900, d, .5), 2500), t0, .10, pan)
    elif ty == 'plink':
        a_ = glide(1900, 700, .14, .6) * S.env_exp(.14, .05); b_ = S.bp(S.noise(.05), 1500, 6000) * S.env_exp(.05, .012) * .3; a_[:len(b_)] += b_; F_(a_, t0, .30, pan)
    elif ty == 'type':
        for k in range(int(d * 14)): F_(tick(1), t0 + k * d / (d * 14), .10, pan + .05 * (k % 3))
    elif ty == 'sweep': F_(S.bp(S.noise(d), 700, 2600, 2) * np.hanning(int(d * SR)), t0, .10, pan)
    elif ty == 'tick': F_(S.lp(S.click(.9, .8)[:int(.05 * SR)], 2200) * .6, t0, .06, pan)
    elif ty == 'zip': F_(S.lp(glide(420, 2200, d, .5), 4000) * np.hanning(int(d * SR)) ** .5, t0, .07, pan)
    elif ty == 'ruler':
        for k in range(14): F_(S.click(1.1 + .02 * k, .6)[:int(.03 * SR)], t0 + (k ** 1.4) * d / 14 ** 1.4, .10, pan)
    elif ty == 'barsdown': F_(S.lp(glide(1100, 420, d, .4), 3000), t0, .08, pan)
    elif ty in ('tip', 'rejoin'): F_(S.whoosh(d, .6), t0, .13, pan)
    elif ty == 'co2': F_(S.lp(S.noise(.05), 900) * S.env_exp(.05, .012) * 2, t0, .09, pan)
    elif ty == 'latch': F_(S.clack(.9, .9), t0, .26, pan)
    elif ty == 'air': F_(S.bp(S.noise(d), 300, 1600) * np.hanning(int(d * SR)), t0, .07, pan)
    elif ty == 'lift': F_(S.whoosh(d, .7), t0, .15, pan)
    elif ty == 'seat': F_(S.lp(S.click(.9, .8), 2500), t0, .12 * e.get('v', .8), pan); F_(S.thump(.5, 80), t0, .14, pan)
    elif ty == 'dive': a_, b_, c_ = L2(S.rumble(d, .5), S.bp(S.noise(d), 1500, 5000), np.linspace(0, 1, int(d * SR)) ** 2); F_(a_ * .7 + b_ * c_ * .5, t0, .12, pan)
    elif ty == 'iris': F_(S.lp(S.whoosh(d, .8), 2500), t0, .10, pan)
    elif ty == 'glass': F_(S.ding(.8), t0, .18, pan)
    elif ty == 'pop': F_(S.pop(.7), t0, .15, pan)
    elif ty == 'flood': F_(S.lp(glide(300, 1100, d, .6), 3500) * np.hanning(int(d * SR)), t0, .10, pan)
    elif ty == 'drain': F_(S.lp(glide(1100, 300, d, .6), 3500) * np.hanning(int(d * SR)), t0, .10, pan)
    elif ty == 'whoosh': F_(S.lp(S.whoosh(d, .7), 3000), t0, .08, pan)
    elif ty == 'train': a_, b_, h_ = L2(S.rumble(d, .6), S.bp(S.noise(d), 600, 2400), np.hanning(int(d * SR))); F_(a_ * h_ ** .5 * .8 + b_ * h_ ** 2 * .35, t0, .13, (pan + p1) / 2)
    elif ty == 'trace': pass
# room tone (very quiet), present through the near-silences
room = np.zeros((N, 2)); r_ = S.lp(S.noise(DUR), 400) * .02; room[:, 0] = r_[:N]; room[:, 1] = S.lp(S.noise(DUR), 400)[:N] * .02

# ---------------- narration: compress, place ----------------
voice = np.zeros((N, 2))
for vid, st in TL['vo'].items():
    w, sr = sf.read(os.path.join(HERE, 'voice', vid + '.wav'))
    if w.ndim > 1: w = w.mean(1)
    w = resample_poly(w, SR, sr) if sr != SR else w
    w = S.compress(w * 1.0, thr=.22, ratio=3.2); S.add(voice, w.astype(np.float64), st, 1.0, 0.0)
voice *= .72 / max(np.abs(voice).max(), 1e-6)
# ---------------- duck + balance (voice about 10 dB above music + foley by RMS) ----------------
env = np.abs(voice[:, 0]); k = int(.12 * SR); env = np.convolve(env, np.ones(k) / k, 'same'); speak = np.clip(env / (env.max() * .12), 0, 1)
def duck_mid(x, amt):                                   # music yields 300 Hz-4 kHz while the voice speaks
    out = x.copy()
    for ch in range(2):
        lo = S.lp(x[:, ch], 300); mid = S.bp(x[:, ch], 300, 4000); hi = S.hp(x[:, ch], 4000); out[:, ch] = lo + mid * (1 - amt * speak) + hi * (1 - .5 * amt * speak)
    return out
mus_d = duck_mid(mus, .6); fol_d = fol * (1 - .6 * speak[:, None])
rms = lambda x, m: np.sqrt(np.mean(x[m] ** 2) + 1e-12)
m = speak > .5
bed = mus_d + fol_d + room
g = rms(voice, m) / rms(bed, m) / (10 ** (7.5 / 20))             # voice 7.5 dB over the bed
mix = voice + bed * g
mix = np.stack([S.limit(mix[:, 0], .92), S.limit(mix[:, 1], .92)], 1)
os.makedirs(os.path.join(HERE, 'out'), exist_ok=True)
sf.write(os.path.join(HERE, 'out', 'mix.wav'), mix.astype(np.float32), SR)
print('mix ok; voice over bed (dB):', round(20 * np.log10(rms(voice, m) / rms(bed * g, m)), 1))
