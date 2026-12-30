"""Dubbed audio tracks, subtitles and titles for YouTube multi-language audio.
  python3 dub.py translate [codes]   translate script, title and description (cached in dubs/<code>/)
  python3 dub.py voice [codes]       speak, time to the video, mix with the same music and effects
  python3 dub.py mix [codes]         only re-mix the clips already spoken
Edit dubs/<Language>/<Language>-lines.json to fix a line, then run voice again.
Voices: Supertonic 3 (OpenRAIL-M), except Thai and Filipino, which use Gemini TTS.
"""
import base64, concurrent.futures as cf, hashlib, json, pathlib, subprocess, sys, time, urllib.request
import numpy as np, soundfile as sf
from scipy.signal import resample_poly
import render as r

R = pathlib.Path(__file__).parent
LANGS = {"ar": "Modern Standard Arabic", "de": "German", "es": "Latin American Spanish", "fr": "French", "hi": "conversational Hindi in Devanagari script",
         "id": "Indonesian", "it": "Italian", "ko": "Korean", "pt": "Brazilian Portuguese", "ro": "Romanian", "tr": "Turkish", "vi": "Vietnamese",
         "th": "Thai", "fil": "Filipino (Tagalog)"}
GEMINI_VOICE = {"th", "fil"}
NAMES = {"ar": "Arabic", "de": "German", "es": "Spanish", "fr": "French", "hi": "Hindi", "id": "Indonesian", "it": "Italian",
         "ko": "Korean", "pt": "Portuguese", "ro": "Romanian", "tr": "Turkish", "vi": "Vietnamese", "th": "Thai", "fil": "Filipino"}

def path(code, what):
    """dubs/German/German-audio.m4a and so on: always the full language name."""
    return R / "dubs" / NAMES[code] / f"{NAMES[code]}-{what}"
API = "https://generativelanguage.googleapis.com/v1beta/models/"

def post(model, body, timeout=240):
    q = urllib.request.Request(API + model + ":generateContent", json.dumps(body).encode(), {"Content-Type": "application/json"})
    return json.load(urllib.request.urlopen(q, timeout=timeout))["candidates"][0]["content"]["parts"][0]

def ask(prompt, check):
    for attempt in range(12):
        model = ["gemini-3.1-flash-lite", "gemini-3.5-flash", "gemini-3.1-flash-lite", "gemini-3.8-flash"][attempt % 4]
        try:
            got = json.loads(post(model, {"contents": [{"parts": [{"text": prompt}]}], "generationConfig": {"responseMimeType": "application/json"}})["text"])
            assert check(got), "wrong shape"
            return got
        except Exception as e:
            print("retry", model, str(e)[:90], flush=True)
            time.sleep(min(60, 8 * (attempt + 1)))
    raise RuntimeError("translation failed")

def translate(code):
    name, out = LANGS[code], R / "dubs" / NAMES[code]
    out.mkdir(parents=True, exist_ok=True)
    english = [s["text"] for s in r.parse()[0]]
    if not path(code, "lines.json").exists():
        lines = []
        for i in range(0, len(english), 55):
            part = english[i:i + 55]
            lines += ask(f"Translate each line of this comedy cartoon narration into {name}. It is spoken aloud by a lively male narrator talking to 'you' (informal). "
                         "Keep every line SHORT: it should take no longer to say than the English. Keep jokes, callbacks and names consistent. Write numbers as words. "
                         f"Return a JSON array of exactly {len(part)} strings in the same order, nothing else.\n" + json.dumps(part, ensure_ascii=False),
                         lambda g: isinstance(g, list) and len(g) == len(part) and all(isinstance(x, str) and x.strip() for x in g))
            print(code, len(lines), "/", len(english), flush=True)
        path(code, "lines.json").write_text(json.dumps(lines, ensure_ascii=False, indent=0))
    if not path(code, "title-and-description.txt").exists():
        upload = (R / "UPLOAD.txt").read_text()
        meta = {"title": upload.split("TITLE\n")[1].split("\n")[0], "description": upload.split("DESCRIPTION\n")[1].split("\nTAGS")[0].strip()}
        m = ask(f"Translate this YouTube title and description into {name}. Keep emojis, timestamps, line breaks and the word Zapzaper. Title at most 100 characters. "
                'Return JSON {"title": "...", "description": "..."}.\n' + json.dumps(meta, ensure_ascii=False),
                lambda g: isinstance(g, dict) and g.get("title") and g.get("description"))
        path(code, "title-and-description.txt").write_text(f"TITLE\n{m['title'][:100]}\n\nDESCRIPTION\n{m['description']}\n")
    print("translated", code, flush=True)

def slots(shots):
    return [max(1.0, s["dur"] - .1) for s in shots]

def supertonic_lines(code, shots, lines, tmp):
    from supertonic import TTS
    tts = TTS(auto_download=True)
    style = tts.get_voice_style(voice_name="M1")
    end = 0.0
    for i, (s, text) in enumerate(zip(shots, lines)):
        start = max(s["start"], end)
        slot = max(1.0, s["start"] + s["dur"] - start - .1)
        base, cap = (1.25, 1.7) if code == "vi" else (1.1, 1.5)
        speed = base
        for attempt in range(2):
            w, _ = tts.synthesize(text.replace("...", "…"), voice_style=style, lang=code, speed=speed)
            a = resample_poly(w[0], 80, 147).astype(np.float32)  # 44.1 kHz -> 24 kHz
            if len(a) / r.SR <= slot or speed >= cap:
                break
            speed = min(cap, speed * len(a) / r.SR / slot)
        end = start + len(a) / r.SR + .1
        yield a

def level(a, shots=None):
    """Speaking loudness (RMS of the non-silent parts)."""
    loud = a[np.abs(a) > .02]
    return float(np.sqrt(np.mean(loud ** 2))) if len(loud) else 0.0

def main():
    mode, codes = sys.argv[1], sys.argv[2:] or list(LANGS)
    if mode == "translate":
        with cf.ThreadPoolExecutor(3) as ex:
            list(ex.map(translate, codes))
        return
    shots, total = r.parse()
    for code in codes:
        out, tmp = R / "dubs" / NAMES[code], R / "work/dub" / code
        tmp.mkdir(parents=True, exist_ok=True)
        lines = json.loads(path(code, "lines.json").read_text())
        assert len(lines) == len(shots)
        if code in GEMINI_VOICE or mode == "mix":  # reuse the clips already made
            clips = [sf.read(tmp / f"{i:03d}.wav", dtype="float32")[0] for i in range(len(shots))]
        else:
            clips = supertonic_lines(code, shots, lines, tmp)
        end, drift, srt, dubbed = 0.0, 0.0, [], []
        for i, (s, text, a) in enumerate(zip(shots, lines, clips)):
            start = max(s["start"], end)
            f = tmp / f"{i:03d}.wav"
            sf.write(f, a, r.SR)
            d = len(a) / r.SR
            end = start + d + .1
            drift = max(drift, start - s["start"])
            dubbed.append({**s, "wav": str(f), "vstart": start})
            srt.append(f"{i + 1}\n{r.stamp(start + .08)} --> {r.stamp(start + .08 + d)}\n{text}\n")
        # match the English narrator's loudness so the voice sits the same way over the music
        english = np.concatenate([sf.read(x["wav"], dtype="float32")[0] for x in shots])
        now = np.concatenate([sf.read(x["wav"], dtype="float32")[0] for x in dubbed])
        gain = level(english) / level(now)
        for x in dubbed:
            a = np.clip(sf.read(x["wav"], dtype="float32")[0] * gain, -.98, .98)
            x["wav"] = x["wav"][:-4] + "-lv.wav"
            sf.write(x["wav"], a, r.SR)
        r.audio(dubbed, total, tmp / "mix.wav")
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(tmp / "mix.wav"), "-af", "loudnorm=I=-15:TP=-1.5", "-ar", "48000", "-ac", "1", "-c:a", "aac", "-b:a", "64k", str(path(code, "audio.m4a"))], check=True)
        path(code, "subtitles.srt").write_text("\n".join(srt))
        print(f"DONE {code}: max delay {drift:.1f}s, voice ends {end:.1f}s of {total:.1f}s", flush=True)

if __name__ == "__main__":
    main()
