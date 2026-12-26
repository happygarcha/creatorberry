"""9:16 Short of the first chorus (song 0:44.7-1:07.2)."""
import importlib.util, json, os, subprocess
HERE = os.path.dirname(os.path.abspath(__file__))
s = importlib.util.spec_from_file_location("v", os.path.join(HERE, "video.py")); v = importlib.util.module_from_spec(s); s.loader.exec_module(v)
T0, DUR = 44.68, 22.5
T = json.load(open("timing_sj.json"))
for k in ("kicks", "bass"): T[k] = [round(x - T0, 2) for x in T[k] if T0 <= x < T0 + DUR]
T.update(flashes=[], duration=DUR, beat0=0.0, quiet=[])
json.dump(T, open("timing_short.json", "w"))
subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", str(T0), "-t", str(DUR), "-i", "song.mp3", "-vn", "-af", f"afade=in:d=0.1,afade=out:st={DUR-.6}:d=0.6", "clip.wav"], check=True)
old = v.film
film = v.Film(audio="clip.wav", timing="timing_short.json", size=(1080, 1920), font=old.font, tilt=-1.0, colors=old.colors, text=old.text_style)
film.S, film.box = old.S, old.box
v.film, v.W, v.H = film, 1080, 1920
S, put, sun, moon, ring, drift, stars = v.S, v.put, v.sun, v.moon, v.ring, v.drift, v.stars
def words(f, text): f.words([(0, text)], 520, 430, 92, max_width=900)

@film.shot(0, "rose")
def a(f, t):
    drift(f, "peach", 30)
    sun(f, 540, 1100 - 25 * t, 430)
    put(f, "man", 390, 1520, 930, waves=[(512, 272, 512, 565, 42, 8, t * 2.1, .5)], bends=[(575, 205, 575, 80, 70, 3 * S(t, 3.8))])
    put(f, "woman", 700, 1520, 900, waves=[(667, 314, 678, 659, 34, 9, t * 2.4, .6)], bends=[(567, 199, 572, 90, 68, -3 * S(t, 3.3, .2))])
    f.ground(1505)
    words(f, "ਤੂੰ ਕੋਲ ਹੋਵੇ ਤਾਂ|ਹੋਰ ਕੀ ਮੰਗਣਾ ਮੈਂ")

@film.shot(3.18, "peach")
def b(f, t):
    for i, c in enumerate(("rose", "gold", "plum")): ring(f, 540, 1150, 520 - 90 * i + 10 * S(t, 2, i / 3), c, 44)
    put(f, "look", 540, 1925, 1250, bends=[(628, 289, 596, 105, 95, 3 * S(t, 3)), (610, 520, 650, 430, 60, 5 * S(t, 1.4))])
    v.petals(f, 560, 1100, 4.4, ("rose", "plum"))
    words(f, "ਹਰ ਸਾਹ ਨਾਲ ਤੇਰਾ ਹੀ|ਨਾਮ ਰੰਗਣਾ ਮੈਂ")

@film.shot(5.82, "night")
def c(f, t):
    stars(f); drift(f, "gold", 36, 55, 9); moon(f, 540, 1050, 440)
    v.herface(f, t, 540, 1925, 1200)
    f.push(5.82, .014, 540, 1100)
    words(f, "ਬਿਨਾਂ ਕਹੇ ਜੋ ਦਿਲ ਦੀ|ਗੱਲ ਬੁੱਝ ਲੈਂਦੇ ਨੇ")

@film.shot(9.02, "plum")
def d(f, t):
    ring(f, 540, 1200, 510, "gold", 60)
    v.herface(f, t, 540, 1925 + v.rise(t - 9.02, .5, 70), 1220)
    f.push(9.02, .022, 540, 1150)
    words(f, "ਉਨ੍ਹਾਂ ਨੈਣਾਂ ਵਿੱਚ|ਸਾਰੀ ਉਮਰ ਲੰਘਾਉਣੀ ਮੈਂ")

@film.shot(11.72, "rose")
def e(f, t):
    q = t - 11.72
    sun(f, 540, 1150 - 30 * q, 390)
    f.far(1400, "far", -10 * q); v.roof(f, 1490)
    v.sitting(f, t, 540, 1565, 660)
    f.flock(-50 + 130 * q, 850 - 30 * q, n=16, color="white")
    words(f, "(ਸੱਜਣਾ, ਵੇ ਸੱਜਣਾ)")

@film.shot(17.42, "peach")
def g(f, t):
    q = t - 17.42
    ring(f, 540, 1100, 500, "gold", 60); ring(f, 540, 1100, 400, "rose", 32)
    put(f, "morning", 540, 1925, 1000, waves=[(927, 227, 1049, 641, 40, 6, t * 1.8, .5)])
    v.petals(f, 540, 760, 20.3, ("rose", "gold"))
    f.push(17.42, .012, 540, 1200)
    words(f, "ਉਨ੍ਹਾਂ ਨੈਣਾਂ ਵਿੱਚ|ਸਾਰੀ ਉਮਰ ਲੰਘਾਉਣੀ ਮੈਂ")

if __name__ == "__main__":
    film.main()
