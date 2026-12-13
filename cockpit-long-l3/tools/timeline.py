"""Beat clips + pauses -> timeline.json (beat starts, durations, estimated per-word times for the karaoke captions)."""
import json, os, re
P = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
L = json.load(open(os.path.join(P, 'voice', 'lines.json'))); D = json.load(open(os.path.join(P, 'voice', 'dur.json')))
START = {}; t = 0.35
for l in L: START[l['id']] = round(t, 3); t += D[l['id']] + l['pause']
last = 'c1' if 'c1' in START else list(START)[-1]; END = round(START[last] + D[last] + (0.3 if last == 'c1' else 1.0), 2)
words = {}
for l in L:
    ws = l['text'].split(); wt = []
    for w in ws:
        core = re.sub(r'[,।?!:]', '', w); wt.append(len(core) + 1.6 + (3.0 if re.search(r'[,।?!:]$', w) else 0))
    tot = sum(wt); a = START[l['id']]; dur = D[l['id']] * 0.97; out = []
    for w, x in zip(ws, wt):
        out.append([w, round(a, 3), round(a + dur * (x - (3.0 if re.search(r'[,।?!:]$', w) else 0)) / tot, 3)]); a += dur * x / tot
    words[l['id']] = out
json.dump({'end': END, 'vo': START, 'dur': D, 'words': words}, open(os.path.join(P, 'timeline.json'), 'w'), ensure_ascii=False, indent=1)
print(END, {k: round(v, 1) for k, v in START.items()})
