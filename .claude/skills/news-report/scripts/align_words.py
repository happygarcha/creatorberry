#!/usr/bin/env python3
"""Force-align every word of a script to a voice with torchaudio MMS_FA.
Usage: align_words.py audio.(wav|mp3) script.txt out.json [--window START END] [--lang-romanize]
script.txt = one line per row. Non-Latin text (Devanagari etc.) is romanised with `uroman` for the aligner;
the ORIGINAL words are kept in the output. Output: {"words":[{"line","i","word","start","end"}], "lines":[{"line","text","start","end"}]}
Setup: pip install torch torchaudio uroman   (CPU is fine). --window aligns only inside START..END seconds (use for squeezed lines)."""
import sys, json, re, unicodedata
import torch, torchaudio
args = [a for a in sys.argv[1:] if not a.startswith('--')]
audio, script, out = args[:3]
win = None
if '--window' in sys.argv:
    k = sys.argv.index('--window'); win = (float(sys.argv[k+1]), float(sys.argv[k+2])); args = [a for a in args if a not in sys.argv[k+1:k+3]]
bundle = torchaudio.pipelines.MMS_FA
dev = 'cuda' if torch.cuda.is_available() else 'cpu'
model = bundle.get_model().to(dev); D = bundle.get_dict(); SR = bundle.sample_rate
import subprocess, numpy as np
raw = subprocess.run(['ffmpeg','-v','error','-i',audio,'-f','f32le','-ac','1','-ar',str(SR),'-'],capture_output=True,check=True).stdout
wav = torch.from_numpy(np.frombuffer(raw, dtype=np.float32).copy()).unsqueeze(0)  # ffmpeg decode: no torchcodec needed
off = 0.0
if win: off = win[0]; wav = wav[:, int(win[0]*SR):int(win[1]*SR)]
lines = [l.strip() for l in open(script, encoding='utf-8') if l.strip()]
try:
    import uroman as ur; _u = ur.Uroman(); rom = lambda s: _u.romanize_string(s)
except Exception:
    rom = lambda s: s
def norm(w):
    w = rom(w); w = unicodedata.normalize('NFKD', w).encode('ascii', 'ignore').decode().lower()
    return re.sub(r"[^a-z']", '', w)
words = []
for li, l in enumerate(lines):
    for wi, w in enumerate(l.split()): words.append((li, wi, w, norm(w)))
keep = [x for x in words if x[3]]
toks = [[D[c] for c in x[3] if c in D] for x in keep]
flat = [t for ts in toks for t in ts]
with torch.inference_mode():
    em, _ = model(wav.to(dev)); em = torch.log_softmax(em, -1)
ali, sc = torchaudio.functional.forced_align(em, torch.tensor([flat], dtype=torch.int32, device=dev), blank=0)
spans = torchaudio.functional.merge_tokens(ali[0].cpu(), sc[0].exp().cpu())
ratio = wav.shape[1] / em.shape[1] / SR
res = []; p = 0
for x, ts in zip(keep, toks):
    s = spans[p:p+len(ts)]; p += len(ts)
    res.append({"line": x[0], "i": x[1], "word": x[2], "start": round(s[0].start*ratio+off, 3), "end": round(s[-1].end*ratio+off, 3)})
L = []
for li, l in enumerate(lines):
    ws = [r for r in res if r["line"] == li]
    if ws: L.append({"line": li, "text": l, "start": ws[0]["start"], "end": ws[-1]["end"]})
json.dump({"words": res, "lines": L}, open(out, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
for r in L: print(f'{r["line"]:>3}  {r["start"]:7.2f} -> {r["end"]:7.2f}  {r["text"][:60]}')
