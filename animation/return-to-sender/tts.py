import re,subprocess,json,os,urllib.request,uuid,hashlib
S=os.path.join(os.path.dirname(os.path.abspath(__file__)),'script.txt')
VOICE={'S':'af_nicole','L':'af_nicole','LD':'af_nicole','E':'af_nicole','X':'af_nicole','D':'am_michael','DP':'am_michael','DL':'am_michael'}
# audible treatment per speaker; narration is left clean
FX={'DP':'highpass=f=320,lowpass=f=3200,acompressor=threshold=-18dB:ratio=4,volume=1.5',
    'DL':'highpass=f=150,lowpass=f=4200,aecho=0.8:0.75:11|23|37:0.5|0.35|0.22,volume=0.95',
    'E':'asetrate=44100*0.93,aresample=44100,atempo=1.04,aecho=0.8:0.7:19|41:0.4|0.25,lowpass=f=3800',
    'X':'aecho=0.85:0.8:29:0.18,lowpass=f=7000'}
def spoken(sp,text):                                   # screen messages are shown in capitals, spoken in sentence case
    if sp!='S':return text
    return re.sub(r'\b(leah|morris|daniel)\b',lambda m:m[1].title(),text.capitalize())
# All voices: Kokoro-82M (Apache-2.0). Narrator af_nicole (sped up, she reads slowly), Daniel am_michael.
def record(text,voice,path):
    if voice.startswith(('af_','bf_','am_','bm_')):
        from kvoice import say
        # spellings that steer the phonemizer; the script and captions keep the real words
        say(text.replace('Leah','Leeah').replace('Sign to receive','Sign, too receive').replace('A scrape','A, scrape'),voice,1.25 if voice=='af_nicole' else 0.92,path)
    else:open(path,'wb').write(post(text,voice))
def post(text,voice):
    b=uuid.uuid4().hex
    body=''.join(f'--{b}\r\nContent-Disposition: form-data; name="{k}"\r\n\r\n{v}\r\n' for k,v in(('text',text),('preset_voice',voice),('language','en'),('speed','0.8'),('seed','7'),('engine','supertonic3')))+f'--{b}--\r\n'
    r=urllib.request.Request('http://localhost:3900/generate',body.encode(),{'Content-Type':'multipart/form-data; boundary='+b})
    return urllib.request.urlopen(r,timeout=600).read()
ep=None;out=[];n=0
for line in open(S,encoding='utf-8'):
    line=line.strip()
    if not line or line.startswith('#'):continue
    if line[0]=='@':ep=line[1:];n=0;continue
    sp,text=line.split('|',1);n+=1
    rec=dict(ep=ep,n=n,sp=sp,text=text)
    if True:
        raw=f'audio/{ep}_{n:03d}_raw.wav';fin=f'audio/{ep}_{n:03d}.wav'
        if not os.path.exists(raw):record(spoken(sp,text),VOICE[sp],raw)
        trim='silenceremove=start_periods=1:start_threshold=-55dB,areverse,silenceremove=start_periods=1:start_threshold=-55dB,areverse'
        subprocess.run(['ffmpeg','-v','error','-y','-i',raw,'-af',trim+(','+FX[sp] if sp in FX else ''),'-ar','44100','-ac','1',fin],check=True)
        rec['file']=fin;rec['dur']=float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',fin]))
    out.append(rec)
json.dump(out,open('lines.json','w'),ensure_ascii=False,indent=1)
for e in('E1','E2','E3'):
    r=[x for x in out if x['ep']==e];d=sum(x.get('dur',0) for x in r)
    w=sum(len(x['text'].split()) for x in r if x['sp']!='S');ws=sum(len(x['text'].split()) for x in r)
    print(e,'spoken words',w,'incl screen',ws,'lines',len(r),'speech sec',round(d,1),'wpm',round(w/d*60))
