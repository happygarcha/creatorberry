"""Thai and Filipino lines with Gemini TTS: several lines per request, then split at pauses.
  python3 thai_filipino.py th fil      then: python3 dub.py voice th fil
"""
import base64, difflib, hashlib, io, json, subprocess, sys, time, unicodedata, os
import numpy as np, soundfile as sf
import dub, render as r
from scipy.signal import resample_poly

R = dub.R
_whisper = None
MODELS = ["gemini-3.1-flash-tts-preview", "gemini-2.5-flash-preview-tts", "gemini-3.8-flash-tts"]

def speak(text, first):
    body = {"contents": [{"parts": [{"text": text}]}], "generationConfig": {"responseModalities": ["AUDIO"],
            "speechConfig": {"voiceConfig": {"prebuiltVoiceConfig": {"voiceName": "Puck"}}}}}
    for attempt in range(9):
        model = MODELS[(first + attempt) % len(MODELS)]
        try:
            d = dub.post(model, body, 400)["inlineData"]
            raw = base64.b64decode(d["data"])
            if raw[:4] == b"RIFF":
                a, sr = sf.read(io.BytesIO(raw), dtype="float32")
                assert sr == r.SR
                return a, model
            return np.frombuffer(raw, "<i2").astype(np.float32) / 32768, model
        except Exception as e:
            print("retry", model, str(e)[:90], flush=True)
            time.sleep(20)
    raise RuntimeError("speech failed (daily quota?)")

def norm(t):
    return "".join(c for c in unicodedata.normalize("NFC", t.lower()) if unicodedata.category(c)[0] in "LMN")

def split(a, texts, lang, cache):
    """Cut a chunk into one clip per line: Whisper gives word times, the known text gives the line breaks."""
    words_file = cache.with_suffix(".words.json")
    if not words_file.exists():
        from faster_whisper import WhisperModel
        global _whisper
        _whisper = _whisper or WhisperModel(os.environ.get("WHISPER", "small"), device="cpu", compute_type="int8", cpu_threads=4)
        segs, _ = _whisper.transcribe(resample_poly(a, 2, 3).astype(np.float32), language=lang, word_timestamps=True, beam_size=1, condition_on_previous_text=False)
        words_file.write_text(json.dumps([[w.start, w.end, w.word] for g in segs for w in g.words], ensure_ascii=False))
    hyp, at = "", []  # recognised characters and the time of each
    for t0, t1, w in json.loads(words_file.read_text()):
        w = norm(w)
        at += [t0 + (t1 - t0) * (i + .5) / len(w) for i in range(len(w))] if w else []
        hyp += w
    ref, marks = "", []
    for t in texts:
        marks.append(len(ref))
        ref += norm(t)
    pairs = [(m.a + k, m.b + k) for m in difflib.SequenceMatcher(None, ref, hyp, autojunk=False).get_matching_blocks() for k in range(m.size) if m.size >= 3]
    rx, hx = [p[0] for p in pairs], [p[1] for p in pairs]
    print("   matched", round(len(rx) / len(ref), 2), "of the text", flush=True)
    time_at = lambda i: float(np.interp(np.interp(i, rx, hx), np.arange(len(at)), at))

    hop = r.SR // 100
    rms = np.sqrt(np.convolve(a[: len(a) // hop * hop].reshape(-1, hop).__pow__(2).mean(1), np.ones(3) / 3, "same"))
    quiet = rms < max(.006, np.percentile(rms, 95) * .06)
    pauses, i = [], 0  # (start s, end s)
    while i < len(quiet):
        j = i
        while j < len(quiet) and quiet[j] == quiet[i]:
            j += 1
        if quiet[i] and j - i >= 8:
            pauses.append((i / 100, j / 100))
        i = j
    cuts = [(0.0, 0.0)]
    for m in marks[1:]:
        guess = (time_at(m - 1) + time_at(m)) / 2
        near = [p for p in pauses if p[0] > cuts[-1][1] and abs((p[0] + p[1]) / 2 - guess) < 1.0]
        cuts.append(max(near, key=lambda p: min(p[1] - p[0], .9) - .8 * abs((p[0] + p[1]) / 2 - guess)) if near else (guess, guess))
    cuts.append((len(a) / r.SR, len(a) / r.SR))
    out = []
    for k in range(len(texts)):
        c = a[int(cuts[k][1] * r.SR): int(cuts[k + 1][0] * r.SR)]
        loud = np.flatnonzero(np.abs(c) > .01)
        out.append(c[max(0, loud[0] - 500): loud[-1] + 1500] if len(loud) else c)
    return out

def tempo(a, factor, tmp):
    sf.write(tmp / "in.wav", a, r.SR)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(tmp / "in.wav"), "-af", f"atempo={factor:.3f}", str(tmp / "out.wav")], check=True)
    return sf.read(tmp / "out.wav", dtype="float32")[0]

def main():
    shots = r.parse()[0]
    for code in sys.argv[1:]:
        lines = json.loads((R / "dubs" / code / "lines.json").read_text())
        tmp = R / "work/dub" / code
        tmp.mkdir(parents=True, exist_ok=True)
        clips = []
        for c, i in enumerate(range(0, len(lines), 28)):
            part = lines[i:i + 28]
            cache = tmp / f"chunk-{hashlib.md5(chr(10).join(part).encode()).hexdigest()}.wav"
            if not cache.exists():
                a, model = speak("\n\n".join(part), c)
                sf.write(cache, a, r.SR)
                print(code, c, model, f"{len(a) / r.SR:.0f}s", flush=True)
            got = split(sf.read(cache, dtype="float32")[0], part, {"th": "th", "fil": "tl"}[code], cache)
            clips += got
        end = 0.0
        for i, (s, a) in enumerate(zip(shots, clips)):
            start = max(s["start"], end)
            slot = max(1.0, s["start"] + s["dur"] - start - .1)
            if len(a) / r.SR > slot:
                a = tempo(a, min(1.45, len(a) / r.SR / slot), tmp)
            sf.write(tmp / f"{i:03d}.wav", a, r.SR)
            end = start + len(a) / r.SR + .1
        print("clips ready", code, flush=True)

if __name__ == "__main__":
    main()
