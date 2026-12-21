"""Place each recorded line on the episode clock. Usage: timeline.py E1 1 18 lines.json out.json"""
import sys,json
ep,a,b=sys.argv[1],int(sys.argv[2]),int(sys.argv[3])
L=[r for r in json.load(open(sys.argv[4])) if r['ep']==ep and a<=r['n']<=b]
PAUSE={'E1':{1:.6,2:1.0,6:5.6,7:.9,8:.5,10:.9,12:.7,13:.9,16:.8,17:.7,18:1.8}}
t=1.6;lines={}
for r in L:
    lines[r['n']]=dict(sp=r['sp'],text=r['text'],t0=round(t,3),t1=round(t+r['dur'],3),file=r['file'])
    t+=r['dur']+PAUSE.get(ep,{}).get(r['n'],.32)
json.dump(dict(ep=ep,dur=round(t,3),lines=lines),open(sys.argv[5],'w'),ensure_ascii=False,indent=1)
print(round(t,2))
