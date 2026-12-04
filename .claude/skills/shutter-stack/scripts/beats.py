#!/usr/bin/env python3
"""Beat grid + kicks. Usage: beats.py audio out.json   -> {"tempo","beats":[s],"kicks":[s],"onsets":[s]}
Setup: pip install librosa. Check the tempo by ear: trackers can be off by a few BPM (or half/double)."""
import sys, json, librosa, numpy as np
y, sr = librosa.load(sys.argv[1], sr=22050)
tempo, beats = librosa.beat.beat_track(y=y, sr=sr, units='time')
low = librosa.feature.melspectrogram(y=y, sr=sr, n_mels=16, fmax=150)
env = librosa.onset.onset_strength(S=librosa.power_to_db(low), sr=sr)
kicks = librosa.onset.onset_detect(onset_envelope=env, sr=sr, units='time', backtrack=False)
ons = librosa.onset.onset_detect(y=y, sr=sr, units='time')
json.dump({"tempo": float(np.atleast_1d(tempo)[0]), "beats": [round(float(b),3) for b in beats], "kicks": [round(float(k),3) for k in kicks], "onsets": [round(float(o),3) for o in ons]}, open(sys.argv[2], 'w'))
print('tempo', np.atleast_1d(tempo)[0], 'beats', len(beats), 'kicks', len(kicks))
