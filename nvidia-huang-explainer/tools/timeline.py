"""Per-beat narration clips + pauses -> timeline.json (the one file the picture, the mix and the subtitles read)."""
import json, os, re
HERE = os.path.dirname(os.path.abspath(__file__)); P = os.path.join(HERE, '..')
L = json.load(open(os.path.join(P, 'voice', 'lines.json'))); D = json.load(open(os.path.join(P, 'voice', 'dur.json')))
START = {}; PAUSE = {}; t = 0.7
for l in L:
    START[l['id']] = round(t, 3); PAUSE[l['id']] = l['pause']; t += D[l['id']] + l['pause']
END = round(START['e1'] + D['e1'] + 2.4, 2)
subs = []
for l in L:
    t0 = START[l['id']]; dur = D[l['id']]; txt = l['text'].replace('...', '…')
    parts = [p.strip() for p in re.findall(r'[^।!?]+[।!?]?', txt) if p.strip()]
    cues = []
    for sn in parts:
        if len(sn) <= 70: cues.append(sn); continue
        cur = ''
        for fr in [x.strip() for x in re.findall(r'[^,]+,?', sn) if x.strip()]:
            if cur and len(cur) + len(fr) > 70: cues.append(cur); cur = fr
            else: cur = (cur + ' ' + fr).strip()
        if cur: cues.append(cur)
    tot = sum(len(c) for c in cues); a = t0
    for c in cues:
        w = dur * len(c) / tot; subs.append({'id': l['id'], 't0': round(a - 0.03, 3), 't1': round(a + w + 0.1, 3), 'hi': c}); a += w
for i in range(len(subs) - 1):
    if subs[i]['t1'] > subs[i + 1]['t0'] - 0.03: subs[i]['t1'] = round(subs[i + 1]['t0'] - 0.03, 3)
json.dump({'end': END, 'vo': START, 'dur': D, 'pause': PAUSE, 'subs': subs}, open(os.path.join(P, 'timeline.json'), 'w'), ensure_ascii=False, indent=1)
print(END, len(subs), 'cues'); print({k: v for k, v in START.items() if k in ('h1', 'n1', 'a1', 'c1', 'r1', 'p1', 'm1', 'w1', 'u1', 'z1', 'e1')})
