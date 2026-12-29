import pathlib, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
R = pathlib.Path(__file__).parent
k = Kokoro(str(R/"work/kokoro.onnx"), str(R/"work/voices.bin"))
(R/"work/vo").mkdir(exist_ok=True)
lines = [l.split("||")[0].strip() for l in (R/"story.txt").read_text().splitlines() if "||" in l and not l.startswith("#")]
import hashlib
for t in lines:
    f = R/"work/vo"/(hashlib.md5(t.encode()).hexdigest()+".wav")
    if f.exists(): continue
    a, sr = k.create(t.replace("...", "…"), voice="am_michael", speed=1.08, lang="en-us")
    sf.write(f, a, sr)
print(len(lines), "lines", sum(len(t.split()) for t in lines), "words", round(sum(sf.info(str(f)).duration for f in (R/"work/vo").glob("*.wav"))/60, 1), "min")
