import sys, os, json
sys.path.insert(0, os.path.dirname(__file__))
from script_friction import S
out, tj = sys.argv[1], sys.argv[2]; os.makedirs(out, exist_ok=True)
T = json.load(open(tj)); f = {}; l = {}; order = []
for x in T:
    if x['sec'] not in f: f[x['sec']] = x['start']; order.append(x['sec'])
    l[x['sec']] = x['end']
b = [0] + [(l[order[i-1]] + f[order[i]])/2 for i in range(1, len(order))]
ts = lambda s: f"{int(s)//60}:{int(s)%60:02d}"
names = {"hook":"What happens in 5 seconds?","what":"What friction really is","stand":"Second 1: you cannot walk","slope":"Second 2: every slope becomes a slide","piles":"Sand, gravel and snow flow flat","rolling":"Wheels stop working","vehicles":"Cars and planes cannot brake or steer","fasteners":"Nails, bolts, knots and cloth","hands":"Your hands and ladders","heat":"No heat, no sound","return":"Friction comes back","limit":"The honest limits","outro":"What if next?"}
ch = "\n".join(f"{ts(b[i])} {names[s]}" for i, s in enumerate(order))
open(f"{out}/title.txt", "w").write("What If Friction Disappeared for 5 Seconds?\n")
open(f"{out}/description.txt", "w").write(f"""What if friction disappeared for 5 seconds? We switch friction off everywhere on Earth and follow the real physics, second by second: walking, slopes, sand, wheels, cars, planes, nails, bolts, knots, hands and ladders.
You will see why the world stays together, with real numbers like a 10 degree slope reaching about 30 km/h in 5 seconds and a car covering 139 metres with no way to brake.

Honest note: this is a thought experiment drawn as an original animation. Real friction comes from electric forces between atoms, and you could not switch it off alone. The "universe would collapse" claims online are not a scientific result.

CHAPTERS
{ch}

If this was useful, subscribe to Zapzapper and tell me which what-if to do next in the comments.

#Friction #WhatIf #Physics #Science #Zapzapper
""")
open(f"{out}/tags.txt", "w").write("what if friction disappeared, no friction, friction explained, physics what if, Zapzapper\n")
open(f"{out}/tags_extra_optional.txt", "w").write("what happens without friction, friction physics, thought experiment, science explained, what if\n")
open(f"{out}/hashtags.txt", "w").write("#Friction #WhatIf #Physics #Science #Zapzapper\n")
open(f"{out}/pinned_comment.txt", "w").write("Which what-if should we do next? Strangest exoplanets, the perfect planet for life, or how absolute zero was discovered? Vote below. (Short clips from this video are coming, each answers one question.)\n")
open(f"{out}/script.txt", "w").write("\n".join(f"[{a}] {t}" for a, t in S) + "\n")
open(f"{out}/credits.txt", "w").write("Visuals: original HTML-canvas animation built with the Motion Director rules (no external footage or images).\nVoice: Kokoro TTS (open model). Sound effects: synthesised in numpy.\nPhysics figures: standard textbook values, see facts_to_double_check.txt.\nChannel logo end frame: Zapzapper.\n")
open(f"{out}/facts_to_double_check.txt", "w").write("""Check against a physics textbook or NIST before upload:
1. Real contact area is usually a tiny fraction of the apparent area (often well under 1%).
2. Friction coefficients: ice on ice / wet ice about 0.03; rubber on dry floor or asphalt roughly 0.5-0.9; the video says 'more than ten times higher'.
3. Slope: a = g sin(10 degrees) = 1.70 m/s2; in 5 s about 8.5 m/s (about 31 km/h) and 21 m. (Uses g = 9.81, rigid sliding objects, no air drag.)
4. Car 100 km/h = 27.8 m/s -> 139 m in 5 s. Plane 250 km/h = 69 m/s -> about 347 m in 5 s.
5. Dry sand angle of repose roughly 30-35 degrees (video says 'roughly thirty degrees or a little more').
6. A gentle car start of about 3 m/s2 needs a friction coefficient of at least about 0.3 (a = mu g).
7. Threaded bolts, nails and knots rely on friction; a bolt on a bridge is tightened to a specified tension (preload).
8. Friction is not fully explained from first principles (see PBS Nova 'Friction Fighters'); electric forces between atoms are the common description.
9. 'Universe would collapse' claim is NOT scientific; the video says so.
10. The animation is simplified: no air drag on sliding objects, ladder modelled as a frictionless rod, five-second window, switching off only sliding grip.
Limits: no independent external review was available.
""")
