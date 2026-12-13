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
V = TL['vo']; DU = TL['dur']; EN = lambda k: V[k] + DU[k]; FILM_END = float(TL['end'])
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
# --- Mars score: sparse, lonely, wide open (D minor with open fifths), warming a little for the robots, dark in the core
CH = [(0.3, V['s2'], [50, 57, 62], .24), (V['s2'], V['s3'], [50, 57, 65], .30), (V['s3'], V['s4'], [48, 55, 62, 67], .30), (V['s4'], V['s5'], [50, 57, 62, 66], .32), (V['s5'], V['s6'], [55, 62, 66, 71], .32), (V['s6'], V['s7'], [48, 55, 60], .34),
      (V['s7'], V['s9'], [49, 56, 62], .44), (V['s9'], V['s10'], [50, 57, 65], .46), (V['s10'], V['s11'], [50, 56, 62, 68], .50), (V['s11'], V['s12'], [50, 57, 62], .38), (V['s12'], V['c1'], [50, 57, 62, 66], .32)]
for a_, b_, ch, g_ in CH:
    for m_ in ch: put(cello(note(m_), b_ - a_ + 1.6, 1.0, 1500), a_ - .4, g_ / len(ch) * 1.7, 0.0)
def ostinato(a_, b_, bpm, g0, g1, holds=()):
    step = 60 / bpm / 2; t_ = a_; i = 0; pat = [50, 50, 50, 53, 50, 50, 51, 50]
    while t_ < b_:
        if not any(h0 <= t_ < h1 for h0, h1 in holds): put(pulse_note(note(pat[i % 8]), 1.0), t_, lerp(g0, g1, (t_ - a_) / max(b_ - a_, 1e-6)) * (1.35 if i % 4 == 0 else 1.0), -.1 + .2 * (i % 2))
        t_ += step; i += 1
ostinato(V['s3'], V['s4'], 64, .08, .14); ostinato(V['s6'], V['s9'], 72, .14, .26); ostinato(V['s9'], V['s10'], 82, .28, .38); ostinato(V['s10'], V['s11'], 92, .38, .46); ostinato(V['s11'], V['s12'], 76, .30, .20)
put(slide_down(note(74), note(50), 26.0, 1.0), V['s2'] + 2, .12, 0)
for a_, d_, f_ in [(V['s9'], 14, note(86)), (V['s10'], 14, note(87))]: put(tremolo(f_, d_, 1.0), a_, .10, .3)
for t_, d_ in [(V['s6'] + 3, 1.2), (V['s9'] - 1.2, 1.2), (V['s10'] - 1.4, 1.4)]: put(riser(d_, 1.0), max(t_, 0), .20, 0)
for t_, f_ in [(V['s10'] + .1, 38)]: put(braam(note(f_ + 12), 2.4, 1.0), t_, .36, 0)
for i, p_ in enumerate([74, 77, 81, 86]): put(glock(mf(p_), 1.8), V['s1'] + .6 + i * .3, .13, -.3 + .2 * i)
for i, p_ in enumerate([79, 83, 86, 91]): put(glock(mf(p_), 1.8), V['s5'] + 1.0 + i * .3, .12, -.3 + .2 * i)
for i, p_ in enumerate([62, 66, 69, 74, 78]): put(glock(mf(p_), 1.6), V['s12'] + 3.0 + i * .4, .13, -.4 + .2 * i)
for k, p_ in enumerate([62, 66, 69]): put(glock(mf(p_ + 12), 1.6), V['c1'] + .2 + k * .35, .16, -.2 + .2 * k)
put(glock(mf(74), 2.4), V['c1'] + 1.5, .14, 0)
mus = mus * 1.0

# ---------------- foley from the picture events ----------------
fol = np.zeros((N, 2))
def F_(x, at, g=1.0, pan=0.0): S.add(fol, x.astype(np.float64), at, g, pan)
def L2(*a):
    m = min(len(x) for x in a); return [x[:m] for x in a]
def glide(f0, f1, d, v=1.0):
    t = tt(d); f = f0 * (f1 / f0) ** (t / d); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.minimum(t / .03, 1) * np.minimum((d - t) / .06, 1) * v
class HN:
    __array_ufunc__ = None
    def __init__(self, d): self.h = np.hanning(int(d * SR))
    def _m(self, o):
        o = np.asarray(o); m = min(len(o), len(self.h)); return o[:m], self.h[:m]
    def __rmul__(self, o): a, b = self._m(o); return a * b
    def __mul__(self, o): a, b = self._m(o); return a * b
    def __pow__(self, p):
        r = HN.__new__(HN); r.h = self.h ** p; return r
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
    elif ty == 'pull':
        n_ = int(d * SR); tq = tt(d); fq = 70 * (14 ** (tq / d)); ph = 2 * np.pi * np.cumsum(fq) / SR; x_ = (np.sin(ph) + .4 * np.sin(2 * ph)) * (tq / d) ** 2.2; F_(S.lp(x_, 2500), t0, .16, pan)
        for kk in range(int(d * 2)): F_(S.thump(.5, 60), t0 + kk * .5 * (1 - .35 * kk / (d * 2)), .05 + .12 * kk / (d * 2), pan)
    elif ty == 'impact':
        F_(boom(1.0), t0, 1.1, 0); F_(S.thump(1.0, 55), t0, .9, 0); b_ = S.lp(S.noise(1.6), 1800) * S.env_exp(1.6, .35); F_(b_, t0, .7, 0)
        tq = tt(3.0); F_(np.sin(2 * np.pi * 6800 * tq) * np.exp(-tq / 1.1) * .5, t0 + .05, .06, 0)                      # ears ringing after the hit
        for kk in range(26): F_(S.hp(S.noise(.04), 2500) * S.env_exp(.04, .012), t0 + .1 + rng.random() * 2.4, .10 * (1 - kk / 40), rng.uniform(-.5, .5))   # falling grit
    elif ty == 'sizzle':
        for kk in range(int(d * 26)): F_(S.hp(S.noise(.03), 3500 + 2500 * rng.random()) * S.env_exp(.03, .008), t0 + rng.random() * d, .16 * (.4 + rng.random()), rng.uniform(-.7, .7))
    elif ty == 'cold':
        for kk, p_ in enumerate([105, 100, 96, 93, 88]): F_(glock(mf(p_), 1.8), t0 + kk * .35, .10, -.3 + .15 * kk)
        F_(S.lp(S.whoosh(d, .6), 1500), t0 - .6, .12, 0)
    elif ty == 'clock':
        n_ = 46
        for kk in range(n_): F_(tick(1.0), t0 + d * (kk / n_) ** 1.5, .14 + .1 * kk / n_, .15 * (-1) ** kk)
        for fr in (.25, .75): F_(S.lp(glide(300, 1500, 1.2, .5), 3000) * HN(1.2), t0 + d * fr - .5, .13, 0)
    elif ty == 'orbit':
        for kk in range(6): F_(S.lp(S.whoosh(.7, .7), 3200), t0 + kk * .85, .10, -.5 + .2 * kk)
        F_(S.lp(glide(200, 1100, d, .5), 2500) * HN(d), t0, .09, 0)
    elif ty == 'ice':
        for kk in range(22): F_(glock(mf([86, 89, 93, 96, 98, 101][int(rng.integers(0, 6))]), 1.4), t0 + kk * d / 22 + rng.random() * .15, .06 + .05 * rng.random(), rng.uniform(-.8, .8))
    elif ty == 'crack':
        for kk, dd in enumerate([0, .9, 1.7, 2.9, 4.4, 6.1, 8.0]): F_(S.lp(S.noise(.12), 2800) * S.env_exp(.12, .03) * 2.2, t0 + dd, .24, rng.uniform(-.4, .4)); F_(S.thump(.5, 90), t0 + dd, .16, 0)
    elif ty == 'drill':
        tq = tt(d); fq = 85 + 70 * tq / d; ph = 2 * np.pi * np.cumsum(fq) / SR; x_ = (2 * ((ph / 2 / np.pi) % 1) - 1) * (.6 + .4 * np.sin(2 * np.pi * 9 * tq)); F_(S.lp(x_, 1300) * np.minimum(tq / .4, 1) * np.minimum((d - tq) / .6, 1), t0, .13, 0)
        F_(S.hp(S.noise(d), 2500) * (.5 + .5 * np.sin(2 * np.pi * 11 * tq)) * HN(d), t0, .05, 0)
    elif ty == 'rumble': F_(S.rumble(d, .8) * HN(d), t0, .38, 0)
    elif ty == 'boom': F_(boom(1.0), t0, .5, 0)
    elif ty == 'gurgle':
        tq = tt(d); lf = .5 + .5 * np.sin(2 * np.pi * .35 * tq); F_(S.bp(S.noise(d), 200 + 500 * 1, 900, 2) * (.4 + .6 * lf) * HN(d), t0, .35, 0)
        for kk in range(int(d * 3.3)): F_(glide(250 + 900 * rng.random(), 1100 + 900 * rng.random(), .09, .7) * S.env_exp(.09, .04), t0 + rng.random() * d, .13, rng.uniform(-.7, .7))
    elif ty == 'hum':
        tq = tt(d); x_ = saw(110, d, .004) + .5 * saw(165, d, .004); F_(S.lp(x_, 700) * (1 + .5 * np.sin(2 * np.pi * 3 * tq)) * HN(d) ** .6, t0, .16, 0)
        for kk in range(int(d / .6)): F_(glock(mf([50, 57, 62, 69][kk % 4] + 12), 1.2), t0 + kk * .6, .09, -.3 + .2 * (kk % 4))
    elif ty == 'heart':
        for kk in range(int(d * 64 / 60)): b_ = t0 + kk * 60 / 64; F_(S.thump(.8, 58), b_, .55, 0); F_(S.thump(.55, 72), b_ + .27, .4, 0)
        for kk in range(10): F_(glock(mf([93, 98, 101, 105][kk % 4]), 1.6), t0 + 1.0 + kk * d / 11, .08, rng.uniform(-.6, .6))
    elif ty == 'wind':
        tq = tt(d); lf = .6 + .4 * np.sin(2 * np.pi * .23 * tq) * np.sin(2 * np.pi * .071 * tq + 1); x_ = S.bp(S.noise(d), 500 + 900 * lf.mean(), 1500, 2) * lf
        F_(S.lp(x_, 2200) * HN(d) ** .5, t0, .20, 0); F_(S.lp(S.noise(d), 260) * lf * HN(d) ** .5, t0, .25, 0)
        for kk in range(int(d / 1.3)): F_(S.lp(S.whoosh(.9, .7), 2600), t0 + kk * 1.3 + rng.random() * .4, .06, rng.uniform(-.8, .8))
    elif ty == 'acid':
        for kk in range(int(d * 22)): F_(S.hp(S.noise(.03), 4500 + 3000 * rng.random()) * S.env_exp(.03, .01), t0 + rng.random() * d, .10 * (.4 + rng.random()), rng.uniform(-.8, .8))
        F_(S.hp(S.noise(d), 5000) * HN(d), t0, .03, 0)
    elif ty == 'zone':
        F_(S.lp(S.whoosh(1.8, .5), 1800), t0 - 1.0, .10, 0); F_(S.ding(.9), t0 + .05, .14, 0)
        for kk, p_ in enumerate([93, 97, 100, 105]): F_(glock(mf(p_), 2.0), t0 + .15 + kk * .22, .07, -.4 + .27 * kk)
        tq = tt(4.0); F_(np.sin(2 * np.pi * 330 * tq) * HN(4.0) * (1 + .3 * np.sin(2 * np.pi * 4 * tq)), t0, .06, 0)
    elif ty == 'groan':
        tq = tt(d); f0 = 55 + 20 * np.sin(2 * np.pi * .3 * tq) ; ph = 2 * np.pi * np.cumsum(f0 * (1 + .6 * tq / d)) / SR; x_ = np.sin(ph) + .5 * np.sin(2.01 * ph); F_(S.lp(x_, 900) * HN(d) ** .5, t0, .22, 0)
        for kk in range(int(d / 2.2)): F_(S.lp(glide(180 + 120 * rng.random(), 90 + 40 * rng.random(), 1.4, .8), 1200) * HN(1.4), t0 + kk * 2.2 + rng.random(), .14, rng.uniform(-.5, .5)); F_(S.lp(S.click(1.0, .6)[:int(.05 * SR)], 1800), t0 + kk * 2.2 + 1.0, .10, 0)
    elif ty == 'touch':
        F_(S.thump(1.0, 48), t0, .8, 0); F_(S.lp(S.noise(1.2), 900) * S.env_exp(1.2, .3), t0, .5, 0)
        for kk in range(14): F_(S.hp(S.noise(.05), 1800) * S.env_exp(.05, .015), t0 + .05 + rng.random() * 1.0, .12, rng.uniform(-.5, .5))
    elif ty == 'blanket':
        for kk in range(int(d * 2.5)): F_(S.lp(S.noise(.06), 900) * S.env_exp(.06, .02) * 2, t0 + kk * .4, .09, rng.uniform(-.6, .6))
        F_(S.lp(glide(120, 240, d, .6), 800) * HN(d), t0, .14, 0)
    elif ty == 'telemetry':
        n_ = int(d / .5)
        for kk in range(n_):
            u = kk / n_; tq = tt(.07); F_(np.sin(2 * np.pi * (1400 - 500 * u) * tq) * np.exp(-tq / .03) * (1 - .6 * u), t0 + kk * .5 * (1 + u * .6), .11 * (1 - .5 * u), .3 * (-1) ** kk)
        tq = tt(2.0); F_(np.sin(2 * np.pi * 900 * tq) * np.minimum(tq / .02, 1) * np.minimum((2.0 - tq) / .2, 1), t0 + d - 1.9, .08, 0)
    elif ty == 'photo':
        F_(S.clack(1.0, .9), t0 + .05, .22, 0); F_(S.lp(S.noise(.35), 2400) * S.env_exp(.35, .08), t0 + .25, .12, 0)
        for kk, p_ in enumerate([81, 85, 88]): F_(glock(mf(p_), 1.6), t0 + .5 + kk * .12, .08, -.2 + .2 * kk)
    elif ty == 'spin':
        tq = tt(d); fq = 700 * (.18 ** (tq / d)); ph = 2 * np.pi * np.cumsum(fq) / SR; F_(S.lp(np.sin(ph) + .4 * np.sin(2 * ph), 3000) * HN(d) ** .7, t0, .14, 0)
        for kk in range(4): F_(S.lp(S.whoosh(.8, .6), 2500), t0 + kk * .9, .08, .5 - .33 * kk)
    elif ty == 'magma':
        tq = tt(d); lf = .5 + .5 * np.sin(2 * np.pi * .5 * tq); F_(S.bp(S.noise(d), 120, 520, 2) * (.4 + .6 * lf) * HN(d), t0, .38, 0)
        for kk in range(int(d * 3)): F_(glide(180 + 500 * rng.random(), 600 + 600 * rng.random(), .08, .7) * S.env_exp(.08, .035), t0 + rng.random() * d, .13, rng.uniform(-.7, .7))
    elif ty == 'sonar':
        for kk in range(int(d / 2.4)):
            tq = tt(2.2); x_ = np.sin(2 * np.pi * 1000 * tq) * np.exp(-tq / .25); F_(x_, t0 + kk * 2.4, .10, -.4 + .8 * (kk % 2))
            for r_, g_ in ((.45, .5), (.9, .28)): F_(S.lp(x_, 2000), t0 + kk * 2.4 + r_, .10 * g_, .3 * (-1) ** kk)
    elif ty == 'aurora':
        for kk in range(6): F_(S.lp(glide(500 + 90 * kk, 540 + 90 * kk, d, .5), 2500) * HN(d) ** 1.5 * (1 + .4 * np.sin(2 * np.pi * (.4 + .1 * kk) * tt(d))), t0 + kk * .3, .035, -.6 + .24 * kk)
        for kk in range(int(d * 2)): F_(glock(mf([90, 93, 97, 100][kk % 4]), 2.0), t0 + kk * .5, .05, rng.uniform(-.7, .7))
    elif ty == 'iss':
        F_(S.lp(S.whoosh(2.2, .5), 2000), t0 - .6, .08, pan); tq = tt(.12); F_(np.sin(2 * np.pi * 1200 * tq) * np.exp(-tq / .05), t0 + .3, .08, pan); F_(np.sin(2 * np.pi * 1600 * tq) * np.exp(-tq / .05), t0 + .55, .06, pan)
    elif ty == 'meteor':
        for kk in range(int(d * 1.6)): tq = tt(.5); F_(S.bp(S.noise(.5), 2000 + 3000 * rng.random(), 7000) * np.hanning(len(tq)) ** 1.5, t0 + rng.random() * d, .13, rng.uniform(-.8, .8)); F_(S.hp(S.noise(.04), 5000) * S.env_exp(.04, .01), t0 + rng.random() * d, .06, rng.uniform(-.8, .8))
    elif ty == 'ocean':
        for kk in range(int(d / 4.2)): F_(S.lp(S.noise(3.6), 700 + 500 * rng.random()) * np.hanning(int(3.6 * SR)) ** 1.6, t0 + kk * 4.2, .18, rng.uniform(-.4, .4))
    elif ty == 'heli':
        tq = tt(d); chop = .55 + .45 * np.sin(2 * np.pi * 38 * tq); x_ = S.lp(S.noise(d), 1400) * chop * HN(d) ** .4; F_(x_, t0, .16, pan); F_(S.lp(glide(120, 130, d, .6), 600) * HN(d), t0, .10, pan)
    elif ty == 'quake':
        for kk, dd in enumerate([0, 2.6, 5.4, 7.8]): F_(boom(1.0), t0 + dd, .30 + .1 * (kk % 2), 0); F_(S.rumble(1.6, .8), t0 + dd, .30, 0)
    elif ty == 'ringpass':
        for i, p_ in enumerate([88, 91, 95, 98, 100, 103]): F_(glock(mf(p_), 1.6), t0 + i * .12, .10, -.5 + .2 * i)
        F_(S.lp(S.whoosh(1.6, .7), 5000), t0, .06, 0)
    elif ty == 'ripple':
        for i in range(int(d / .45)): F_(glock(mf(70 + [0, 3, 7, 10, 12, 7][i % 6]), 1.4), t0 + i * .45, .07, -.4 + .8 * ((i % 5) / 4))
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
g = rms(voice, m) / rms(bed, m) / (10 ** (8.5 / 20))             # voice 9.5 dB over the bed
mix = voice + bed * g
mix = np.stack([S.limit(mix[:, 0], .92), S.limit(mix[:, 1], .92)], 1)
os.makedirs(os.path.join(HERE, 'out'), exist_ok=True)
sf.write(os.path.join(HERE, 'out', 'mix.wav'), mix.astype(np.float32), SR)
print('mix ok; voice over bed (dB):', round(20 * np.log10(rms(voice, m) / rms(bed * g, m)), 1))
