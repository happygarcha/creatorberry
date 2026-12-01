"""Narration starts + Hindi subtitle cues -> timeline.json (the one file the picture, the mix and the subtitles read)."""
import json, os
HERE = os.path.dirname(os.path.abspath(__file__)); P = os.path.join(HERE, '..')
L = json.load(open(os.path.join(P, 'voice', 'lines.json'))); D = json.load(open(os.path.join(P, 'voice', 'dur.json')))
GAP = {'v1': 0.9, 'v2': 0.9, 'v3': 1.0, 'v4': 1.0, 'v5': 1.0, 'v6': 1.0, 'v7': 1.0, 'v8': 1.0, 'v9': 1.1, 'v10': 1.1}
START = {}; t = 0.8
for l in L:
    START[l['id']] = round(t, 3); t += D[l['id']] + GAP.get(l['id'], 0)
END = round(START['v11'] + D['v11'] + 2.4, 2)
subs = []
import re
for l in L:
    t0 = START[l['id']]; dur = D[l['id']]
    sents = [p.strip() for p in re.findall(r'[^।!?]+[।!?]?', l['text']) if p.strip()]
    parts = []
    for sn in sents:
        if len(sn) <= 72: parts.append(sn); continue
        frag = [x.strip() for x in re.findall(r'[^,]+,?', sn) if x.strip()]; cur = ''
        for fr in frag:
            if cur and len(cur) + len(fr) > 72: parts.append(cur); cur = fr
            else: cur = (cur + ' ' + fr).strip()
        if cur: parts.append(cur)
    cues = parts
    tot = sum(len(c) for c in cues); a = t0
    for c in cues:
        w = dur * len(c) / tot; subs.append({'id': l['id'], 't0': round(a - 0.03, 3), 't1': round(a + w + 0.12, 3), 'hi': c}); a += w
for i in range(len(subs) - 1):
    if subs[i]['t1'] > subs[i + 1]['t0'] - 0.03: subs[i]['t1'] = round(subs[i + 1]['t0'] - 0.03, 3)
json.dump({'end': END, 'vo': START, 'dur': D, 'subs': subs}, open(os.path.join(P, 'timeline.json'), 'w'), ensure_ascii=False, indent=1)
print(START, END)
for s in subs: print(f"{s['t0']:6.2f}-{s['t1']:6.2f}  {s['hi']}")
