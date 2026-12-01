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
T_LIKE, T_SHARE, T_SUB = TL['vo']['v11'] + 0.1, TL['vo']['v11'] + 1.0, TL['vo']['v11'] + 1.95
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
# ================= SUSPENSE SCORE (D minor / phrygian, drone + heartbeat + risers + braams) =================
def saw(f, d, det=.006):
    t = tt(d); return sum(2 * ((f * (1 + k * det) * t) % 1) - 1 for k in (-1, 0, 1)) / 3
def dark_pad(freqs, d, v=1.0, cut=900):
    t = tt(d); a = np.minimum(t / 2.0, 1) * np.minimum((d - t) / 2.0, 1)
    x = sum(saw(f, d, .004) * .6 + np.sin(2 * np.pi * f * .5 * t) * .5 for f in freqs) / len(freqs)
    return S.lp(x, cut) * a * (1 + .1 * np.sin(2 * np.pi * .17 * t)) * v
def thump(v=1.0, f=52):
    d = .35; t = tt(d); fr = f * (1 + 1.2 * np.exp(-t / .03)); return np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-t / .11) * v
def braam(f, d=2.2, v=1.0):
    t = tt(d); x = saw(f, d, .012) + .6 * saw(f * 1.5, d, .01) + .4 * saw(f * 2.0, d, .014)
    br = np.exp(-t / .5); x = S.lp(x, 600) * (1 - br) + S.lp(x, 2600) * br
    return x * np.exp(-t / 1.1) * np.minimum(t / .02, 1) * v
def riser(d, v=1.0):
    t = tt(d); n_ = S.noise(d); out = np.zeros_like(n_)
    for k in range(6): out += S.bp(n_, 300 * 1.6 ** k, 500 * 1.6 ** k) * (t / d) ** (1.5 + k * .1) / 6
    return out * (t / d) ** 2 * v
def tremolo_string(f, d, v=1.0):
    t = tt(d); a = np.minimum(t / 1.2, 1) * np.minimum((d - t) / 1.4, 1); vib = 1 + .004 * np.sin(2 * np.pi * 5.6 * t)
    x = np.sin(2 * np.pi * f * vib * t) + .4 * np.sin(2 * np.pi * f * 2 * vib * t) + .15 * np.sin(2 * np.pi * f * 3 * t)
    return x * a * (.7 + .3 * np.sin(2 * np.pi * 7.5 * t)) * v
V = TL['vo']; END_S = V['v11'] - 0.4
D2, A2, EB2, F2, D3 = mf(38), mf(45), mf(39), mf(41), mf(50)
# continuous drone with a darker colour (Eb = minor second) at the tense moments
for a_, b_, fr in [(0, 18, [D2, A2]), (18, 53, [D2, A2, mf(53)]), (53, 62, [EB2, mf(46), mf(54)]), (62, 82, [D2, A2]), (82, 96, [D2, mf(41), mf(53)]), (96, 121, [D2, A2, mf(52)]),
                    (121, 134, [EB2, mf(46)]), (134, 154, [D2, A2, mf(53)]), (154, 176, [D2, A2]), (176, END_S, [D2, mf(41), A2])]:
    put(dark_pad(fr, b_ - a_ + 1.0, .55 if a_ < 176 else .6), a_, .55)
# heartbeat pulse: sparse at first, steadier through the story, faster while the market falls, quiet during the analysis
lerp = lambda a, b, u: a + (b - a) * min(max(u, 0), 1)
def beats(a_, b_, period, g0, g1):
    t_ = a_; i = 0
    while t_ < b_: g = lerp(g0, g1, (t_ - a_) / max(b_ - a_, 1e-6)); put(thump(1, 50), t_, g, 0); put(thump(.7, 46), t_ + .22, g * .6, 0); t_ += period; i += 1
lerp = lambda a, b, u: a + (b - a) * min(max(u, 0), 1)
beats(8, 18, 1.6, .10, .22); beats(18.3, 62, 1.25, .26, .34); beats(62.2, 82, 1.1, .28, .40); beats(82.5, 96, .95, .32, .42); beats(96.1, 121, 1.4, .18, .24); beats(121.8, 134, .8, .34, .55)
beats(134.5, 154, 1.1, .30, .34); beats(154.4, 176, 1.3, .22, .26); beats(176.4, 190, 1.8, .20, .12)
# sparse high tension: tremolo strings on the two or three sharpest moments, a low piano-like tritone figure under the claims
for t_, d_, f_ in [(26.8, 6.0, mf(81)), (53.4, 8.0, mf(75)), (98.3, 10.0, mf(81)), (121.8, 10.0, mf(75)), (154.4, 15.0, mf(81))]: put(tremolo_string(f_, d_, 1.0), t_, .20, .3)
for k, t_ in enumerate(np.arange(20.0, 62.0, 4.8)): put(pizz(mf([50, 56, 50, 57][k % 4]), 1.2), t_, .40, -.2)
for k, t_ in enumerate(np.arange(64.0, 82.0, 3.6)): put(pizz(mf([45, 51, 45, 52][k % 4]), 1.2), t_, .38, .2)
# risers into the reveals, braam hits on the key lines
for t_, d_ in [(28.4, 2.2), (52.0, 1.6), (80.6, 1.8), (114.8, 1.6), (120.0, 1.8), (132.2, 2.2), (152.2, 2.2), (174.0, 2.0)]: put(riser(d_, 1.0), t_, .30, 0)
for t_, f_, g_ in [(30.28, D2 * 2, .55), (53.44, EB2 * 2, .6), (62.2, D2 * 2, .45), (82.45, D2 * 2, .6), (116.59, D2 * 2, .6), (121.8, EB2 * 2, .55), (134.43, D2 * 2, .55), (169.84, D2 * 2, .5)]: put(braam(f_, 2.4, 1), t_, g_, 0)
# resolve: the final line is a plain statement; the card gets a major resolution and bells
put(pad([mf(n(2, D)), mf(n(3, A)), mf(n(4, 6))], 9.0), END_S + 0.2, .42)
for k, (p_, t_) in enumerate([(D, T_LIKE), (6, T_SHARE), (A, T_SUB)]): put(glock(mf(n(6, p_)), 1.6), t_, .30, -.2 + .3 * k)
put(glock(mf(n(6, D)), 3.0), T_SUB + 1.6, .30, 0)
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
    elif ty == 'tick': F_(S.click(1.35, .8)[:int(.04 * SR)] * .6, t0, .14, pan)
    elif ty == 'zip': F_(S.lp(glide(420, 2200, d, .5), 4000) * np.hanning(int(d * SR)) ** .5, t0, .07, pan)
    elif ty == 'ruler':
        for k in range(14): F_(S.click(1.1 + .02 * k, .6)[:int(.03 * SR)], t0 + (k ** 1.4) * d / 14 ** 1.4, .10, pan)
    elif ty == 'barsdown': F_(S.lp(glide(1100, 420, d, .4), 3000), t0, .08, pan)
    elif ty in ('tip', 'rejoin'): F_(S.whoosh(d, .6), t0, .13, pan)
    elif ty == 'co2': F_(S.lp(S.noise(.05), 900) * S.env_exp(.05, .012) * 2, t0, .09, pan)
    elif ty == 'latch': F_(S.clack(.9, .9), t0, .26, pan)
    elif ty == 'air': F_(S.bp(S.noise(d), 300, 1600) * np.hanning(int(d * SR)), t0, .07, pan)
    elif ty == 'lift': F_(S.whoosh(d, .7), t0, .15, pan)
    elif ty == 'seat': F_(S.click(.9, .8), t0, .24 * e.get('v', .8), pan); F_(S.thump(.5, 80), t0, .10, pan)
    elif ty == 'dive': a_, b_, c_ = L2(S.rumble(d, .5), S.bp(S.noise(d), 1500, 5000), np.linspace(0, 1, int(d * SR)) ** 2); F_(a_ * .7 + b_ * c_ * .5, t0, .12, pan)
    elif ty == 'iris': F_(S.whoosh(d, .8), t0, .16, pan); F_(glide(900, 1400, .3, .5) * S.env_exp(.3, .12), t0 + .05, .08, pan)
    elif ty == 'glass': F_(S.ding(.8), t0, .18, pan)
    elif ty == 'pop': F_(S.pop(.7), t0, .15, pan)
    elif ty == 'flood': F_(S.lp(glide(300, 1100, d, .6), 3500) * np.hanning(int(d * SR)), t0, .10, pan)
    elif ty == 'drain': F_(S.lp(glide(1100, 300, d, .6), 3500) * np.hanning(int(d * SR)), t0, .10, pan)
    elif ty == 'whoosh': F_(S.whoosh(d, .7), t0, .12, pan)
    elif ty == 'train': a_, b_, h_ = L2(S.rumble(d, .6), S.bp(S.noise(d), 600, 2400), np.hanning(int(d * SR))); F_(a_ * h_ ** .5 * .8 + b_ * h_ ** 2 * .35, t0, .13, (pan + p1) / 2)
    elif ty == 'trace': F_(S.lp(glide(500, 2400, d, .5), 5000) * np.hanning(int(d * SR)) ** .6, t0, .08, pan)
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
mus_d = duck_mid(mus, .88); fol_d = fol * (1 - .35 * speak[:, None])
rms = lambda x, m: np.sqrt(np.mean(x[m] ** 2) + 1e-12)
m = speak > .5
bed = mus_d + fol_d + room
g = rms(voice, m) / rms(bed, m) / (10 ** (13 / 20))             # voice 13 dB over the bed
mix = voice + bed * g
mix = np.stack([S.limit(mix[:, 0], .92), S.limit(mix[:, 1], .92)], 1)
os.makedirs(os.path.join(HERE, 'out'), exist_ok=True)
sf.write(os.path.join(HERE, 'out', 'mix.wav'), mix.astype(np.float32), SR)
print('mix ok; voice over bed (dB):', round(20 * np.log10(rms(voice, m) / rms(bed * g, m)), 1))
