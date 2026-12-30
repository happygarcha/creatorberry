"""Build the video. python3 render.py stills | video
Needs: work/vo/*.wav from voice.py, `npm install three@0.170.0` inside work/, ffmpeg, Playwright + Chromium."""
import sys, json, hashlib, base64, pathlib, subprocess, threading, functools, http.server, multiprocessing as mp
import numpy as np, soundfile as sf
from playwright.sync_api import sync_playwright

R = pathlib.Path(__file__).parent.resolve()
FPS, SR, WORKERS = 24, 24000, 4

def parse():
    shots, chapter = [], None
    for line in (R / "story.txt").read_text().splitlines():
        if line.startswith("=="):
            chapter = line[2:].strip()
        elif "||" in line and not line.startswith("#"):
            text, shot = [x.strip() for x in line.split("||")]
            shots.append({"text": text, "shot": shot, "chapter": chapter})
    t = 0.0
    for i, s in enumerate(shots):
        wav = R / "work/vo" / (hashlib.md5(s["text"].encode()).hexdigest() + ".wav")
        s["wav"] = str(wav)
        new_chapter = i + 1 < len(shots) and shots[i + 1]["chapter"] != s["chapter"]
        frames = round((sf.info(str(wav)).duration + (0.75 if new_chapter else 0.28)) * FPS)
        if i == len(shots) - 1:
            frames += 3 * FPS
            if s["shot"].startswith("endcard"):
                frames = max(frames, 8 * FPS)  # hold long enough for a YouTube end screen (5 s minimum)
        s["start"], s["frames"], s["dur"] = t, frames, frames / FPS
        t += s["dur"]
    return shots, t

# ---------- browser ----------
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass

def serve(port_holder):
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=str(R)))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv.server_address[1]

PAGE = """<!doctype html><meta charset=utf-8><body style="margin:0"><canvas id=c width=1920 height=1080></canvas>
<script type="importmap">{"imports":{"three":"/work/node_modules/three/build/three.module.js"}}</script>
<script type="module" src="/main.js"></script>"""

def open_page(p, port):
    b = p.chromium.launch(executable_path="/opt/pw-browsers/chromium", args=["--no-proxy-server", "--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"])
    page = b.new_page()
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    (R / "work/page.html").write_text(PAGE)
    page.goto(f"http://127.0.0.1:{port}/work/page.html")
    try:
        page.wait_for_function("!!window.renderShot", timeout=30000)
    except Exception:
        raise SystemExit(f"page failed: {errors}")
    page.evaluate("window.ready")
    return b, page, errors

def frame(page, s, t, n):
    return base64.b64decode(page.evaluate("a => renderShot(...a)", [s["shot"], t, s["dur"], n]).split(",")[1])

def part(args):
    k, lo, hi, shots = args
    port = serve(None)
    with sync_playwright() as p:
        b, page, errors = open_page(p, port)
        ff = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "image2pipe", "-framerate", str(FPS), "-i", "-", "-c:v", "libx264", "-preset", "medium", "-crf", "31", "-tune", "animation",
                               "-threads", "1", "-pix_fmt", "yuv420p", str(R / f"work/part{k}.mp4")], stdin=subprocess.PIPE)
        for n in range(lo, hi):
            for f in range(shots[n]["frames"]):
                ff.stdin.write(frame(page, shots[n], f / FPS, n))
            assert not errors, (n, errors)
            print(f"part {k}: shot {n + 1}/{hi}", flush=True)
        ff.stdin.close()
        assert ff.wait() == 0

# ---------- audio ----------
def audio(shots, total, path=None):
    N = int(total * SR)
    voice, music, fx = np.zeros(N, np.float32), np.zeros(N, np.float32), np.zeros(N, np.float32)
    rng = np.random.default_rng(3)
    def add(buf, at, x):
        i = max(0, int(at * SR))
        if i < N:
            buf[i:i + len(x)] += x[:N - i].astype(np.float32)
    def env_t(d): return np.arange(int(d * SR)) / SR
    def tone(f, d, decay, harm=(1, .3, .1)):
        t = env_t(d)
        return sum(h * np.sin(2 * np.pi * f * (k + 1) * t) for k, h in enumerate(harm)) * np.exp(-t * decay) * np.minimum(1, t / .006)
    def sweep(f0, f1, d, decay=4):
        t = env_t(d)
        return np.sin(2 * np.pi * np.cumsum(np.linspace(f0, f1, len(t))) / SR) * np.exp(-t * decay) * np.minimum(1, t / .01)
    def noise(d, decay, smooth=1, attack=.005):
        t = env_t(d)
        n = rng.standard_normal(len(t) + smooth - 1)
        return np.convolve(n, np.ones(smooth) / smooth, "valid") * np.exp(-t * decay) * np.minimum(1, t / attack)
    cat = np.concatenate
    SFX = {
        "whoosh": lambda: noise(.5, 5, 24, .2) * 1.6, "pop": lambda: sweep(300, 900, .12, 18),
        "ding": lambda: tone(1568, 1.2, 4, (1, .5, .2)) * .6, "sting": lambda: cat([tone(311, .16, 9), tone(277, .16, 9), tone(233, .7, 4)]),
        "boing": lambda: sweep(180, 520, .18, 3) + 0, "boom": lambda: sweep(130, 35, .9, 4) * 1.4 + noise(.9, 8, 40),
        "slide": lambda: sweep(500, 800, .35, 5) * .6, "snore": lambda: noise(1.1, 1.5, 90, .5) * 4,
        "tada": lambda: cat([tone(523, .12, 6), tone(659, .12, 6), tone(784, .12, 6), tone(1046, .8, 3)]),
        "trombone": lambda: cat([tone(f, d, 2.5, (1, .6, .4, .25)) for f, d in ((233, .28), (220, .28), (208, .28), (196, .8))]) * .6,
        "write": lambda: noise(1.2, .5, 3) * (np.sin(2 * np.pi * 9 * env_t(1.2)) > 0) * .25,
        "slam": lambda: noise(.25, 25, 8) * 2 + sweep(150, 60, .25, 12),
        "cash": lambda: cat([tone(1976, .08, 20), tone(2637, .5, 7)]) * .6, "shimmer": lambda: sum(np.pad(tone(f, .8, 5, (1,)), (int(i * .06 * SR), int((.4 - i * .06) * SR))) for i, f in enumerate((1046, 1318, 1568, 2093, 2637))) * .25,
        "applause": lambda: noise(2.2, 1.1, 2, .25) * (rng.random(int(2.2 * SR)) > .6) * .8,
        "click": lambda: noise(.04, 90, 2) * 1.5, "soft": lambda: sum(tone(f, 2.2, 1.6, (1,)) for f in (392, 494, 587)) * .2,
        "alarm": lambda: np.concatenate([tone(f, .22, 1) for f in (880, 660, 880, 660, 880, 660)]) * .35,
        "rewind": lambda: sweep(1400, 200, .7, 1.5) * (np.sin(2 * np.pi * 18 * env_t(.7)) > -.3) * .5,
    }
    for s in shots:
        a, sr = sf.read(s["wav"], dtype="float32")
        assert sr == SR
        add(voice, s.get("vstart", s["start"]) + .08, a)
        for part_ in s["shot"].split(";"):
            part_ = part_.strip()
            if part_.startswith("~"):
                add(fx, s["start"] + .05, SFX[part_[1:]]() * .22)
    hz = lambda m: 440 * 2 ** ((m - 69) / 12)
    moods = {  # chord roots and triads, beat length
        "fun": ([[48, 64, 67, 72], [55, 62, 67, 71], [57, 64, 69, 72], [53, 65, 69, 72]], .25),
        "sly": ([[45, 60, 64, 69], [45, 60, 65, 69], [43, 58, 62, 67], [44, 59, 64, 68]], .3),
        "tense": ([[40, 64, 67, 71], [41, 65, 68, 72], [40, 64, 67, 71], [39, 63, 66, 71]], .19),
        "warm": ([[48, 64, 67, 71], [45, 60, 64, 67], [41, 60, 64, 69], [43, 62, 67, 71]], .42),
    }
    by_chapter = {"The binder": "sly", "Victor": "sly", "Why": "warm", "Blackout": "tense", "Aftermath": "warm", "Next morning": "sly"}
    t, i = 0.0, 0
    while t < total:
        s = next(x for x in reversed(shots) if x["start"] <= t)
        chords, beat = moods[by_chapter.get(s["chapter"], "fun")]
        ch = chords[(i // 16) % 4]
        if i % 4 == 0:
            add(music, t, tone(hz(ch[0] - (0 if i % 8 else 12) + 12), .45, 7) * .55)
        if i % 4 == 2:
            add(music, t, sum(tone(hz(m), .22, 16) for m in ch[1:]) * .22)
        note = ch[[1, 2, 3, 2, 1, 3, 2, 1][i % 8]] + 12
        if i % 16 not in (7, 14, 15):
            add(music, t, tone(hz(note), .4, 11, (1, .4, .15)) * .2)
        if beat < .4 and i % 2:
            add(music, t, noise(.05, 70) * .05)
        t += beat
        i += 1
    duck = np.convolve((np.abs(voice) > .02).astype(np.float32), np.ones(2400, np.float32) / 2400, "same")
    music *= .18 - .11 * np.clip(duck * 3, 0, 1)
    music[-SR * 4:] *= np.linspace(1, 0, SR * 4)
    sf.write(path or R / "work/mix.wav", np.clip(voice + music + fx, -1, 1), SR)

def stamp(t, sep=","):
    return f"{int(t // 3600):02d}:{int(t // 60 % 60):02d}:{int(t % 60):02d}{sep}{int(t * 1000 % 1000):03d}"

if __name__ == "__main__":
    shots, total = parse()
    print(len(shots), "shots,", round(total / 60, 1), "minutes")
    if sys.argv[1] == "stills":
        from PIL import Image, ImageDraw
        port = serve(None)
        with sync_playwright() as p:
            b, page, errors = open_page(p, port)
            sheets = [Image.new("RGB", (1920, 1620), "white") for _ in range((len(shots) + 23) // 24)]
            for n, s in enumerate(shots):
                (R / "work/still.jpg").write_bytes(frame(page, s, s["dur"] * .8, n))
                im = Image.open(R / "work/still.jpg").resize((480, 270))
                ImageDraw.Draw(im).text((6, 254), str(n + 1), fill="white")
                sheets[n // 24].paste(im, ((n % 4) * 480, (n % 24 // 4) * 270))
                assert not errors, (n, errors)
            (R / "thumbnail.jpg").write_bytes(base64.b64decode(page.evaluate("thumb2()").split(",")[1]))
            for i, sh in enumerate(sheets):
                sh.save(R / f"work/sheet{i}.jpg", quality=85)
    else:
        audio(shots, total)
        frames = np.cumsum([s["frames"] for s in shots])
        cuts = [0] + [int(np.searchsorted(frames, frames[-1] * k / WORKERS)) + 1 for k in range(1, WORKERS)] + [len(shots)]
        with mp.get_context("spawn").Pool(WORKERS) as pool:
            pool.map(part, [(k, cuts[k], cuts[k + 1], shots) for k in range(WORKERS)])
        (R / "work/parts.txt").write_text("".join(f"file 'part{k}.mp4'\n" for k in range(WORKERS)))
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", R / "work/parts.txt", "-i", R / "work/mix.wav", "-c:v", "copy",
                        "-af", "loudnorm=I=-15:TP=-1.5", "-ar", "48000", "-c:a", "aac", "-b:a", "96k", "-movflags", "+faststart", "-shortest", R / "memory-long.mp4"], check=True)
        (R / "memory-long.srt").write_text("".join(f"{i + 1}\n{stamp(s['start'] + .08)} --> {stamp(s['start'] + s['dur'])}\n{s['text']}\n\n" for i, s in enumerate(shots)))
        chapters = {}
        for s in shots:
            chapters.setdefault(s["chapter"], s["start"])
        (R / "work/chapters.txt").write_text("".join(f"{int(v // 60)}:{int(v % 60):02d} {k}\n" for k, v in chapters.items()))
