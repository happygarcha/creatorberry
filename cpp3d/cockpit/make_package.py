#!/usr/bin/env python3
"""Write the text files of the cockpit-film upload package. Usage: make_package.py OUTDIR"""
import sys, os
sys.path.insert(0, os.path.dirname(__file__))
from script_cockpit import S
out = sys.argv[1]; os.makedirs(out, exist_ok=True)
stops = [l.rstrip("\n").split("|") for l in open(os.path.join(os.path.dirname(__file__), "stops.txt"))]
def mmss(t): t = int(t); return f"{t//60}:{t%60:02d}"
# script by stop
lines = []; cur = None
for sid, t in S:
    if sid != cur:
        lines.append(""); cur = sid
    lines.append(t)
open(f"{out}/script.txt", "w").write("\n".join(lines).strip() + "\n")
chap = [f"{mmss(float(s[2]))} {s[4].title().replace(chr(39)+'S',chr(39)+'s') if s[0]!='outro' else 'The end'}" for s in stops]
chap[0] = "0:00 Earth, the starting point"
desc = f"""Come on a journey from Earth to the edge of everything we can see, from inside a spaceship cockpit. We fly one straight line at 17 km/s, the real speed of Voyager 1, and stop at every planet, then the edge of the solar system, the nearest star, the centre of the Milky Way, Andromeda, the Virgo cluster, the Great Attractor, the cosmic web and the edge of the observable universe. At every stop the ship's computers show the real distance and the real travel time in hours, days, years and light years, for that leg and the total from Earth.

CHAPTERS
{chr(10).join(chap)}

HONEST LIMITS: one straight line, planets assumed lined up, constant 17 km/s, no acceleration or braking time. Real spacecraft use curved paths and gravity assists, so real trips differ. The cockpit and every image are an original 3D animation, not real photos.

Subscribe to Zapzapper for hidden engineering and "what if" explainers. Comment where we should go next.

Visuals: original 3D animation rendered in C++ (artistic, not to scale). Voice-over generated with Kokoro text-to-speech (AI voice). No stock footage, no music.

#space #universe #solarsystem #voyager #scale
"""
open(f"{out}/description.txt", "w").write(desc)
open(f"{out}/title.txt", "w").write("A Real-Time Journey to the Edge of the Universe\n")
open(f"{out}/tags.txt", "w").write("\n".join(["spaceship journey to the edge of the universe","how long to reach the edge of the universe","voyager 1 speed journey","solar system to scale travel time","distance to proxima centauri","how far is andromeda","great attractor explained","cosmic web explained","observable universe size","zapzapper"]) + "\n")
open(f"{out}/hashtags.txt", "w").write("#space #universe #solarsystem #voyager #scale\n")
open(f"{out}/credits.txt", "w").write("Visuals: original procedural 3D rendered in C++ (source: cpp3d/cockpit/cockpit.cpp and cpp3d/day2/planets.cpp in the repo). No stock footage, no other creators' footage.\nVoice: generated with Kokoro (am_adam). No music.\nChannel logo (end frame): Zapzapper avatar, owned by the channel.\nIndependent review: the skill's required review by GPT-6.3-Astra with Video Tool was NOT available; only self-review by frame sampling was done.\n")
open(f"{out}/facts_to_double_check.txt", "w").write("""FACTS TO DOUBLE-CHECK BEFORE UPLOAD (numbers are computed at v = 17 km/s, Voyager 1's approximate speed (~16.9 km/s), straight line, planets aligned)
- Route: Earth-Moon 384,400 km; Venus 0.277 AU from Earth at closest; Mercury 0.33 AU; Sun 0.382 AU further; Mars/Jupiter/Saturn/Uranus/Neptune/Pluto use mean orbital radii as legs (1.524, 3.68, 4.34, 9.65, 10.88, 9.4 AU in our model). Real distances vary a lot with orbital position. Check cpp3d/cockpit/route.py.
- Heliopause ~120 AU total (Voyager 1 crossed in 2012 at ~121 AU). NASA: Voyager 1 needs ~300 years to reach the Oort cloud's inner edge (estimates of the edge vary).. Oort cloud inner edge ~2,000 AU (estimates range 1,000-5,000 AU); never directly observed.
- Proxima Centauri 4.24 ly; at 17 km/s -> ~74,800 years (~15x recorded history of ~5,000 years). Voyager 1 speed ~17 km/s.
- Edge: 820 trillion years = ~59,000x the universe's age (13.8 billion years). Andromeda 44 billion years = ~3.2x.
- Milky Way centre ~26,000 ly; Sgr A* ~4 million solar masses; Sun orbits galaxy every ~230 million years; galaxy ~100,000 ly across.
- Andromeda ~2.5 million ly, ~1 trillion stars, merger with Milky Way in ~4.5 billion years.
- Virgo cluster ~54 million ly (some sources 53-65), >1,000 galaxies. Great Attractor ~220 million ly (Laniakea supercluster). Sloan Great Wall >1 billion ly. Cosmic-web voids hundreds of millions of ly.
- Edge of observable universe 46.5 billion ly (comoving). Because space expands, even light could never reach those regions.
- CMB released ~380,000 years after the Big Bang.
- Solar-system facts: Moon drifts away 3.8 cm/yr; Venera landers survived ~2 h; Venus surface ~465 C; Mercury year 88 days, -180 to 430 C; Sun 99.8% of system mass, light ~8 min; Mars gravity 38%; Perseverance ~7 months; Olympus Mons ~22 km; Juno 5 yr; Great Red Spot observed >150 yr; Jupiter >2.5x mass of all other planets; Cassini 7 yr; Saturn ring ~10 m thick in places; Saturn density < water; Voyager 2 8.5 yr to Uranus, 12 yr to Neptune; Uranus tilt ~98 deg; Neptune winds ~2,000 km/h; New Horizons 9.5 yr; Pluto year 248 yr; Pluto smaller than the Moon.
""")
print("ok", len(chap))
