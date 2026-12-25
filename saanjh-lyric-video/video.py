import math, sys, inspect, os
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, "/root/.claude/plugins/synced/75102fea-180e-4944-9d07-00e64384bfd5_06bde752-c539-4242-b01b-06d218d2eeb0/clean-cartoon-lyric-video/skills/clean-cartoon-lyric-video/scripts")
import engine
from engine import Film, Frame, ease, out, lerp, since

# Gurmukhi needs taller line spacing than the engine's Latin default
src = inspect.getsource(Frame._text).replace("sz * .98", "sz * 1.2")
ns = dict(engine.__dict__); exec("class _P:\n" + src, ns); Frame._text = ns["_P"]._text
# cloth waves fade out past their tip as well
src = inspect.getsource(Frame.puppet)
assert "** 1.2 * np.sin" in src
ns = dict(engine.__dict__); exec("class _Q:\n" + src.replace("** 1.2 * np.sin", "** 1.2 * sm((1.34 - al) / .14) * np.sin"), ns); Frame.puppet = ns["_Q"].puppet
# every joint fades out just past its tip, so a moving part never leaves a hard seam
_puppet = Frame.puppet
def _soft(self, *a, **k):
    if "bends" in k: k["bends"] = [tuple(b) + (1.25,) if len(b) == 6 else b for b in k["bends"]]
    return _puppet(self, *a, **k)
Frame.puppet = _soft

film = Film(audio="song.mp3", timing="timing_sj.json", size=(1920, 1080), font=os.path.join(HERE, "font", "paaji.ttf"), tilt=-1.0,
            colors={"peach": (244, 208, 176), "plum": (96, 54, 98), "rose": (188, 94, 110), "night": (34, 40, 82), "cream": (243, 231, 205),
                    "dawn": (247, 188, 134), "sun": (245, 166, 70), "gold": (250, 196, 90), "moon": (244, 236, 204), "brick": (150, 76, 58),
                    "cope": (196, 138, 108), "rain": (150, 170, 220), "far": (68, 44, 72), "white": (250, 244, 230)},
            text={k: ((40, 22, 36), (250, 244, 230)) for k in ("peach", "cream", "dawn")})
for n in "sit man woman look wind face house laugh hands crowd cup shoulder morning umbrella call upset sorry lost".split():
    film.load(n, f"art/{n}.jpg")

S = lambda t, per=3.4, ph=0.: math.sin((t / per + ph) * 2 * math.pi)
W, H = 1920, 1080

def put(f, name, x, y, h, rot=0.0, flip=False, **kw):
    """Draw a cut-out `h` pixels tall with the middle of its bottom edge at x, y; extra args are moving parts."""
    s = h / film.box[name][3]
    if kw: f.puppet(name, x, y, s, rot, flip=flip, **kw)
    else: f.sprite(name, x, y, s, rot, flip=flip)

def rise(q, d=.7, by=90):
    return by * (1 - out(q / d))

def words(f, text, t0, x=960, y=165, size=88, mw=1720):
    f.words([(t0, text)], x, y, size, max_width=mw)

def sun(f, x, y, r, color="sun", glow=True):
    if glow: f.glow(x, y, r, color, .4)
    f.circle(x, y, r * (1 + .025 * film.hit(f.t)), color)

def ring(f, x, y, r, color="gold", w=46):
    f.circle(x, y, r * (1 + .025 * film.hit(f.t)), color, w)

def moon(f, x, y, r):
    sun(f, x, y, r, "moon")
    for a, b, c in ((-.35, -.2, .16), (.25, .3, .11), (.3, -.35, .08)): f.circle(x + a * r, y + b * r, c * r, (226, 214, 178))

def stars(f, n=34, seed=3):
    rs = np.random.RandomState(seed)
    for i in range(n):
        x, y = rs.uniform(0, W), rs.uniform(20, 640); f.circle(x, y, 2.4 + 1.6 * (S(f.t, 2.2, i * .17) > .4), "moon")

def rain(f, n=110, speed=900, seed=5):
    rs = np.random.RandomState(seed)
    for i in range(n):
        x, y = rs.uniform(-100, W + 200), (rs.uniform(0, H) + f.t * speed * rs.uniform(.8, 1.2)) % (H + 60) - 30
        x -= y * .18; f.line((x, y), (x - 6, y + 32), "rain", 3)

def roof(f, y):
    """The low brick wall of the rooftop."""
    f.poly([(-9, y), (W + 9, y), (W + 9, H + 9), (-9, H + 9)], "brick")
    f.poly([(-9, y - 14), (W + 9, y - 14), (W + 9, y + 16), (-9, y + 16)], "cope")
    for j, yy in enumerate(range(int(y) + 56, H, 46)):
        f.line((0, yy), (W, yy), "cope", 3)
        for x in range((j % 2) * 65, W, 130): f.line((x, yy - 44), (x, yy), "cope", 3)

def wind_lines(f, y0, n=5):
    for i in range(n):
        x = (f.t * 330 + i * 460) % (W + 500) - 300; y = y0 + i * 105 + 18 * S(f.t, 2.3, i * .2)
        f.line((x, y), (x + 150, y - 8), "white", 4); f.line((x + 60, y + 22), (x + 170, y + 18), "white", 3)

def petals(f, x, y, t0, colors=("gold", "white"), seed=2):
    for i, c in enumerate(colors): f.burst(x, y, since(f.t, t0), c, n=16, speed=640, floor=H, spread=1.6, seed=seed + i)

def drift(f, color="white", n=46, speed=70, size=11, seed=11):
    """Petals by day, fireflies by night: slow floating specks that keep a quiet scene alive."""
    rs = np.random.RandomState(seed)
    for i in range(n):
        v = speed * rs.uniform(.6, 1.4); r = size * rs.uniform(.55, 1.15)
        x = (rs.uniform(0, W) + f.t * v) % (W + 80) - 40
        y = (rs.uniform(0, H) + f.t * v * .35 + 28 * S(f.t, 3.1, i * .13)) % (H + 60) - 30
        a = f.t * 1.6 + i; c, s = math.cos(a) * r, math.sin(a) * r
        f.poly([(x + c, y + s), (x - s * .55, y + c * .55), (x - c, y - s), (x + s * .55, y - c * .55)], color)

def clouds(f, color, y=300, speed=34):
    for i in range(3):
        x = (i * 760 + 200 + f.t * speed * (1 + i * .2)) % (W + 600) - 300; yy = y + 90 * (i % 2)
        for dx, dy, r in ((-70, 10, 46), (0, -10, 70), (78, 8, 52)): f.circle(x + dx, yy + dy, r, color)
        f.poly([(x - 116, yy + 12), (x + 130, yy + 12), (x + 130, yy + 56), (x - 116, yy + 56)], color)

def shot(t0, bg):
    return film.shot(t0, bg)

# ---------- parts of the couple ----------
def pair(f, t, x, y, h, gap=None):
    gap = gap or h * .34
    put(f, "man", x - gap / 2, y, h, waves=[(512, 272, 512, 565, 42, 8, t * 2.1, .5)], bends=[(575, 205, 575, 80, 70, 3 * S(t, 3.8))])
    put(f, "woman", x + gap / 2, y, h * .97, waves=[(667, 314, 678, 659, 34, 9, t * 2.4, .6)], bends=[(567, 199, 572, 90, 68, -3 * S(t, 3.3, .2))])

def sitting(f, t, x, y, h):
    put(f, "sit", x, y, h, waves=[(757, 282, 772, 566, 75, 9, t * 2.0, .5), (795, 560, 795, 743, 80, 7, t * 2.6, .5)], bends=[(418, 355, 418, 235, 66, 2.5 * S(t, 4.2))])

def herface(f, t, x, y, h):
    put(f, "face", x, y, h, bends=[(469, 350, 469, 396, 30, 9 * S(t, 1.5)), (663, 347, 663, 396, 30, 9 * S(t, 1.5, .25))], waves=[(416, 477, 416, 750, 40, 7, t * 1.9, .5)])

def windy(f, t, x, y, h):
    put(f, "wind", x, y, h, waves=[(560, 170, 291, 393, 105, 15, t * 4.4, .8), (505, 360, 102, 581, 105, 22, t * 4.0, .9)])

# ---------- intro ----------
@shot(0, "peach")
def intro(f, t):
    clouds(f, (250, 228, 206), 300)
    sun(f, 960, lerp(330, 660, t / 11.4), 250)
    f.far(880, "far", -6 * t)
    put(f, "house", 960, 1010, 470); f.ground(1000)
    f.glow(1148, 800, 60, "gold", .3 + .15 * S(t, 2.4))
    f.flock(200 + 60 * t, 420 - 6 * t, n=11, color="far")
    f.push(0, .006, 960, 800)
    f.words([(.25, "ਸਾਂਝ ਤੇਰੀ ਮੇਰੀ", 130), (2.8, "(ਹੰਮ, ਊਹ)", 88), (7.0, "(ਹਾਂ, ਸੱਜਣਾ)", 88)], 960, 170)

# ---------- verse 1 ----------
@shot(11.4, "peach")
def v1a(f, t):
    q = t - 11.4
    sun(f, 960, 600 + 20 * q, 300)
    f.far(830, "far", -8 * q); roof(f, 905)
    sitting(f, t, 960, 975 + rise(q, .8, 200), 560)
    f.flock(1350 + 70 * q, 380 - 10 * q, n=8, size=.8, color="far")
    f.push(11.4, .012, 960, 700)
    words(f, "ਛੱਤ ’ਤੇ ਬਹਿ ਕੇ|ਢਲਦੀ ਸ਼ਾਮ ਵੇਖੀ ਆ", 11.5)

@shot(14.45, "plum")
def v1b(f, t):
    q = t - 14.45
    sun(f, 1240, 620, 270, "sun")
    wind_lines(f, 640)
    windy(f, t, 1150 - 18 * q, 1082, 800)
    words(f, "ਤੇਰੇ ਵਾਲਾਂ ਵਿੱਚ|ਉਲਝੀ ਹਵਾ ਵੇਖੀ ਆ", 14.52, 520, 420, 84, 900)

@shot(18.2, "rose")
def v1c(f, t):
    drift(f, "peach")
    ring(f, 1330, 510, 370)
    herface(f, t, 1330, 1085, 820)
    f.push(18.2, .012, 1330, 500)
    f.words([(18.28, "ਤੂੰ ਬੋਲੇ ਨਾ ਬੋਲੇ,"), (20.38, "ਸਭ ਸਮਝ ਆਉਂਦਾ ਏ")], 530, 470, 92, max_width=880)

@shot(22.9, "night")
def v1d(f, t):
    q = t - 22.9
    stars(f); moon(f, 1500, 390, 190)
    put(f, "look", 560 + 12 * q, 1085, 790, bends=[(628, 289, 596, 105, 95, 3 * S(t, 3.6)), (610, 520, 650, 430, 60, 4 * S(t, 1.7))])
    f.glint(1500, 390, since(t, 25.3), "white", 200, 120)
    words(f, "ਤੇਰੀ ਚੁੱਪ ਵਿੱਚ ਵੀ ਮੈਂ|ਆਪਣਾ ਨਾਮ ਵੇਖਿਆ ਆ", 22.96, 1310, 760, 84, 1000)

@shot(28.2, "peach")
def v1e(f, t):
    drift(f, "rose")
    # the setting sun is a clock whose hand stops
    cx, cy = 1300, 560
    sun(f, cx, cy, 340)
    a = min(t, 30.16) - 28.2
    for i in range(12):
        an = i * math.pi / 6; f.line((cx + 300 * math.sin(an), cy - 300 * math.cos(an)), (cx + 268 * math.sin(an), cy - 268 * math.cos(an)), "white", 9)
    f.line((cx, cy), (cx + 250 * math.sin(a * 3.2), cy - 250 * math.cos(a * 3.2)), "white", 12)
    put(f, "laugh", 1300, 1085 + (0 if t > 31.28 else 900), 800 , rot=.012 * S(t, 1.1))
    if t < 31.28: sitting(f, t, 1300, 1010, 430)
    petals(f, 1300, 420, 31.7)
    f.words([(28.26, "ਕਦੇ ਕਦੇ ਲੱਗਦਾ ਏ|ਵਕਤ ਰੁਕ ਜਾਵੇ"), (31.28, "ਜਿੱਥੇ ਤੂੰ ਹੱਸੇ,|ਓਥੇ ਸਾਹ ਰੁਕ ਜਾਵੇ")], 500, 470, 84, max_width=860)

# ---------- pre-chorus ----------
def thecrowd(f, t, q, y):
    for i, (dx, k, yy) in enumerate(((-40, -9, y - 80), (60, 12, y + 20))):
        put(f, "crowd", 960 + dx + k * q, yy, 340 + 40 * i, flip=i == 0)

@shot(33.85, "cream")
def p1(f, t):
    q = t - 33.85
    ring(f, 960, 610, 210)
    put(f, "man", 960, 900, 430, bends=[(575, 205, 575, 80, 70, 3 * S(t, 3))])
    thecrowd(f, t, q, 1095)
    words(f, "ਦੁਨੀਆ ਦੀ ਭੀੜ ਵਿੱਚ|ਸਭ ਕੱਲੇ ਨੇ", 33.9)

@shot(37.3, "plum")
def p2(f, t):
    drift(f, "gold")
    q = t - 37.3
    sun(f, 960, 640, 300)
    s = .9 + .02 * out(q / 4) 
    f.sprite("hands", 960, 1055 + 4 * S(t, 3), (1980 + 12 * min(q, 4)) / film.box["hands"][2])
    f.glint(960, 640, since(t, 39.26), "white", 300, 150)
    words(f, "ਬਸ ਇੱਕ ਤੇਰਾ ਹੱਥ|ਮੇਰੇ ਪੱਲੇ ਏ", 37.34)

@shot(41.7, "night")
def p3(f, t):
    drift(f, "gold", 40, 45, 8)
    q = t - 41.7
    stars(f); sun(f, 960, 660 + 70 * q, 240)
    f.far(880, "far", -10 * q); roof(f, 930)
    sitting(f, t, 960, 995, 430)
    f.push(41.7, .016, 960, 700)

# ---------- chorus 1 ----------
@shot(44.68, "rose")
def c1a(f, t):
    drift(f, "peach", 30)
    q = t - 44.68
    sun(f, 960, 640 - 30 * q, 340)
    pair(f, t, 960, 1040, 700); f.ground(1030)
    f.flock(300 + 90 * q, 430 - 20 * q, n=9, color="white")
    words(f, "ਤੂੰ ਕੋਲ ਹੋਵੇ ਤਾਂ|ਹੋਰ ਕੀ ਮੰਗਣਾ ਮੈਂ", 44.68)

@shot(47.86, "peach")
def c1b(f, t):
    for i, c in enumerate(("rose", "gold", "plum")): ring(f, 620, 560, 380 - 70 * i + 10 * S(t, 2, i / 3), c, 34)
    put(f, "look", 620, 1085, 800, bends=[(628, 289, 596, 105, 95, 3 * S(t, 3)), (610, 520, 650, 430, 60, 5 * S(t, 1.4))])
    petals(f, 640, 620, 49.1, ("rose", "plum"))
    words(f, "ਹਰ ਸਾਹ ਨਾਲ ਤੇਰਾ ਹੀ|ਨਾਮ ਰੰਗਣਾ ਮੈਂ", 47.86, 1390, 470, 84, 900)

@shot(50.5, "night")
def c1c(f, t):
    drift(f, "gold", 44, 55, 8)
    stars(f); moon(f, 640, 460, 330)
    herface(f, t, 640, 1085, 800)
    f.push(50.5, .014, 640, 480)
    words(f, "ਬਿਨਾਂ ਕਹੇ ਜੋ ਦਿਲ ਦੀ|ਗੱਲ ਬੁੱਝ ਲੈਂਦੇ ਨੇ", 50.5, 1390, 470, 84, 900)

@shot(53.7, "plum")
def c1d(f, t):
    q = t - 53.7
    ring(f, 960, 660, 420)
    herface(f, t, 960, 1090 + rise(q, .5, 60), 760)
    f.push(53.7, .02, 960, 600)
    words(f, "ਉਨ੍ਹਾਂ ਨੈਣਾਂ ਵਿੱਚ|ਸਾਰੀ ਉਮਰ ਲੰਘਾਉਣੀ ਮੈਂ", 53.72, 960, 150)

@shot(56.4, "rose")
def c1e(f, t):
    q = t - 56.4
    sun(f, 960, 700 - 25 * q, 300)
    f.far(850, "far", -10 * q); roof(f, 920)
    sitting(f, t, 960, 990, 500)
    f.flock(-50 + 190 * q, 520 - 25 * q, n=16, color="white")
    words(f, "(ਸੱਜਣਾ, ਵੇ ਸੱਜਣਾ)", 56.46)

@shot(62.1, "peach")
def c1f(f, t):
    q = t - 62.1
    ring(f, 960, 640, 400); ring(f, 960, 640, 320, "rose", 26)
    pair(f, t, 960, 1045, 690); f.ground(1035)
    petals(f, 960, 500, 64.98, ("rose", "gold"))
    f.push(62.1, .012, 960, 700)
    words(f, "ਉਨ੍ਹਾਂ ਨੈਣਾਂ ਵਿੱਚ|ਸਾਰੀ ਉਮਰ ਲੰਘਾਉਣੀ ਮੈਂ", 62.16)

# ---------- verse 2 ----------
@shot(67.2, "night")
def v2a(f, t):
    q = t - 67.2
    moon(f, 1500, 300, 140)
    put(f, "house", 800 - 10 * q, 1000, 520); f.ground(990)
    f.glow(1025, 770, 90, "gold", .35 + .1 * S(t, 1.9))
    rain(f)
    words(f, "ਅੱਧੀ ਰਾਤ ਨੂੰ ਜਦੋਂ|ਮੀਂਹ ਪੈਂਦਾ ਏ", 67.46, 640, 180)

@shot(70.85, "night")
def v2b(f, t):
    q = t - 70.85
    ring(f, 1330, 660, 340, "moon", 20); rain(f, 60)
    f.ground(940, "brick")
    put(f, "cup", 1330, 950, 420)
    fade = max(0, 1 - q / 2.4)
    if fade > 0:
        for dx in (-70, 10, 85): f.smoke(1310 + dx, 640, (235, 230, 225), 68.5 + dx / 200, size=.8, amount=.5 * fade)
    words(f, "ਚਾਹ ਦਾ ਕੱਪ|ਠੰਢਾ ਹੁੰਦਾ ਰਹਿੰਦਾ ਏ", 70.88, 520, 500, 86, 880)

@shot(73.7, "plum")
def v2c(f, t):
    q = t - 73.7
    moon(f, 1300, 520, 370)
    rain(f, 55, 700)
    f.ground(975)
    f.poly([(930, 800), (1670, 800), (1670, 835), (930, 835)], "brick")
    for x in (970, 1630): f.line((x, 830), (x, 985), "brick", 26)
    put(f, "shoulder", 1300, 1025, 760, waves=[(875, 402, 902, 573, 42, 7, t * 1.8, .5)], bends=[(590, 195, 585, 70, 85, 2 * S(t, 4.5))])
    f.push(73.7, .012, 1300, 500)
    f.words([(73.72, "ਤੂੰ ਸਿਰ ਰੱਖ ਕੇ|ਮੋਢੇ ’ਤੇ ਸੌਂ ਜਾਂਦੀ ਏਂ"), (76.6, "ਤੇ ਮੇਰਾ ਦਿਲ ਹੌਲੇ ਹੌਲੇ|ਕੁਝ ਕਹਿੰਦਾ ਏ")], 480, 470, 82, max_width=840)

@shot(79.45, "rose")
def v2d(f, t):
    q = t - 79.45
    ring(f, 560, 580, 330)
    put(f, "man", 560, 1050, 800, waves=[(512, 272, 512, 565, 42, 8, t * 2.1, .5)], bends=[(575, 205, 575, 80, 70, 5 * S(t, 1.8))])
    f.ground(1040)
    # empty promises drift away
    for i, x in enumerate((1100, 1420, 1700)):
        y = 1000 - 130 * q - i * 90 + 14 * S(t, 2, i / 3)
        f.line((x, y + 70), (x + 14 * S(t, 1.5, i / 3), y + 190), "white", 4); f.circle(x, y, 68, ("gold", "peach", "plum")[i])
    words(f, "ਝੂਠੀਆਂ ਕਸਮਾਂ ਤੇ ਵਾਅਦੇ|ਨਹੀਂ ਆਉਂਦੇ ਮੈਨੂੰ", 79.46, 1340, 210, 84, 1060)

@shot(85.25, "dawn")
def v2e(f, t):
    q = t - 85.25
    sun(f, 960, 900 - 420 * out(q / 4), 330, "gold")
    f.rays(960, 900 - 420 * out(q / 4), (249, 199, 150), n=14, turn=.06)
    sun(f, 960, 900 - 420 * out(q / 4), 330, "gold")
    put(f, "morning", 960, 1085 + rise(q, .9, 220), 720, waves=[(927, 227, 1049, 641, 40, 6, t * 1.8, .5)])
    words(f, "ਬਸ ਰੋਜ਼ ਸਵੇਰੇ ਤੇਰੇ ਨਾਲ|ਉੱਠਣਾ ਚਾਹੁੰਦਾ ਹਾਂ", 85.3)

# ---------- pre-chorus 2 ----------
@shot(89.95, "cream")
def p4(f, t):
    q = t - 89.95
    u = (q / 1.9) % 1                                   # days go by: the sun sets twice
    sun(f, 250 + 1420 * u, 800 - 470 * math.sin(u * math.pi), 130)
    thecrowd(f, t, q, 1095)
    words(f, "ਲੋਕਾਂ ਲਈ ਤਾਂ ਇਹ|ਬਸ ਦਿਨ ਢਲਦੇ ਨੇ", 90.02)

@shot(93.8, "plum")
def p5(f, t):
    q = t - 93.8
    sun(f, 960, 640, 290)
    for i in range(3):
        k = (q * .55 + i / 3) % 1; f.circle(960, 640, 300 + 420 * k, "rose", max(2, int(16 * (1 - k))))
    f.sprite("hands", 960, 1055 + 4 * S(t, 2.2), 1990 / film.box["hands"][2])
    words(f, "ਮੇਰੇ ਲਈ ਤੇਰੇ ਨਾਲ ਹੀ|ਸਾਹ ਚੱਲਦੇ ਨੇ", 93.82)

# ---------- chorus 2 ----------
@shot(98.3, "night")
def c2a(f, t):
    drift(f, "gold", 30, 45, 8)
    q = t - 98.3
    stars(f); moon(f, 960, 640 - 30 * q, 340)
    pair(f, t, 960, 1040, 700); f.ground(1030)
    words(f, "ਤੂੰ ਕੋਲ ਹੋਵੇ ਤਾਂ|ਹੋਰ ਕੀ ਮੰਗਣਾ ਮੈਂ", 98.34)

@shot(101.12, "night")
def c2b(f, t):
    q = t - 101.12
    ring(f, 620, 600, 390, "rose")
    put(f, "umbrella", 620, 1050, 800, rot=.012 * S(t, 2.6)); f.ground(1040)
    rain(f)
    words(f, "ਹਰ ਸਾਹ ਨਾਲ ਤੇਰਾ ਹੀ|ਨਾਮ ਰੰਗਣਾ ਮੈਂ", 101.14, 1390, 470, 84, 900)

@shot(104.1, "plum")
def c2c(f, t):
    q = t - 104.1
    moon(f, 720, 560, 280); stars(f, 20, 9)
    wind_lines(f, 430)
    windy(f, t, 700 + 16 * q, 1082, 790)
    words(f, "ਬਿਨਾਂ ਕਹੇ ਜੋ ਦਿਲ ਦੀ|ਗੱਲ ਬੁੱਝ ਲੈਂਦੇ ਨੇ", 104.14, 1390, 430, 84, 900)

@shot(106.95, "night")
def c2d(f, t):
    stars(f); ring(f, 960, 660, 420, "moon", 30)
    herface(f, t, 960, 1090, 760)
    f.push(106.95, .022, 960, 600)
    words(f, "ਉਨ੍ਹਾਂ ਨੈਣਾਂ ਵਿੱਚ|ਸਾਰੀ ਉਮਰ ਲੰਘਾਉਣੀ ਮੈਂ", 107.0, 960, 150)

@shot(110.15, "rose")
def c2e(f, t):
    q = t - 110.15
    sun(f, 960, 640, 360)
    put(f, "umbrella", 960, 1050, 730, rot=.015 * S(t, 2.2)); f.ground(1040)
    petals(f, 960, 420, 110.6, ("gold", "white"))
    words(f, "ਉਨ੍ਹਾਂ ਨੈਣਾਂ ਵਿੱਚ|ਸਾਰੀ ਉਮਰ ਲੰਘਾਉਣੀ ਮੈਂ", 110.18)

# ---------- bridge ----------
@shot(112.8, "cream")
def b1(f, t):
    q = t - 112.8
    ring(f, 620, 600, 340, "rose")
    put(f, "upset", 620 - 14 * q, 1050, 790, waves=[(732, 249, 761, 529, 40, 8, t * 2.3, .5)], bends=[(668, 205, 668, 80, 72, 3 * S(t, 1.9))])
    f.ground(1040)
    words(f, "ਜੇ ਕਦੇ ਲੜ ਪਈਏ,|ਤੂੰ ਰੁੱਸ ਕੇ ਨਾ ਜਾਵੀਂ", 112.82, 1350, 440, 86, 980)

@shot(115.42, "peach")
def b2(f, t):
    q = t - 115.42
    sun(f, 960, 660, 300, "gold")
    put(f, "upset", 560, 1050, 760, waves=[(732, 249, 761, 529, 40, 8, t * 2.3, .5)])
    put(f, "sorry", 1350, 1050 + rise(q, .45, 800), 780, waves=[(607, 200, 607, 456, 40, 7, t * 2.2, .5)], bends=[(668, 190, 668, 70, 105, 7 * S(t, 1.3))])
    f.ground(1040)
    words(f, "ਮੈਂ ਮਨਾਉਣ ਲਈ|ਆਪ ਹੀ ਤੁਰ ਆਵਾਂਗਾ", 115.48)

@shot(118.42, "night")
def b3(f, t):
    drift(f, "gold", 40, 90, 9)
    q = t - 118.42
    stars(f, 22); f.far(800, "far", -26 * q); f.ground(930)
    put(f, "lost", 1300, 1040, 700, waves=[(717, 200, 741, 456, 40, 9, t * 2.6, .5)], bends=[(668, 190, 668, 80, 75, 6 * S(t, 2.4))])
    f.push(118.42, .014, 1300, 700)
    words(f, "ਭੁੱਲ ਜਾਵਾਂ ਜੇ ਰਸਤਾ|ਕਦੇ ਘਰ ਦਾ ਮੈਂ", 118.46, 600, 400, 86, 960)

@shot(121.65, "plum")
def b4(f, t):
    q = t - 121.65
    put(f, "house", 330, 1000, 430); f.glow(468, 810, 80, "gold", .45); f.ground(990)
    for i in range(4):
        k = (q * .9 + i / 4) % 1; f.circle(1270, 500, 60 + 620 * k, "gold", max(2, int(20 * (1 - k))))
    put(f, "call", 1450, 1085, 800, waves=[(741, 178, 802, 495, 45, 8, t * 2.4, .5), (790, 398, 851, 739, 36, 7, t * 2.0, .5)])
    words(f, "ਤੇਰੀ ਆਵਾਜ਼ ਸੁਣ ਕੇ|ਮੁੜ ਆਵਾਂਗਾ", 121.68, 700, 250, 86, 960)

# ---------- chorus 3 ----------
@shot(123.72, "dawn")
def c3a(f, t):
    q = t - 123.72
    f.rays(960, 640, (249, 201, 152), n=16, turn=.07)
    sun(f, 960, 640 - 25 * q, 360, "gold")
    pair(f, t, 960, 1040, 720); f.ground(1030)
    petals(f, 960, 420, 125.1, ("rose", "white"))
    words(f, "ਤੂੰ ਕੋਲ ਹੋਵੇ ਤਾਂ|ਹੋਰ ਕੀ ਮੰਗਣਾ ਮੈਂ", 123.74)

@shot(126.9, "peach")
def c3b(f, t):
    for i, c in enumerate(("rose", "sun", "plum")): ring(f, 640, 540, 390 - 72 * i + 10 * S(t, 2, i / 3), c, 36)
    put(f, "laugh", 640, 1085, 810, rot=.012 * S(t, 1.2))
    petals(f, 640, 330, 128.2)
    words(f, "ਹਰ ਸਾਹ ਨਾਲ ਤੇਰਾ ਹੀ|ਨਾਮ ਰੰਗਣਾ ਮੈਂ", 126.94, 1390, 470, 84, 900)

@shot(129.53, "plum")
def c3c(f, t):
    q = t - 129.53
    sun(f, 1220, 580, 300)
    wind_lines(f, 430)
    windy(f, t, 1150 - 20 * q, 1082, 800)
    words(f, "ਬਿਨਾਂ ਕਹੇ ਜੋ ਦਿਲ ਦੀ|ਗੱਲ ਬੁੱਝ ਲੈਂਦੇ ਨੇ", 129.56, 520, 430, 84, 900)

@shot(132.75, "rose")
def c3d(f, t):
    ring(f, 960, 660, 420)
    herface(f, t, 960, 1090, 760)
    f.push(132.75, .022, 960, 600)
    words(f, "ਉਨ੍ਹਾਂ ਨੈਣਾਂ ਵਿੱਚ|ਸਾਰੀ ਉਮਰ ਲੰਘਾਉਣੀ ਮੈਂ", 132.8, 960, 150)

@shot(135.52, "night")
def c3e(f, t):
    q = t - 135.52
    stars(f, 46); moon(f, 1350, 640 - 40 * q, 250)
    f.far(880, "far", -9 * q); roof(f, 930)
    sitting(f, t, 960, 1000, 500)
    f.push(135.52, .012, 960, 700)
    words(f, "(ਸੱਜਣਾ, ਵੇ ਸੱਜਣਾ)", 135.56, 700, 200)

@shot(141.2, "dawn")
def c3f(f, t):
    q = t - 141.2
    f.rays(960, 560, (249, 201, 152), n=16, turn=.07)
    sun(f, 960, 560, 340, "gold")
    put(f, "morning", 960, 1085, 720, waves=[(927, 227, 1049, 641, 40, 6, t * 1.8, .5)])
    f.push(141.2, .012, 960, 600)
    f.words([(141.28, "ਉਨ੍ਹਾਂ ਨੈਣਾਂ ਵਿੱਚ|ਸਾਰੀ ਉਮਰ ਲੰਘਾਉਣੀ ਮੈਂ"), (145.6, "(ਹੰਮ, ਸੱਜਣਾ)")], 960, 165, 88)

# ---------- outro ----------
@shot(146.98, "peach")
def o1(f, t):
    drift(f, "rose")
    q = t - 146.98
    sun(f, 960, 720 - 60 * q, 300, "gold")
    f.far(830, "far", -8 * q); roof(f, 905)
    sitting(f, t, 960, 975, 560)
    words(f, "ਛੱਤ ’ਤੇ ਬਹਿ ਕੇ|ਢਲਦੀ ਸ਼ਾਮ ਵੇਖੀ ਆ", 147.02)

@shot(149.85, "cream")
def o2(f, t):
    drift(f, "rose")
    q = t - 149.85
    sun(f, 960, 660 - 90 * out(q / 6), 330, "gold")
    put(f, "morning", 960, 1085, 720, waves=[(927, 227, 1049, 641, 40, 6, t * 1.8, .5)])
    words(f, "ਤੇਰੇ ਨਾਲ ਹੀ ਆਪਣੀ|ਹਰ ਸਵੇਰ ਵੇਖੀ ਆ", 149.88)

@shot(154.4, "dawn")
def end(f, t):
    q = t - 154.4
    f.rays(960, 700 - 40 * q, (249, 201, 152), n=16, turn=.05)
    sun(f, 960, 700 - 40 * q, 280, "gold")
    f.far(880, "far", -6 * q)
    put(f, "house", 960, 1010, 470); f.ground(1000)
    f.flock(300 + 80 * q, 450 - 12 * q, n=11, color="far")
    f.words([(154.8, "ਸਾਂਝ ਤੇਰੀ ਮੇਰੀ")], 960, 190, 130)

if __name__ == "__main__":
    film.main()
