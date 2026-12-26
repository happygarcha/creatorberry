# Find the 15 script lines inside the single narration take: whisper word times, snapped to real silences -> voice/segments.json
import json,re,difflib,subprocess,pathlib
from faster_whisper import WhisperModel
H=pathlib.Path(__file__).parent; mp3=str(H/'voice/ep1.mp3')
lines=[re.sub(r'\[[a-z ]+\]\s*','',l).strip() for l in json.load(open(H.parent/'scripts.json'))[0]['script'].split('\n') if l.strip()]
norm=lambda s:re.sub(r'[^\u0900-\u097F]','',s)
words=[w for s in WhisperModel('small',compute_type='int8').transcribe(mp3,language='hi',word_timestamps=True)[0] for w in s.words]
hyp='';ht=[]
for w in words:
    n=norm(w.word)
    for k,c in enumerate(n): hyp+=c; ht.append(w.start+(w.end-w.start)*k/max(1,len(n)))
ref=''.join(map(norm,lines)); m={}
for a,b,n in difflib.SequenceMatcher(None,ref,hyp,autojunk=False).get_matching_blocks():
    for k in range(n): m[a+k]=ht[b+k]
log=subprocess.run(['ffmpeg','-i',mp3,'-af','silencedetect=n=-38dB:d=0.12','-f','null','-'],capture_output=True,text=True).stderr
sil=list(zip([float(x) for x in re.findall(r'silence_start: ([\d.]+)',log)],[float(x) for x in re.findall(r'silence_end: ([\d.]+)',log)]))
pos=0;cuts=[]
for l in lines[:-1]:
    pos+=len(norm(l))
    a=m[max(i for i in m if i<pos)]; b=m[min(i for i in m if i>=pos)]; est=(a+b)/2
    near=[s for s in sil if abs((s[0]+s[1])/2-est)<1.3 and (not cuts or s[0]>cuts[-1][1])]
    cuts.append(max(near,key=lambda s:(s[1]-s[0])-.35*abs((s[0]+s[1])/2-est)) if near else (est,est))
dur=float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',mp3],capture_output=True,text=True).stdout)
starts=[0]+[c[1]-.06 for c in cuts]; ends=[c[0]+.12 for c in cuts]+[dur]
json.dump([{"text":l,"a":round(a,3),"b":round(b,3)} for l,a,b in zip(lines,starts,ends)],open(H/'voice/segments.json','w'),ensure_ascii=False,indent=1)
