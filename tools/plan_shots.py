#!/usr/bin/env python3
"""Pick footage per sentence group. Usage: plan_shots.py timings.json pool.json plan.json [tail_seconds]
pool.json: [{"file":path,"dur":sec,"tags":[...],"sections":[...]}]. Shots are 3-7 s, never overlap inside a source file,
sources are used least-often-first; related footage is used when nothing matches (never black/text cards)."""
import json, sys, math, collections
MIN,MAX=3.2,6.8
timings=json.load(open(sys.argv[1])); pool=json.load(open(sys.argv[2])); tail=float(sys.argv[4]) if len(sys.argv)>4 else 1.0
BAD=json.load(open(sys.argv[5])) if len(sys.argv)>5 else {}
for p in pool: p["cur"]=p.get("start",0.4); p["used"]=0; p["lim"]=p.get("end",p["dur"])
# group sentences into shots inside each section
secs=collections.OrderedDict()
for it in timings: secs.setdefault(it["sec"],[]).append(it)
names=list(secs); plan=[]; total=timings[-1]["end"]+tail
log=[]
for si,name in enumerate(names):
    items=secs[name]; s0=items[0]["start"] if si>0 else 0.0
    s1=secs[names[si+1]][0]["start"] if si+1<len(names) else total
    # shot boundaries at sentence starts, merged until >= MIN
    bounds=[s0]; kws=[[]]
    for it in items[1:]:
        if it["start"]-bounds[-1]>=MIN: bounds.append(it["start"]); kws.append([])
    # keywords per shot
    shots=[]
    for i,b in enumerate(bounds):
        e=bounds[i+1] if i+1<len(bounds) else s1
        k=[]; 
        for it in items:
            if b-0.01<=it["start"]<e-0.01: k+=it["kw"]
        # split long spans into equal sub-shots
        n=max(1,math.ceil((e-b)/MAX)); L=(e-b)/n
        for j in range(n): shots.append((b+j*L,L,k))
    clips=[]
    for start,L,k in shots:
        best=None
        for strict in (True,False):
          for p in pool:
            for bt in sorted(BAD.get(p["file"],[])):
                if bt+2.6>p["cur"] and bt-0.6<p["cur"]+L+0.3: p["cur"]=bt+2.6
            room=p["lim"]-p["cur"]-0.3
            if room<L+0.3: continue
            if strict and name not in p["sections"] and not (set(k)&set(p["tags"])): continue
            sc=3*len(set(k)&set(p["tags"]))+(4 if name in p["sections"] else 0)-3*p["used"]
            if best is None or sc>best[0]: best=(sc,p)
          if best: break
        if best is None:
            # out of fresh footage: restart the least-used source from its beginning (different shot only if >L away)
            p=min(pool,key=lambda x:(x["used"],-len(set(k)&set(x["tags"])))); p["cur"]=p.get("start",0.4); best=(0,p); log.append(f"REUSE {p['file']} at {start:.1f}s")
        p=best[1]; clips.append({"file":p["file"],"ss":round(p["cur"],3),"d":round(L,3),"tags":p["tags"][:3]})
        p["cur"]+=L+0.3+1.0; p["used"]+=1
    plan.append({"scene":name,"start":round(s0,3),"end":round(s1,3),"clips":clips})
json.dump(plan,open(sys.argv[3],"w"),indent=1)
n=sum(len(s["clips"]) for s in plan); used=sum(1 for p in pool if p["used"])
print(f"{n} shots, {used}/{len(pool)} source files used, total {total:.1f}s"); print("\n".join(log))
