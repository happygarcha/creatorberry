"""DRAFT voice for a story.json using local Kokoro TTS (free, offline). Not a replacement for the user's ElevenLabs voice.
Usage: make_voice_kokoro.py PROJECT_DIR MODELS_DIR [voice] [speed]
Writes PROJECT_DIR/voice.mp3 and PROJECT_DIR/timings.json (exact line times, no alignment needed)."""
import json, os, re, subprocess, sys
import numpy as np
from kokoro_onnx import Kokoro
proj, models = sys.argv[1], sys.argv[2]
voice = sys.argv[3] if len(sys.argv) > 3 else "hf_alpha"
speed = float(sys.argv[4]) if len(sys.argv) > 4 else 0.85
story = json.load(open(os.path.join(proj, "story.json"), encoding="utf-8"))
k = Kokoro(os.path.join(models, "kokoro-v1.0.onnx"), os.path.join(models, "voices-v1.0.bin"))
SR = 24000
TAG = re.compile(r"\[[^\]]*\]")
def sil(sec): return np.zeros(int(SR * sec), dtype=np.float32)
audio, t, lines = [sil(0.3)], 0.3, []
for i, l in enumerate(story["lines"]):
    txt = TAG.sub(" ", l.get("tts") or "").strip()
    if not txt or l.get("silent"):
        lines.append({"i": i, "start": None, "end": None, "matched": 0}); continue
    parts = [p.strip() for p in re.split(r"\.{2,}", txt) if p.strip()]
    start = t; segs = []
    for j, p in enumerate(parts):
        s, _ = k.create(p, voice=voice, speed=speed, lang="hi")
        segs.append(s.astype(np.float32)); segs.append(sil(0.38 if j < len(parts) - 1 else 0.0))
    seg = np.concatenate(segs)
    audio.append(seg); t += len(seg) / SR
    end = t
    gap = 0.9 if re.search(r"[।?]$", txt) else 0.6
    audio.append(sil(gap)); t += gap
    lines.append({"i": i, "start": round(start, 3), "end": round(end + gap * 0.8, 3), "matched": 1.0})
wav = np.concatenate(audio + [sil(0.5)]); dur = len(wav) / SR
import wave
wp = os.path.join(proj, "voice.wav")
with wave.open(wp, "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(wav, -1, 1) * 32767).astype(np.int16).tobytes())
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", wp, "-af", "loudnorm=I=-16:TP=-1.5:LRA=11", "-b:a", "192k", os.path.join(proj, "voice.mp3")], check=True)
os.remove(wp)
speech_end = max(x["end"] for x in lines if x["end"])
json.dump({"voice": os.path.abspath(os.path.join(proj, "voice.mp3")), "duration": round(dur, 3), "speech_end": round(speech_end, 3), "lines": lines}, open(os.path.join(proj, "timings.json"), "w"), indent=1)
print("duration", round(dur, 1), "lines", len(lines))
