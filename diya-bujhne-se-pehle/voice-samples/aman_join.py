import json,subprocess,numpy as np,soundfile as sf
lines=json.load(open('lines.json'))
from faster_whisper import WhisperModel
import difflib,re
w=WhisperModel('small',compute_type='int8')
SR=48000;out=[];gap={1:.9,3:.8,8:.8,10:.7,13:1.3,14:.5}
norm=lambda s:re.sub(r'[^\u0900-\u097F]','',s)
for i,t in enumerate(lines):
    r=sf.info(f'{i:02d}.wav').samplerate
    subprocess.run(['ffmpeg','-v','error','-y','-i',f'{i:02d}.wav','-af',f'asetrate={r}*0.95,aresample=48000,atempo=0.95,bass=g=1.5:f=140,silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse','f.wav'],check=True)
    x,_=sf.read('f.wav')
    s,_=w.transcribe('f.wav',language='hi');h=''.join(q.text for q in s)
    print(i,round(len(x)/SR,1),round(difflib.SequenceMatcher(None,norm(t),norm(h)).ratio(),2),'|',t,'|',h)
    if i: out.append(np.zeros(int(gap.get(i,.4)*SR)))
    out.append(x)
sf.write('full.wav',np.concatenate(out),SR)
