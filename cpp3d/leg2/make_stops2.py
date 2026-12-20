#!/usr/bin/env python3
"""Write stops2.txt (leg 2) from the voice-over timings. Usage: make_stops2.py timings.json > stops2.txt
Fields: id|kind|t0|t1|NAME|legDist|legTime|totDist|totTime|light|legM|totM|legS|totS|idx|mode|lab1..lab5|tsec|tempK"""
import sys, json, os
sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "cockpit"))
import route
from route import LY, C, V, fmt_dist, fmt_time
tim = json.load(open(sys.argv[1]))
def sp(name, kind, totm, legm, nm):
    return dict(id=name, kind=kind, mode=0, name=nm, totm=totm, legm=legm)
EDGE = 4.65e10 * LY
S = [
 dict(id="edge", kind="cmb", name="EDGE OF THE OBSERVABLE UNIVERSE", tot=EDGE, leg=0.0),
 dict(id="unseen", kind="unseen", name="THE UNSEEN UNIVERSE", tot=1.0e11 * LY, leg=1.0e11 * LY - EDGE),
 dict(id="wider", kind="wider", name="100 TIMES WIDER (MARKER)", tot=4.65e12 * LY, leg=4.65e12 * LY - 1.0e11 * LY),
 dict(id="multiverse", kind="multiverse", name="THE MULTIVERSE (IDEA)", tot=4.65e12 * LY, leg=0.0, unknown=True),
]
T = [  # mode 1: time stops
 ("dawn", "dawn", "COSMIC DAWN: FIRST STARS", 6.3e15, 57.0, ["~200 MILLION YEARS", "~57 K (-216 C)", "FIRST STARS, DARK GAS", "PARTLY OBSERVED", "13.6 BILLION YEARS"]),
 ("firstlight", "firstlight", "FIRST LIGHT: 380,000 YEARS", 1.2e13, 3000.0, ["380,000 YEARS", "~3,000 K", "ATOMS FORM, FOG CLEARS", "OBSERVED (CMB)", "13.8 BILLION YEARS"]),
 ("nucleo", "nucleo", "THE FIRST THREE MINUTES", 180.0, 1.0e9, ["~3 MINUTES", "~1 BILLION K", "HYDROGEN, HELIUM, LITHIUM", "MEASURED (ABUNDANCES)", "13.8 BILLION YEARS"]),
 ("inflation", "inflation", "COSMIC INFLATION", 1.0e-33, 1.0e27, ["~1E-33 SECONDS", "~1E27 K (MODEL)", "SPACE STRETCHES FAST", "GOOD, NOT PROVEN", "13.8 BILLION YEARS"]),
 ("beginning", "beginning", "THE BEGINNING: BIG BANG", 1.0e-44, 1.0e32, ["0 (UNKNOWN)", "UNKNOWN", "UNKNOWN", "PHYSICS BREAKS DOWN", "13.8 BILLION YEARS"]),
]
LAB = ["TIME AFTER BIG BANG", "TEMPERATURE THEN", "WHAT EXISTS", "EVIDENCE", "HOW LONG AGO"]
first, last = {}, {}
for t in tim: first.setdefault(t["sec"], t["start"]); last[t["sec"]] = t["end"]
order = [s["id"] for s in S] + [t[0] for t in T] + ["outro"]
bounds = [0.0] + [round((last[a] + first[b]) / 2, 3) for a, b in zip(order, order[1:])] + [round(max(t["end"] for t in tim) + 6, 3)]
rows = []
for i, s in enumerate(S):
    m = s["tot"]; lm = s["leg"]
    if s.get("unknown"):
        vals = ["UNKNOWN", "UNKNOWN", "UNKNOWN", "UNKNOWN", "UNKNOWN"]
    else:
        vals = [fmt_dist(lm) if lm else "0 (START)", fmt_time(lm / V) if lm else "0 (START)", fmt_dist(m), fmt_time(m / V), fmt_time(m / C)]
    rows.append([s["id"], s["kind"], bounds[i], bounds[i + 1], s["name"]] + vals + [lm, m, lm / V, m / V, i, 0] + [""] * 5 + [4.35e17, 2.725])
for j, (id_, kind, name, ts, tk, v) in enumerate(T):
    i = len(S) + j
    rows.append([id_, kind, bounds[i], bounds[i + 1], name] + v + [0, S[-1]["tot"], 0, S[-1]["tot"] / V, i, 1] + LAB + [ts, tk])
i = len(rows)
last_row = list(rows[-1]); last_row[0] = "outro"; last_row[1] = "outro"; last_row[2] = bounds[i]; last_row[3] = bounds[i + 1]; last_row[4] = "THE END"; last_row[14] = i
rows.append(last_row)
for r in rows: print("|".join(str(x) for x in r))
