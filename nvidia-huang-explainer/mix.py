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
T_LIKE, T_SHARE, T_SUB = TL['vo']['e1'] + 0.1, TL['vo']['e1'] + 1.0, TL['vo']['e1'] + 1.95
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
# ================= SUSPENSE SCORE (D minor, mid-range body so it is audible on phone speakers) =================
V = TL['vo']; DU = TL['dur']; EN = lambda k: V[k] + DU[k]
lerp = lambda a, b, u: a + (b - a) * min(max(u, 0), 1)
def saw(f, d, det=.005):
    t = tt(d); return sum(2 * ((f * (1 + k * det) * t) % 1) - 1 for k in (-1, 0, 1)) / 3
def cello(f, d, v=1.0, cut=1500):                      # bowed-string pad: saw + octave, slow attack, gentle vibrato in level
    t = tt(d); a = np.minimum(t / 1.6, 1) * np.minimum((d - t) / 1.8, 1)
    x = saw(f, d, .004) + .5 * saw(f * 2, d, .005) + .25 * saw(f * 3, d, .006)
    return S.lp(x, cut) * a * (1 + .12 * np.sin(2 * np.pi * .21 * t)) * v
def pulse_note(f, v=1.0, d=.3):                         # the ostinato: a short, dark, plucked-bow note with strong 2nd/3rd harmonics
    t = tt(d); x = saw(f, d, .003) + .6 * np.sin(2 * np.pi * f * 2 * t) + .3 * np.sin(2 * np.pi * f * 3 * t)
    return S.lp(x, 1400) * np.exp(-t / .12) * np.minimum(t / .006, 1) * v
def boom(v=1.0):                                        # low hit with mid body (taiko-like): pitched sweep + a short noise slap
    d = 1.6; t = tt(d); fr = 62 * (1 + 1.6 * np.exp(-t / .05)); x = np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-t / .5)
    sl = S.lp(S.noise(d), 900) * np.exp(-t / .05) * .8; return (x + sl) * v
def braam(f, d=2.6, v=1.0):
    t = tt(d); x = saw(f, d, .012) + .6 * saw(f * 1.5, d, .01) + .4 * saw(f * 2.0, d, .014); br = np.exp(-t / .6)
    x = S.lp(x, 700) * (1 - br) + S.lp(x, 2600) * br; return x * np.exp(-t / 1.3) * np.minimum(t / .02, 1) * v
def riser(d, v=1.0):
    t = tt(d); n_ = S.noise(d); out = np.zeros_like(n_)
    for k in range(5): out += S.bp(n_, 250 * 1.7 ** k, 420 * 1.7 ** k) * (t / d) ** (1.3 + k * .12) / 5
    return out * (t / d) ** 2 * v
def tremolo(f, d, v=1.0):                                # high strings, tremolo bowing
    t = tt(d); a = np.minimum(t / 1.4, 1) * np.minimum((d - t) / 1.6, 1); vib = 1 + .003 * np.sin(2 * np.pi * 5.4 * t)
    x = np.sin(2 * np.pi * f * vib * t) + .4 * np.sin(2 * np.pi * f * 2 * vib * t); return x * a * (.65 + .35 * np.sin(2 * np.pi * 9 * t)) * v
def slide_down(f0, f1, d, v=1.0):                        # a falling string line (underscores the market drop); not a pure sine, so it does not "pew"
    t = tt(d); f = f0 * (f1 / f0) ** (t / d); ph = 2 * np.pi * np.cumsum(f) / SR
    x = np.sin(ph) + .5 * np.sin(2 * ph) + .3 * np.sin(3 * ph); return S.lp(x, 1800) * np.minimum(t / .5, 1) * np.minimum((d - t) / .8, 1) * v
note = lambda m_: mf(m_)
# --- pad: one sustained chord per section (D minor; Eb for the suspicious beats, F/Bb for the reversal)
CH = [(0.7, EN('h4'), [38 + 12, 45 + 12, 53 + 12], .30), (V['n1'], V['a2'], [38 + 12, 45 + 12, 53 + 12], .38), (V['a2'], V['a5'], [38 + 12, 45 + 12, 52 + 12], .40), (V['a5'], V['c1'], [39 + 12, 46 + 12, 54 + 12], .44),
      (V['c1'], V['r1'], [38 + 12, 45 + 12, 50 + 12], .42), (V['r1'], V['p1'], [38 + 12, 46 + 12, 53 + 12], .46), (V['p1'], V['m2'], [38 + 12, 45 + 12, 52 + 12], .34), (V['m2'], V['w1'], [39 + 12, 46 + 12, 51 + 12], .46),
      (V['w1'], V['w4'], [41 + 12, 48 + 12, 57 + 12], .40), (V['w4'], V['u1'], [38 + 12, 45 + 12, 53 + 12], .42), (V['u1'], V['z1'], [38 + 12, 45 + 12, 53 + 12], .42), (V['z1'], V['e1'] - .4, [38 + 12, 45 + 12, 50 + 12], .38)]
for a_, b_, ch, g_ in CH:
    for m_ in ch: put(cello(note(m_), b_ - a_ + 1.6, 1.0, 1500), a_ - .4, g_ / len(ch) * 1.7, 0.0)
# --- ostinato: 8th notes on D3 (with a minor-third / minor-second figure), tempo and level follow the story; silent holds just before reveals
def ostinato(a_, b_, bpm, g0, g1, holds=()):
    step = 60 / bpm / 2; t_ = a_; i = 0; pat = [50, 50, 50, 53, 50, 50, 51, 50]
    while t_ < b_:
        if not any(h0 <= t_ < h1 for h0, h1 in holds): put(pulse_note(note(pat[i % 8]), 1.0), t_, lerp(g0, g1, (t_ - a_) / max(b_ - a_, 1e-6)) * (1.35 if i % 4 == 0 else 1.0), -.1 + .2 * (i % 2))
        t_ += step; i += 1
ostinato(V['h2'], V['n1'] - .2, 84, .10, .22, [(V['h3'] - .2, V['h3'] + .7)])
ostinato(V['n1'], V['a2'] - .2, 92, .24, .34, [(V['n4'] - .3, V['n4'] + .6)])
ostinato(V['a2'], V['c1'] - .2, 96, .26, .36, [(V['a6'] - .6, V['a6'] + .9)])
ostinato(V['c1'], V['r1'] - .2, 104, .30, .40, [(V['c4'] - .3, V['c4'] + .4)])
ostinato(V['r1'], V['r3'], 100, .34, .42, [(V['r2'] + 5.0, V['r2'] + 5.9)])
ostinato(V['p1'], V['p5'] - .2, 76, .16, .22); ostinato(V['m2'], V['w1'] - .2, 112, .30, .46)
ostinato(V['w1'], V['u1'] - .2, 88, .22, .30, [(V['w2'] - .4, V['w2'] + .2)]); ostinato(V['u1'], V['z1'] - .2, 92, .26, .34, [(V['u3'] - .3, V['u3'] + .5)]); ostinato(V['z1'], V['z4'], 72, .22, .10)
# --- falling line under the market drop
put(slide_down(note(74), note(62), 6.0, 1.0), V['m2'] + .6, .22, 0)
# --- high strings on the sharpest passages
for a_, d_, f_ in [(V['n3'], 10, note(86)), (V['a5'], 9, note(87)), (V['p2'], 14, note(86)), (V['u2'], 14, note(86))]: put(tremolo(f_, d_, 1.0), a_, .14, .3)
# --- risers into reveals, low hits and braams on them
for t_, d_ in [(V['n4'] - 1.8, 1.8), (V['a6'] - 1.8, 1.8), (V['c4'] - 1.6, 1.6), (V['r2'] + 3.2, 1.8), (V['p5'] - 1.4, 1.4), (V['m2'] - 1.6, 1.6), (V['w1'] - 1.2, 1.2), (V['u2'] + 7.0, 2.0), (V['z3'] - 1.2, 1.2)]: put(riser(d_, 1.0), t_, .22, 0)
for t_, f_, g_ in [(V['h3'] + .1, 38, .45), (V['n4'] + .1, 38, .55), (V['a6'] + .1, 39, .6), (V['r2'] + 5.9, 38, .6), (V['p5'] + .1, 38, .5), (V['m2'] + .1, 39, .45), (V['w1'] + .1, 38, .5), (V['u3'] + .1, 38, .5)]:
    put(boom(1.0), t_, g_, 0); put(braam(note(f_ + 12), 2.4, 1.0), t_, g_ * .7, 0)
# --- end card: a clean major resolve with soft bells
put(cello(note(50), 9.0, 1.0, 1800), V['e1'] - .2, .24); put(cello(note(57), 9.0, 1.0, 1800), V['e1'] - .2, .20); put(cello(note(66), 9.0, 1.0, 1800), V['e1'] - .2, .16)
for k, (p_, t_) in enumerate([(D, T_LIKE), (6, T_SHARE), (A, T_SUB)]): put(glock(mf(n(5, p_)), 1.4), t_, .16, -.2 + .3 * k)
put(glock(mf(n(5, D)), 2.4), T_SUB + 1.6, .14, 0)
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
mus_d = duck_mid(mus, .55); fol_d = fol * (1 - .6 * speak[:, None])
rms = lambda x, m: np.sqrt(np.mean(x[m] ** 2) + 1e-12)
m = speak > .5
bed = mus_d + fol_d + room
g = rms(voice, m) / rms(bed, m) / (10 ** (9.5 / 20))             # voice 9.5 dB over the bed
mix = voice + bed * g
mix = np.stack([S.limit(mix[:, 0], .92), S.limit(mix[:, 1], .92)], 1)
os.makedirs(os.path.join(HERE, 'out'), exist_ok=True)
sf.write(os.path.join(HERE, 'out', 'mix.wav'), mix.astype(np.float32), SR)
print('mix ok; voice over bed (dB):', round(20 * np.log10(rms(voice, m) / rms(bed * g, m)), 1))
