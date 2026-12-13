#!/usr/bin/env python3
"""Kokoro voice-over generator (kokoro-onnx, CPU, no API key).
Usage: python gen_vo.py --script script.json --out vo_dir [--voice am_adam --speed 0.96 --lang en-us]
script.json: [{"sec":..,"text":..,"kw":[..]}, ...]. Writes vo.wav (24 kHz mono) + timings.json
(start/end seconds per sentence, so clip cuts follow the voice exactly)."""
import argparse, json, os, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
p=argparse.ArgumentParser()
p.add_argument("--script",required=True); p.add_argument("--out",required=True)
p.add_argument("--voice",default="am_adam"); p.add_argument("--speed",type=float,default=0.96)
p.add_argument("--lang",default="en-us"); p.add_argument("--models",default=os.environ.get("KOKORO_MODELS","models"))
p.add_argument("--gap",type=float,default=0.35); p.add_argument("--sec-gap",type=float,default=0.9)
a=p.parse_args()
k=Kokoro(os.path.join(a.models,"kokoro-v1.0.onnx"),os.path.join(a.models,"voices-v1.0.bin"))
items=json.load(open(a.script)); os.makedirs(a.out,exist_ok=True)
sr=24000; t=0.0; chunks=[]; timings=[]; prev=None
for i,it in enumerate(items):
    wav,s=k.create(it["text"],voice=a.voice,speed=a.speed,lang=a.lang); assert s==sr
    if prev is not None:
        g=a.sec_gap if it["sec"]!=prev else a.gap
        chunks.append(np.zeros(int(g*sr),dtype=np.float32)); t+=g
    d=len(wav)/sr
    timings.append({**it,"i":i,"start":round(t,3),"end":round(t+d,3)})
    chunks.append(wav.astype(np.float32)); t+=d; prev=it["sec"]
    print(f"{i+1}/{len(items)} {t:7.1f}s",flush=True)
sf.write(os.path.join(a.out,"vo.wav"),np.concatenate(chunks),sr)
json.dump(timings,open(os.path.join(a.out,"timings.json"),"w"),indent=1)
print("total seconds",round(t,1))
