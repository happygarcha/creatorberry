"""DRAFT narration with Microsoft Edge neural Hindi voice (free). Usage: make_voice_edge.py PROJECT_DIR
Writes voice.mp3 + timings.json. Per-speaker prosody, whisper/ghost treatment. Not the user's ElevenLabs voice."""
import asyncio, json, os, re, subprocess, sys, tempfile, wave
import numpy as np, certifi
certifi.where = lambda: "/root/.ccr/ca-bundle.crt"
import edge_tts
proj = sys.argv[1]
story = json.load(open(os.path.join(proj, "story.json"), encoding="utf-8"))
SR = 24000
TAG = re.compile(r"\[([^\]]*)\]")
VOICE = "hi-IN-SwaraNeural"
BASE = {"rate": 4, "pitch": -3, "vol": 0}
SPK = {"ramrati": {"rate": -4, "pitch": -9, "vol": 0}, "dulhan": {"rate": -14, "pitch": -13, "vol": -5}}
def sil(s): return np.zeros(int(SR * s), dtype=np.float32)
tmp = tempfile.mkdtemp()
async def synth(text, p, path):
    c = edge_tts.Communicate(text, VOICE, rate=f"{p['rate']:+d}%", pitch=f"{p['pitch']:+d}Hz", volume=f"{p['vol']:+d}%")
    await c.save(path)
def load(path, ghost=False):
    wav = path + ".wav"
    af = ["-af", "aecho=0.8:0.6:80|140:0.35|0.2,lowpass=f=5200"] if ghost else []
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", path, "-ar", str(SR), "-ac", "1", *af, wav], check=True)
    w = wave.open(wav); a = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
    a = np.trim_zeros(a * 1, "fb") if False else a
    return a
async def main():
    audio, t, lines, n = [sil(0.3)], 0.3, [], 0
    for i, l in enumerate(story["lines"]):
        raw = l.get("tts") or ""
        tags = " ".join(TAG.findall(raw)).lower()
        txt = TAG.sub(" ", raw).strip()
        if not txt or l.get("silent"):
            lines.append({"i": i, "start": None, "end": None, "matched": 0}); continue
        p = dict(BASE); p.update(SPK.get(l.get("speaker"), {}))
        if "whisper" in tags: p = {"rate": p["rate"] - 6, "pitch": p["pitch"] - 2, "vol": -22}
        if "creepy" in tags or "raspy" in tags: p = {"rate": p["rate"] - 8, "pitch": p["pitch"] - 6, "vol": p["vol"] - 3}
        if "sad" in tags or "crying" in tags: p = {"rate": p["rate"] - 6, "pitch": p["pitch"] - 2, "vol": p["vol"]}
        if "panick" in tags or "shaky" in tags or "nervous" in tags: p = {"rate": p["rate"] + 4, "pitch": p["pitch"] + 2, "vol": p["vol"]}
        if "stern" in tags: p = {"rate": p["rate"] - 4, "pitch": p["pitch"] - 3, "vol": p["vol"] + 5}
        ghost = l.get("speaker") == "dulhan"
        parts = [x.strip() for x in re.split(r"\.{2,}", txt) if x.strip()]
        start = t; segs = []
        for j, part in enumerate(parts):
            fp = os.path.join(tmp, f"{n}.mp3"); n += 1
            await synth(part, p, fp)
            segs.append(load(fp, ghost)); segs.append(sil(0.3 if j < len(parts) - 1 else 0.0))
        seg = np.concatenate(segs); audio.append(seg); t += len(seg) / SR
        gap = 0.7 if re.search(r"[।?]$", txt) else 0.45
        audio.append(sil(gap)); t += gap
        lines.append({"i": i, "start": round(start, 3), "end": round(t - gap * 0.2, 3), "matched": 1.0})
    wav = np.concatenate(audio + [sil(0.6)]); dur = len(wav) / SR
    wp = os.path.join(proj, "voice.wav")
    with wave.open(wp, "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(wav, -1, 1) * 32767).astype(np.int16).tobytes())
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", wp, "-af", "loudnorm=I=-16:TP=-1.5:LRA=11", "-b:a", "192k", os.path.join(proj, "voice.mp3")], check=True)
    os.remove(wp)
    se = max(x["end"] for x in lines if x["end"])
    json.dump({"voice": os.path.abspath(os.path.join(proj, "voice.mp3")), "duration": round(dur, 3), "speech_end": round(se, 3), "lines": lines}, open(os.path.join(proj, "timings.json"), "w"), indent=1)
    print("duration", round(dur, 1), "lines", len(lines))
asyncio.run(main())
