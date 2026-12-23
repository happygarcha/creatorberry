"""Align an ElevenLabs voice-over to the script lines of story.json.

Usage:  python align.py <project_dir> [--voice voice.mp3] [--model small]
        python align.py <project_dir> --transcribe   # DIRECT mode: no script yet, the user only gave a voice.
                                                    # Writes transcript.json (short caption-sized lines with times)
                                                    # so story.json can be written from what the voice says.
Writes <project_dir>/timings.json : {"voice": ..., "duration": s, "speech_end": s,
                                     "lines": [{"i":0,"start":s,"end":s,"matched":0.8}, ...]}

How: faster-whisper transcribes the voice with word timestamps, then both the script and
the transcript are reduced to a Devanagari consonant "skeleton" (whisper misspells Hindi a
lot: घर->गर, थी->ती ...), aligned with difflib, and every script line gets the time of its
first matched letter, snapped to the start of that word.
"""
import argparse, difflib, json, os, re, subprocess, sys, tempfile, wave

sys.stdout.reconfigure(encoding="utf-8")

MAP = {"ख": "क", "घ": "ग", "छ": "च", "झ": "ज", "ठ": "ट", "ढ": "ड", "थ": "त", "ध": "द", "फ": "प",
       "भ": "ब", "ण": "न", "श": "स", "ष": "स", "ङ": "न", "ञ": "न", "ड़": "ड", "ढ़": "ड", "ऱ": "र",
       "क़": "क", "ख़": "क", "ग़": "ग", "ज़": "ज", "फ़": "प", "य़": "य", "व": "ब"}
TAG = re.compile(r"\[[^\]]*\]")


def skeleton(text):
    text = TAG.sub(" ", text).replace("\u093c", "")
    out = []
    for ch in text:
        ch = MAP.get(ch, ch)
        if "\u0915" <= ch <= "\u0939":
            out.append(ch)
        elif "\u0905" <= ch <= "\u0914":
            out.append("अ")
        elif "a" <= ch.lower() <= "z":
            out.append(ch.lower())
    return "".join(out)


def load_wav16k(path):
    tmp = os.path.join(tempfile.gettempdir(), "lok_align_16k.wav")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", path, "-ac", "1", "-ar", "16000", tmp], check=True)
    import numpy as np
    w = wave.open(tmp)
    a = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype("float32") / 32768.0
    return a, len(a) / 16000.0


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("project")
    ap.add_argument("--voice", default=None)
    ap.add_argument("--model", default="small")
    ap.add_argument("--transcribe", action="store_true")
    args = ap.parse_args()
    proj = os.path.abspath(args.project)
    story = None if args.transcribe else json.load(open(os.path.join(proj, "story.json"), encoding="utf-8"))
    voice = args.voice
    if not voice:
        parts = [os.path.join(proj, n) for n in sorted(os.listdir(proj))
                 if n.lower().startswith("voice") and not n.lower().startswith("voice_joined")
                 and n.lower().endswith((".mp3", ".wav", ".m4a", ".ogg", ".aac", ".flac"))]
        if len(parts) == 1:
            voice = parts[0]
        elif len(parts) > 1:
            # ElevenLabs output in several pieces (voice_1.mp3, voice_2.mp3 ...): join with a short gap
            voice = os.path.join(proj, "voice_joined.wav")
            cmd = ["ffmpeg", "-v", "error", "-y"]
            for p in parts:
                cmd += ["-i", p]
            chain = "".join(f"[{k}:a]aformat=sample_rates=44100:channel_layouts=mono,apad=pad_dur=0.45[p{k}];" for k in range(len(parts)))
            chain += "".join(f"[p{k}]" for k in range(len(parts))) + f"concat=n={len(parts)}:v=0:a=1[a]"
            subprocess.run(cmd + ["-filter_complex", chain, "-map", "[a]", voice], check=True)
            print("Joined voice parts:", ", ".join(os.path.basename(p) for p in parts))
    if not voice or not os.path.exists(voice):
        sys.exit("Voice file nahi mila. Project folder me voice.mp3 rakho (ya --voice path do).")
    voice = os.path.abspath(voice)

    audio, dur = load_wav16k(voice)
    if dur > 125:
        print(f"WARNING: voice {dur:.0f}s ki hai. Max 2 min (120s) rakhna hai; user ko batao ya voice chhoti karwao.")
    from faster_whisper import WhisperModel
    print(f"Whisper ({args.model}) se voice sun raha hoon... ({dur:.1f}s)")
    model = WhisperModel(args.model, device="cpu", compute_type="int8")
    prompt = ("गाँव की डरावनी कहानी। बहू, सास, कुंडी, आँगन, चुड़ैल।" if story is None else
              " ".join(TAG.sub("", l.get("text", "")) for l in story["lines"][:6]))
    segs, _ = model.transcribe(audio, language="hi", word_timestamps=True, vad_filter=True, initial_prompt=prompt)
    words = [w for s in segs for w in (s.words or [])]
    if not words:
        sys.exit("Voice me koi speech nahi mili.")

    if args.transcribe:
        # cut into caption-sized lines: at sentence ends, at pauses > 0.45s, or past ~34 letters
        lines, cur = [], []
        for k, w in enumerate(words):
            cur.append(w)
            txt = "".join(x.word for x in cur).strip()
            nxt_gap = (words[k + 1].start - w.end) if k + 1 < len(words) else 9
            end_punct = w.word.strip().endswith(("।", "?", "!", ".", "|"))
            comma = w.word.strip().endswith(",")
            if (end_punct and len(txt) > 12) or (comma and len(txt) > 20) or (nxt_gap > 0.6 and len(txt) > 16) or len(txt) > 36:
                lines.append({"start": round(cur[0].start, 2), "end": round(w.end, 2), "text": txt})
                cur = []
        if cur:
            lines.append({"start": round(cur[0].start, 2), "end": round(cur[-1].end, 2), "text": "".join(x.word for x in cur).strip()})
        out = {"voice": voice, "duration": round(dur, 3), "lines": lines}
        json.dump(out, open(os.path.join(proj, "transcript.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
        for i, l in enumerate(lines):
            print(f"{i + 1:>3} [{l['start']:6.2f}-{l['end']:6.2f}] {l['text']}")
        print(f"\ntranscript.json likh diya ({len(lines)} lines). Ab inki spelling theek karke story.json banao, phir align.py dobara chalao.")
        return

    # transcript skeleton with a time per letter
    B, Bt, Bw = [], [], []
    for wi, w in enumerate(words):
        sk = skeleton(w.word)
        for k, ch in enumerate(sk):
            B.append(ch)
            Bt.append(w.start + (w.end - w.start) * k / max(1, len(sk)))
            Bw.append(wi)
    # script skeleton with line offsets
    A, offs = [], []
    spoken = []
    for i, l in enumerate(story["lines"]):
        say = l.get("tts", l.get("text", ""))
        if l.get("silent"):
            say = ""
        sk = skeleton(say)
        offs.append(len(A))
        A.extend(sk)
        spoken.append(len(sk) > 0)
    offs.append(len(A))

    sm = difflib.SequenceMatcher(None, "".join(A), "".join(B), autojunk=False)
    amap = {}
    for blk in sm.get_matching_blocks():
        for k in range(blk.size):
            amap[blk.a + k] = blk.b + k

    n = len(story["lines"])
    starts, quality = [None] * n, [0.0] * n
    for i in range(n):
        if not spoken[i]:
            continue
        a0, a1 = offs[i], offs[i + 1]
        hits = [a for a in range(a0, a1) if a in amap]
        quality[i] = round(len(hits) / max(1, a1 - a0), 2)
        if hits:
            a = hits[0]
            b = amap[a]
            wi = Bw[b]
            # if the first hit is late inside the line, step back to earlier words
            back = a - a0
            t = words[wi].start
            if back > 2:
                per = (Bt[min(len(Bt) - 1, b + 1)] - Bt[b]) or 0.07
                t = max(0.0, t - back * per)
            starts[i] = t

    # fill gaps by interpolation over letter counts
    total_end = words[-1].end
    known = [(i, s) for i, s in enumerate(starts) if s is not None]
    if not known:
        sys.exit("Script aur voice match nahi hue. Kya voice isi story ki hai?")
    for i in range(n):
        if starts[i] is None and spoken[i]:
            prev = max([k for k in known if k[0] < i], default=(None, 0.0), key=lambda x: x[0])
            nxt = min([k for k in known if k[0] > i], default=(None, total_end), key=lambda x: x[0])
            pa = offs[prev[0]] if prev[0] is not None else 0
            na = offs[nxt[0]] if nxt[0] is not None else len(A)
            frac = (offs[i] - pa) / max(1, na - pa)
            starts[i] = prev[1] + (nxt[1] - prev[1]) * frac
    # monotonic
    last = 0.0
    for i in range(n):
        if starts[i] is not None:
            starts[i] = max(starts[i], last)
            last = starts[i] + 0.25
    lines = []
    for i in range(n):
        if starts[i] is None:
            lines.append({"i": i, "start": None, "end": None, "matched": 0})
            continue
        nxt = next((starts[k] for k in range(i + 1, n) if starts[k] is not None), None)
        end = nxt if nxt is not None else total_end
        lines.append({"i": i, "start": round(starts[i], 3), "end": round(end, 3), "matched": quality[i]})

    out = {"voice": voice, "duration": round(dur, 3), "speech_end": round(total_end, 3), "lines": lines,
           "transcript": " ".join(w.word.strip() for w in words)}
    json.dump(out, open(os.path.join(proj, "timings.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    weak = [l["i"] + 1 for l in lines if l["start"] is not None and l["matched"] < 0.35]
    print(f"OK: {n} lines aligned, voice {dur:.1f}s. timings.json likh diya.")
    if weak:
        print("Kamzor match (in lines ka timing check karo):", weak)


if __name__ == "__main__":
    main()
