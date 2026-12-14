#!/usr/bin/env python3
"""Write stops.txt for the cockpit renderer from route.py + the voice-over timings. Usage: make_stops.py timings.json > stops.txt"""
import sys, json, os
sys.path.insert(0, os.path.dirname(__file__))
import route
tim = json.load(open(sys.argv[1])); tab = route.table()
first = {}; last = {}
for t in tim: first.setdefault(t["sec"], t["start"]); last[t["sec"]] = t["end"]
order = [r["id"] for r in tab] + ["outro"]
bounds = [0.0]
for a, b in zip(order, order[1:]): bounds.append(round((last[a] + first[b]) / 2, 3))
bounds.append(round(max(t["end"] for t in tim) + 6, 3))
for i, r in enumerate(tab + [None]):
    if r is None:
        r = dict(tab[-1]); r.update(id="outro", name="THE END", kind="outro")
    print("|".join(str(x) for x in [r["id"], r["kind"], bounds[i], bounds[i+1], r["name"], r["leg_dist"], r["leg_time"], r["tot_dist"], r["tot_time"], r["light_time"], r["leg_m"], r["tot_m"], r["leg_s"], r["tot_s"], i]))
