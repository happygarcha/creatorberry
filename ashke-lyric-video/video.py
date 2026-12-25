import math, sys
sys.path.insert(0, "/root/.claude/plugins/synced/75102fea-180e-4944-9d07-00e64384bfd5_06bde752-c539-4242-b01b-06d218d2eeb0/clean-cartoon-lyric-video/skills/clean-cartoon-lyric-video/scripts")
from engine import Film, Frame, ease, out, lerp, since

# every joint fades out just past its tip, so a moving part never leaves a hard seam
_puppet = Frame.puppet
def _soft(self, *a, **k):
    if "bends" in k: k["bends"] = [tuple(b) + (1.25,) if len(b) == 6 else b for b in k["bends"]]
    return _puppet(self, *a, **k)
Frame.puppet = _soft

film = Film(audio="clip.wav", timing="timing_clip.json",
            colors={"indigo": (42, 45, 92), "cream": (240, 227, 198), "brick": (174, 72, 52), "sky": (74, 134, 190),
                    "gold": (240, 176, 48), "earth": (112, 70, 52), "road": (62, 56, 66)},
            text={"cream": ((24, 20, 24), (240, 176, 48))})
for n, p in [("hero", "hero.jpg"), ("back", "hero_back.jpg"), ("tip", "hero_tip.jpg"), ("knife", "knife.jpg"), ("face", "face.jpg"),
             ("crowd", "crowd.jpg"), ("sky", "sky.jpg"), ("car", "car_fixed.png"), ("dhol", "dhol.jpg"), ("woman", "woman.jpg"), ("rcar", "rcar.jpg")]:
    film.load(n, "art/" + p)
film.sheet(["r1", "r2", "r3"], "art/rivals.jpg")
film.sheet(["pink", "orange", "blue"], "art/friends.jpg")

S = lambda t, per=3.4, ph=0.: math.sin((t / per + ph) * 2 * math.pi)

def screen(name, px, py, x, y, s):
    bx, by, w, h = film.box[name]
    return x + (px - bx - w / 2) * s, y + (py - by - h) * s

def ring(f, x, y, r, w=58):
    f.circle(x, y, r * (1 + .035 * film.hit(f.t)), "gold", int(w))

def shake(e):
    return 0 if e is None else 14 * math.sin(e * 38) * math.exp(-e * 6)

# A: the ring is a winner's medal; rivals pop up, then drop on "hass ke"
@film.shot(0, "cream")
def a(f, t):
    ring(f, 470, 600, 320)
    hy = 1000 + (1 - out(t / .5)) * 500
    f.puppet("hero", 460, hy, .9, bends=[(580, 200, 574, 66, 80, 2.5 * S(t, 3.2)), (712, 440, 770, 492, 55, 7 * S(t, 1.8))])
    for i, (n, X) in enumerate((("r1", 870), ("r2", 1085), ("r3", 1290))):
        if t < 1.47: continue
        e = t - 1.47; fall = max(0, t - 3.16 - i * .1)
        y = 995 + (1 - out(e / .18)) * 420 + 2600 * fall * fall
        f.sprite(n, X, y, 1.05, .02 * S(t, 2.4, i / 3) + .5 * fall * (1 if i else -1))
    f.ground(990)
    f.burst(1085, 985, since(t, 1.47), "ink", floor=995); f.burst(1085, 985, since(t, 3.16), "gold", floor=995, seed=4)
    f.words([(.28, "Jitt'aa de shaunki"), (1.62, "Sohniye hara'va|vairi hass ke")], 720, 170, 104)

# B: gidda, the ring is the dhol's halo
@film.shot(3.78, "indigo")
def b(f, t):
    q = t - 3.78
    f.glow(720, 660, 250, "gold", .25); ring(f, 720, 660, 300)
    for i, (n, X) in enumerate((("pink", 215), ("orange", 1110), ("blue", 1320))):
        y = 1000 + (1 - out((q - i * .12) / .45)) * 640
        w = S(t, film.beat * 2, i * .23)
        bends = {"pink": [(316, 340, 392, 272, 60, 9 * w)], "orange": [(449, 229, 440, 112, 55, 8 * w), (728, 207, 736, 122, 55, -8 * w)],
                 "blue": [(1015, 218, 988, 122, 55, 9 * w)]}[n]
        f.puppet(n, X, y, .76, bends=bends)
    e = film.hit(t, 6)
    f.puppet("dhol", 700, 1000, .85, bends=[(702, 232, 628, 82, 100, -20 * e + 4 * S(t, .9))])
    f.ground(990)
    f.burst(690, 760, since(t, 4.78), "gold", n=16, floor=985)
    f.push(3.78, .013, 720, 700)
    f.words([(3.84, "Gidda landua da"), (5.24, "Yaar'aeya pavaunda|main keha das ke")], 720, 170, 104)

# C: close up; the ring flies down to become her nose ring
@film.shot(7.40, "indigo")
def c(f, t):
    X, Y, s = 1000, 1085, 1.05
    nx, ny = screen("face", 509, 383, X, Y, s)
    hx, hy = screen("face", 500, 330, X, Y, s)
    u = ease((t - 8.95) / .32)
    if u <= 0: f.glow(hx, hy, 300, "gold", .22); ring(f, hx, hy, 340)
    f.puppet("face", X, Y, s, bends=[(655, 385, 657, 455, 40, 11 * S(t, 1.4)), (455, 420, 450, 460, 34, 11 * S(t, 1.4, .3)),
                                     (628, 135, 652, 292, 55, 5 * S(t, 1.9))],
             waves=[(665, 470, 590, 862, 60, 7, t * 2.4, .4)])
    if u > 0:
        cx, cy, r = lerp(hx, nx, u), lerp(hy, ny + 7, u), lerp(340, 15, u)
        f.circle(cx, cy, r, "gold", int(lerp(58, 6, u)))
    f.glint(nx, ny + 7, since(t, 9.27), "cream", 30)
    f.glint(*screen("face", 640, 180, X, Y, s), since(t, 10.1), "cream", 24)
    f.words([(7.42, "Baabe ji|saanu bakshe"), (9.26, "Kann nathiya|gaani lashke")], 300, 440, 100, max_width=520)

# D: her jhumar, his salute on "ashke"
@film.shot(11.0, "cream")
def d(f, t):
    ring(f, 390, 560, 285)
    f.puppet("woman", 390, 1000, .92, waves=[(610, 190, 607, 395, 30, 9, t * 2.6, .5), (685, 420, 700, 560, 24, 5, t * 2.2, .5)],
             bends=[(575, 195, 572, 75, 62, 3 * S(t, 2.8))])
    y = 1030 + (1 - out((t - 11.95) / .3)) * 800
    k = math.sin(min(1, max(0, (t - 13.9) / .6)) * math.pi)
    if t >= 11.95:
        f.sprite("tip", 1050, y, .86, .045 * k + .008 * S(t, 2.4))
    f.ground(985)
    f.burst(1050, 420, since(t, 14.0), "gold", n=22, speed=720, floor=975, spread=1.6)
    f.burst(1050, 420, since(t, 14.0), "brick", n=14, speed=560, floor=975, spread=1.6, seed=7)
    f.words([(11.06, "Ni modde paundi"), (12.36, "Jhummar dunali|keh ke ashke")], 720, 170, 104)

# E: the knife, the ring is a spotlight
@film.shot(14.55, "brick")
def e_(f, t):
    q = t - 14.55
    f.glow(720, 640, 300, "gold", .35); ring(f, 720, 640, 345)
    y = 1005 + (1 - out(q / 1.1)) * 620
    snap = since(t, 17.34)
    deg = 6 * S(t, 2.2) + (0 if snap is None else 22 * math.exp(-snap * 5) * math.cos(snap * 14))
    f.puppet("knife", 760, y, .9, bends=[(759, 390, 875, 328, 62, deg), (580, 200, 574, 66, 80, 2 * S(t, 4))])
    f.ground(995)
    bx, by = screen("knife", 850, 345, 760, y, .9)
    f.glint(bx, by, since(t, 17.34), "cream", 22)
    f.push(14.55, .013, 720, 650)
    f.words([(14.60, "Mere jor badha ae|phatt 'che"), (16.60, "Eh chaaku saala|hath 'che")], 720, 170, 104)

# F: one against the crowd
@film.shot(18.15, "cream")
def f_(f, t):
    q = t - 18.15
    ring(f, 720, 560, 330 + 14 * q)
    drop = 0 if t < 20.07 else 150 * out((t - 20.07) / .16)
    for i in (0, 1):
        f.sprite("crowd", 720 + (30 if i else -20) + (8 if i else -7) * q, 800 + i * 75 + drop * (1.2 if i else .8), 1.7 + i * .1, 0, (.5, 1), i == 0)
    f.ground(855 + shake(since(t, 19.34)), "earth")
    y = 1062 + (1 - out(q / .35)) * 300
    f.puppet("back", 720, y, .93, waves=[(515, 320, 495, 600, 50, 9, t * 2.3, .5), (625, 320, 648, 600, 50, -9, t * 2.3 + 1, .5)],
             bends=[(568, 190, 568, 68, 75, 3 * S(t, 3.6))])
    f.burst(720, 1030, since(t, 19.34), "ink", n=20, speed=800, floor=1060, spread=1.4)
    f.words([(18.20, "Tu jigra dekhi|jatt 'che"), (19.98, "Khadh jaanda kalla|kath 'che")], 720, 170, 104)

# G: he drives straight; the rival wobbles and spins away
@film.shot(22.2, "cream")
def g(f, t):
    q = t - 22.2
    ring(f, 900, 620, 285)
    f.far(815, "earth", -60 * q)
    f.ground(850, "road"); f.road(1010, "cream", 900)
    lose = max(0, t - 24.92)
    if t >= 23.19:
        rx = 290 - (1 - out((t - 23.19) / .5)) * 600 - 260 * lose - 420 * lose * lose
        hop = 46 * abs(math.sin((t - 23.19) * 9)) * math.exp(-lose) if t > 23.6 else 0
        f.puppet("rcar", rx, 945 - hop, .55, .05 * math.sin((t - 23.19) * 8) - .35 * out(lose / .5),
                 spins=[(316, 535, 50, t * 620), (872, 535, 50, t * 620)])
        f.burst(rx + 150, 940, since(t, 24.92), "ink", floor=950, seed=5)
    x = lerp(-450, 920, out(q / .6)) + 26 * q
    f.puppet("car", x, 1000 + 3 * S(t, .45), .68, spins=[(285, 581, 62, t * 540), (912, 581, 62, t * 540)])
    f.smoke(x - 370, 930, (150, 140, 140), 22.6, amount=.25)
    f.words([(22.25, "Main sidda chalda|puthi'aa na"), (23.56, "Bing bal ni saala|matt 'che"), (24.90, "Latt'aa koi kichh|da kichh le")], 720, 200, 104)

# H: trust in the blue sky; the ring is the sun
@film.shot(26.6, "sky")
def h(f, t):
    q = t - 26.6
    sy = lerp(780, 400, out(q / 1.8)); 
    f.rays(1000, sy, (104, 162, 212), n=14, turn=.08)
    f.glow(1000, sy, 230, "gold", .5); f.circle(1000, sy, 215 * (1 + .03 * film.hit(t)), "gold")
    f.flock(260 + 70 * q, 640 - 40 * q, n=9, size=.8, color="cream")
    f.puppet("sky", 1010, 1100, 1.05, bends=[(575, 345, 600, 170, 115, 3 * S(t, 3.4)), (680, 545, 590, 480, 55, 4 * S(t, 1.6))])
    f.push(26.6, .014, 1000, 600)
    f.words([(26.72, "Mainu trust aa|neeli chhat 'ch")], 390, 300, 112, max_width=640)

if __name__ == "__main__":
    film.main()
