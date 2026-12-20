#!/usr/bin/env python3
"""Synthesise the sound for the koi film from the event times written by render.js. Usage: make_audio.py events.json out.wav"""
import json, sys, numpy as np, wave
ev = json.load(open(sys.argv[1])); sr = 44100; DUR = 12.0; n = int(sr * DUR); rng = np.random.default_rng(3)
t = np.arange(n) / sr; out = np.zeros(n)
def add(sig, at, g=1.0):
    i = int(at * sr); j = min(n, i + len(sig))
    if i < n: out[i:j] += g * sig[: j - i]
def lp(x, fc):
    a = np.exp(-2 * np.pi * fc / sr); y = np.zeros_like(x); s = 0.0
    for k in range(len(x)): s = (1 - a) * x[k] + a * s; y[k] = s
    return y
def bp(x, lo, hi): return lp(x, hi) - lp(x, lo)
# water bed: low-passed noise with slow swell + gentle high shimmer
bed = lp(rng.standard_normal(n), 500) * 0.9 + bp(rng.standard_normal(n), 1500, 4500) * 0.08
bed *= (0.55 + 0.25 * np.sin(2 * np.pi * 0.13 * t) + 0.12 * np.sin(2 * np.pi * 0.31 * t + 1)); bed *= np.minimum(1, t / 1.5) * np.minimum(1, (DUR - t) / 1.2)
out += bed * 0.9
# soft pad (D2 + A2 + D3) swelling over the piece
pad = sum(np.sin(2 * np.pi * f * t) * a for f, a in [(73.4, .5), (110.0, .35), (146.8, .25), (220.0, .08)])
out += pad * (0.05 + 0.09 * np.sin(np.pi * np.clip(t / DUR, 0, 1)) ** 2) * np.minimum(1, t / 2)
def whoosh(at, dur=0.45, g=1.0):
    m = int(dur * sr); x = rng.standard_normal(m); x = bp(x, 250, 1800) * np.sin(np.pi * np.linspace(0, 1, m)) ** 1.5; add(x * 2.2, at, g)
def plop(at, f0=880.0, g=1.0):
    m = int(0.35 * sr); tt = np.arange(m) / sr; f = f0 * np.exp(-tt * 7.5) + 220
    x = np.sin(2 * np.pi * np.cumsum(f) / sr) * np.exp(-tt * 11); x += lp(rng.standard_normal(m), 1800) * np.exp(-tt * 30) * 0.3; add(x, at, g)
def pluck(at, f, g=1.0, dur=2.2):  # Karplus-Strong, koto-like
    m = int(dur * sr); d = int(sr / f); buf = rng.uniform(-1, 1, d); buf = lp(buf, 4500); y = np.zeros(m)
    for k in range(m):
        y[k] = buf[k % d]; buf[k % d] = 0.4985 * (buf[k % d] + buf[(k + 1) % d])
    add(y * np.exp(-np.arange(m) / sr * 1.1), at, g)
for b in ev["bursts1"]:
    if b < DUR: whoosh(b - 0.05, 0.5, 0.35)
for b in ev["bursts2"]:
    if b < DUR: whoosh(b - 0.05, 0.4, 0.22)
add(np.sin(2 * np.pi * 1760 * np.arange(int(.05 * sr)) / sr) * np.exp(-np.arange(int(.05 * sr)) / sr * 90), 3.2, 0.10)   # tick: anticipation ripple
for dt, f, g in [(0, 880, 1.0), (0.18, 1250, .5), (0.4, 1500, .3)]: plop(ev["petal"] + dt, f, g * 0.9)
# pentatonic plucks (D major pentatonic), landing on the petal and then on a slow pulse
notes = {"D4": 293.66, "E4": 329.63, "F#4": 369.99, "A4": 440.0, "B4": 493.88, "D5": 587.33, "A3": 220.0}
seq = [(1.2, "A3"), (2.4, "D4"), (3.6, "E4"), (4.6, "A4"), (5.4, "F#4"), (6.6, "D4"), (7.4, "E4"), (8.4, "A4"), (9.6, "B4"), (10.4, "D5")]
for at, nm in seq: pluck(at, notes[nm], 0.55 if nm != "A4" else 0.8)
out = np.tanh(out * 0.9)
out *= np.minimum(1, t / 0.4) * np.minimum(1, (DUR - t) / 0.9); out = out / np.max(np.abs(out)) * 0.8
with wave.open(sys.argv[2], "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes((out * 32767).astype(np.int16).tobytes())
print("ok")
