"""Mix voice + synthesized score/SFX and render the video. Usage: python3 render.py [--stills]"""
import json, sys, wave, subprocess, base64, re, pathlib, numpy as np
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).parent.resolve()
SR, FPS, TEMPO, LEAD, TAIL = 24000, 30, 1.07, 0.2, 0.35
pkg = json.loads((ROOT / "video-package.json").read_text())
(ROOT / "work/fast").mkdir(parents=True, exist_ok=True)

voices, durs, words, group = [], [], [], 0
for s in pkg["scenes"]:
    n = s["scene_id"]
    out = ROOT / f"work/fast/vo{n:02d}.wav"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", ROOT / f"voice/vo{n:02d}.flac", "-af",
                    f"atempo={TEMPO},loudnorm=I=-16:TP=-2", "-ar", str(SR), "-ac", "1", out], check=True)
    with wave.open(str(out)) as w:
        a = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
    voices.append(a)
    vlen = len(a) / SR
    durs.append(round((LEAD + vlen + TAIL + (1.6 if n == 17 else 0)) * FPS) / FPS)
    # caption timing: spread words over the voiced samples only, so pauses hold the caption
    env = np.convolve(np.abs(a), np.ones(1200) / 1200, "same") > 0.012
    voiced = np.cumsum(env); total = voiced[-1]
    toks = s["vo"].split()
    weight = np.array([len(re.sub(r"\W", "", t)) + 2 for t in toks], float)
    starts = np.concatenate([[0], np.cumsum(weight)[:-1]]) / weight.sum()
    ws, count = [], 0
    for t, f in zip(toks, starts):
        ws.append({"w": t, "s": LEAD + float(np.searchsorted(voiced, f * total + 1)) / SR, "g": group})
        count += 1
        if t[-1] in ".?!" or count >= 7 or (t[-1] == "," and count >= 4):
            group, count = group + 1, 0
    group += 1
    words.append(ws)

starts = np.concatenate([[0], np.cumsum(durs)[:-1]])
total = float(sum(durs))
for s, st, d in zip(pkg["scenes"], starts, durs):
    s["timestamp"] = f"{int(st // 60)}:{st % 60:04.1f}"
    s["duration_sec"] = round(d, 2)
(ROOT / "video-package.json").write_text(json.dumps(pkg, indent=1, ensure_ascii=False))

# ---------- audio ----------
N = int(total * SR) + SR
voice, music, sfx = np.zeros(N), np.zeros(N), np.zeros(N)
rng = np.random.default_rng(7)

def add(buf, at, x):
    i = int(at * SR)
    if i < N:
        buf[i:i + len(x)] += x[:N - i]

def tone(f, d, decay, harm=(1, .35, .12)):
    t = np.arange(int(d * SR)) / SR
    y = sum(h * np.sin(2 * np.pi * f * (k + 1) * t) * np.exp(-t * decay * (k + 1) ** .7) for k, h in enumerate(harm))
    return y * np.minimum(1, t / .008)

def click(d=.02, decay=300, f=2500):
    t = np.arange(int(d * SR)) / SR
    return (rng.standard_normal(len(t)) * .5 + np.sin(2 * np.pi * f * t)) * np.exp(-t * decay)

for a, st in zip(voices, starts):
    add(voice, st + LEAD, a)

hz = lambda m: 440 * 2 ** ((m - 69) / 12)
warm = [[48, 64, 67, 71], [45, 60, 64, 67], [41, 60, 64, 69], [43, 59, 62, 67]]
dark = [[45, 60, 64, 69], [44, 60, 63, 68], [41, 60, 65, 68], [40, 59, 64, 68]]
beat, t, i = 0.42, 0.0, 0
while t < total:
    sc = int(np.searchsorted(starts, t, "right") - 1) + 1
    chords = dark if 9 <= sc <= 14 else warm
    ch = chords[(i // 8) % 4]
    soft = sc in (11, 15, 16)
    if i % 8 == 0:
        add(music, t, tone(hz(ch[0]), 3.4, 1.1) * .5)
        for m in ch[1:]:
            add(music, t, tone(hz(m - 12), 3.4, .7, (1,)) * .12)
    if not soft or i % 2 == 0:
        note = ch[[1, 2, 3, 2, 1, 3, 2, 3][i % 8]] + (12 if sc in (17, 8) else 0)
        add(music, t, tone(hz(note), 1.3, 3.2) * (.3 if soft else .24))
    if sc in (12, 13, 14):  # pulse under the chase
        add(music, t, tone(hz(ch[0] - 12), .3, 12) * .7)
    t += beat; i += 1

S = lambda n: float(starts[n - 1])
D = lambda n: durs[n - 1]
for n in (1, 17):  # egg timer ticking
    for k in np.arange(0, D(n) - 1, .5):
        add(sfx, S(n) + k, click(.015, 350, 3200) * .12)
ding = tone(2093, 1.6, 3, (1, .5, .25))
add(sfx, S(17) + 2.2, ding * .3); add(sfx, S(4) + D(4) * .65, ding * .2)
for at in [S(2) + .55, S(2) + .95, S(2) + 4.55, S(2) + 4.95, S(17) + D(17) * .31, S(17) + D(17) * .34]:
    add(sfx, at, click(.03, 180, 1800) * .45)
for n, lvl in ((5, .05), (14, .06), (15, .05)):
    noise = np.diff(rng.standard_normal(int(D(n) * SR) + 1))
    env = np.minimum(1, np.minimum(np.arange(len(noise)), np.arange(len(noise))[::-1]) / (SR * .4))
    add(sfx, S(n), noise * env * lvl)
for k in np.arange(D(12) * .45, D(12) - .2, .85):  # heartbeat
    for off in (0, .22):
        add(sfx, S(12) + k + off, tone(55, .25, 16, (1,)) * .8)
for k in np.arange(D(13) * .47, D(13) - .1, .27):  # footsteps
    add(sfx, S(13) + k, click(.08, 60, 110) * .25)
for n in (7,):
    for k in np.arange(D(n) * .5, D(n) * .75, .35):
        add(sfx, S(n) + k, tone(1318, .25, 14) * .15)

duck = np.convolve((np.abs(voice) > .02).astype(float), np.ones(SR // 3) / (SR // 3), "same")
fade = np.minimum(1, np.minimum(np.arange(N) / (SR * 1), np.clip(total * SR - np.arange(N), 0, None) / (SR * 2.5)))
music *= (.34 - .2 * np.clip(duck * 2, 0, 1)) * fade
mix = (voice + music + sfx)[:int(total * SR)]
mix *= min(1, .97 / np.abs(mix).max())
with wave.open(str(ROOT / "work/mix.wav"), "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((mix * 32767).astype(np.int16).tobytes())

# ---------- picture ----------
html = f"<canvas id=c width=1080 height=1920></canvas><script>{(ROOT / 'scenes.js').read_text()}</script>"
(ROOT / "work/page.html").write_text("<meta charset=utf-8>" + html)
with sync_playwright() as p:
    page = p.chromium.launch(executable_path="/opt/pw-browsers/chromium").new_page()
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto((ROOT / "work/page.html").as_uri())
    page.evaluate("Promise.all(['700 40px Inter','800 40px Inter','700 40px \"DejaVu Sans\"','400 40px \"DejaVu Serif\"'].map(f=>document.fonts.load(f)))")
    assert not errors, errors
    frame = lambda i, t: base64.b64decode(page.evaluate("a=>render(...a)", [i, t, durs[i], words[i]]).split(",")[1])
    if "--stills" in sys.argv:
        for i in range(len(durs)):
            for tag, f in (("a", .3), ("b", .85)):
                (ROOT / f"work/still{i + 1:02d}{tag}.jpg").write_bytes(frame(i, durs[i] * f))
    else:
        ff = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "image2pipe", "-framerate", str(FPS), "-i", "-",
                               "-i", ROOT / "work/mix.wav", "-c:v", "libx264", "-preset", "medium", "-crf", "22",
                               "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "160k", "-ar", "48000",
                               "-movflags", "+faststart", "-shortest", ROOT / "memory-what-if.mp4"], stdin=subprocess.PIPE)
        for i, d in enumerate(durs):
            for k in range(round(d * FPS)):
                ff.stdin.write(frame(i, k / FPS))
            print("scene", i + 1, flush=True)
        ff.stdin.close()
        assert ff.wait() == 0
        (ROOT / "thumbnail.jpg").write_bytes(base64.b64decode(page.evaluate("thumb()").split(",")[1]))
    assert not errors, errors
print("total seconds", round(total, 1))
