#!/usr/bin/env python3
"""Word-level transcript. Usage: transcribe.py audio out.json [--lang hi|en] [--model large-v3]
Setup: pip install faster-whisper. Output {"words":[{"word","start","end"}],"text"}. Show the text to the user for corrections before aligning."""
import sys, json
from faster_whisper import WhisperModel
a = sys.argv; lang = a[a.index('--lang')+1] if '--lang' in a else None
m = WhisperModel(a[a.index('--model')+1] if '--model' in a else 'large-v3', compute_type='int8')
segs, _ = m.transcribe(a[1], language=lang, word_timestamps=True, vad_filter=True)
W = [{"word": w.word.strip(), "start": round(w.start,3), "end": round(w.end,3)} for s in segs for w in s.words]
json.dump({"words": W, "text": " ".join(w["word"] for w in W)}, open(a[2], 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(" ".join(w["word"] for w in W))
